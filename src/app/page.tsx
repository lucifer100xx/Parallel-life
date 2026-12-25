"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, Film, Shuffle, Sparkles, History } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { UI_COPY } from "@/lib/i18n";
import { AnimeScenePlayer } from "@/components/cinema/CinematicScenePlayer";
import { CURATED_SCENE_LIBRARY } from "@/domain/scenes/catalog";
import {
  FLASHBACK_MEMORIES,
  JOURNEY_LENGTHS,
  TRENDING_SCENARIOS,
  getDailyWhatIfScenario,
  getSurpriseScenario,
  type JourneyLengthKey,
} from "@/domain/scenarios/catalog";

export default function LandingPage() {
  const { locale, auth, ensureGuestSession, refreshAuth } = useApp();
  const router = useRouter();
  const copy = UI_COPY[locale];

  const [journeyLength, setJourneyLength] = useState<JourneyLengthKey>("full");
  const [startingId, setStartingId] = useState<string | null>(null);
  const dailyScenario = getDailyWhatIfScenario();

  const handleStartIntro = async (mode: "REWRITE_PAST" | "SIMULATE_FUTURE" | "NEW_LIFE") => {
    setStartingId(mode);
    await ensureGuestSession();
    router.push(`/app/create?mode=${mode}&length=${journeyLength}`);
  };

  const handleQuickLaunchScenario = async (scenarioId: string) => {
    setStartingId(scenarioId);
    try {
      const res = await fetch("/api/scenarios/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioId,
          journeyLength,
          storyOutputLanguage: locale === "bn" ? "bn" : "en",
        }),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        await refreshAuth();
        router.push(`/app/story/${json.data.universe.id}`);
      } else {
        router.push(`/app/create?length=${journeyLength}`);
      }
    } catch {
      router.push(`/app/create?length=${journeyLength}`);
    } finally {
      setStartingId(null);
    }
  };

  return (
    <div className="relative pb-24 md:pb-10">
      {/* CINEMATIC ANIME SPLIT-WORLD HERO */}
      <section className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:pt-10">
        <AnimeScenePlayer
          scene={CURATED_SCENE_LIBRARY["hero-crossroads"]}
          alt={
            locale === "bn"
              ? "বাংলাদেশের গ্রাম ও আধুনিক ঢাকা শহরের সমান্তরাল পথের অ্যানিমে দৃশ্য"
              : "A young Bangladeshi traveler standing between a golden village sunset and twilight modern Dhaka skyline"
          }
          minHeightClass="min-h-[470px] sm:min-h-[540px]"
        >
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-amber-200/95">
              {copy.tagline}
            </p>
            <h1 className="font-display mt-3 text-4xl font-semibold leading-tight text-white sm:text-6xl">
              {locale === "en" ? (
                <>
                  What if you chose{" "}
                  <span className="italic" style={{ color: "#F2C879" }}>
                    differently?
                  </span>
                </>
              ) : (
                <>
                  জীবনটা{" "}
                  <span className="italic" style={{ color: "#F2C879" }}>
                    অন্য পথে
                  </span>{" "}
                  গেলে কেমন হতো?
                </>
              )}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-200/95 sm:text-base">
              {locale === "bn"
                ? "আপনার জীবন—একটি ইন্টারেক্টিভ অ্যানিমে চলচ্চিত্রের মতো। বাংলা, English বা Banglish-এ নিজের সিদ্ধান্তেই বদলে যাবে প্রতিটি অধ্যায়।"
                : "Your life, reimagined as an interactive anime movie. Speak in Bengali, English, or Banglish—every choice transforms the story."}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={Boolean(startingId)}
                onClick={() => void handleStartIntro("REWRITE_PAST")}
                className="btn-primary inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold shadow-xl sm:text-base"
                data-testid="hero-primary-cta"
              >
                <Film className="h-4 w-4" />
                <span>{locale === "bn" ? "আমার সমান্তরাল জীবন দেখুন" : "Explore My Parallel Life"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                disabled={Boolean(startingId)}
                onClick={() => void handleStartIntro("NEW_LIFE")}
                className="btn-gold-outline inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium text-white"
                data-testid="hero-newlife-cta"
              >
                <span>{locale === "bn" ? "নতুন জীবন শুরু করুন" : "Start a New Life"}</span>
              </button>

              {auth.universeCount > 0 && (
                <Link
                  href="/app/universes"
                  className="inline-flex items-center gap-2 rounded-full border border-[#7292CE]/60 bg-[#10111D]/70 px-5 py-3.5 text-sm font-medium text-slate-100 hover:bg-[#211A35]"
                >
                  <span>{locale === "bn" ? "আমার যাত্রা চালিয়ে যান" : "Continue My Journey"}</span>
                </Link>
              )}
            </div>
          </div>
        </AnimeScenePlayer>

        <p className="mt-4 text-center text-xs" style={{ color: "var(--text-muted)" }}>
          {copy.disclaimerShort}
        </p>
      </section>

      {/* THREE JOURNEY MODES + LENGTH SELECTOR */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#7292CE" }}>
              {locale === "bn" ? "যাত্রার ধরন ও দৈর্ঘ্য" : "Journey Mode & Length"}
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold sm:text-4xl">
              {locale === "bn" ? "আপনার গল্পের শুরু বেছে নিন" : "Choose your starting path"}
            </h2>
          </div>

          {/* Quick / Full / Deep Length Picker */}
          <div className="flex flex-wrap items-center gap-2 rounded-full border p-1" style={{ borderColor: "var(--border-subtle)" }}>
            {(["quick", "full", "deep"] as JourneyLengthKey[]).map((key) => {
              const meta = JOURNEY_LENGTHS[key];
              const active = journeyLength === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setJourneyLength(key)}
                  className="rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: active ? "rgba(139,92,246,0.28)" : "transparent",
                    color: active ? "#F2C879" : "var(--text-muted)",
                  }}
                >
                  {locale === "bn" ? meta.labelBn : `${meta.beats} choices (${meta.minutesEn})`}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              mode: "REWRITE_PAST" as const,
              img: "/images/art/mode-memories.jpg",
              titleEn: "Rewrite My Past",
              titleBn: "অতীত নতুন করে লিখি",
              descEn: "Change an earlier turning point—village school, coding, subject choice, or a childhood dream.",
              descBn: "শৈশব বা ছাত্রজীবনের কোনো এক সিদ্ধান্ত বদলে ভিন্ন গল্প দেখুন।",
            },
            {
              mode: "SIMULATE_FUTURE" as const,
              img: "/images/art/chapter-career.jpg",
              titleEn: "Explore My Future",
              titleBn: "ভবিষ্যতের সম্ভাবনা দেখি",
              descEn: "Step forward from today into fictional decades of career, love, travel, and family.",
              descBn: "বর্তমান অবস্থান থেকে আগামী বছরগুলোর কাল্পনিক সম্ভাবনা দেখুন।",
            },
            {
              mode: "NEW_LIFE" as const,
              img: "/images/art/mode-abroad.jpg",
              titleEn: "Start a New Life",
              titleBn: "নতুন জীবন শুরু করি",
              descEn: "Create a brand-new original anime Bangladeshi character and live from childhood to legacy.",
              descBn: "নতুন কাল্পনিক চরিত্র নিয়ে শৈশব থেকে অবসর পর্যন্ত খেলুন।",
            },
          ].map((m) => (
            <button
              key={m.mode}
              type="button"
              onClick={() => void handleStartIntro(m.mode)}
              className="surface-gold-border group flex flex-col overflow-hidden rounded-3xl text-left transition-transform hover:-translate-y-1"
            >
              <div className="relative h-44 w-full overflow-hidden">
                <img
                  src={m.img}
                  alt={locale === "bn" ? m.titleBn : m.titleEn}
                  className="anime-art-grade h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#10111D]/95 via-[#10111D]/30 to-transparent" />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-display text-2xl font-semibold">
                    {locale === "bn" ? m.titleBn : m.titleEn}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {locale === "bn" ? m.descBn : m.descEn}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold" style={{ color: "#F2C879" }}>
                  <span>{locale === "bn" ? "শুরু করুন" : "Begin"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 10 TRENDING "WHAT IF" SCENARIOS (1-Click Launch!) */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#F2C879" }}>
              {locale === "bn" ? "জনপ্রিয় 'যদি এমন হতো?' দৃশ্যকল্প" : "Trending What If Scenarios"}
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold sm:text-4xl">
              {locale === "bn" ? "যেকোনো একটি গল্পে সরাসরি প্রবেশ করুন" : "Jump straight into a story—no long form needed"}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={Boolean(startingId)}
              onClick={() => void handleQuickLaunchScenario(dailyScenario.id)}
              className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium"
              style={{ borderColor: "var(--border)", color: "#F2C879" }}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{locale === "bn" ? "আজকের বিশেষ গল্প" : "Daily What If"}</span>
            </button>
            <button
              type="button"
              disabled={Boolean(startingId)}
              onClick={() => void handleQuickLaunchScenario(getSurpriseScenario().id)}
              className="btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
              data-testid="surprise-me-btn"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>{locale === "bn" ? "সারপ্রাইজ মি" : "Surprise Me"}</span>
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {TRENDING_SCENARIOS.map((sc, idx) => {
            const art = CURATED_SCENE_LIBRARY[sc.sceneKey] || CURATED_SCENE_LIBRARY["hero-crossroads"];
            const busy = startingId === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                disabled={Boolean(startingId)}
                onClick={() => void handleQuickLaunchScenario(sc.id)}
                className="surface-card group flex flex-col overflow-hidden rounded-2xl text-left transition-all hover:-translate-y-1 hover:border-[#F2C879]/50"
                data-testid={`trending-scenario-${idx}`}
              >
                <div className="relative h-28 w-full overflow-hidden">
                  <img
                    src={art.imagePath}
                    alt={locale === "bn" ? sc.titleBn : sc.titleEn}
                    className="anime-art-grade h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#10111D]/90 to-transparent" />
                  <span
                    className="absolute bottom-2 left-2.5 rounded-full bg-black/55 px-2 py-0.5 text-[10px] uppercase tracking-wider backdrop-blur-sm"
                    style={{ color: sc.accentColor }}
                  >
                    {sc.edition}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <h3 className="font-display text-base font-semibold leading-snug">
                    {locale === "bn" ? sc.titleBn : sc.titleEn}
                  </h3>
                  <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium" style={{ color: "#7292CE" }}>
                    <Sparkles className="h-3 w-3" />
                    <span>{busy ? "Opening..." : locale === "bn" ? "সরাসরি খেলুন" : "Play Now"}</span>
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* FLASHBACK MODE — NOSTALGIA EDITION */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="surface-gold-border rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest" style={{ color: "#F2C879" }}>
                <History className="h-3.5 w-3.5" />
                <span>{locale === "bn" ? "ফ্ল্যাশব্যাক মোড — নস্টালজিয়া এডিশন" : "Flashback Mode — Nostalgia Edition"}</span>
              </p>
              <h2 className="font-display mt-1 text-2xl font-semibold sm:text-3xl">
                {locale === "bn" ? "শৈশবের সেই সোনালি দিনগুলোতে ফিরে যান" : "Revisit a Bangladeshi childhood memory"}
              </h2>
            </div>
            <Link href="/explore" className="text-xs font-medium hover:underline" style={{ color: "#7292CE" }}>
              {locale === "bn" ? "অন্যান্য গল্প দেখুন →" : "Explore community endings →"}
            </Link>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {FLASHBACK_MEMORIES.map((mem) => {
              const art = CURATED_SCENE_LIBRARY[mem.sceneKey] || CURATED_SCENE_LIBRARY["chapter-childhood"];
              return (
                <button
                  key={mem.id}
                  type="button"
                  onClick={() => void handleQuickLaunchScenario("return-to-childhood")}
                  className="group overflow-hidden rounded-2xl border bg-[#10111D]/50 text-left transition-colors hover:border-[#F2C879]/60"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <img
                    src={art.imagePath}
                    alt={locale === "bn" ? mem.titleBn : mem.titleEn}
                    className="anime-art-grade h-24 w-full object-cover"
                  />
                  <div className="p-3">
                    <p className="text-xs font-semibold">{locale === "bn" ? mem.titleBn : mem.titleEn}</p>
                    <p className="mt-1 line-clamp-2 text-[11px] opacity-75">
                      {locale === "bn" ? mem.memoryBn : mem.memoryEn}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
