"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";

export default function RegisterPage() {
  const { locale, theme, auth, refreshAuth } = useApp();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, locale, theme }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error?.message || "Registration failed.");
      } else {
        await refreshAuth();
        router.push("/app");
      }
    } catch {
      setError("Network error while registering.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="surface-gold-border rounded-3xl p-7 sm:p-9">
        <h1 className="font-display text-3xl font-semibold">
          {locale === "bn" ? "নতুন অ্যাকাউন্ট তৈরি করুন" : "Create your ParallelLife account"}
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
          {auth.actorType === "GUEST"
            ? locale === "bn"
              ? "আপনার বর্তমান অতিথি যাত্রা ও মহাবিশ্বগুলো স্বয়ংক্রিয়ভাবে আপনার অ্যাকাউন্টে স্থানান্তরিত হবে।"
              : "Your active guest characters and universes will automatically transfer into your new account."
            : locale === "bn"
            ? "অসীম মহাবিশ্ব, ব্যক্তিগত ডায়েরি এবং ক্রস-ডিভাইস সংরক্ষণের জন্য বিনামূল্যে নিবন্ধন করুন।"
            : "Unlock unlimited universes, private real-life diary, and cross-device cloud persistence."}
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
              {locale === "bn" ? "আপনার নাম" : "Full Name"}
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border bg-transparent px-4 py-3 text-sm"
              style={{ borderColor: "var(--border-subtle)" }}
              placeholder={locale === "bn" ? "যেমন: রাইসা আহমেদ" : "e.g., Raisa Ahmed"}
            />
          </div>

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
              {locale === "bn" ? "পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)" : "Password (min 8 characters)"}
            </label>
            <input
              type="password"
              required
              minLength={8}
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
                ? "অ্যাকাউন্ট তৈরি হচ্ছে..."
                : "Creating account..."
              : locale === "bn"
              ? "অ্যাকাউন্ট খুলুন"
              : "Create Account"}
          </button>

          <p className="text-center text-xs" style={{ color: "var(--text-muted)" }}>
            {locale === "bn" ? "ইতিমধ্যে অ্যাকাউন্ট আছে?" : "Already have an account?"}{" "}
            <Link href="/login" style={{ color: "var(--accent-gold)" }} className="font-medium hover:underline">
              {locale === "bn" ? "লগইন করুন" : "Sign In"}
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
