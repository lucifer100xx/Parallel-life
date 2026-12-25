"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/components/providers/AppProvider";

export default function AboutPage() {
  const { locale } = useApp();
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <div className="surface-gold-border rounded-3xl p-8 sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
          {locale === "bn" ? "আমাদের গল্প" : "About ParallelLife"}
        </p>
        <h1 className="font-display mt-2 text-4xl font-semibold">
          {locale === "bn" ? "একটি জীবন। অসংখ্য সম্ভাবনা।" : "One life. Infinite possibilities."}
        </h1>
        <div className="mt-6 space-y-5 text-sm leading-relaxed sm:text-base" style={{ color: "var(--text-muted)" }}>
          <p>
            {locale === "bn"
              ? "ParallelLife হলো বাংলাদেশের সংস্কৃতি, শৈশবের নস্টালজিয়া, শিক্ষাজীবনের সন্ধিক্ষণ, পারিবারিক বন্ধন এবং প্রতিদিনের বাস্তবতায় অনুপ্রাণিত একটি ইন্টারেক্টিভ কাল্পনিক জীবন-সিমুলেশন প্ল্যাটফর্ম।"
              : "ParallelLife is an original interactive life simulation and alternate-storytelling platform deeply rooted in Bangladeshi culture, childhood nostalgia, education crossroads, family bonds, and everyday realities."}
          </p>
          <p>
            {locale === "bn"
              ? "আমরা বিশ্বাস করি কোনো মানুষের জীবনের মূল্য কখনোই একটি সংখ্যা বা 'সফল/ব্যর্থ' তকমা দিয়ে মাপা যায় না। এখানে কোনো ডেমোগ্রাফিক পরিচয় কারো ভবিষ্যৎ নির্ধারণ করে না—প্রতিটি শাখা কেবল ভিন্ন সিদ্ধান্তের ভিন্ন অভিজ্ঞতা দেখায়।"
              : "We never reduce a life to a human-worth score or classify any timeline as a failure. No demographic attribute determines capability or destiny—each branch illuminates the unique trade-offs, memories, and quiet beauty of another fictional path."}
          </p>
          <p>
            {locale === "bn"
              ? "সব সিমুলেশন, আর্থিক ধারণা এবং আর্কিটাইপ সম্পূর্ণ কাল্পনিক গল্প বলার মাধ্যম; এগুলো বাস্তব জীবনের ভবিষ্যদ্বাণী নয়।"
              : "All ParallelLife scenarios, BDT financial lab assumptions, and narrative archetypes are purely fictional storytelling tools—never real predictions, medical/psychological assessments, or financial advice."}
          </p>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/app/create" className="btn-primary rounded-full px-6 py-3 text-sm font-semibold">
            {locale === "bn" ? "আপনার যাত্রা শুরু করুন" : "Start Your Journey"}
          </Link>
          <Link href="/explore" className="btn-gold-outline rounded-full px-6 py-3 text-sm font-medium">
            {locale === "bn" ? "গ্যালারি দেখুন" : "Explore Stories"}
          </Link>
        </div>
      </div>
    </div>
  );
}
