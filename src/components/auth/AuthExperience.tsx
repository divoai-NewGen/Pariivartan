"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { authModeHref, authSuccessHref, guestStoreHref, readShoppingIntent, shoppingMessages } from "@/lib/shopping-auth";
import { AccountPageTurn } from "./page-turn";
import styles from "./AuthExperience.module.css";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});
const registerSchema = loginSchema.extend({
  fullName: z.string().trim().min(2, "Full name is required."),
  confirmPassword: z.string().min(1, "Please confirm your password."),
}).refine(v => v.password === v.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match.",
});

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;
type Mode = "login" | "register";

const unavailable = "Our account service is temporarily unavailable. Please try again later or contact us.";

function Field({
  id, label, type = "text", placeholder, registration, error, autoComplete,
}: {
  id: string; label: string; type?: "text" | "email" | "password";
  placeholder: string; registration: UseFormRegisterReturn; error?: string;
  autoComplete: string;
}) {
  const [visible, setVisible] = useState(false);
  const password = type === "password";
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={password ? styles.passwordField : undefined}>
        <input
          id={id}
          type={password && visible ? "text" : type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? id + "-error" : undefined}
          {...registration}
        />
        {password && (
          <button
            className={styles.showPassword}
            type="button"
            aria-label={(visible ? "Hide " : "Show ") + label.toLowerCase()}
            aria-pressed={visible}
            onClick={() => setVisible(v => !v)}
          >{visible ? "Hide" : "Show"}</button>
        )}
      </div>
      {error && <p id={id + "-error"} className={styles.fieldError} role="alert">{error}</p>}
    </div>
  );
}

export function AuthExperience({ children }: { children?: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { reason } = readShoppingIntent(searchParams);
  const shoppingMessage = reason ? shoppingMessages[reason] : null;
  const routeMode: Mode = pathname === "/register" ? "register" : "login";
  const [mode, setMode] = useState<Mode>(routeMode);
  const currentMode = useRef<Mode>(routeMode);
  const [turning, setTurning] = useState(false);
  const turnLock = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animator = useRef<AccountPageTurn | null>(null);
  const loginTab = useRef<HTMLButtonElement>(null);
  const registerTab = useRef<HTMLButtonElement>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  const login = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const register = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: "", email: "", password: "", confirmPassword: "" },
  });
  const submitting = login.formState.isSubmitting || register.formState.isSubmitting;

  useEffect(() => {
    if (!canvasRef.current) return;
    const turn = new AccountPageTurn(canvasRef.current);
    animator.current = turn;
    return () => { turn.dispose(); animator.current = null; };
  }, []);

  useEffect(() => {
    router.prefetch("/login");
    router.prefetch("/register");
  }, [router]);

  // A shared route-group layout survives navigation between the two URLs.
  // Back/forward and direct links still select the correct form.
  useEffect(() => {
    if (routeMode === currentMode.current) return;
    animator.current?.cancel();
    turnLock.current = false;
    currentMode.current = routeMode;
    setMode(routeMode);
    setTurning(false);
    setAuthError(null);
    setAuthMessage(null);
  }, [routeMode]);

  function changeMode(next: Mode, focusTab = false) {
    if (currentMode.current === next || turnLock.current || submitting) return;
    turnLock.current = true;
    setTurning(true);
    const href = authModeHref(next, searchParams);
    const swap = () => {
      currentMode.current = next;
      flushSync(() => {
        setMode(next);
        setAuthError(null);
        setAuthMessage(null);
        login.clearErrors();
        register.clearErrors();
        // Do not keep a password in either hidden form when a user switches.
        login.resetField("password");
        register.resetField("password");
        register.resetField("confirmPassword");
      });
      router.push(href, { scroll: false });
    };
    const done = () => {
      turnLock.current = false;
      setTurning(false);
      if (focusTab) {
        requestAnimationFrame(() => {
          (next === "login" ? loginTab.current : registerTab.current)?.focus({ preventScroll: true });
        });
      }
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !animator.current) {
      swap();
      done();
    } else {
      void animator.current.play(swap, done);
    }
  }

  function tabKey(e: KeyboardEvent<HTMLButtonElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const next = e.key === "Home" ? "login" : e.key === "End" ? "register" : mode === "login" ? "register" : "login";
    changeMode(next, true);
  }

  async function signIn(values: LoginValues) {
    if (turnLock.current) return;
    setAuthError(null);
    setAuthMessage(null);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) { setAuthError(unavailable); return; }
      const { error } = await supabase.auth.signInWithPassword({
        email: values.email, password: values.password,
      });
      if (error) { setAuthError(error.message); return; }
      window.location.replace(authSuccessHref(searchParams));
    } catch {
      setAuthError(unavailable);
    }
  }

  async function signUp(values: RegisterValues) {
    if (turnLock.current) return;
    setAuthError(null);
    setAuthMessage(null);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) { setAuthError(unavailable); return; }
      // Preserve the original project's Supabase registration contract.
      const { data, error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: { data: { full_name: values.fullName } },
      });
      if (error) { setAuthError(error.message); return; }
      if (data.session) {
        window.location.replace(authSuccessHref(searchParams));
      } else {
        register.reset({ fullName: "", email: values.email, password: "", confirmPassword: "" });
        setAuthMessage("Check your email to confirm your registration, then sign in here to continue.");
      }
    } catch {
      setAuthError(unavailable);
    }
  }

  const isSignup = mode === "register";
  const isBusy = turning || submitting;

  return (
    <div className={styles.root}>
      <header className={styles.masthead}>
        <Link href="/" className={styles.identity} aria-label="Pariivartan home">
          <Image src="/images/auth/logo.webp" alt="Pariivartan logo" width={380} height={351} unoptimized />
          <span className={styles.wordmark}>PARIIVARTAN<small>THE SILK HOUSE</small></span>
        </Link>
        <p className={styles.headerTitle}>The Private Atelier</p>
        <Link href={guestStoreHref(searchParams)} className={styles.backLink}>{reason ? "Continue browsing" : "Back to store"}</Link>
      </header>

      <main className={styles.atelier} data-mode={isSignup ? "signup" : "login"} data-turning={turning ? "true" : "false"}>
        <section className={styles.visual} aria-label="Pariivartan silk collection">
          <div className={styles.photoStage}>
            <Image src="/images/auth/maroon.webp" className={`${styles.fashion} ${styles.maroon}`} alt="Regal maroon and gold silk saree" width={1600} height={800} unoptimized loading="eager" />
            <Image src="/images/auth/ivory.webp" className={`${styles.fashion} ${styles.ivory}`} alt="Ivory and gold silk saree" width={1600} height={900} unoptimized loading="eager" />
          </div>
          <div className={styles.frame} aria-hidden="true" />
          <div className={styles.caption}>
            <p className={styles.kicker}><span />The art of Indian silk</p>
            <h2>{isSignup ? <>Woven for<br /><em>your story.</em></> : <>A legacy<br /><em>in every thread.</em></>}</h2>
            <p className={styles.visualCopy}>{isSignup ? "Make room for beauty, heritage and the moments that matter." : "Your journey through timeless craftsmanship begins here."}</p>
            <div className={styles.edition}><span />THE PARIIVARTAN EXPERIENCE</div>
          </div>
        </section>

        <section className={styles.formSide} aria-label="Your account" aria-busy={isBusy}>
          <div className={styles.formWrap}>
            <div className={styles.switcher} role="tablist" aria-label="Account options">
              <button ref={loginTab} id="account-login-tab" type="button" role="tab" aria-selected={!isSignup} aria-controls="account-login-panel" tabIndex={isSignup ? -1 : 0} disabled={isBusy} onKeyDown={tabKey} onClick={() => changeMode("login", true)}>Sign in</button>
              <button ref={registerTab} id="account-register-tab" type="button" role="tab" aria-selected={isSignup} aria-controls="account-register-panel" tabIndex={isSignup ? 0 : -1} disabled={isBusy} onKeyDown={tabKey} onClick={() => changeMode("register", true)}>Create account</button>
              <span className={styles.tabIndicator} aria-hidden="true" />
            </div>

            {!isSignup ? (
              <section key="login" id="account-login-panel" role="tabpanel" aria-labelledby="account-login-tab" className={styles.authPanel}>
                <h1>Welcome back.</h1>
                <p className={shoppingMessage ? styles.shoppingNotice : styles.introCopy} role={shoppingMessage ? "status" : undefined}>{shoppingMessage ?? "A world of exquisite silk awaits."}</p>
                <form noValidate onSubmit={e => void login.handleSubmit(signIn)(e)}>
                  <Field id="login-email" label="Email address" type="email" placeholder="you@example.com" autoComplete="email" registration={login.register("email")} error={login.formState.errors.email?.message} />
                  <Field id="login-password" label="Password" type="password" placeholder="Enter your password" autoComplete="current-password" registration={login.register("password")} error={login.formState.errors.password?.message} />
                  <Link className={styles.helpLink} href="/contact">Need help signing in?</Link>
                  {authError && <p className={styles.formError} role="alert">{authError}</p>}
                  <button className={styles.submit} type="submit" disabled={isBusy}>{login.formState.isSubmitting ? "Signing in…" : "Sign in"}</button>
                </form>
                <p className={styles.switchCopy}>New to Pariivartan? <button className={styles.textButton} type="button" disabled={isBusy} onClick={() => changeMode("register", true)}>Create an account</button></p>
              </section>
            ) : (
              <section key="register" id="account-register-panel" role="tabpanel" aria-labelledby="account-register-tab" className={`${styles.authPanel} ${styles.signupPanel}`}>
                <h1>Become part of the legacy.</h1>
                <p className={shoppingMessage ? styles.shoppingNotice : styles.introCopy} role={shoppingMessage ? "status" : undefined}>{shoppingMessage ?? "Begin your journey with Pariivartan."}</p>
                <form className={styles.signupForm} noValidate onSubmit={e => void register.handleSubmit(signUp)(e)}>
                  <Field id="signup-name" label="Full name" placeholder="Your full name" autoComplete="name" registration={register.register("fullName")} error={register.formState.errors.fullName?.message} />
                  <Field id="signup-email" label="Email address" type="email" placeholder="you@example.com" autoComplete="email" registration={register.register("email")} error={register.formState.errors.email?.message} />
                  <Field id="signup-password" label="Password" type="password" placeholder="At least 6 characters" autoComplete="new-password" registration={register.register("password")} error={register.formState.errors.password?.message} />
                  <Field id="signup-confirm" label="Confirm password" type="password" placeholder="Re-enter password" autoComplete="new-password" registration={register.register("confirmPassword")} error={register.formState.errors.confirmPassword?.message} />
                  {authError && <p className={styles.formError} role="alert">{authError}</p>}
                  {authMessage && <p className={styles.formSuccess} role="status">{authMessage}</p>}
                  <button className={styles.submit} type="submit" disabled={isBusy}>{register.formState.isSubmitting ? "Creating account…" : "Create account"}</button>
                </form>
                <p className={styles.switchCopy}>Already a member? <button className={styles.textButton} type="button" disabled={isBusy} onClick={() => changeMode("login", true)}>Sign in</button></p>
              </section>
            )}

            <div className={styles.accountNote}>
              <Link href="/privacy-policy">Privacy policy</Link><span aria-hidden="true">·</span><Link href="/terms">Terms</Link>
            </div>
          </div>
        </section>
        <canvas className={styles.pageTurn} ref={canvasRef} aria-hidden="true" hidden />
      </main>

      <footer className={styles.footer}><span>PARIIVARTAN &nbsp;•&nbsp; THE SILK HOUSE</span><Link href="/contact">Contact us</Link></footer>
      {children}
    </div>
  );
}
