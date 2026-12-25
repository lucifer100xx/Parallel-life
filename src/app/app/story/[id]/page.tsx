"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowRight, GitBranch, History, PenLine, Sparkles, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { CinematicScenePlayer } from "@/components/cinema/CinematicScenePlayer";
import { AnimeCharacter } from "@/components/anime/AnimeCharacter";
import { TypewriterSubtitle } from "@/components/anime/UniverseLetterCard";
import { resolveSceneAsset } from "@/domain/scenes/catalog";
import { ambientAudio } from "@/lib/ambient-audio";
import type { StoryOutputLanguage } from "@/domain/nlu/banglish";
import type { CinematicSceneView, CinematicStoryMeta } from "@/lib/story-director";

interface TimelineNodeBrief {
  id: string;
  sequenceIndex: number;
  age: number;
  year: number;
  eventTitleEn: string;
  eventTitleBn: string;
  choiceLabelEn: string | null;
  choiceLabelBn: string | null;
  location: string;
}

interface UniverseState {
  id: string;
  name: string;
  currentAge: number;
  currentYear: number;
  currentLocation: string;
  character: { name: string };
  timelineNodes: TimelineNodeBrief[];
}

export default function CinematicStoryPlayerPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { locale } = useApp();

  const [universe, setUniverse] = useState<UniverseState | null>(null);
  const [meta, setMeta] = useState<CinematicStoryMeta | null>(null);
  const [scene, setScene] = useState<CinematicSceneView | null>(null);
  const [completed, setCompleted] = useState(false);
  const [storyLang, setStoryLang] = useState<StoryOutputLanguage>(locale === "bn" ? "bn" : "en");
  const [loading, setLoading] = useState(true);

  const [busy, setBusy] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [customText, setCustomText] = useState("");
  const [clarification, setClarification] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lastAttempt, setLastAttempt] = useState<{ choiceId?: string; customText?: string } | null>(null);

  // Personalized Consequence Scene & Time Transition states
  const [consequence, setConsequence] = useState<{
    outcomeEn: string;
    outcomeBn: string;
    outcomeBanglish: string;
    timeJump: { en: string; bn: string; banglish: string };
    sceneKey: string;
    completed: boolean;
  } | null>(null);
  const [transitionBanner, setTransitionBanner] = useState<string | null>(null);
  const [pendingNext, setPendingNext] = useState<{
    universe: UniverseState;
    meta: CinematicStoryMeta;
    scene: CinematicSceneView | null;
    completed: boolean;
  } | null>(null);

  // Simple Decision History & Branching Drawer
  const [historyOpen, setHistoryOpen] = useState(false);
  const [branchingNodeId, setBranchingNodeId] = useState<string | null>(null);
  const [branchName, setBranchName] = useState("");
  const [branchBusy, setBranchBusy] = useState(false);

  const loadState = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch(`/api/universes/${params.id}/custom-decision`, { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok) {
        setUniverse(json.data.universe);
        setMeta(json.data.meta);
        setScene(json.data.scene);
        setCompleted(Boolean(json.data.completed));
        if (json.data.meta?.storyOutputLanguage) {
          setStoryLang(json.data.meta.storyOutputLanguage);
        }
      } else {
        setLoadError(
          json?.error?.message ||
            "Could not load this story scene right now. Please click Retry."
        );
      }
    } catch {
      setLoadError("Unable to reach the ParallelLife server. Please check your connection and retry.");
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    void loadState();
  }, [loadState]);

  const pickText = (en: string, bn: string, banglish?: string) => {
    if (storyLang === "bn") return bn;
    if (storyLang === "banglish") return banglish || en;
    return en;
  };

  const submitDecision = async (choiceId?: string, customDecisionText?: string) => {
    if (!scene || busy) return;
    setBusy(true);
    setError(null);
    setClarification(null);
    setLastAttempt({ choiceId, customText: customDecisionText });

    try {
      const res = await fetch(`/api/universes/${params.id}/custom-decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sceneCode: scene.code,
          choiceId,
          customDecisionText,
          idempotencyKey: `${scene.code}_${choiceId || "custom"}_${crypto.randomUUID()}`,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        setError(
          storyLang === "bn" && json?.error?.details?.messageBn
            ? json.error.details.messageBn
            : json?.error?.message || "Could not process your decision. Please click Retry."
        );
        return;
      }

      if (json.data.needsClarification) {
        setClarification(
          pickText(
            json.data.clarificationEn,
            json.data.clarificationBn,
            json.data.clarificationBanglish
          )
        );
        return;
      }

      ambientAudio.playTransitionChime();
      setCustomOpen(false);
      setCustomText("");
      setLastAttempt(null);
      setConsequence(json.data.consequenceScene);
      setPendingNext(json.data.next);
    } catch {
      setError("Network error while saving your decision. Your input is still here—click Retry.");
    } finally {
      setBusy(false);
    }
  };

  const advancePastConsequence = () => {
    if (!consequence || !pendingNext) return;
    if (consequence.completed || pendingNext.completed) {
      router.push(`/app/reveal/${params.id}`);
      return;
    }

    const bannerText = pickText(
      consequence.timeJump.en,
      consequence.timeJump.bn,
      consequence.timeJump.banglish
    );
    setConsequence(null);
    setTransitionBanner(bannerText);

    setTimeout(() => {
      setUniverse(pendingNext.universe);
      setMeta(pendingNext.meta);
      setScene(pendingNext.scene);
      setCompleted(pendingNext.completed);
      setTransitionBanner(null);
    }, 1200);
  };

  const skipTransitionNow = () => {
    if (!pendingNext) return;
    setUniverse(pendingNext.universe);
    setMeta(pendingNext.meta);
    setScene(pendingNext.scene);
    setCompleted(pendingNext.completed);
    setTransitionBanner(null);
  };

  const handleBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchingNodeId) return;
    setBranchBusy(true);
    try {
      const res = await fetch(`/api/universes/${params.id}/branch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nodeId: branchingNodeId,
          name: branchName.trim() || "Another Path",
          color: "#14B8A6",
        }),
      });
      const json = await res.json();
      if (json.ok) {
        setBranchingNodeId(null);
        setHistoryOpen(false);
        router.push(`/app/story/${json.data.universe.id}`);
      }
    } finally {
      setBranchBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <p className="font-display text-3xl">
          {storyLang === "bn" ? "পরবর্তী দৃশ্য তৈরি হচ্ছে..." : "Setting the scene..."}
        </p>
      </div>
    );
  }

  if (!universe) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="surface-gold-border rounded-3xl p-8">
          <p className="font-display text-2xl font-semibold">
            {loadError
              ? storyLang === "bn"
                ? "দৃশ্যটি লোড করা যায়নি"
                : "Could Not Load Scene"
              : "Story not found"}
          </p>
          <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
            {loadError || "This parallel story could not be found or belongs to another session."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {loadError && (
              <button
                type="button"
                onClick={() => void loadState()}
                className="btn-primary rounded-full px-6 py-2.5 text-sm font-semibold"
              >
                {storyLang === "bn" ? "আবার চেষ্টা করুন" : "Retry Loading Scene"}
              </button>
            )}
            <Link href="/app/create" className="btn-gold-outline rounded-full px-6 py-2.5 text-sm">
              {storyLang === "bn" ? "নতুন গল্প শুরু করুন" : "Start a New Story"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (completed && !consequence) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="surface-gold-border rounded-3xl p-10">
          <Sparkles className="mx-auto h-10 w-10" style={{ color: "var(--accent-gold)" }} />
          <h1 className="font-display mt-4 text-4xl font-semibold">
            {storyLang === "bn" ? "আপনার সমান্তরাল গল্প পূর্ণ হয়েছে" : "Your Parallel Film Is Ready"}
          </h1>
          <p className="mt-3 text-sm" style={{ color: "var(--text-muted)" }}>
            {storyLang === "bn"
              ? "এখন ৫ দৃশ্যের অ্যানিমেটেড ফাইনাল লাইফ রিভিল দেখুন এবং আপনার ব্যক্তিগত পোস্টার ডাউনলোড করুন।"
              : "Watch your 5-scene animated Final Life Reveal and download your personalized poster."}
          </p>
          <Link
            href={`/app/reveal/${universe.id}`}
            className="btn-primary mt-6 inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold"
            data-testid="open-reveal-btn"
          >
            <Sparkles className="h-4 w-4" />
            <span>{storyLang === "bn" ? "ফাইনাল লাইফ রিভিল দেখুন" : "Watch Final Life Reveal"}</span>
          </Link>
        </div>
      </div>
    );
  }

  const activeSceneAsset = consequence
    ? resolveSceneAsset({ illustrationKey: consequence.sceneKey, age: universe.currentAge })
    : resolveSceneAsset({
        illustrationKey: scene?.illustrationKey,
        tags: scene?.tags,
        age: scene?.age,
        location: scene?.location,
      });

  const beatNum = (meta?.beatIndex ?? 0) + 1;
  const totalBeats = meta?.totalBeats ?? 10;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 pb-28 sm:px-6 lg:py-8">
      {/* Minimal Top Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold" style={{ color: "var(--accent-gold)" }}>
            {universe.character.name}
          </span>
          <span className="opacity-60">•</span>
          <span className="opacity-80">{universe.name}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Independent Story Output Language Switcher */}
          <div className="inline-flex rounded-full border p-0.5 text-[11px]" style={{ borderColor: "var(--border-subtle)" }}>
            {(["bn", "en", "banglish"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setStoryLang(lang)}
                className="rounded-full px-2.5 py-1 font-medium"
                style={{
                  backgroundColor: storyLang === lang ? "rgba(139,92,246,0.28)" : "transparent",
                  color: storyLang === lang ? "var(--accent-gold)" : "var(--text-muted)",
                }}
              >
                {lang === "bn" ? "বাংলা" : lang === "en" ? "EN" : "Banglish"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium"
            style={{ borderColor: "var(--border-subtle)" }}
            data-testid="decision-history-btn"
          >
            <History className="h-3.5 w-3.5" style={{ color: "var(--accent-teal)" }} />
            <span>{storyLang === "bn" ? "পূর্ববর্তী সিদ্ধান্ত" : "Decisions & Branch"}</span>
          </button>

          <Link
            href={`/app/reveal/${universe.id}`}
            className="btn-gold-outline inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium"
            data-testid="open-reveal-btn"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{storyLang === "bn" ? "রিভিল" : "Final Reveal"}</span>
          </Link>
        </div>
      </div>

      {/* Progress Line */}
      <div className="mb-5 h-1 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${Math.min(100, (beatNum / totalBeats) * 100)}%`,
            background: "linear-gradient(90deg, #8B5CF6, #F5C478)",
          }}
        />
      </div>

      {/* MAIN CINEMATIC ANIMATED SCENE */}
      <CinematicScenePlayer
        scene={activeSceneAsset}
        alt={scene ? pickText(scene.titleEn, scene.titleBn, scene.titleBanglish) : "ParallelLife Scene"}
        ageLabel={
          scene
            ? storyLang === "bn"
              ? `বয়স ${scene.age} • ${scene.year}`
              : `Age ${scene.age} • ${scene.year}`
            : undefined
        }
        locationLabel={scene?.location || universe.currentLocation}
        progressText={
          storyLang === "bn" ? `দৃশ্য ${beatNum} / ${totalBeats}` : `Scene ${beatNum} of ${totalBeats}`
        }
        characterOverlay={
          <AnimeCharacter
            age={scene?.age ?? universe.currentAge}
            size={128}
            config={{
              clothingStyle:
                (scene?.age ?? universe.currentAge) <= 16
                  ? "school_uniform"
                  : (scene?.age ?? universe.currentAge) >= 26
                  ? "modern_blazer"
                  : "casual",
            }}
          />
        }
        transitionBanner={transitionBanner}
        onSkipTransition={skipTransitionNow}
        minHeightClass="min-h-[380px] sm:min-h-[450px]"
      >
        {consequence ? (
          <div className="max-w-3xl" data-testid="consequence-scene">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-300">
              {storyLang === "bn"
                ? "আপনার সিদ্ধান্তের পর..."
                : storyLang === "banglish"
                ? "Tomar shiddhanter por..."
                : "What Followed..."}
            </p>
            <p className="font-display mt-3 text-2xl font-medium leading-relaxed text-white sm:text-3xl">
              {pickText(
                consequence.outcomeEn,
                consequence.outcomeBn,
                consequence.outcomeBanglish
              )}
            </p>
            <button
              type="button"
              onClick={advancePastConsequence}
              className="btn-primary mt-6 inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold shadow-xl"
              data-testid="continue-after-consequence-btn"
            >
              <span>
                {consequence.completed
                  ? storyLang === "bn"
                    ? "ফাইনাল লাইফ রিভিল দেখুন"
                    : "Reveal My Parallel Life"
                  : storyLang === "bn"
                  ? "পরবর্তী অধ্যায়ে যাও"
                  : "Continue to Next Chapter"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : scene ? (
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl font-semibold text-white sm:text-5xl">
              {pickText(scene.titleEn, scene.titleBn, scene.titleBanglish)}
            </h1>
            <TypewriterSubtitle
              text={pickText(scene.narrativeEn, scene.narrativeBn, scene.narrativeBanglish)}
              className="mt-3 text-base leading-relaxed text-slate-100/95 sm:text-lg"
            />
          </div>
        ) : null}
      </CinematicScenePlayer>

      {/* DECISION CARDS + CUSTOM DECISION INPUT */}
      {!consequence && scene && (
        <div className="mt-6 space-y-3">
          {error && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-xs text-red-200" role="alert">
              <span>{error}</span>
              {lastAttempt && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void submitDecision(lastAttempt.choiceId, lastAttempt.customText)}
                  className="rounded-full border border-red-300/40 bg-red-500/20 px-4 py-1 font-semibold text-white"
                >
                  {storyLang === "bn" ? "আবার চেষ্টা করুন" : "Retry"}
                </button>
              )}
            </div>
          )}
          {clarification && (
            <div className="rounded-2xl border border-amber-400/45 bg-amber-500/10 p-4 text-xs text-amber-200">
              {clarification}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {scene.choices.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                disabled={busy}
                onClick={() => void submitDecision(c.id)}
                data-testid={`story-choice-${idx}`}
                className="surface-card group flex items-start gap-3.5 rounded-2xl p-4 text-left transition-all hover:border-amber-300/60 hover:bg-violet-500/10 disabled:opacity-60"
              >
                <span
                  className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                  style={{ backgroundColor: "rgba(139,92,246,0.22)", color: "var(--accent-gold)" }}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="text-sm font-medium leading-snug sm:text-base">
                  {pickText(c.labelEn, c.labelBn, c.labelBanglish)}
                </span>
              </button>
            ))}
          </div>

          {/* WRITE YOUR OWN DECISION (Bangla / English / Banglish) */}
          <div className="surface-gold-border rounded-2xl p-4">
            {!customOpen ? (
              <button
                type="button"
                onClick={() => setCustomOpen(true)}
                className="flex w-full items-center justify-between text-left text-sm font-medium"
                data-testid="open-custom-decision-btn"
              >
                <span className="inline-flex items-center gap-2" style={{ color: "var(--accent-gold)" }}>
                  <PenLine className="h-4 w-4" />
                  <span>
                    {storyLang === "bn"
                      ? "নিজের সিদ্ধান্ত লিখুন (বাংলা, English বা Banglish)"
                      : "Write your own decision (Bengali, English, or Banglish)"}
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 opacity-70" />
              </button>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void submitDecision(undefined, customText);
                }}
                className="space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span style={{ color: "var(--accent-gold)" }}>
                    {storyLang === "bn"
                      ? "এই মুহূর্তে আপনি কী করতে চান?"
                      : "What would you do in this moment?"}
                  </span>
                  <button type="button" onClick={() => setCustomOpen(false)} className="opacity-70 hover:opacity-100">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    required
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    placeholder="e.g., Age theke coding sikhe nijer ekta choto project banabo..."
                    className="flex-1 rounded-xl border bg-transparent px-4 py-2.5 text-sm"
                    style={{ borderColor: "var(--border-subtle)" }}
                    data-testid="custom-decision-input"
                    autoFocus
                  />
                  <button
                    type="submit"
                    disabled={busy || !customText.trim()}
                    className="btn-primary rounded-full px-6 py-2.5 text-xs font-semibold disabled:opacity-50"
                    data-testid="submit-custom-decision-btn"
                  >
                    {busy ? "..." : storyLang === "bn" ? "গল্পে যুক্ত করো" : "Take This Path"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* SIMPLE DECISION HISTORY & BRANCHING DRAWER */}
      {historyOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div
            className="flex h-full w-full max-w-md flex-col border-l p-6"
            style={{ backgroundColor: "var(--bg)", borderColor: "var(--border-subtle)" }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">
                {storyLang === "bn" ? "সিদ্ধান্তের ইতিহাস ও শাখা" : "Decision History"}
              </h2>
              <button type="button" onClick={() => setHistoryOpen(false)} aria-label="Close drawer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
              {storyLang === "bn"
                ? "মূল গল্প অপরিবর্তিত রেখে যেকোনো পুরোনো সিদ্ধান্ত থেকে নতুন বিকল্প শাখা শুরু করুন।"
                : "Return to any earlier moment to explore an alternate branch—your original journey remains intact."}
            </p>

            <div className="mt-5 flex-1 space-y-3 overflow-y-auto pr-1">
              {universe.timelineNodes.map((n) => (
                <div key={n.id} className="surface-card rounded-2xl p-4 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold" style={{ color: "var(--accent-gold)" }}>
                      Age {n.age} ({n.year})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setBranchingNodeId(n.id);
                        setBranchName(`${universe.name} — Alt @ Age ${n.age}`);
                      }}
                      className="inline-flex items-center gap-1 font-medium hover:underline"
                      style={{ color: "var(--accent-teal)" }}
                      data-testid={`branch-node-${n.sequenceIndex}`}
                    >
                      <GitBranch className="h-3.5 w-3.5" />
                      <span>{storyLang === "bn" ? "এখান থেকে অন্য শাখা" : "Branch from here"}</span>
                    </button>
                  </div>
                  <p className="mt-1 font-medium">
                    {storyLang === "bn" ? n.eventTitleBn : n.eventTitleEn}
                  </p>
                  {(n.choiceLabelEn || n.choiceLabelBn) && (
                    <p className="mt-1 opacity-75">
                      → {storyLang === "bn" ? n.choiceLabelBn : n.choiceLabelEn}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {branchingNodeId && (
              <form
                onSubmit={handleBranch}
                className="mt-4 space-y-3 rounded-2xl border p-4"
                style={{ borderColor: "var(--border)" }}
              >
                <p className="text-xs font-semibold" style={{ color: "var(--accent-gold)" }}>
                  Name your new parallel branch
                </p>
                <input
                  type="text"
                  required
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  className="w-full rounded-xl border bg-transparent px-3 py-2 text-xs"
                  style={{ borderColor: "var(--border-subtle)" }}
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setBranchingNodeId(null)}
                    className="rounded-full border px-3 py-1.5 text-xs"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={branchBusy}
                    className="btn-primary rounded-full px-4 py-1.5 text-xs font-semibold"
                    data-testid="confirm-branch-btn"
                  >
                    {branchBusy ? "Branching..." : "Start Branch"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
