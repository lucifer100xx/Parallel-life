"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, Download, Sparkles, Palette, EyeOff } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { LIFE_ARCHETYPES } from "@/domain/simulation/types";
import { renderRecapToPngBlob } from "@/lib/recap-canvas";

interface RevealPayload {
  universeId: string;
  universeName: string;
  characterName: string;
  origin: string;
  currentAge: number;
  currentYear: number;
  currentLocation: string;
  chaptersCompleted: number;
  decisionsCount: number;
  archetype: {
    key: string;
    titleEn: string;
    titleBn: string;
    taglineEn: string;
    taglineBn: string;
  } | null;
  turningPoints: Array<{
    id: string;
    age: number;
    eventTitleEn: string;
    eventTitleBn: string;
    choiceLabelEn: string | null;
    choiceLabelBn: string | null;
  }>;
  milestones: Array<{
    id: string;
    age: number;
    titleEn: string;
    titleBn: string;
    summaryEn: string;
    summaryBn: string;
  }>;
  quote: string;
  futureLetter: string;
  reflection: string;
}

export default function LifeRevealPage() {
  const params = useParams<{ id: string }>();
  const { locale } = useApp();
  const [reveal, setReveal] = useState<RevealPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"reveal" | "wrapped">("reveal");
  const [slideIdx, setSlideIdx] = useState(0);
  const [customTitle, setCustomTitle] = useState("");
  const [hideArch, setHideArch] = useState(false);
  const [downloadingSlide, setDownloadingSlide] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/universes/${params.id}/reveal?locale=${locale}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) {
          setReveal(json.data.reveal);
          setHideArch(!json.data.reveal.archetype);
        }
      })
      .finally(() => setLoading(false));
  }, [locale, params.id]);

  const updateArchetypePreference = async (title: string | null, hidden: boolean) => {
    setHideArch(hidden);
    await fetch(`/api/universes/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customArchetypeTitle: title,
        hideArchetype: hidden,
      }),
    });
  };

  if (loading || !reveal) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="font-display text-3xl">
          {locale === "bn" ? "আপনার লাইফ রিভিল তৈরি হচ্ছে..." : "Curating your cinematic Life Reveal..."}
        </p>
      </div>
    );
  }

  const archTitle = hideArch
    ? null
    : customTitle ||
      (reveal.archetype ? (locale === "bn" ? reveal.archetype.titleBn : reveal.archetype.titleEn) : null);

  const wrappedSlides = [
    {
      label: locale === "bn" ? "অধ্যায় ১ — আপনার শুরু" : "01 — Your Beginning",
      headline: locale === "bn" ? `${reveal.origin} থেকে যাত্রা শুরু` : `Where It All Began: ${reveal.origin}`,
      body:
        locale === "bn"
          ? `${reveal.characterName}-এর "${reveal.universeName}" মহাবিশ্বের প্রতিটি গল্প শুরু হয়েছিল শিকড়ের এই ঠিকানায়।`
          : `${reveal.characterName}'s fictional journey in "${reveal.universeName}" first opened in ${reveal.origin}.`,
      templateSlug: "a-different-beginning",
    },
    {
      label: locale === "bn" ? "অধ্যায় ২ — সবচেয়ে বড় সিদ্ধান্ত" : "02 — Your Most Significant Decision",
      headline: reveal.turningPoints[0]
        ? locale === "bn"
          ? reveal.turningPoints[0].eventTitleBn
          : reveal.turningPoints[0].eventTitleEn
        : locale === "bn"
        ? "একটি নীরব সন্ধিক্ষণ"
        : "A Quiet Turning Point",
      body: reveal.turningPoints[0]
        ? `${locale === "bn" ? `বয়স ${reveal.turningPoints[0].age}: ` : `Age ${reveal.turningPoints[0].age}: `}${
            locale === "bn" ? reveal.turningPoints[0].choiceLabelBn || "" : reveal.turningPoints[0].choiceLabelEn || ""
          }`
        : reveal.reflection,
      templateSlug: "my-first-turning-point",
    },
    {
      label: locale === "bn" ? "অধ্যায় ৩ — অপ্রত্যাশিত সুযোগ" : "03 — Your Unexpected Opportunity",
      headline: reveal.milestones[0]
        ? locale === "bn"
          ? reveal.milestones[0].titleBn
          : reveal.milestones[0].titleEn
        : locale === "bn"
        ? "অজানা দিগন্তের ডাক"
        : "An Unexpected Doorway",
      body: reveal.milestones[0]
        ? locale === "bn"
          ? reveal.milestones[0].summaryBn
          : reveal.milestones[0].summaryEn
        : reveal.quote,
      templateSlug: "the-dream-i-followed",
    },
    {
      label: locale === "bn" ? "অধ্যায় ৪ — জীবনের অধ্যায়সমূহ" : "04 — Your Major Life Chapters",
      headline:
        locale === "bn"
          ? `${reveal.chaptersCompleted}টি অধ্যায় ও ${reveal.decisionsCount}টি সিদ্ধান্ত`
          : `${reveal.chaptersCompleted} Chapters & ${reveal.decisionsCount} Choices`,
      body:
        locale === "bn"
          ? `বয়স ${reveal.currentAge} (${reveal.currentYear}) সালে পৌঁছে আপনার বর্তমান ঠিকানা ${reveal.currentLocation}।`
          : `Arriving at age ${reveal.currentAge} (${reveal.currentYear}) in ${reveal.currentLocation}.`,
      templateSlug: "my-life-in-five-chapters",
    },
    {
      label: locale === "bn" ? "অধ্যায় ৫ — সমান্তরাল পথচলা" : "05 — Your Alternative Life Journey",
      headline: reveal.universeName,
      body: reveal.reflection,
      templateSlug: "my-parallel-life",
    },
    {
      label: locale === "bn" ? "অধ্যায় ৬ — কাল্পনিক আর্কিটাইপ" : "06 — Your Fictional Story Archetype",
      headline: archTitle || (locale === "bn" ? "স্বতন্ত্র পথিক" : "Unwritten Traveler"),
      body:
        reveal.archetype
          ? locale === "bn"
            ? reveal.archetype.taglineBn
            : reveal.archetype.taglineEn
          : locale === "bn"
          ? "আপনার গল্প কোনো ছকে বাঁধা নয়।"
          : "Your story belongs to no single label.",
      templateSlug: "another-universe-another-me",
    },
    {
      label: locale === "bn" ? "অধ্যায় ৭ — চূড়ান্ত প্রতিফলন" : "07 — Your Final Reflection",
      headline: locale === "bn" ? "একটি জীবন। অসংখ্য সম্ভাবনা।" : "One life. Infinite possibilities.",
      body: reveal.quote,
      templateSlug: "my-legacy",
    },
  ];

  const activeSlide = wrappedSlides[slideIdx] ?? wrappedSlides[0];

  const handleDownloadSlide = async () => {
    setDownloadingSlide(true);
    try {
      const { blob } = await renderRecapToPngBlob({
        templateSlug: activeSlide.templateSlug,
        dimension: "ig_story",
        locale,
        headline: activeSlide.headline,
        quote: activeSlide.body,
        displayName: reveal.characterName,
        universeName: reveal.universeName,
        origin: reveal.origin,
        currentAge: reveal.currentAge,
        currentLocation: reveal.currentLocation,
        archetypeTitle: archTitle,
        milestones: reveal.milestones.map((m) => ({
          age: m.age,
          title: locale === "bn" ? m.titleBn : m.titleEn,
        })),
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `parallellife-wrapped-slide-${slideIdx + 1}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingSlide(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 pb-24 sm:px-6 lg:pb-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode("reveal")}
            className="rounded-full border px-5 py-2 text-xs font-semibold"
            style={{
              borderColor: mode === "reveal" ? "var(--accent-gold)" : "var(--border-subtle)",
              backgroundColor: mode === "reveal" ? "rgba(139,92,246,0.22)" : "transparent",
            }}
          >
            {locale === "bn" ? "সিনেমাটিক লাইফ রিভিল" : "Cinematic Life Reveal"}
          </button>
          <button
            type="button"
            onClick={() => setMode("wrapped")}
            className="rounded-full border px-5 py-2 text-xs font-semibold"
            style={{
              borderColor: mode === "wrapped" ? "var(--accent-gold)" : "var(--border-subtle)",
              backgroundColor: mode === "wrapped" ? "rgba(139,92,246,0.22)" : "transparent",
            }}
            data-testid="wrapped-tab-btn"
          >
            {locale === "bn" ? "লাইফ র‍্যাপড (৭ স্লাইড)" : "Life Wrapped (7 Slides)"}
          </button>
        </div>

        <Link
          href={`/app/share-studio?universeId=${reveal.universeId}`}
          className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold"
          data-testid="open-share-studio-btn"
        >
          <Palette className="h-4 w-4" />
          <span>{locale === "bn" ? "শেয়ার স্টুডিওতে কাস্টমাইজ করুন (২০ টেমপ্লেট)" : "Customize in Share Studio (20 Templates)"}</span>
        </Link>
      </div>

      {mode === "reveal" ? (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="surface-gold-border mt-6 overflow-hidden rounded-3xl"
        >
          <div className="relative h-64 w-full sm:h-80">
            <img
              src="/images/art/hero-crossroads.jpg"
              alt="ParallelLife Reveal Cover"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141322] via-[#141322]/45 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              {archTitle && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-black/50 px-3.5 py-1 text-xs font-semibold text-amber-200">
                  <Sparkles className="h-3.5 w-3.5" /> {archTitle}
                </span>
              )}
              <h1 className="font-display mt-3 text-3xl font-semibold text-white sm:text-5xl">
                {reveal.characterName} — {reveal.universeName}
              </h1>
              <p className="mt-1 text-sm text-slate-200">
                {reveal.origin} → {reveal.currentLocation} •{" "}
                {locale === "bn"
                  ? `বয়স ${reveal.currentAge} (${reveal.currentYear})`
                  : `Age ${reveal.currentAge} (${reveal.currentYear})`}
              </p>
            </div>
          </div>

          <div className="space-y-8 p-6 sm:p-10">
            <blockquote
              className="rounded-2xl border p-6 text-lg italic leading-relaxed"
              style={{ borderColor: "var(--border)", backgroundColor: "rgba(139,92,246,0.1)" }}
            >
              {reveal.quote}
            </blockquote>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="surface-card rounded-2xl p-4 text-center">
                <p className="font-display text-3xl font-bold" style={{ color: "var(--accent-gold)" }}>
                  {reveal.chaptersCompleted}
                </p>
                <p className="text-xs opacity-75">{locale === "bn" ? "অধ্যায় অতিক্রান্ত" : "Chapters Explored"}</p>
              </div>
              <div className="surface-card rounded-2xl p-4 text-center">
                <p className="font-display text-3xl font-bold" style={{ color: "var(--accent-teal)" }}>
                  {reveal.decisionsCount}
                </p>
                <p className="text-xs opacity-75">{locale === "bn" ? "সিদ্ধান্ত গৃহীত" : "Decisions Made"}</p>
              </div>
              <div className="surface-card rounded-2xl p-4 text-center">
                <p className="font-display text-3xl font-bold" style={{ color: "var(--accent-primary)" }}>
                  {reveal.milestones.length}
                </p>
                <p className="text-xs opacity-75">{locale === "bn" ? "উল্লেখযোগ্য মাইলফলক" : "Key Milestones"}</p>
              </div>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
                {locale === "bn" ? "গল্পের সারসংক্ষেপ" : "Narrative Reflection"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed sm:text-base" style={{ color: "var(--text-muted)" }}>
                {reveal.reflection}
              </p>
            </div>

            {/* Optional Archetype Customization */}
            <div className="rounded-2xl border p-5" style={{ borderColor: "var(--border-subtle)" }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">
                    {locale === "bn" ? "ঐচ্ছিক কাল্পনিক আর্কিটাইপ (ব্যক্তিত্ব পরীক্ষা নয়)" : "Optional Fictional Archetype (Not a Personality Diagnosis)"}
                  </h3>
                  <p className="text-xs opacity-75">
                    {locale === "bn" ? "আপনি চাইলে অন্য শিরোনাম বেছে নিতে বা লুকিয়ে রাখতে পারেন।" : "Choose another narrative title or hide it anytime."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void updateArchetypePreference(null, !hideArch)}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>{hideArch ? "Show Archetype" : "Hide Archetype"}</span>
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {LIFE_ARCHETYPES.map((a) => (
                  <button
                    key={a.key}
                    type="button"
                    onClick={() => {
                      const nextTitle = locale === "bn" ? a.titleBn : a.titleEn;
                      setCustomTitle(nextTitle);
                      void updateArchetypePreference(nextTitle, false);
                    }}
                    className="rounded-full border px-3 py-1 text-[11px]"
                    style={{
                      borderColor: archTitle === (locale === "bn" ? a.titleBn : a.titleEn) ? "var(--accent-gold)" : "var(--border-subtle)",
                    }}
                  >
                    {locale === "bn" ? a.titleBn : a.titleEn}
                  </button>
                ))}
              </div>
            </div>

            {/* Future Letter */}
            <div className="rounded-2xl border p-6" style={{ borderColor: "var(--border)", backgroundColor: "rgba(245,196,120,0.06)" }}>
              <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
                {locale === "bn" ? "ভবিষ্যতের আমির চিঠি" : "Letter From My Future Self"}
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{reveal.futureLetter}</p>
            </div>
          </div>
        </motion.div>
      ) : (
        /* ANIMATED LIFE WRAPPED */
        <div className="mt-6">
          <div className="surface-gold-border relative overflow-hidden rounded-3xl p-8 text-center sm:p-14">
            <div className="mb-6 flex justify-center gap-1.5">
              {wrappedSlides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  className="h-1.5 w-10 rounded-full transition-colors"
                  style={{
                    backgroundColor: idx <= slideIdx ? "var(--accent-gold)" : "var(--border-subtle)",
                  }}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={slideIdx}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.3 }}
                className="mx-auto max-w-2xl py-6"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-teal)" }}>
                  {activeSlide.label}
                </p>
                <h2 className="font-display mt-4 text-3xl font-semibold sm:text-5xl">
                  {activeSlide.headline}
                </h2>
                <p className="mt-5 text-base leading-relaxed sm:text-lg" style={{ color: "var(--text-muted)" }}>
                  {activeSlide.body}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={slideIdx === 0}
                onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-full border px-4 py-2 text-xs disabled:opacity-40"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <ChevronLeft className="h-4 w-4" /> Prev
              </button>
              <button
                type="button"
                onClick={() => void handleDownloadSlide()}
                disabled={downloadingSlide}
                className="btn-gold-outline inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-medium"
              >
                <Download className="h-4 w-4" />
                <span>{downloadingSlide ? "Rendering..." : "Download Slide PNG (1080×1920)"}</span>
              </button>
              <button
                type="button"
                disabled={slideIdx === wrappedSlides.length - 1}
                onClick={() => setSlideIdx((i) => Math.min(wrappedSlides.length - 1, i + 1))}
                className="btn-primary inline-flex items-center gap-1 rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-40"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
