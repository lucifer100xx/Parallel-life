"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Copy, Download, Film, Globe, Share2, Sparkles } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { RECAP_TEMPLATES } from "@/domain/recap/templates";
import { ILLUSTRATION_PATHS } from "@/domain/events/schema";
import {
  EXPORT_DIMENSIONS,
  renderAnimatedRecapWebmBlob,
  renderRecapToPngBlob,
  type ExportDimensionKey,
} from "@/lib/recap-canvas";

interface UniverseOpt {
  id: string;
  name: string;
  currentAge: number;
  currentLocation: string;
  character: { name: string };
}

interface RevealDetails {
  universeId: string;
  universeName: string;
  characterName: string;
  origin: string;
  currentAge: number;
  currentLocation: string;
  archetype: { titleEn: string; titleBn: string } | null;
  milestones: Array<{ id: string; age: number; titleEn: string; titleBn: string }>;
  quote: string;
  reflection: string;
}

function ShareStudioInner() {
  const { locale } = useApp();
  const searchParams = useSearchParams();
  const preselectedUniverseId = searchParams.get("universeId");

  const [universes, setUniverses] = useState<UniverseOpt[]>([]);
  const [selectedUniverseId, setSelectedUniverseId] = useState<string>(preselectedUniverseId || "");
  const [reveal, setReveal] = useState<RevealDetails | null>(null);

  const [templateSlug, setTemplateSlug] = useState(RECAP_TEMPLATES[0].slug);
  const [cardLocale, setCardLocale] = useState<"en" | "bn">(locale);
  const [dimension, setDimension] = useState<ExportDimensionKey>("ig_story");
  const [headline, setHeadline] = useState("The Life I Could Have Lived");
  const [quote, setQuote] = useState("Every quiet crossroads held another universe.");
  const [customAccent, setCustomAccent] = useState("");
  const [fontStyle, setFontStyle] = useState<"serif" | "sans">("serif");
  const [hideName, setHideName] = useState(false);
  const [anonymousMode, setAnonymousMode] = useState(false);
  const [hidePrivateDetails, setHidePrivateDetails] = useState(true);
  const [selectedMilestones, setSelectedMilestones] = useState<string[]>([]);
  const [portraitPreview, setPortraitPreview] = useState<string | null>(null);

  const [downloading, setDownloading] = useState(false);
  const [exportingVideo, setExportingVideo] = useState(false);
  const [videoFallbackNote, setVideoFallbackNote] = useState<string | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [publishConsent, setPublishConsent] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);
  const [publishCategory, setPublishCategory] = useState("alternate_life");

  useEffect(() => {
    fetch("/api/universes", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) {
          const list = json.data.universes || [];
          setUniverses(list);
          if (!selectedUniverseId && list[0]) {
            setSelectedUniverseId(list[0].id);
          }
        }
      });
  }, [selectedUniverseId]);

  useEffect(() => {
    if (!selectedUniverseId) return;
    fetch(`/api/universes/${selectedUniverseId}/reveal?locale=${cardLocale}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) {
          const r: RevealDetails = json.data.reveal;
          setReveal(r);
          const tpl = RECAP_TEMPLATES.find((t) => t.slug === templateSlug) ?? RECAP_TEMPLATES[0];
          setHeadline(cardLocale === "bn" ? tpl.nameBn : tpl.nameEn);
          setQuote(r.quote);
          setSelectedMilestones(r.milestones.slice(0, 4).map((m) => m.id));
        }
      });
  }, [cardLocale, selectedUniverseId, templateSlug]);

  const activeTemplate =
    RECAP_TEMPLATES.find((t) => t.slug === templateSlug) ?? RECAP_TEMPLATES[0];

  const effectiveDisplayName =
    anonymousMode || hideName
      ? cardLocale === "bn"
        ? "একজন সমান্তরাল পথিক"
        : "A Parallel Traveler"
      : reveal?.characterName || "Parallel Traveler";

  const visibleMilestones = (reveal?.milestones || [])
    .filter((m) => selectedMilestones.includes(m.id))
    .map((m) => ({ age: m.age, title: cardLocale === "bn" ? m.titleBn : m.titleEn }));

  const handleDownloadPng = async (targetDim: ExportDimensionKey = dimension) => {
    setDownloading(true);
    try {
      const { blob, width, height } = await renderRecapToPngBlob({
        templateSlug,
        dimension: targetDim,
        locale: cardLocale,
        headline,
        quote,
        displayName: effectiveDisplayName,
        universeName: reveal?.universeName || "Parallel Universe",
        origin: hidePrivateDetails ? (cardLocale === "bn" ? "বাংলাদেশ" : "Bangladesh") : reveal?.origin || "Bangladesh",
        currentAge: reveal?.currentAge ?? 25,
        currentLocation: hidePrivateDetails
          ? cardLocale === "bn"
            ? "সমান্তরাল দিগন্ত"
            : "Parallel Horizon"
          : reveal?.currentLocation || "Dhaka, Bangladesh",
        archetypeTitle: reveal?.archetype
          ? cardLocale === "bn"
            ? reveal.archetype.titleBn
            : reveal.archetype.titleEn
          : null,
        milestones: visibleMilestones,
        customAccent: customAccent || undefined,
        fontStyle,
        portraitUrl: portraitPreview,
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `parallellife-${templateSlug}-${width}x${height}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadVideo = async () => {
    setExportingVideo(true);
    setVideoFallbackNote(null);
    try {
      const video = await renderAnimatedRecapWebmBlob({
        templateSlug,
        dimension,
        locale: cardLocale,
        headline,
        quote,
        displayName: effectiveDisplayName,
        universeName: reveal?.universeName || "Parallel Universe",
        origin: hidePrivateDetails ? (cardLocale === "bn" ? "বাংলাদেশ" : "Bangladesh") : reveal?.origin || "Bangladesh",
        currentAge: reveal?.currentAge ?? 25,
        currentLocation: hidePrivateDetails
          ? cardLocale === "bn"
            ? "সমান্তরাল দিগন্ত"
            : "Parallel Horizon"
          : reveal?.currentLocation || "Dhaka, Bangladesh",
        archetypeTitle: reveal?.archetype
          ? cardLocale === "bn"
            ? reveal.archetype.titleBn
            : reveal.archetype.titleEn
          : null,
        milestones: visibleMilestones,
        customAccent: customAccent || undefined,
        fontStyle,
        portraitUrl: portraitPreview,
      });

      if (!video) {
        setVideoFallbackNote(
          "Your browser does not support in-browser WebM video encoding—use Download PNG above for crisp static posters."
        );
        return;
      }

      const url = URL.createObjectURL(video.blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `parallellife-${templateSlug}-animated.webm`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExportingVideo(false);
    }
  };

  const handleCopyCaption = async () => {
    const caption =
      cardLocale === "bn"
        ? `${headline}\n${quote}\n\nParallelLife — একটি জীবন। অসংখ্য সম্ভাবনা। (কাল্পনিক সিমুলেশন)`
        : `${headline}\n${quote}\n\nExplored on ParallelLife — One life. Infinite possibilities. (Fictional Simulation)`;
    await navigator.clipboard.writeText(caption);
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 2000);
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share({
          title: headline,
          text: quote,
          url: publishedUrl || window.location.origin,
        });
      } catch {
        // User dismissed native share dialog
      }
    }
  };

  const handlePublishPublic = async () => {
    if (!selectedUniverseId || !publishConsent) return;
    setPublishing(true);
    try {
      // 1. Save Recap record
      const recapRes = await fetch("/api/recaps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          universeId: selectedUniverseId,
          templateSlug,
          headline,
          quote,
          archetypeTitle: reveal?.archetype
            ? cardLocale === "bn"
              ? reveal.archetype.titleBn
              : reveal.archetype.titleEn
            : null,
          hideName,
          anonymousMode,
          hidePrivateDetails,
          locale: cardLocale,
          themeStyle: activeTemplate.styleCategory,
          selectedMilestoneIds: selectedMilestones,
          snapshotData: { reflection: reveal?.reflection || quote },
        }),
      });
      const recapJson = await recapRes.json();
      if (!recapJson.ok) return;

      // 2. Explicitly publish sanitized PublicShare
      const shareRes = await fetch("/api/shares", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recapId: recapJson.data.recap.id,
          category: publishCategory,
          confirmedPublicConsent: true,
        }),
      });
      const shareJson = await shareRes.json();
      if (shareJson.ok) {
        setPublishedUrl(`${window.location.origin}/share/${shareJson.data.share.publicSlug}`);
      }
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 lg:pb-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
            {locale === "bn" ? "২০টি মৌলিক টেমপ্লেট" : "20 Original Templates • Exact-Pixel PNG Export"}
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold sm:text-5xl">
            {locale === "bn" ? "শেয়ার স্টুডিও" : "ParallelLife Share Studio"}
          </h1>
        </div>
        <Link href="/app/shared" className="btn-gold-outline rounded-full px-5 py-2.5 text-xs font-medium">
          {locale === "bn" ? "আমার প্রকাশিত লিংকসমূহ" : "Manage My Shared Stories"}
        </Link>
      </div>

      {/* 20-Template Selector Strip */}
      <div className="mt-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
          {locale === "bn" ? "২০টি টেমপ্লেট থেকে বেছে নিন" : "Select Template (20 Original Concepts)"}
        </p>
        <div className="flex gap-2.5 overflow-x-auto pb-3">
          {RECAP_TEMPLATES.map((tpl, i) => {
            const active = tpl.slug === templateSlug;
            return (
              <button
                key={tpl.slug}
                type="button"
                onClick={() => {
                  setTemplateSlug(tpl.slug);
                  setHeadline(cardLocale === "bn" ? tpl.nameBn : tpl.nameEn);
                }}
                className="shrink-0 rounded-2xl border px-4 py-3 text-left transition-all"
                style={{
                  minWidth: 195,
                  borderColor: active ? "var(--accent-gold)" : "var(--border-subtle)",
                  background: `linear-gradient(135deg, ${tpl.config.bgStart}, ${tpl.config.bgEnd})`,
                  color: tpl.config.textPrimary,
                }}
                data-testid={`template-card-${i}`}
              >
                <span className="text-[10px] font-semibold uppercase opacity-75">
                  #{i + 1} • {tpl.styleCategory.replace("_", " ")}
                </span>
                <p className="font-display mt-1 text-base font-semibold">
                  {cardLocale === "bn" ? tpl.nameBn : tpl.nameEn}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Controls Column */}
        <div className="surface-card space-y-5 rounded-3xl p-6 lg:col-span-5">
          <div>
            <label className="block text-xs font-medium" style={{ color: "var(--text-muted)" }}>
              {locale === "bn" ? "মহাবিশ্ব নির্বাচন" : "Source Universe"}
            </label>
            <select
              value={selectedUniverseId}
              onChange={(e) => setSelectedUniverseId(e.target.value)}
              className="mt-1 w-full rounded-xl border bg-transparent px-3 py-2.5 text-sm"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              {universes.length === 0 ? (
                <option value="" className="bg-[#141322]">Sample Preview (Create a universe for real data)</option>
              ) : (
                universes.map((u) => (
                  <option key={u.id} value={u.id} className="bg-[#141322] text-white">
                    {u.name} ({u.character.name}, Age {u.currentAge})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                Card Language
              </label>
              <div className="mt-1 flex gap-1">
                {(["en", "bn"] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setCardLocale(l)}
                    className="flex-1 rounded-lg border py-2 text-xs font-medium"
                    style={{
                      borderColor: cardLocale === l ? "var(--accent-gold)" : "var(--border-subtle)",
                    }}
                  >
                    {l === "bn" ? "বাংলা" : "English"}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                Typography
              </label>
              <div className="mt-1 flex gap-1">
                {(["serif", "sans"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFontStyle(f)}
                    className="flex-1 rounded-lg border py-2 text-xs capitalize"
                    style={{
                      borderColor: fontStyle === f ? "var(--accent-gold)" : "var(--border-subtle)",
                    }}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium" style={{ color: "var(--text-muted)" }}>
              Editable Headline
            </label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="mt-1 w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-sm"
              style={{ borderColor: "var(--border-subtle)" }}
            />
          </div>

          <div>
            <label className="block text-xs font-medium" style={{ color: "var(--text-muted)" }}>
              Editable Quote
            </label>
            <textarea
              rows={3}
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              className="mt-1 w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-sm"
              style={{ borderColor: "var(--border-subtle)" }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span style={{ color: "var(--text-muted)" }}>Accent:</span>
            {["", "#8B5CF6", "#F5C478", "#14B8A6", "#B56D43", "#E07A5F"].map((c) => (
              <button
                key={c || "default"}
                type="button"
                onClick={() => setCustomAccent(c)}
                className="h-6 w-6 rounded-full border"
                style={{
                  backgroundColor: c || activeTemplate.config.accent,
                  borderColor: customAccent === c ? "#FFFFFF" : "transparent",
                }}
                aria-label={`Accent ${c || "default"}`}
              />
            ))}
          </div>

          <div>
            <label className="block text-xs font-medium" style={{ color: "var(--text-muted)" }}>
              Optional Portrait Upload (Local Preview for Card)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setPortraitPreview(URL.createObjectURL(f));
              }}
              className="mt-1 w-full rounded-xl border px-3 py-1.5 text-xs"
              style={{ borderColor: "var(--border-subtle)" }}
            />
          </div>

          {/* Privacy Controls */}
          <div className="space-y-2 rounded-2xl border p-3.5 text-xs" style={{ borderColor: "var(--border-subtle)" }}>
            <p className="font-semibold" style={{ color: "var(--accent-teal)" }}>Privacy Controls</p>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={hideName} onChange={(e) => setHideName(e.target.checked)} />
              <span>Hide character name</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={anonymousMode} onChange={(e) => setAnonymousMode(e.target.checked)} />
              <span>Anonymous Mode</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={hidePrivateDetails} onChange={(e) => setHidePrivateDetails(e.target.checked)} />
              <span>Hide specific district/location details</span>
            </label>
          </div>

          {/* Export Sizes */}
          <div>
            <label className="block text-xs font-medium" style={{ color: "var(--text-muted)" }}>
              Export Dimension (True Pixel Resolution)
            </label>
            <div className="mt-1.5 grid grid-cols-2 gap-2 text-xs">
              {(Object.keys(EXPORT_DIMENSIONS) as ExportDimensionKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDimension(key)}
                  className="rounded-xl border px-3 py-2 text-left"
                  style={{
                    borderColor: dimension === key ? "var(--accent-gold)" : "var(--border-subtle)",
                    backgroundColor: dimension === key ? "rgba(139,92,246,0.2)" : "transparent",
                  }}
                >
                  {cardLocale === "bn" ? EXPORT_DIMENSIONS[key].labelBn : EXPORT_DIMENSIONS[key].labelEn}
                </button>
              ))}
            </div>
          </div>

          {/* Export Buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={downloading}
              onClick={() => void handleDownloadPng(dimension)}
              className="btn-primary inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold"
              data-testid="download-png-btn"
            >
              <Download className="h-4 w-4" />
              <span>{downloading ? "Rendering PNG..." : "Download PNG"}</span>
            </button>
            <button
              type="button"
              disabled={exportingVideo}
              onClick={() => void handleDownloadVideo()}
              className="btn-gold-outline inline-flex items-center gap-1.5 rounded-full px-4 py-3 text-xs font-medium"
              data-testid="download-video-btn"
            >
              <Film className="h-4 w-4" />
              <span>{exportingVideo ? "Recording..." : "Animated WebM"}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopyCaption()}
              className="btn-gold-outline inline-flex items-center gap-1.5 rounded-full px-4 py-3 text-xs font-medium"
            >
              {copiedCaption ? <Check className="h-4 w-4 text-teal-400" /> : <Copy className="h-4 w-4" />}
              <span>{copiedCaption ? "Copied" : "Caption"}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleNativeShare()}
              className="inline-flex items-center gap-1.5 rounded-full border px-4 py-3 text-xs"
              style={{ borderColor: "var(--border-subtle)" }}
              aria-label="Native Share"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>
          {videoFallbackNote && (
            <p className="text-xs text-amber-200">{videoFallbackNote}</p>
          )}
        </div>

        {/* Live Card Preview & Opt-in Public Publishing */}
        <div className="space-y-6 lg:col-span-7">
          <div className="surface-gold-border flex flex-col items-center rounded-3xl p-6 sm:p-8">
            <p className="mb-4 text-xs uppercase tracking-widest opacity-75">
              Live Preview — {EXPORT_DIMENSIONS[dimension].width}×{EXPORT_DIMENSIONS[dimension].height}px
            </p>

            {/* Visual Live Card */}
            <div
              className="w-full max-w-md overflow-hidden rounded-3xl border p-6 shadow-2xl transition-all"
              style={{
                background: `linear-gradient(155deg, ${activeTemplate.config.bgStart}, ${activeTemplate.config.bgEnd})`,
                color: activeTemplate.config.textPrimary,
                borderColor: customAccent || activeTemplate.config.border,
              }}
            >
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span>ParallelLife</span>
                <span style={{ color: customAccent || activeTemplate.config.secondaryAccent }}>
                  {cardLocale === "bn" ? activeTemplate.nameBn : activeTemplate.nameEn}
                </span>
              </div>

              <div className="relative mt-4 overflow-hidden rounded-2xl">
                <img
                  src={ILLUSTRATION_PATHS[activeTemplate.config.artKey] || ILLUSTRATION_PATHS["hero-crossroads"]}
                  alt="Template artwork"
                  className="h-52 w-full object-cover"
                />
                {portraitPreview && (
                  <img
                    src={portraitPreview}
                    alt="Uploaded portrait"
                    className="absolute bottom-3 left-3 h-14 w-14 rounded-full border-2 object-cover"
                    style={{ borderColor: customAccent || activeTemplate.config.secondaryAccent }}
                  />
                )}
              </div>

              {reveal?.archetype && (
                <span
                  className="mt-4 inline-block rounded-full border px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                  style={{
                    borderColor: customAccent || activeTemplate.config.accent,
                    color: customAccent || activeTemplate.config.secondaryAccent,
                  }}
                >
                  {cardLocale === "bn" ? reveal.archetype.titleBn : reveal.archetype.titleEn}
                </span>
              )}

              <h2
                className={`mt-3 text-2xl font-bold leading-snug sm:text-3xl ${
                  fontStyle === "serif" ? "font-display" : "font-bengali"
                }`}
              >
                {headline}
              </h2>

              <p className="mt-2 text-xs opacity-80">
                {effectiveDisplayName} • {reveal?.universeName || "Prime Universe"}
              </p>

              <blockquote
                className="mt-4 rounded-xl border p-3.5 text-xs italic leading-relaxed"
                style={{
                  backgroundColor: activeTemplate.config.cardBg,
                  borderColor: `${customAccent || activeTemplate.config.accent}55`,
                }}
              >
                {quote}
              </blockquote>

              {visibleMilestones.length > 0 && (
                <ul className="mt-4 space-y-1.5 text-xs">
                  {visibleMilestones.slice(0, 3).map((m, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: customAccent || activeTemplate.config.accent }}
                      />
                      <span>
                        {cardLocale === "bn" ? `বয়স ${m.age}: ` : `Age ${m.age}: `}
                        {m.title}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <p className="mt-5 border-t pt-3 text-[10px] opacity-65" style={{ borderColor: "rgba(255,255,255,0.12)" }}>
                {cardLocale === "bn"
                  ? "কাল্পনিক সিমুলেশন • ParallelLife — একটি জীবন। অসংখ্য সম্ভাবনা।"
                  : "Fictional Simulation • ParallelLife — One life. Infinite possibilities."}
              </p>
            </div>
          </div>

          {/* Explicit Opt-In Public Share Publishing */}
          {selectedUniverseId && (
            <div className="surface-card rounded-3xl p-6">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Globe className="h-4 w-4" style={{ color: "var(--accent-teal)" }} />
                <span>{locale === "bn" ? "পাবলিক শেয়ার লিংক প্রকাশ করুন (ঐচ্ছিক)" : "Publish Anonymized Public Share Link (Opt-In)"}</span>
              </div>
              <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                Only your sanitized fictional card snapshot is published—never your email, account ID, or real-life diary. You can unpublish or delete it anytime.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
                <select
                  value={publishCategory}
                  onChange={(e) => setPublishCategory(e.target.value)}
                  className="rounded-xl border bg-transparent px-3 py-2"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <option value="alternate_life" className="bg-[#141322]">Alternate Life</option>
                  <option value="childhood" className="bg-[#141322]">Childhood</option>
                  <option value="career" className="bg-[#141322]">Career</option>
                  <option value="future" className="bg-[#141322]">Future</option>
                </select>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={publishConsent}
                    onChange={(e) => setPublishConsent(e.target.checked)}
                    data-testid="publish-consent-checkbox"
                  />
                  <span>I explicitly confirm publishing this fictional recap publicly.</span>
                </label>
              </div>

              <button
                type="button"
                disabled={!publishConsent || publishing}
                onClick={() => void handlePublishPublic()}
                className="btn-gold-outline mt-4 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold disabled:opacity-40"
                data-testid="publish-share-btn"
              >
                <Sparkles className="h-4 w-4" />
                <span>{publishing ? "Publishing..." : "Create Shareable Public Page"}</span>
              </button>

              {publishedUrl && (
                <div className="mt-4 rounded-xl border border-teal-500/40 bg-teal-500/10 p-3.5 text-xs">
                  <p className="font-semibold text-teal-200">Public Share Link Live!</p>
                  <Link href={publishedUrl} className="mt-1 block break-all underline" data-testid="published-share-link">
                    {publishedUrl}
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShareStudioPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading Share Studio...</div>}>
      <ShareStudioInner />
    </Suspense>
  );
}
