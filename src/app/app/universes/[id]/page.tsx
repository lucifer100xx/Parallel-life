"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Play, Pause, Sparkles, Compass, HeartHandshake, Mail } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { ILLUSTRATION_PATHS } from "@/domain/events/schema";

interface TimelineNode {
  id: string;
  age: number;
  year: number;
  chapter: number;
  eventTitleEn: string;
  eventTitleBn: string;
  choiceLabelEn: string | null;
  choiceLabelBn: string | null;
  outcomeEn: string | null;
  outcomeBn: string | null;
  location: string;
  illustrationKey: string | null;
  isTurningPoint: boolean;
  butterflyReasonEn: string | null;
  butterflyReasonBn: string | null;
}

interface RevealData {
  futureLetter: string;
  secondChanceActions: Array<{ title: string; step: string }>;
}

export default function UniverseDetailPage() {
  const params = useParams<{ id: string }>();
  const { locale } = useApp();
  const [universe, setUniverse] = useState<{
    id: string;
    name: string;
    currentAge: number;
    currentLocation: string;
    character: { name: string };
    timelineNodes: TimelineNode[];
    relationships: Array<{ id: string; name: string; role: string; closeness: number; notesEn: string | null; notesBn: string | null }>;
  } | null>(null);
  const [reveal, setReveal] = useState<RevealData | null>(null);
  const [tab, setTab] = useState<"timeline" | "replay" | "special">("timeline");
  const [replayIdx, setReplayIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(`/api/universes/${params.id}`, { cache: "no-store" }).then((r) => r.json()),
      fetch(`/api/universes/${params.id}/reveal?locale=${locale}`, { cache: "no-store" }).then((r) => r.json()),
    ]).then(([uJson, rJson]) => {
      if (uJson.ok) setUniverse(uJson.data.universe);
      if (rJson.ok) setReveal(rJson.data.reveal);
    });
  }, [locale, params.id]);

  useEffect(() => {
    if (!playing || !universe) return;
    const timer = setInterval(() => {
      setReplayIdx((prev) => {
        if (prev >= universe.timelineNodes.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2400);
    return () => clearInterval(timer);
  }, [playing, universe]);

  if (!universe) {
    return <div className="p-12 text-center">Loading universe timeline...</div>;
  }

  const activeReplayNode = universe.timelineNodes[replayIdx] ?? universe.timelineNodes[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 pb-24 sm:px-6 lg:pb-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
            {universe.character.name} • {universe.currentLocation}
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold sm:text-5xl">{universe.name}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/app/story/${universe.id}`} className="btn-primary rounded-full px-5 py-2.5 text-xs font-semibold">
            {locale === "bn" ? "গল্পে ফিরুন" : "Continue Story"}
          </Link>
          <Link href={`/app/reveal/${universe.id}`} className="btn-gold-outline inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-medium">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{locale === "bn" ? "লাইফ রিভিল" : "Life Reveal"}</span>
          </Link>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { id: "timeline", en: "Story Timeline", bn: "স্টোরি টাইমলাইন" },
          { id: "replay", en: "Animated Life Replay", bn: "লাইফ রিপ্লে" },
          { id: "special", en: "Future Letter, Second Chance & Relationships", bn: "ভবিষ্যতের চিঠি ও বিশেষ অধ্যায়" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className="rounded-full border px-4 py-2 text-xs font-medium"
            style={{
              borderColor: tab === t.id ? "var(--accent-gold)" : "var(--border-subtle)",
              backgroundColor: tab === t.id ? "rgba(139, 92, 246, 0.2)" : "transparent",
            }}
          >
            {locale === "bn" ? t.bn : t.en}
          </button>
        ))}
      </div>

      {tab === "timeline" && (
        <div className="mt-8 space-y-5">
          {universe.timelineNodes.map((node) => (
            <div key={node.id} className="surface-card grid overflow-hidden rounded-2xl md:grid-cols-12">
              <div className="relative h-40 md:col-span-4 md:h-auto">
                <img
                  src={ILLUSTRATION_PATHS[node.illustrationKey || "hero-crossroads"] || ILLUSTRATION_PATHS["hero-crossroads"]}
                  alt={locale === "bn" ? node.eventTitleBn : node.eventTitleEn}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-5 md:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span style={{ color: "var(--accent-gold)" }} className="font-semibold">
                    {locale === "bn" ? `বয়স ${node.age} • ${node.year} • অধ্যায় ${node.chapter}` : `Age ${node.age} • ${node.year} • Chapter ${node.chapter}`}
                  </span>
                  <span style={{ color: "var(--text-muted)" }}>{node.location}</span>
                </div>
                <h2 className="font-display mt-2 text-2xl font-semibold">
                  {locale === "bn" ? node.eventTitleBn : node.eventTitleEn}
                </h2>
                {(node.choiceLabelEn || node.choiceLabelBn) && (
                  <p className="mt-2 text-xs font-medium" style={{ color: "var(--accent-teal)" }}>
                    {locale === "bn" ? "সিদ্ধান্ত: " : "Choice: "}
                    {locale === "bn" ? node.choiceLabelBn : node.choiceLabelEn}
                  </p>
                )}
                {(node.outcomeEn || node.outcomeBn) && (
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {locale === "bn" ? node.outcomeBn : node.outcomeEn}
                  </p>
                )}
                {(node.butterflyReasonEn || node.butterflyReasonBn) && (
                  <p className="mt-2 text-xs" style={{ color: "var(--accent-gold)" }}>
                    ✦ {locale === "bn" ? node.butterflyReasonBn : node.butterflyReasonEn}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "replay" && activeReplayNode && (
        <div className="surface-gold-border mt-8 overflow-hidden rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
              {locale === "bn" ? `লাইফ রিপ্লে (${replayIdx + 1}/${universe.timelineNodes.length})` : `Life Replay (${replayIdx + 1}/${universe.timelineNodes.length})`}
            </span>
            <button
              type="button"
              onClick={() => {
                if (!playing && replayIdx >= universe.timelineNodes.length - 1) setReplayIdx(0);
                setPlaying((p) => !p);
              }}
              className="btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{playing ? "Pause" : "Play Timeline"}</span>
            </button>
          </div>
          <div className="mt-5 overflow-hidden rounded-2xl">
            <img
              src={ILLUSTRATION_PATHS[activeReplayNode.illustrationKey || "hero-crossroads"]}
              alt={activeReplayNode.eventTitleEn}
              className="h-64 w-full object-cover"
            />
          </div>
          <p className="mt-4 text-xs" style={{ color: "var(--accent-teal)" }}>
            Age {activeReplayNode.age} • {activeReplayNode.year} • {activeReplayNode.location}
          </p>
          <h2 className="font-display mt-1 text-3xl font-semibold">
            {locale === "bn" ? activeReplayNode.eventTitleBn : activeReplayNode.eventTitleEn}
          </h2>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            {locale === "bn" ? activeReplayNode.outcomeBn || activeReplayNode.eventTitleBn : activeReplayNode.outcomeEn || activeReplayNode.eventTitleEn}
          </p>
          <input
            type="range"
            min={0}
            max={Math.max(0, universe.timelineNodes.length - 1)}
            value={replayIdx}
            onChange={(e) => setReplayIdx(Number(e.target.value))}
            className="mt-6 w-full"
            aria-label="Replay timeline scrubber"
          />
        </div>
      )}

      {tab === "special" && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {/* Letter From My Future Self */}
          <div className="surface-gold-border rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
              <Mail className="h-4 w-4" />
              <span>{locale === "bn" ? "ভবিষ্যতের আমির চিঠি" : "Letter From My Future Self"}</span>
            </div>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed" style={{ color: "var(--text)" }}>
              {reveal?.futureLetter || "Loading reflective letter..."}
            </p>
          </div>

          <div className="space-y-6">
            {/* Second Chance & Compassionate Regret Explorer */}
            <div className="surface-card rounded-3xl p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-teal)" }}>
                <Compass className="h-4 w-4" />
                <span>{locale === "bn" ? "দ্বিতীয় সুযোগ ও অনুশোচনা মুক্তি" : "Second Chance & Regret Explorer"}</span>
              </div>
              <p className="mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
                {locale === "bn"
                  ? "আপনার বাস্তব জীবন কখনোই কোনো কাল্পনিক জীবনের চেয়ে কম নয়। অতীতের আগ্রহ থেকে আজকের ছোট পদক্ষেপ:"
                  : "Exploring 'what if' is never about self-blame. Here are gentle present-day actions inspired by your alternate branch:"}
              </p>
              <div className="mt-4 space-y-3">
                {(reveal?.secondChanceActions || []).map((act, i) => (
                  <div key={i} className="rounded-xl border p-3.5 text-xs" style={{ borderColor: "var(--border-subtle)" }}>
                    <p className="font-semibold">{act.title}</p>
                    <p className="mt-1 opacity-80">{act.step}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Relationship Map */}
            <div className="surface-card rounded-3xl p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
                <HeartHandshake className="h-4 w-4" />
                <span>{locale === "bn" ? "সম্পর্কের মানচিত্র" : "Relationship Map"}</span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {universe.relationships.map((r) => (
                  <div key={r.id} className="rounded-xl border p-3 text-xs" style={{ borderColor: "var(--border-subtle)" }}>
                    <p className="font-semibold">{r.name}</p>
                    <p className="opacity-70">{r.role} • {r.closeness}%</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
