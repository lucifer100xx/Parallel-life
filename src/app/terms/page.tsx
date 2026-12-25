"use client";

import React from "react";
import { useApp } from "@/components/providers/AppProvider";

export default function TermsPage() {
  const { locale } = useApp();
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <div className="surface-card rounded-3xl p-8 sm:p-12">
        <h1 className="font-display text-4xl font-semibold">
          {locale === "bn" ? "ব্যবহারের শর্তাবলি" : "Terms of Use"}
        </h1>
        <div className="mt-6 space-y-4 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
          <p>
            By using ParallelLife, you acknowledge that all simulated timelines, alternate reality branches, narrative archetypes, and Bangladeshi Taka (BDT) financial models are purely fictional interactive entertainment and personal reflection tools.
          </p>
          <p>
            ParallelLife does not provide financial, legal, medical, career, or psychological advice. You are responsible for any content you voluntarily choose to publish to the public Explore Gallery.
          </p>
          <p>
            Publicly shared pages that violate our Content Guidelines (harassment, impersonation, exposing another person&apos;s private information, or harmful content) may be hidden or removed by moderators.
          </p>
        </div>
      </div>
    </div>
  );
}
