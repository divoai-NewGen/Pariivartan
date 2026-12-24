"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, KeyRound, Lock, Mail } from "lucide-react";
import { BrandLotusIcon } from "@/components/ui/BrandEmblem";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [accessKey, setAccessKey] = useState("");
  const [showPasscode, setShowPasscode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), accessKey }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to authenticate admin session.");
        setSubmitting(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while verifying admin credentials.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF4E8] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#FFFBF0] border border-[#CCA888] rounded-sm p-7 sm:p-8 shadow-sm">
        <div className="text-center mb-6">
          <BrandLotusIcon className="w-14 h-14 mx-auto mb-2" />
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#A57554]">
            Pariivartan Atelier
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold text-[#240F07]">
            Welcome to Your Atelier
          </h1>
          <p className="mt-2 text-xs sm:text-[13px] text-[#240F07]/70 leading-relaxed">
            Step into your private curation suite to steward heirloom weaves,
            oversee bespoke orders, and craft a timeless storefront experience.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-[#500E14]/10 border border-[#500E14]/35 text-xs text-[#500E14] rounded-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs uppercase tracking-wider text-[#240F07]/75 mb-1.5"
            >
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#A57554] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="curator@pariivartan.com"
                className="w-full bg-[#FBF4E8] border border-[#CCA888]/70 pl-9 pr-3.5 py-2.5 text-sm text-[#240F07] placeholder:text-[#240F07]/40 rounded-sm focus:outline-none focus:border-[#500E14]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-passcode"
              className="block text-xs uppercase tracking-wider text-[#240F07]/75 mb-1.5"
            >
              Access Passcode
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#A57554] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="admin-passcode"
                type={showPasscode ? "text" : "password"}
                required
                autoComplete="current-password"
                value={accessKey}
                onChange={(e) => setAccessKey(e.target.value)}
                placeholder="Enter your passcode or password"
                className="w-full bg-[#FBF4E8] border border-[#CCA888]/70 pl-9 pr-10 py-2.5 text-sm text-[#240F07] placeholder:text-[#240F07]/40 rounded-sm focus:outline-none focus:border-[#500E14]"
              />
              <button
                type="button"
                onClick={() => setShowPasscode((prev) => !prev)}
                aria-label={showPasscode ? "Hide passcode" : "Show passcode"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A57554] hover:text-[#500E14] transition-colors"
              >
                {showPasscode ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-[#500E14] hover:bg-[#3B090E] text-[#FFFBF0] text-sm font-medium rounded-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            <Lock className="w-4 h-4 text-[#CCA888]" />
            {submitting ? "Entering Atelier..." : "Enter Atelier Dashboard"}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#F2E0CC] flex items-center justify-between text-xs">
          <span className="text-[#A57554]">Authorized Curators Only</span>
          <Link href="/" className="text-[#500E14] hover:underline font-medium">
            Back to Store
          </Link>
        </div>
      </div>
    </div>
  );
}
