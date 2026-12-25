"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, ShieldAlert, Trash2 } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";

export default function AccountSettingsPage() {
  const { locale, setLocale, theme, setTheme, auth, refreshAuth } = useApp();
  const router = useRouter();
  const [name, setName] = useState("");
  const [aiConsent, setAiConsent] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (auth.user) {
      setName(auth.user.name);
      setAiConsent(auth.user.aiConsentGranted);
    }
  }, [auth.user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        locale,
        theme,
        aiConsentGranted: aiConsent,
      }),
    });
    if (res.ok) {
      await refreshAuth();
      setSavedMsg("Settings saved.");
      setTimeout(() => setSavedMsg(null), 2500);
    }
  };

  const handleDeleteAccount = async () => {
    const res = await fetch("/api/account", { method: "DELETE" });
    if (res.ok) {
      await refreshAuth();
      router.push("/");
    }
  };

  if (!auth.loading && !auth.user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="surface-card rounded-3xl p-8">
          <h1 className="font-display text-3xl font-semibold">Account Settings</h1>
          <p className="mt-2 text-sm opacity-75">Sign in or register to manage cross-device settings, data export, and account deletion.</p>
          <div className="mt-5 flex justify-center gap-3">
            <Link href="/register" className="btn-primary rounded-full px-6 py-2.5 text-sm font-semibold">Register</Link>
            <Link href="/login" className="btn-gold-outline rounded-full px-6 py-2.5 text-sm">Sign In</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 pb-24 sm:px-6 lg:pb-14">
      <h1 className="font-display text-4xl font-semibold">
        {locale === "bn" ? "অ্যাকাউন্ট সেটিংস" : "Account Settings"}
      </h1>

      <form onSubmit={handleSave} className="surface-gold-border mt-6 space-y-5 rounded-3xl p-6 sm:p-8">
        <div>
          <label className="block text-xs font-medium uppercase" style={{ color: "var(--text-muted)" }}>
            Display Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 w-full rounded-xl border bg-transparent px-4 py-2.5 text-sm"
            style={{ borderColor: "var(--border-subtle)" }}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium uppercase" style={{ color: "var(--text-muted)" }}>
              Preferred Language
            </label>
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value as "en" | "bn")}
              className="mt-1.5 w-full rounded-xl border bg-transparent px-4 py-2.5 text-sm"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <option value="en" className="bg-[#141322]">English</option>
              <option value="bn" className="bg-[#141322]">বাংলা (Bangla)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium uppercase" style={{ color: "var(--text-muted)" }}>
              Visual Theme
            </label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as "midnight" | "memories")}
              className="mt-1.5 w-full rounded-xl border bg-transparent px-4 py-2.5 text-sm"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <option value="midnight" className="bg-[#141322]">Midnight (#141322)</option>
              <option value="memories" className="bg-[#141322]">Memories (#F5EFE5)</option>
            </select>
          </div>
        </div>

        <label className="flex items-start gap-3 rounded-2xl border p-4 text-xs" style={{ borderColor: "var(--border-subtle)" }}>
          <input
            type="checkbox"
            checked={aiConsent}
            onChange={(e) => setAiConsent(e.target.checked)}
            className="mt-0.5"
          />
          <span>
            <strong>Optional AI Story Assistant Consent:</strong> Allow ParallelLife to send non-diary fictional story highlights to a configured server-side AI provider for optional future letters and quotes. Private diary entries are never sent.
          </span>
        </label>

        <div className="flex items-center gap-3">
          <button type="submit" className="btn-primary rounded-full px-6 py-2.5 text-xs font-semibold">
            Save Preferences
          </button>
          {savedMsg && <span className="text-xs text-teal-300">{savedMsg}</span>}
        </div>
      </form>

      {/* Data Portability & Account Deletion */}
      <div className="surface-card mt-6 space-y-5 rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold">Export Your Data</h2>
            <p className="text-xs opacity-75">Download all your characters, universes, private diary entries, and recaps as JSON.</p>
          </div>
          <a
            href="/api/account/export"
            className="btn-gold-outline inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium"
          >
            <Download className="h-4 w-4" /> Export JSON
          </a>
        </div>

        <div className="border-t pt-5" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="flex items-center gap-2 text-sm font-semibold text-red-400">
            <ShieldAlert className="h-4 w-4" /> Delete Account Permanently
          </div>
          <p className="mt-1 text-xs opacity-75">
            Permanently removes your account, sessions, universes, diary entries, and uploaded media from PostgreSQL.
          </p>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-red-500/40 px-4 py-2 text-xs text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" /> Request Account Deletion
            </button>
          ) : (
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => void handleDeleteAccount()}
                className="rounded-full bg-red-600 px-5 py-2 text-xs font-semibold text-white"
              >
                Confirm Permanent Deletion
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-full border px-4 py-2 text-xs"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
