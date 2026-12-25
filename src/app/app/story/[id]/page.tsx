"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  Bookmark,
  FastForward,
  GitBranch,
  MapPin,
  Sparkles,
  Play,
  HeartHandshake,
  History,
  CheckCircle2,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { ATTRIBUTE_LABELS, formatBdt, formatNumber } from "@/lib/i18n";
import { CHAPTER_DEFINITIONS, ILLUSTRATION_PATHS, type StoryEvent } from "@/domain/events/schema";

interface TimelineNodeItem {
  id: string;
  sequenceIndex: number;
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
  isSavePoint: boolean;
  savePointLabel: string | null;
  butterflyReasonEn: string | null;
  butterflyReasonBn: string | null;
}

interface UniversePayload {
  id: string;
  name: string;
  color: string;
  currentAge: number;
  currentYear: number;
  currentChapter: number;
  currentLocation: string;
  status: string;
  character: {
    name: string;
    birthYear: number;
    district: string | null;
    division: string | null;
  };
  timelineNodes: TimelineNodeItem[];
  relationships: Array<{
    id: string;
    name: string;
    role: string;
    closeness: number;
    notesEn: string | null;
    notesBn: string | null;
  }>;
  milestones: Array<{
    id: string;
    age: number;
    titleEn: string;
    titleBn: string;
  }>;
}

interface LifeStatePayload {
  attributes: Record<string, number>;
  monthlyIncomeBdt: number;
  monthlyExpenseBdt: number;
  savingsBdt: number;
  skills: string[];
}

export default function StoryModePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { locale } = useApp();

  const [universe, setUniverse] = useState<UniversePayload | null>(null);
  const [nextEvent, setNextEvent] = useState<StoryEvent | null>(null);
  const [lifeState, setLifeState] = useState<LifeStatePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [submittingChoice, setSubmittingChoice] = useState<string | null>(null);
  const [lastOutcome, setLastOutcome] = useState<{
    outcomeEn: string;
    outcomeBn: string;
    butterflyEn: string | null;
    butterflyBn: string | null;
  } | null>(null);

  const [sideTab, setSideTab] = useState<"context" | "history" | "relationships">("context");
  const [branchModalNodeId, setBranchModalNodeId] = useState<string | null>(null);
  const [branchName, setBranchName] = useState("");
  const [branchColor, setBranchColor] = useState("#14B8A6");
  const [branching, setBranching] = useState(false);
  const [savePointSuccess, setSavePointSuccess] = useState<string | null>(null);

  const fetchUniverse = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/universes/${params.id}`, { cache: "no-store" });
      const json = await res.json();
      if (json.ok) {
        setUniverse(json.data.universe);
        setNextEvent(json.data.nextEvent);
        setLifeState(json.data.lifeState);
      }
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    void fetchUniverse();
  }, [fetchUniverse]);

  const handleChoice = async (choiceId: string) => {
    if (!nextEvent || submittingChoice) return;
    setSubmittingChoice(choiceId);
    const idempotencyKey = `${nextEvent.code}_${choiceId}_${crypto.randomUUID()}`;

    try {
      const res = await fetch(`/api/universes/${params.id}/choose`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventCode: nextEvent.code,
          choiceId,
          idempotencyKey,
        }),
      });
      const json = await res.json();
      if (json.ok) {
        setLastOutcome({
          outcomeEn: json.data.node.outcomeEn || "",
          outcomeBn: json.data.node.outcomeBn || "",
          butterflyEn: json.data.node.butterflyReasonEn || null,
          butterflyBn: json.data.node.butterflyReasonBn || null,
        });
        setUniverse(json.data.universe);
        setNextEvent(json.data.nextEvent);
        setLifeState(json.data.lifeState);
      }
    } finally {
      setSubmittingChoice(null);
    }
  };

  const handleFastForward = async () => {
    setSubmittingChoice("ff");
    try {
      const res = await fetch(`/api/universes/${params.id}/fast-forward`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ steps: 3 }),
      });
      const json = await res.json();
      if (json.ok) {
        setUniverse(json.data.universe);
        setNextEvent(json.data.nextEvent);
        setLifeState(json.data.lifeState);
        setLastOutcome({
          outcomeEn: `Fast-forwarded ${json.data.stepsCompleted} chapters of fictional life.`,
          outcomeBn: `কাল্পনিক জীবনের ${json.data.stepsCompleted}টি ধাপ দ্রুত এগিয়ে নেওয়া হয়েছে।`,
          butterflyEn: null,
          butterflyBn: null,
        });
      }
    } finally {
      setSubmittingChoice(null);
    }
  };

  const handleSavePoint = async () => {
    const latest = universe?.timelineNodes[universe.timelineNodes.length - 1];
    if (!latest) return;
    const res = await fetch(`/api/universes/${params.id}/save-point`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nodeId: latest.id,
        label: `Age ${latest.age} Save Point`,
      }),
    });
    if (res.ok) {
      setSavePointSuccess(locale === "bn" ? "সেভ পয়েন্ট সংরক্ষিত হয়েছে!" : "Save point bookmarked!");
      setTimeout(() => setSavePointSuccess(null), 2500);
      void fetchUniverse();
    }
  };

  const handleBranchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchModalNodeId) return;
    setBranching(true);
    try {
      const res = await fetch(`/api/universes/${params.id}/branch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nodeId: branchModalNodeId,
          name: branchName.trim() || "Alternate Branch",
          color: branchColor,
        }),
      });
      const json = await res.json();
      if (json.ok) {
        setBranchModalNodeId(null);
        router.push(`/app/story/${json.data.universe.id}`);
      }
    } finally {
      setBranching(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-14 text-center">
        <p className="font-display text-2xl">{locale === "bn" ? "গল্প প্রস্তুত হচ্ছে..." : "Opening your chapter..."}</p>
      </div>
    );
  }

  if (!universe || !lifeState) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-lg">Universe not found or access denied.</p>
        <Link href="/app" className="btn-primary mt-4 inline-flex rounded-full px-6 py-2.5 text-sm">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const chapterMeta =
    CHAPTER_DEFINITIONS.find((c) => c.chapter === universe.currentChapter) ?? CHAPTER_DEFINITIONS[0];
  const heroArt =
    (nextEvent && ILLUSTRATION_PATHS[nextEvent.illustrationKey]) ||
    ILLUSTRATION_PATHS[chapterMeta.illustrationKey] ||
    ILLUSTRATION_PATHS["hero-crossroads"];
  const latestNode = universe.timelineNodes[universe.timelineNodes.length - 1];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 lg:py-10 lg:pb-14">
      {/* Top Story Context Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className="rounded-full px-3 py-1 font-semibold"
              style={{ backgroundColor: `${universe.color}25`, color: "var(--accent-gold)" }}
            >
              {locale === "bn"
                ? `অধ্যায় ${formatNumber(chapterMeta.chapter, locale)}: ${chapterMeta.titleBn}`
                : `Chapter ${chapterMeta.chapter}: ${chapterMeta.titleEn}`}
            </span>
            <span className="font-medium" style={{ color: "var(--text)" }}>
              {locale === "bn"
                ? `বয়স ${formatNumber(universe.currentAge, locale)} • সাল ${formatNumber(universe.currentYear, locale)}`
                : `Age ${universe.currentAge} • ${universe.currentYear}`}
            </span>
            <span className="inline-flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
              <MapPin className="h-3.5 w-3.5" /> {universe.currentLocation}
            </span>
          </div>
          <h1 className="font-display mt-1 text-2xl font-semibold sm:text-3xl">
            {universe.character.name} — <span style={{ color: "var(--accent-gold)" }}>{universe.name}</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleSavePoint()}
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <Bookmark className="h-3.5 w-3.5" style={{ color: "var(--accent-gold)" }} />
            <span>{locale === "bn" ? "সেভ পয়েন্ট" : "Save Point"}</span>
          </button>

          {latestNode && (
            <button
              type="button"
              onClick={() => {
                setBranchModalNodeId(latestNode.id);
                setBranchName(`${universe.name} — Branch @ ${universe.currentAge}`);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium"
              style={{ borderColor: "var(--border)" }}
              data-testid="branch-from-here-btn"
            >
              <GitBranch className="h-3.5 w-3.5" style={{ color: "var(--accent-teal)" }} />
              <span>{locale === "bn" ? "নতুন শাখা খুলুন" : "Branch Universe"}</span>
            </button>
          )}

          <button
            type="button"
            disabled={Boolean(submittingChoice) || !nextEvent}
            onClick={() => void handleFastForward()}
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <FastForward className="h-3.5 w-3.5" />
            <span>{locale === "bn" ? "দ্রুত এগোন" : "Fast-Forward"}</span>
          </button>

          <Link
            href={`/app/reveal/${universe.id}`}
            className="btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            data-testid="open-reveal-btn"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{locale === "bn" ? "লাইফ রিভিল দেখুন" : "Life Reveal"}</span>
          </Link>
        </div>
      </div>

      {savePointSuccess && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-teal-500/40 bg-teal-500/10 px-4 py-2.5 text-xs text-teal-200">
          <CheckCircle2 className="h-4 w-4" /> {savePointSuccess}
        </div>
      )}

      {/* Main 2-Column Cinematic Novel Stage */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left/Center Story Canvas */}
        <div className="space-y-5 lg:col-span-8">
          {/* Last Choice Consequence Banner */}
          <AnimatePresence mode="wait">
            {lastOutcome && (
              <motion.div
                key={lastOutcome.outcomeEn}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl border p-5"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "rgba(20, 184, 166, 0.1)",
                }}
              >
                <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-teal)" }}>
                  {locale === "bn" ? "পূর্ববর্তী সিদ্ধান্তের প্রভাব" : "Narrative Consequence"}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed">
                  {locale === "bn" ? lastOutcome.outcomeBn : lastOutcome.outcomeEn}
                </p>
                {(lastOutcome.butterflyEn || lastOutcome.butterflyBn) && (
                  <p className="mt-2.5 rounded-lg bg-violet-500/15 px-3 py-2 text-xs" style={{ color: "var(--accent-gold)" }}>
                    ✦ {locale === "bn" ? "বাটারফ্লাই ইফেক্ট: " : "Butterfly Effect Ripple: "}
                    {locale === "bn" ? lastOutcome.butterflyBn : lastOutcome.butterflyEn}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Event Card */}
          {nextEvent ? (
            <motion.article
              key={nextEvent.code}
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="surface-gold-border overflow-hidden rounded-3xl"
            >
              <div className="relative aspect-[16/8.5] w-full overflow-hidden">
                <img
                  src={heroArt}
                  alt={locale === "bn" ? nextEvent.titleBn : nextEvent.titleEn}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141322] via-[#141322]/30 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <span className="rounded-full bg-black/50 px-3 py-1 text-[11px] uppercase tracking-wider text-amber-200 backdrop-blur-sm">
                      {nextEvent.category} • {nextEvent.emotionalTone}
                    </span>
                    <h2 className="font-display mt-2 text-2xl font-semibold text-white sm:text-4xl">
                      {locale === "bn" ? nextEvent.titleBn : nextEvent.titleEn}
                    </h2>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <p className="text-base leading-relaxed sm:text-lg" style={{ color: "var(--text)" }}>
                  {locale === "bn" ? nextEvent.descriptionBn : nextEvent.descriptionEn}
                </p>

                <div className="mt-7 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
                    {locale === "bn" ? "আপনার সিদ্ধান্ত বেছে নিন" : "Choose your path"}
                  </p>

                  {nextEvent.choices.map((choice, idx) => {
                    const isBusy = submittingChoice === choice.id;
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        disabled={Boolean(submittingChoice)}
                        onClick={() => void handleChoice(choice.id)}
                        data-testid={`story-choice-${idx}`}
                        className="group flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all hover:border-amber-300/60 hover:bg-violet-500/10 disabled:opacity-60"
                        style={{ borderColor: "var(--border-subtle)" }}
                      >
                        <span
                          className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                          style={{
                            backgroundColor: "rgba(139, 92, 246, 0.22)",
                            color: "var(--accent-gold)",
                          }}
                        >
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <div className="flex-1">
                          <p className="text-sm font-semibold sm:text-base">
                            {locale === "bn" ? choice.labelBn : choice.labelEn}
                          </p>
                          {choice.isTurningPoint && (
                            <span className="mt-1 inline-block text-[11px]" style={{ color: "var(--accent-gold)" }}>
                              ✦ {locale === "bn" ? "বড় মোড় পরিবর্তনের সম্ভাবনা" : "Major Turning Point"}
                            </span>
                          )}
                        </div>
                        {isBusy && <span className="text-xs opacity-70">...</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.article>
          ) : (
            <div className="surface-gold-border rounded-3xl p-10 text-center">
              <h2 className="font-display text-3xl font-semibold">
                {locale === "bn" ? "এই অধ্যায়ের গল্প পূর্ণ হয়েছে" : "This parallel timeline has reached its reflection point"}
              </h2>
              <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
                {locale === "bn"
                  ? "এখন আপনার সিনেমাটিক লাইফ রিভিল দেখুন, অথবা অতীতের যেকোনো সিদ্ধান্ত থেকে নতুন মহাবিশ্ব খুলুন।"
                  : "Reveal your cinematic Life Recap, download Share Studio cards, or branch from an earlier turning point."}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link href={`/app/reveal/${universe.id}`} className="btn-primary rounded-full px-7 py-3 text-sm font-semibold">
                  {locale === "bn" ? "লাইফ রিভিল খুলুন" : "Open Cinematic Life Reveal"}
                </Link>
                <Link href={`/app/universes/${universe.id}`} className="btn-gold-outline rounded-full px-6 py-3 text-sm font-medium">
                  {locale === "bn" ? "লাইফ রিপ্লে দেখুন" : "Watch Life Replay"}
                </Link>
              </div>
            </div>
          )}

          {/* 8-Chapter Progress Strip */}
          <div className="surface-card rounded-2xl p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
              {locale === "bn" ? "জীবনের ৮টি অধ্যায়" : "Eight Life Chapters"}
            </p>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {CHAPTER_DEFINITIONS.map((c) => {
                const active = c.chapter === universe.currentChapter;
                const passed = c.chapter < universe.currentChapter;
                return (
                  <div
                    key={c.chapter}
                    className="rounded-xl border px-2 py-2 text-center text-[11px]"
                    style={{
                      borderColor: active ? "var(--accent-gold)" : "var(--border-subtle)",
                      backgroundColor: active
                        ? "rgba(245, 196, 120, 0.16)"
                        : passed
                        ? "rgba(20, 184, 166, 0.12)"
                        : "transparent",
                    }}
                  >
                    <div className="font-bold">Ch {c.chapter}</div>
                    <div className="truncate opacity-80">{c.minAge}–{c.maxAge}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Context Panel (Attributes, History, Relationships) */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="surface-card rounded-3xl p-5">
            <div className="flex gap-1 rounded-full border p-1 text-xs" style={{ borderColor: "var(--border-subtle)" }}>
              {[
                { id: "context", icon: Play, en: "Dimensions", bn: "জীবনচিত্র" },
                { id: "history", icon: History, en: "History", bn: "ইতিহাস" },
                { id: "relationships", icon: HeartHandshake, en: "People", bn: "সম্পর্ক" },
              ].map((t) => {
                const Icon = t.icon;
                const active = sideTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSideTab(t.id as typeof sideTab)}
                    className="flex flex-1 items-center justify-center gap-1 rounded-full py-2 font-medium"
                    style={{
                      backgroundColor: active ? "rgba(139, 92, 246, 0.22)" : "transparent",
                      color: active ? "var(--accent-gold)" : "var(--text-muted)",
                    }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{locale === "bn" ? t.bn : t.en}</span>
                  </button>
                );
              })}
            </div>

            {sideTab === "context" && (
              <div className="mt-5 space-y-3">
                <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                  {locale === "bn"
                    ? "স্বতন্ত্র কাল্পনিক মাত্রা (এগুলো মানুষের মূল্যায়ন নয়)"
                    : "Independent fictional story dimensions (never a human-worth score)"}
                </p>
                {Object.entries(lifeState.attributes).map(([key, value]) => {
                  const lbl = ATTRIBUTE_LABELS[key] || { en: key, bn: key };
                  return (
                    <div key={key}>
                      <div className="flex justify-between text-xs">
                        <span>{locale === "bn" ? lbl.bn : lbl.en}</span>
                        <span className="font-semibold" style={{ color: "var(--accent-gold)" }}>
                          {formatNumber(value, locale)}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min(100, Math.max(0, value))}%`,
                            backgroundColor:
                              key === "familyResponsibilities"
                                ? "var(--accent-gold)"
                                : key === "personalSatisfaction"
                                ? "var(--accent-teal)"
                                : "var(--accent-primary)",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}

                <div className="mt-4 grid grid-cols-2 gap-2 border-t pt-4 text-xs" style={{ borderColor: "var(--border-subtle)" }}>
                  <div className="rounded-xl border p-2.5" style={{ borderColor: "var(--border-subtle)" }}>
                    <span style={{ color: "var(--text-muted)" }}>{locale === "bn" ? "মাসিক আয়" : "Monthly Income"}</span>
                    <p className="mt-0.5 font-semibold">{formatBdt(lifeState.monthlyIncomeBdt, locale)}</p>
                  </div>
                  <div className="rounded-xl border p-2.5" style={{ borderColor: "var(--border-subtle)" }}>
                    <span style={{ color: "var(--text-muted)" }}>{locale === "bn" ? "সঞ্চয়" : "Savings"}</span>
                    <p className="mt-0.5 font-semibold">{formatBdt(lifeState.savingsBdt, locale)}</p>
                  </div>
                </div>

                {lifeState.skills.length > 0 && (
                  <div className="pt-2">
                    <p className="text-[11px] font-semibold uppercase" style={{ color: "var(--text-muted)" }}>
                      {locale === "bn" ? "অর্জিত দক্ষতা" : "Skills"}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {lifeState.skills.map((s) => (
                        <span
                          key={s}
                          className="rounded-full border px-2.5 py-0.5 text-[11px]"
                          style={{ borderColor: "var(--border-subtle)" }}
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {sideTab === "history" && (
              <div className="mt-4 max-h-[520px] space-y-2.5 overflow-y-auto pr-1">
                {universe.timelineNodes
                  .slice()
                  .reverse()
                  .map((node) => (
                    <div
                      key={node.id}
                      className="rounded-xl border p-3 text-xs"
                      style={{ borderColor: node.isSavePoint ? "var(--accent-gold)" : "var(--border-subtle)" }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold" style={{ color: "var(--accent-gold)" }}>
                          {locale === "bn" ? `বয়স ${node.age} (${node.year})` : `Age ${node.age} (${node.year})`}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setBranchModalNodeId(node.id);
                            setBranchName(`${universe.name} — From Age ${node.age}`);
                          }}
                          className="text-[11px] hover:underline"
                          style={{ color: "var(--accent-teal)" }}
                        >
                          {locale === "bn" ? "শাখা খুলুন" : "Branch here"}
                        </button>
                      </div>
                      <p className="mt-1 font-medium">{locale === "bn" ? node.eventTitleBn : node.eventTitleEn}</p>
                      {(node.choiceLabelEn || node.choiceLabelBn) && (
                        <p className="mt-0.5 opacity-75">
                          → {locale === "bn" ? node.choiceLabelBn : node.choiceLabelEn}
                        </p>
                      )}
                    </div>
                  ))}
              </div>
            )}

            {sideTab === "relationships" && (
              <div className="mt-4 space-y-3">
                {universe.relationships.map((rel) => (
                  <div
                    key={rel.id}
                    className="rounded-xl border p-3 text-xs"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{rel.name}</span>
                      <span style={{ color: "var(--accent-teal)" }}>{rel.role}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${rel.closeness}%`, backgroundColor: "var(--accent-gold)" }}
                      />
                    </div>
                    {(rel.notesEn || rel.notesBn) && (
                      <p className="mt-1.5 opacity-75">{locale === "bn" ? rel.notesBn : rel.notesEn}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Branch Universe Modal */}
      {branchModalNodeId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleBranchSubmit}
            className="surface-gold-border w-full max-w-md rounded-3xl p-6"
          >
            <h3 className="font-display text-2xl font-semibold">
              {locale === "bn" ? "নতুন সমান্তরাল মহাবিশ্ব তৈরি করুন" : "Branch an Alternate Universe"}
            </h3>
            <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
              {locale === "bn"
                ? "মূল মহাবিশ্বটি অক্ষত থাকবে এবং নতুন শাখাটি স্বাধীনভাবে এগিয়ে যাবে।"
                : "Your original timeline stays untouched while this new branch evolves independently."}
            </p>
            <div className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={branchName}
                onChange={(e) => setBranchName(e.target.value)}
                className="w-full rounded-xl border bg-transparent px-4 py-2.5 text-sm"
                style={{ borderColor: "var(--border-subtle)" }}
                placeholder="Alternate Universe Name"
              />
              <div className="flex items-center gap-2">
                {["#14B8A6", "#8B5CF6", "#F5C478", "#E07A5F", "#38BDF8"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setBranchColor(c)}
                    className="h-7 w-7 rounded-full border-2"
                    style={{
                      backgroundColor: c,
                      borderColor: branchColor === c ? "#FFFFFF" : "transparent",
                    }}
                    aria-label={`Color ${c}`}
                  />
                ))}
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBranchModalNodeId(null)}
                className="rounded-full border px-4 py-2 text-xs"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                {locale === "bn" ? "বাতিল" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={branching}
                className="btn-primary rounded-full px-5 py-2 text-xs font-semibold"
                data-testid="confirm-branch-btn"
              >
                {branching ? "Branching..." : locale === "bn" ? "শাখা তৈরি করুন" : "Create Branch"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
