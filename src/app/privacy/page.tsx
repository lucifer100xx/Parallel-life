"use client";

import React from "react";
import { useApp } from "@/components/providers/AppProvider";

export default function PrivacyPage() {
  const { locale } = useApp();
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <div className="surface-card rounded-3xl p-8 sm:p-12">
        <h1 className="font-display text-4xl font-semibold">
          {locale === "bn" ? "গোপনীয়তা ও তথ্য সংরক্ষণ নীতি" : "Privacy & Data Retention Policy"}
        </h1>
        <div className="mt-6 space-y-5 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
          <section>
            <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>
              1. Private by Default
            </h2>
            <p className="mt-1">
              Your characters, universes, timeline decisions, and Real-Life Diary entries are strictly private by default. Real-Life Diary entries are never included in public recaps, friend challenges, or administrator browsing views.
            </p>
          </section>
          <section>
            <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>
              2. Retention Policies
            </h2>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              <li><strong>Guest Sessions:</strong> Retained for 14 days (configurable) unless transferred to a registered account.</li>
              <li><strong>Uploaded Media:</strong> Stored privately outside public web roots and deleted immediately when you delete the item or your account.</li>
              <li><strong>Deleted Accounts:</strong> Permanently cascades and removes your profile, sessions, universes, diary entries, and uploaded media from PostgreSQL.</li>
              <li><strong>Public Shares:</strong> Published only with explicit opt-in consent using sanitized snapshots. You can unpublish or permanently delete any shared page at any time.</li>
            </ul>
          </section>
          <section>
            <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>
              3. Optional AI Consent & Data Portability
            </h2>
            <p className="mt-1">
              ParallelLife works completely without external AI. If optional AI storytelling is enabled on the server, we require your explicit consent in Account Settings before sending non-diary fictional story context. Registered users can export all their data as JSON at any time from Account Settings.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
