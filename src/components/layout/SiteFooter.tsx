"use client";

import React from "react";
import Link from "next/link";
import { ParallelLogo } from "@/components/brand/ParallelLogo";
import { useApp } from "@/components/providers/AppProvider";
import { UI_COPY } from "@/lib/i18n";

export function SiteFooter() {
  const { locale, setLocale } = useApp();
  const copy = UI_COPY[locale];

  return (
    <footer
      className="mt-16 border-t pb-24 pt-12 lg:pb-12"
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <ParallelLogo size={28} />
          <p className="mt-3 max-w-md text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            {copy.tagline} — {copy.disclaimerShort}
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-gold)" }}>
            {locale === "bn" ? "প্ল্যাটফর্ম" : "Platform"}
          </h3>
          <ul className="mt-3 space-y-2 text-sm" style={{ color: "var(--text-muted)" }}>
            <li><Link href="/about" className="hover:underline">{locale === "bn" ? "আমাদের সম্পর্কে" : "About ParallelLife"}</Link></li>
            <li><Link href="/explore" className="hover:underline">{locale === "bn" ? "পাবলিক গ্যালারি" : "Explore Gallery"}</Link></li>
            <li><Link href="/app/create" className="hover:underline">{locale === "bn" ? "নতুন যাত্রা শুরু করুন" : "Start a Simulation"}</Link></li>
            <li><Link href="/contact" className="hover:underline">{locale === "bn" ? "যোগাযোগ" : "Contact"}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-gold)" }}>
            {locale === "bn" ? "নীতিমালা ও ভাষা" : "Legal & Language"}
          </h3>
          <ul className="mt-3 space-y-2 text-sm" style={{ color: "var(--text-muted)" }}>
            <li><Link href="/privacy" className="hover:underline">{locale === "bn" ? "গোপনীয়তা নীতি" : "Privacy Policy"}</Link></li>
            <li><Link href="/terms" className="hover:underline">{locale === "bn" ? "ব্যবহারের শর্তাবলি" : "Terms of Use"}</Link></li>
            <li><Link href="/guidelines" className="hover:underline">{locale === "bn" ? "কনটেন্ট নির্দেশিকা" : "Content Guidelines"}</Link></li>
            <li className="pt-2">
              <button
                type="button"
                onClick={() => setLocale(locale === "en" ? "bn" : "en")}
                className="rounded-full border px-3 py-1 text-xs font-medium"
                style={{ borderColor: "var(--border)", color: "var(--text)" }}
              >
                {locale === "en" ? "ভাষা পরিবর্তন করুন: বাংলা" : "Switch Language: English"}
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div
        className="mx-auto mt-10 flex max-w-7xl flex-col items-center justify-between gap-2 border-t px-4 pt-6 text-xs sm:flex-row sm:px-6"
        style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
      >
        <p>© {new Date().getFullYear()} ParallelLife. {locale === "bn" ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}</p>
        <p>{locale === "bn" ? "বাংলাদেশের সংস্কৃতি ও জীবনগল্পে অনুপ্রাণিত কাল্পনিক প্ল্যাটফর্ম।" : "A fictional interactive life storytelling platform inspired by Bangladesh."}</p>
      </div>
    </footer>
  );
}
