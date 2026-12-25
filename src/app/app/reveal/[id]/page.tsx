"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FastForward,
  Palette,
  RotateCcw,
  GitBranch,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { CinematicScenePlayer } from "@/components/cinema/CinematicScenePlayer";
import { CompositeLifeArtwork } from "@/components/cinema/CompositeLifeArtwork";
import {
  CURATED_SCENE_LIBRARY,
  pickCompositeRevealScenes,
  resolveSceneAsset,
} from "@/domain/scenes/catalog";
import { renderRecapToPngBlob } from "@/lib/recap-canvas";

interface RevealPayload {
  universeId: string;
  universeName: string;
  characterName: string;
  settlementType?: string;
  upbringingText?: string;
  childhoodDream?: string;
  alternateDesire?: string;
  inferredTags?: string[];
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
    illustrationKey?: string | null;
  }>;
  milestones: Array<{
    id: string;
    age: number;
    titleEn: string;
    titleBn: string;
    summaryEn: string;
    summaryBn: string;
  }>;
  relationships: Array<{
    id: string;
    name: string;
    role: string;
  }>;
  quote: string;
  futureLetter: string;
  reflection: string;
}

export default function FinalLifeRevealPage() {
  const params = useParams<{ id: string }>();
  const { locale } = useApp();
  const [reveal, setReveal] = useState<RevealPayload | null>(null);
  const [loading, setLoading] = useState(true);
  // 0..4 correspond to the 5-Scene Animated Final Reveal Sequence
  const [sceneIdx, setSceneIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/universes/${params.id}/reveal?locale=${locale}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) setReveal(json.data.reveal);
      })
      .finally(() => setLoading(false));
  }, [locale, params.id]);

  // Smooth auto-advance through Scenes 1..4 into Scene 5 (Final Poster), always skippable & replayable
  useEffect(() => {
    if (!autoPlay || !reveal || sceneIdx >= 4) return;
    const timer = setTimeout(() => {
      setSceneIdx((prev) => Math.min(4, prev + 1));
    }, 5200);
    return () => clearTimeout(timer);
  }, [autoPlay, reveal, sceneIdx]);

  if (loading || !reveal) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <p className="font-display text-3xl">
          {locale === "bn"
            ? "আপনার ফাইনাল লাইফ রিভিল সাজানো হচ্ছে..."
            : "Composing your Final Life Reveal..."}
        </p>
      </div>
    );
  }

  const compositeScenes = pickCompositeRevealScenes({
    settlementType: reveal.settlementType || "VILLAGE",
    tags: reveal.inferredTags || [],
    finalLocation: reveal.currentLocation,
  });

  const firstTurningPoint = reveal.turningPoints[0];
  const archTitle = reveal.archetype
    ? locale === "bn"
      ? reveal.archetype.titleBn
      : reveal.archetype.titleEn
    : null;

  const finalTitle =
    locale === "bn" ? "যে জীবনটা আমার হতে পারত" : "The Life I Could Have Lived";

  const handleQuickDownloadPoster = async () => {
    setDownloading(true);
    try {
      const { blob } = await renderRecapToPngBlob({
        templateSlug: "the-life-i-could-have-lived",
        dimension: "fb_portrait",
        locale,
        headline: finalTitle,
        quote: reveal.quote,
        displayName: reveal.characterName,
        universeName: reveal.universeName,
        origin: reveal.upbringingText || reveal.origin,
        currentAge: reveal.currentAge,
        currentLocation: reveal.currentLocation,
        archetypeTitle: archTitle,
        milestones: reveal.milestones.slice(0, 4).map((m) => ({
          age: m.age,
          title: locale === "bn" ? m.titleBn : m.titleEn,
        })),
        compositeArtPaths: compositeScenes.map((s) => s.imagePath),
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `parallellife-reveal-${reveal.universeId.slice(0, 8)}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 pb-28 sm:px-6">
      {/* Sequence Controls Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {[0, 1, 2, 3, 4].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setSceneIdx(idx);
              }}
              className="h-2 w-10 rounded-full transition-all sm:w-14"
              style={{
                backgroundColor: idx <= sceneIdx ? "var(--accent-gold)" : "var(--border-subtle)",
              }}
              aria-label={`Reveal scene ${idx + 1}`}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {sceneIdx < 4 ? (
            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setSceneIdx(4);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-medium"
              style={{ borderColor: "var(--border-subtle)" }}
              data-testid="skip-reveal-btn"
            >
              <FastForward className="h-3.5 w-3.5" />
              <span>{locale === "bn" ? "ফাইনাল পোস্টারে যান" : "Skip to Final Poster"}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSceneIdx(0);
                setAutoPlay(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-medium"
              style={{ borderColor: "var(--border-subtle)" }}
              data-testid="replay-reveal-btn"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{locale === "bn" ? "আবার দেখুন" : "Replay Ending"}</span>
            </button>
          )}
        </div>
      </div>

      {/* SCENE 1 — WHERE IT ALL BEGAN */}
      {sceneIdx === 0 && (
        <CinematicScenePlayer
          scene={compositeScenes[0]}
          alt="Where It All Began"
          ageLabel={locale === "bn" ? "দৃশ্য ১ / ৫" : "Scene 1 of 5"}
          locationLabel={reveal.upbringingText || reveal.origin}
          minHeightClass="min-h-[430px] sm:min-h-[500px]"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-200">
              {locale === "bn" ? "যেখান থেকে সব শুরু হয়েছিল" : "Where It All Began"}
            </p>
            <h1 className="font-display mt-2 text-3xl font-semibold text-white sm:text-5xl">
              {reveal.characterName}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-100/95 sm:text-lg">
              {locale === "bn"
                ? `${reveal.upbringingText || reveal.origin}-এর আলোয় বেড়ে ওঠা একটি মন, বুকে ছিল "${reveal.childhoodDream || "একটি স্বপ্ন"}"।`
                : `Growing up in ${reveal.upbringingText || reveal.origin}, carrying a quiet childhood dream: ${reveal.childhoodDream || "a life full of possibility"}.`}
            </p>
          </div>
        </CinematicScenePlayer>
      )}

      {/* SCENE 2 — THE DECISION THAT CHANGED THE STORY */}
      {sceneIdx === 1 && (
        <CinematicScenePlayer
          scene={resolveSceneAsset({
            illustrationKey: firstTurningPoint?.illustrationKey || compositeScenes[1].key,
          })}
          alt="The Decision That Changed the Story"
          ageLabel={locale === "bn" ? "দৃশ্য ২ / ৫" : "Scene 2 of 5"}
          locationLabel={
            firstTurningPoint
              ? locale === "bn"
                ? `বয়স ${firstTurningPoint.age}`
                : `Age ${firstTurningPoint.age}`
              : reveal.origin
          }
          minHeightClass="min-h-[430px] sm:min-h-[500px]"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-teal-300">
              {locale === "bn" ? "যে সিদ্ধান্তটি গল্প বদলে দিয়েছিল" : "The Decision That Changed the Story"}
            </p>
            <h1 className="font-display mt-2 text-3xl font-semibold text-white sm:text-5xl">
              {firstTurningPoint
                ? locale === "bn"
                  ? firstTurningPoint.eventTitleBn
                  : firstTurningPoint.eventTitleEn
                : reveal.universeName}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-100/95 sm:text-lg">
              {firstTurningPoint
                ? locale === "bn"
                  ? `“${firstTurningPoint.choiceLabelBn || firstTurningPoint.choiceLabelEn}”`
                  : `“${firstTurningPoint.choiceLabelEn}”`
                : reveal.reflection}
            </p>
          </div>
        </CinematicScenePlayer>
      )}

      {/* SCENE 3 — YOUR JOURNEY MONTAGE */}
      {sceneIdx === 2 && (
        <CinematicScenePlayer
          scene={CURATED_SCENE_LIBRARY["chapter-university"]}
          alt="Your Journey Montage"
          ageLabel={locale === "bn" ? "দৃশ্য ৩ / ৫" : "Scene 3 of 5"}
          locationLabel={`${reveal.decisionsCount} ${locale === "bn" ? "টি সিদ্ধান্ত" : "choices"}`}
          minHeightClass="min-h-[430px] sm:min-h-[500px]"
        >
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-200">
              {locale === "bn" ? "আপনার পথচলা" : "Your Journey"}
            </p>
            <h1 className="font-display mt-2 text-3xl font-semibold text-white sm:text-5xl">
              {locale === "bn" ? "অধ্যায় থেকে অধ্যায়ে" : "Across Seasons & Chapters"}
            </h1>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {(reveal.turningPoints.length > 0 ? reveal.turningPoints.slice(0, 4) : []).map((tp) => (
                <div
                  key={tp.id}
                  className="rounded-2xl border border-white/15 bg-black/50 p-3.5 text-xs text-slate-100 backdrop-blur-md"
                >
                  <span className="font-semibold text-amber-300">Age {tp.age}</span>
                  <p className="mt-1 font-medium">{locale === "bn" ? tp.eventTitleBn : tp.eventTitleEn}</p>
                </div>
              ))}
            </div>
          </div>
        </CinematicScenePlayer>
      )}

      {/* SCENE 4 — ANOTHER VERSION OF YOU */}
      {sceneIdx === 3 && (
        <CinematicScenePlayer
          scene={compositeScenes[2]}
          alt="Another Version of You"
          ageLabel={locale === "bn" ? "দৃশ্য ৪ / ৫" : "Scene 4 of 5"}
          locationLabel={reveal.currentLocation}
          minHeightClass="min-h-[430px] sm:min-h-[500px]"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-200">
              {locale === "bn" ? "আরেকজন আপনি" : "Another Version of You"}
            </p>
            <h1 className="font-display mt-2 text-3xl font-semibold text-white sm:text-5xl">
              {archTitle || reveal.universeName}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-100/95">
              {reveal.reflection}
            </p>
          </div>
        </CinematicScenePlayer>
      )}

      {/* SCENE 5 — FINAL PERSONALIZED COMPOSITE POSTER */}
      {sceneIdx === 4 && (
        <div className="space-y-6" data-testid="final-reveal-poster">
          <CompositeLifeArtwork
            scenes={compositeScenes}
            title={finalTitle}
            subtitle={`${reveal.characterName} • ${archTitle || reveal.universeName}`}
            quote={reveal.quote}
            fictionalBadge={
              locale === "bn" ? "কাল্পনিক সমান্তরাল জীবন" : "Fictional Parallel Life"
            }
          />

          {/* Story Reflection Details */}
          <div className="surface-card grid gap-6 rounded-3xl p-6 sm:p-8 md:grid-cols-12">
            <div className="space-y-4 md:col-span-7">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {archTitle && (
                  <span
                    className="rounded-full border px-3 py-1 font-semibold"
                    style={{ borderColor: "var(--border)", color: "var(--accent-gold)" }}
                  >
                    ✦ {archTitle}
                  </span>
                )}
                <span style={{ color: "var(--text-muted)" }}>
                  {reveal.upbringingText || reveal.origin} → {reveal.currentLocation}
                </span>
              </div>

              <h1 className="font-display text-3xl font-semibold">
                {reveal.characterName} — {reveal.universeName}
              </h1>

              <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                {reveal.reflection}
              </p>

              <div className="rounded-2xl border p-4 text-xs leading-relaxed" style={{ borderColor: "var(--border-subtle)" }}>
                <p className="font-semibold uppercase tracking-wider" style={{ color: "var(--accent-gold)" }}>
                  {locale === "bn" ? "সমান্তরাল আমির চিঠি" : "A Note From Your Parallel Self"}
                </p>
                <p className="mt-2 whitespace-pre-line opacity-90">{reveal.futureLetter}</p>
              </div>
            </div>

            <div className="flex flex-col justify-between space-y-4 md:col-span-5">
              <div className="space-y-2.5 rounded-2xl border p-4 text-xs" style={{ borderColor: "var(--border-subtle)" }}>
                <p className="font-semibold uppercase tracking-wider" style={{ color: "var(--accent-teal)" }}>
                  {locale === "bn" ? "গল্পের মূল অধ্যায়" : "Story Highlights"}
                </p>
                <p>
                  <strong>{locale === "bn" ? "শৈশব:" : "Origin:"}</strong>{" "}
                  {reveal.upbringingText || reveal.origin}
                </p>
                {reveal.childhoodDream && (
                  <p>
                    <strong>{locale === "bn" ? "শৈশবের স্বপ্ন:" : "Childhood Dream:"}</strong>{" "}
                    {reveal.childhoodDream}
                  </p>
                )}
                {firstTurningPoint && (
                  <p>
                    <strong>{locale === "bn" ? "বড় মোড়:" : "Turning Point:"}</strong> Age{" "}
                    {firstTurningPoint.age} —{" "}
                    {locale === "bn" ? firstTurningPoint.choiceLabelBn : firstTurningPoint.choiceLabelEn}
                  </p>
                )}
                <p>
                  <strong>{locale === "bn" ? "বর্তমান অবস্থান:" : "Horizon:"}</strong>{" "}
                  {reveal.currentLocation} (Age {reveal.currentAge})
                </p>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  disabled={downloading}
                  onClick={() => void handleQuickDownloadPoster()}
                  className="btn-primary inline-flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold"
                >
                  <Download className="h-4 w-4" />
                  <span>{downloading ? "Rendering Poster..." : locale === "bn" ? "পোস্টার PNG ডাউনলোড করুন" : "Download Poster PNG"}</span>
                </button>

                <Link
                  href={`/app/share-studio?universeId=${reveal.universeId}`}
                  className="btn-gold-outline inline-flex items-center justify-center gap-2 rounded-full py-3 text-sm font-medium"
                  data-testid="open-share-studio-btn"
                >
                  <Palette className="h-4 w-4" />
                  <span>{locale === "bn" ? "শেয়ার স্টুডিও ও ভিডিও এক্সপোর্ট" : "Customize & Share (Studio + Video)"}</span>
                </Link>

                <Link
                  href={`/app/story/${reveal.universeId}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full border py-2.5 text-xs font-medium"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <GitBranch className="h-3.5 w-3.5" style={{ color: "var(--accent-teal)" }} />
                  <span>{locale === "bn" ? "অন্য কোনো সিদ্ধান্ত চেষ্টা করুন" : "Return & Try Another Branch"}</span>
                </Link>
              </div>
            </div>
          </div>

          <p className="text-center text-xs" style={{ color: "var(--text-muted)" }}>
            {locale === "bn"
              ? "এটি একটি কাল্পনিক বিকল্প গল্প—আপনার বাস্তব জীবন কখনোই কোনো কাল্পনিক জীবনের চেয়ে কম নয়।"
              : "This is an imaginative fictional scenario—never a prediction, guarantee, or comparison against the worth of your real life."}
          </p>
        </div>
      )}

      {/* Prev / Next Sequence Buttons */}
      {sceneIdx < 4 && (
        <div className="mt-5 flex items-center justify-between">
          <button
            type="button"
            disabled={sceneIdx === 0}
            onClick={() => {
              setAutoPlay(false);
              setSceneIdx((i) => Math.max(0, i - 1));
            }}
            className="inline-flex items-center gap-1 rounded-full border px-4 py-2 text-xs disabled:opacity-40"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <ChevronLeft className="h-4 w-4" /> Prev
          </button>

          <button
            type="button"
            onClick={() => {
              setAutoPlay(false);
              setSceneIdx((i) => Math.min(4, i + 1));
            }}
            className="btn-primary inline-flex items-center gap-1.5 rounded-full px-6 py-2.5 text-xs font-semibold"
          >
            <span>{sceneIdx === 3 ? "Reveal Final Poster" : "Next Scene"}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
