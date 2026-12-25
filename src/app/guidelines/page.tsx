"use client";

import React from "react";
import { useApp } from "@/components/providers/AppProvider";

export default function GuidelinesPage() {
  const { locale } = useApp();
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <div className="surface-card rounded-3xl p-8 sm:p-12">
        <h1 className="font-display text-4xl font-semibold">
          {locale === "bn" ? "কনটেন্ট ও কমিউনিটি নির্দেশিকা" : "Content Guidelines"}
        </h1>
        <ul className="mt-6 list-disc space-y-3 pl-5 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
          <li>Keep published fictional recaps respectful, imaginative, and free from hate speech or harassment.</li>
          <li>Never publish phone numbers, real addresses, private photographs of others without consent, or real diary details in public recaps.</li>
          <li>Respect every region, dialect, background, and unconventional life path across Bangladesh and abroad.</li>
          <li>Use the Report button on any public share page if you spot inappropriate or privacy-violating content.</li>
        </ul>
      </div>
    </div>
  );
}
