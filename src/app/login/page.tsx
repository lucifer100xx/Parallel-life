"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";

export default function LoginPage() {
  const { locale, auth, refreshAuth } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [resetMode, setResetMode] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error?.message || "Sign in failed.");
      } else {
        await refreshAuth();
        router.push("/app");
      }
    } catch {
      setError("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request", email }),
      });
      const json = await res.json();
      setResetMessage(json.data?.message || "If an account exists, reset instructions were issued.");
    } catch {
      setError("Could not process reset request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="surface-gold-border rounded-3xl p-7 sm:p-9">
        <h1 className="font-display text-3xl font-semibold">
          {resetMode
            ? locale === "bn"
              ? "পাসওয়ার্ড রিসেট"
              : "Reset Password"
            : locale === "bn"
            ? "আপনার অ্যাকাউন্টে ফিরুন"
            : "Sign in to ParallelLife"}
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
          {auth.actorType === "GUEST"
            ? locale === "bn"
              ? "সাইন ইন করলে আপনার বর্তমান অতিথি মহাবিশ্বগুলো নিরাপদে অ্যাকাউন্টে যুক্ত হয়ে যাবে।"
              : "Signing in will safely transfer your current guest progress into your account."
            : locale === "bn"
            ? "আপনার সংরক্ষিত মহাবিশ্ব, ডায়েরি এবং রিভিল কার্ডগুলো যেকোনো ডিভাইস থেকে দেখুন।"
            : "Access your saved universes, private diary, and Life Reveals across devices."}
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}
        {resetMessage && (
          <div className="mt-4 rounded-xl border border-teal-500/40 bg-teal-500/10 px-4 py-3 text-sm text-teal-200">
            {resetMessage}
          </div>
        )}

        {!resetMode ? (
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                {locale === "bn" ? "ইমেইল" : "Email"}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border bg-transparent px-4 py-3 text-sm"
                style={{ borderColor: "var(--border-subtle)" }}
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                {locale === "bn" ? "পাসওয়ার্ড" : "Password"}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-xl border bg-transparent px-4 py-3 text-sm"
                style={{ borderColor: "var(--border-subtle)" }}
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full rounded-full py-3 text-sm font-semibold"
            >
              {submitting
                ? locale === "bn"
                  ? "অপেক্ষা করুন..."
                  : "Signing in..."
                : locale === "bn"
                ? "লগইন করুন"
                : "Sign In"}
            </button>

            <div className="flex items-center justify-between text-xs" style={{ color: "var(--text-muted)" }}>
              <button type="button" onClick={() => setResetMode(true)} className="hover:underline">
                {locale === "bn" ? "পাসওয়ার্ড ভুলে গেছেন?" : "Forgot password?"}
              </button>
              <Link href="/register" style={{ color: "var(--accent-gold)" }} className="font-medium hover:underline">
                {locale === "bn" ? "নতুন অ্যাকাউন্ট খুলুন" : "Create account"}
              </Link>
            </div>
          </form>
        ) : (
          <form onSubmit={handleResetRequest} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                {locale === "bn" ? "আপনার ইমেইল" : "Account Email"}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border bg-transparent px-4 py-3 text-sm"
                style={{ borderColor: "var(--border-subtle)" }}
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full rounded-full py-3 text-sm font-semibold">
              {locale === "bn" ? "রিসেট অনুরোধ পাঠান" : "Send Reset Request"}
            </button>
            <button
              type="button"
              onClick={() => setResetMode(false)}
              className="w-full text-center text-xs hover:underline"
              style={{ color: "var(--text-muted)" }}
            >
              {locale === "bn" ? "লগইনে ফিরে যান" : "Back to Sign In"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
