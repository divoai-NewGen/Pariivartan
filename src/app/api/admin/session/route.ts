import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  getAdminSession,
  signAdminToken,
} from "@/lib/admin-auth";
import { getIntegrationDiagnostics } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const adminLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid admin email address.")
    .optional()
    .or(z.literal("")),
  accessKey: z.string().min(1, "Please enter your access passcode or password."),
});

function getAllowedAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS?.trim() || "";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function GET() {
  const session = await getAdminSession();
  const diagnostics = getIntegrationDiagnostics();
  return NextResponse.json({ session, diagnostics });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please enter your admin credentials." },
      { status: 400 }
    );
  }

  const emailLower = parsed.data.email?.trim().toLowerCase() || "";
  const accessKey = parsed.data.accessKey.trim();
  const expectedSecret = process.env.ADMIN_ACCESS_KEY?.trim();
  const allowedEmails = getAllowedAdminEmails();

  // 1. Verify against server-configured admin passcode (and allowed admin emails if configured)
  if (expectedSecret && accessKey === expectedSecret) {
    if (allowedEmails.length > 0) {
      if (!emailLower) {
        return NextResponse.json(
          { error: "Please enter your authorized admin email address." },
          { status: 400 }
        );
      }
      if (!allowedEmails.includes(emailLower)) {
        return NextResponse.json(
          { error: "This email is not authorized for admin access." },
          { status: 401 }
        );
      }
    }

    const token = signAdminToken(expectedSecret, emailLower || undefined);
    const response = NextResponse.json({ success: true });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  }

  // 2. Fallback: verify email + password via Supabase Auth for authorized admin accounts
  const supabase = await createSupabaseServerClient();
  if (emailLower && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailLower,
      password: accessKey,
    });

    if (!error && data.user?.email) {
      const signedEmail = data.user.email.toLowerCase();
      let isAdmin = allowedEmails.includes(signedEmail);

      if (!isAdmin) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .single();
        isAdmin = profile?.role === "admin";
      }

      if (isAdmin) {
        return NextResponse.json({ success: true });
      }

      await supabase.auth.signOut();
      return NextResponse.json(
        { error: "This account does not have admin dashboard privileges." },
        { status: 403 }
      );
    }
  }

  if (!expectedSecret && !supabase) {
    return NextResponse.json(
      { error: "Admin authentication is not configured on the server." },
      { status: 503 }
    );
  }

  return NextResponse.json(
    { error: "Invalid admin email or access passcode." },
    { status: 401 }
  );
}

export async function DELETE() {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }

  const response = NextResponse.json({ success: true });
  response.cookies.delete(ADMIN_COOKIE_NAME);
  return response;
}
