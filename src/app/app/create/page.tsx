"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, MessageCircle, RotateCcw, Sparkles, SkipForward } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { parseBanglishInput, extractAgeFromText, type StoryOutputLanguage } from "@/domain/nlu/banglish";

const DRAFT_STORAGE_KEY = "parallellife_onboarding_draft_v2";

type ModeType = "REWRITE_PAST" | "SIMULATE_FUTURE" | "NEW_LIFE";

interface QuestionStep {
  id: "mode" | "name" | "age" | "upbringing" | "dream" | "current" | "alternate" | "confirm";
  promptEn: string;
  promptBn: string;
  hintEn: string;
  hintBn: string;
  examples?: string[];
  skippable?: boolean;
}

const QUESTIONS: QuestionStep[] = [
  {
    id: "mode",
    promptEn: "Which parallel story would you like to live today?",
    promptBn: "আজ কোন সমান্তরাল গল্পটি অনুভব করতে চান?",
    hintEn: "A complete animated journey takes 5–10 minutes.",
    hintBn: "সম্পূর্ণ গল্পটি শেষ করতে সাধারণত ৫–১০ মিনিট লাগে।",
  },
  {
    id: "name",
    promptEn: "What is your name or nickname?",
    promptBn: "আপনার নাম বা ডাকনাম কী?",
    hintEn: "You can also play as an anonymous fictional character.",
    hintBn: "আপনি চাইলে কাল্পনিক বা অজ্ঞাতনামা চরিত্র হিসেবেও খেলতে পারেন।",
    examples: ["Pranto", "রাইসা", "Anonymous Traveler"],
    skippable: true,
  },
  {
    id: "age",
    promptEn: "How old are you?",
    promptBn: "আপনার বর্তমান বয়স কত?",
    hintEn: "Type a number in English, Bengali, or Banglish (e.g., 23 or 'ami 23 bochor').",
    hintBn: "ইংরেজি, বাংলা বা বাংলিশে লিখুন (যেমন: 23, ২৩ বা 'ami 23 bochor')।",
    examples: ["23", "19", "28", "২৫ বছর"],
  },
  {
    id: "upbringing",
    promptEn: "Where did you grow up?",
    promptBn: "আপনার শৈশব কোথায় কেটেছে?",
    hintEn: "Write naturally in Bangla, English, or Banglish—we understand all three.",
    hintBn: "বাংলা, English বা Banglish—যেকোনো ভাষায় স্বাভাবিকভাবে লিখুন।",
    examples: ["Choto belay grame boro hoici", "Cumilla district town", "ঢাকা শহরে বড় হয়েছি"],
  },
  {
    id: "dream",
    promptEn: "What was your childhood dream?",
    promptBn: "ছোটবেলায় কী হওয়ার স্বপ্ন দেখতেন?",
    hintEn: "A profession, a creative passion, or a quiet dream you still remember.",
    hintBn: "যেকোনো স্বপ্ন—পাইলট, ডাক্তার, লেখক, ক্রিকেটার, কিংবা নতুন কিছু গড়া।",
    examples: ["Amar iccha chilo pilot hoite", "Cricketer hote chaitam", "Want to become a software builder"],
    skippable: true,
  },
  {
    id: "current",
    promptEn: "What are you currently doing?",
    promptBn: "বর্তমানে আপনি কী করছেন?",
    hintEn: "Feel free to skip if you prefer not to share.",
    hintBn: "ব্যক্তিগত মনে হলে এটি সহজেই এড়িয়ে যেতে পারেন।",
    examples: ["Varsity te CSE portesi", "Dhaka te job kortesi", "College student"],
    skippable: true,
  },
  {
    id: "alternate",
    promptEn: "Which past decision would you change—or what alternate life would you explore?",
    promptBn: "অতীতের কোন সিদ্ধান্ত বদলাতে চান—বা কোন বিকল্প জীবন দেখতে চান?",
    hintEn: "Example: 'Age theke coding sikha uchit chilo' or 'What if I moved abroad after college?'",
    hintBn: "যেমন: 'Age theke coding sikha uchit chilo' অথবা 'বিদেশে উচ্চশিক্ষা নিলে কেমন হতো?'",
    examples: [
      "Age theke coding sikha uchit chilo",
      "Bideshe higher studies korte gele kemon hoto",
      "Nijer business shuru korle ki hoto",
    ],
  },
  {
    id: "confirm",
    promptEn: "Here is what we understood—ready to begin Scene 1?",
    promptBn: "আমরা আপনার গল্পের শুরুটা এভাবে বুঝেছি—দৃশ্য ১ শুরু করবেন?",
    hintEn: "Choose your preferred story narration language below.",
    hintBn: "নিচে আপনার পছন্দের গল্পের ভাষা বেছে নিন।",
  },
];

function ConversationalOnboardingInner() {
  const { locale, refreshAuth } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlMode = searchParams.get("mode");
  const initialMode: ModeType =
    urlMode === "SIMULATE_FUTURE" || urlMode === "NEW_LIFE" || urlMode === "REWRITE_PAST"
      ? urlMode
      : "REWRITE_PAST";

  const [stepIdx, setStepIdx] = useState(urlMode ? 1 : 0);
  const [mode, setMode] = useState<ModeType>(initialMode);
  const [nameInput, setNameInput] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [ageInput, setAgeInput] = useState("23");
  const [upbringingInput, setUpbringingInput] = useState("");
  const [dreamInput, setDreamInput] = useState("");
  const [currentInput, setCurrentInput] = useState("");
  const [alternateInput, setAlternateInput] = useState("");
  const [storyOutputLanguage, setStoryOutputLanguage] = useState<StoryOutputLanguage>(
    locale === "bn" ? "bn" : "en"
  );

  const [understoodNote, setUnderstoodNote] = useState<string | null>(null);
  const [clarificationMsg, setClarificationMsg] = useState<string | null>(null);
  const [parsedSettlement, setParsedSettlement] = useState<"VILLAGE" | "TOWN" | "CITY">("VILLAGE");
  const [parsedDivision, setParsedDivision] = useState<string | null>(null);
  const [parsedDistrict, setParsedDistrict] = useState<string | null>(null);
  const [inferredInterests, setInferredInterests] = useState<string[]>([]);
  const [inferredTags, setInferredTags] = useState<string[]>([]);
  const [launching, setLaunching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [draftRestored, setDraftRestored] = useState(false);

  // Preserve onboarding draft automatically in sessionStorage so errors or reloads never lose answers
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const d = JSON.parse(saved) as Record<string, unknown>;
        if (!urlMode && (d.mode === "REWRITE_PAST" || d.mode === "SIMULATE_FUTURE" || d.mode === "NEW_LIFE")) {
          setMode(d.mode);
        }
        if (typeof d.nameInput === "string") setNameInput(d.nameInput);
        if (typeof d.isAnonymous === "boolean") setIsAnonymous(d.isAnonymous);
        if (typeof d.ageInput === "string") setAgeInput(d.ageInput);
        if (typeof d.upbringingInput === "string") setUpbringingInput(d.upbringingInput);
        if (typeof d.dreamInput === "string") setDreamInput(d.dreamInput);
        if (typeof d.currentInput === "string") setCurrentInput(d.currentInput);
        if (typeof d.alternateInput === "string") setAlternateInput(d.alternateInput);
        if (d.storyOutputLanguage === "en" || d.storyOutputLanguage === "bn" || d.storyOutputLanguage === "banglish") {
          setStoryOutputLanguage(d.storyOutputLanguage);
        }
      }
    } catch {
      // ignore corrupted draft
    } finally {
      setDraftRestored(true);
    }
  }, [urlMode]);

  useEffect(() => {
    if (!draftRestored || typeof window === "undefined") return;
    try {
      sessionStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          mode,
          nameInput,
          isAnonymous,
          ageInput,
          upbringingInput,
          dreamInput,
          currentInput,
          alternateInput,
          storyOutputLanguage,
        })
      );
    } catch {
      // storage quota full or disabled
    }
  }, [
    ageInput,
    alternateInput,
    currentInput,
    draftRestored,
    dreamInput,
    isAnonymous,
    mode,
    nameInput,
    storyOutputLanguage,
    upbringingInput,
  ]);

  const currentQ = QUESTIONS[stepIdx];

  const analyzeFieldAndContinue = async (skip = false) => {
    setClarificationMsg(null);
    setUnderstoodNote(null);

    if (currentQ.id === "upbringing" && !skip && upbringingInput.trim()) {
      const res = await fetch("/api/nlu/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ field: "upbringing", text: upbringingInput }),
      }).catch(() => null);
      const json = res ? await res.json().catch(() => null) : null;
      const parsed = json?.ok ? json.data.parsed : parseBanglishInput("upbringing", upbringingInput);

      if (parsed.needsClarification) {
        setClarificationMsg(
          locale === "bn" ? parsed.clarificationQuestionBn : parsed.clarificationQuestionEn
        );
        return;
      }
      if (parsed.settlementType) setParsedSettlement(parsed.settlementType);
      if (parsed.division) setParsedDivision(parsed.division);
      if (parsed.district) setParsedDistrict(parsed.district);
      setUnderstoodNote(locale === "bn" ? parsed.normalizedMeaningBn : parsed.normalizedMeaningEn);
    }

    if (currentQ.id === "dream" && !skip && dreamInput.trim()) {
      const res = await fetch("/api/nlu/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ field: "dream", text: dreamInput }),
      }).catch(() => null);
      const json = res ? await res.json().catch(() => null) : null;
      const parsed = json?.ok ? json.data.parsed : parseBanglishInput("dream", dreamInput);

      if (parsed.needsClarification) {
        setClarificationMsg(
          locale === "bn" ? parsed.clarificationQuestionBn : parsed.clarificationQuestionEn
        );
        return;
      }
      setInferredInterests((prev) => Array.from(new Set([...prev, ...(parsed.inferredInterests || [])])));
      setInferredTags((prev) => Array.from(new Set([...prev, ...(parsed.inferredTags || [])])));
      setUnderstoodNote(locale === "bn" ? parsed.normalizedMeaningBn : parsed.normalizedMeaningEn);
    }

    if (currentQ.id === "alternate" && !skip && alternateInput.trim()) {
      const res = await fetch("/api/nlu/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ field: "alternate_decision", text: alternateInput }),
      }).catch(() => null);
      const json = res ? await res.json().catch(() => null) : null;
      const parsed = json?.ok
        ? json.data.parsed
        : parseBanglishInput("alternate_decision", alternateInput);

      if (parsed.needsClarification) {
        setClarificationMsg(
          locale === "bn" ? parsed.clarificationQuestionBn : parsed.clarificationQuestionEn
        );
        return;
      }
      setInferredInterests((prev) => Array.from(new Set([...prev, ...(parsed.inferredInterests || [])])));
      setInferredTags((prev) => Array.from(new Set([...prev, ...(parsed.inferredTags || [])])));
      setUnderstoodNote(locale === "bn" ? parsed.normalizedMeaningBn : parsed.normalizedMeaningEn);
    }

    setStepIdx((i) => Math.min(QUESTIONS.length - 1, i + 1));
  };

  const handleLaunchStory = async () => {
    setLaunching(true);
    setError(null);
    setErrorCode(null);
    try {
      const parsedAge = extractAgeFromText(ageInput) ?? 23;
      const currentYear = new Date().getFullYear();
      const birthYear = Math.max(1960, Math.min(2016, currentYear - parsedAge));
      const cleanName = isAnonymous ? "Anonymous Traveler" : nameInput.trim() || "Pranto";

      const dreamParsed = parseBanglishInput("dream", dreamInput || "exploring a dream");
      const altParsed = parseBanglishInput(
        "alternate_decision",
        alternateInput || "exploring an alternative crossroads"
      );
      const upParsed = parseBanglishInput("upbringing", upbringingInput || "Bangladeshi village");

      const allInterests = Array.from(
        new Set([
          ...inferredInterests,
          ...dreamParsed.inferredInterests,
          ...altParsed.inferredInterests,
        ])
      );
      const allTags = Array.from(
        new Set([...inferredTags, ...dreamParsed.inferredTags, ...altParsed.inferredTags])
      );

      const cleanDream = dreamParsed.normalizedMeaningEn
        .replace(/^Childhood dream:\s*/i, "")
        .slice(0, 280);

      const res = await fetch("/api/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          isAnonymous,
          mode,
          birthYear,
          startingAge: parsedAge,
          country: "Bangladesh",
          division: upParsed.division ?? parsedDivision,
          district: upParsed.district ?? parsedDistrict,
          settlementType: upParsed.settlementType || parsedSettlement,
          financialResources: "moderate",
          familySupport: "warm",
          responsibilities: "balanced",
          interests: allInterests.length > 0 ? allInterests.slice(0, 12) : ["curiosity"],
          dreams: [cleanDream],
          storyOutputLanguage,
          upbringingText: upParsed.normalizedMeaningEn.slice(0, 280),
          childhoodDream: cleanDream,
          currentActivity: currentInput.trim().slice(0, 280),
          alternateDesire: altParsed.normalizedMeaningEn.slice(0, 380),
          inferredTags: allTags.slice(0, 16),
          realLifeBaseline:
            mode === "REWRITE_PAST"
              ? {
                  upbringingText: upParsed.normalizedMeaningEn.slice(0, 280),
                  childhoodDream: cleanDream,
                  currentActivity: currentInput.trim().slice(0, 280),
                  alternateDesire: altParsed.normalizedMeaningEn.slice(0, 380),
                }
              : null,
        }),
      });

      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        setErrorCode(json?.error?.code || `HTTP_${res.status}`);
        setError(
          json?.error?.message ||
            (locale === "bn"
              ? "দৃশ্য ১ শুরু করতে সমস্যা হয়েছে। আপনার সব তথ্য সংরক্ষিত আছে—অনুগ্রহ করে আবার চেষ্টা করুন।"
              : "Could not start Scene 1 right now. Your onboarding answers are preserved—please click Retry.")
        );
      } else {
        if (typeof window !== "undefined") {
          sessionStorage.removeItem(DRAFT_STORAGE_KEY);
        }
        await refreshAuth();
        router.push(`/app/story/${json.data.universe.id}`);
      }
    } catch {
      setErrorCode("NETWORK_ERROR");
      setError(
        locale === "bn"
          ? "সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি। আপনার উত্তরগুলো সংরক্ষিত আছে—অনুগ্রহ করে আবার চেষ্টা করুন।"
          : "Could not reach the ParallelLife server. Your answers are preserved—please click Retry once the server is running."
      );
    } finally {
      setLaunching(false);
    }
  };

  const getCurrentValue = () => {
    if (currentQ.id === "name") return nameInput;
    if (currentQ.id === "age") return ageInput;
    if (currentQ.id === "upbringing") return upbringingInput;
    if (currentQ.id === "dream") return dreamInput;
    if (currentQ.id === "current") return currentInput;
    if (currentQ.id === "alternate") return alternateInput;
    return "";
  };

  const setCurrentValue = (val: string) => {
    if (currentQ.id === "name") setNameInput(val);
    if (currentQ.id === "age") setAgeInput(val);
    if (currentQ.id === "upbringing") setUpbringingInput(val);
    if (currentQ.id === "dream") setDreamInput(val);
    if (currentQ.id === "current") setCurrentInput(val);
    if (currentQ.id === "alternate") setAlternateInput(val);
  };

  const liveUpbringing = parseBanglishInput("upbringing", upbringingInput || "Bangladeshi village");
  const liveDream = parseBanglishInput("dream", dreamInput || "a childhood dream");
  const liveAlt = parseBanglishInput("alternate_decision", alternateInput || "another crossroads");

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 pb-28 sm:px-6 lg:py-16">
      <div className="surface-gold-border relative overflow-hidden rounded-3xl p-6 sm:p-10">
        {/* Progress bar */}
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
            <MessageCircle className="h-3.5 w-3.5" />
            <span>
              {locale === "bn"
                ? `পরিচিতি ${stepIdx + 1} / ${QUESTIONS.length}`
                : `Introduction ${stepIdx + 1} of ${QUESTIONS.length}`}
            </span>
          </span>
          <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            বাংলা • English • Banglish
          </span>
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${((stepIdx + 1) / QUESTIONS.length) * 100}%`,
              background: "linear-gradient(90deg, #8B5CF6, #F5C478)",
            }}
          />
        </div>

        {/* Question Headline */}
        <h1 className="font-display mt-8 text-3xl font-semibold leading-snug sm:text-4xl">
          {locale === "bn" ? currentQ.promptBn : currentQ.promptEn}
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
          {locale === "bn" ? currentQ.hintBn : currentQ.hintEn}
        </p>

        {understoodNote && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-teal-400/40 bg-teal-500/10 px-4 py-2.5 text-xs text-teal-200">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{understoodNote}</span>
          </div>
        )}

        {clarificationMsg && (
          <div className="mt-4 rounded-xl border border-amber-400/45 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
            {clarificationMsg}
          </div>
        )}

        {error && (
          <div
            className="mt-4 space-y-3 rounded-2xl border border-red-500/45 bg-red-500/10 px-4 py-3.5 text-xs text-red-200"
            role="alert"
            data-testid="onboarding-error-banner"
          >
            <p className="font-medium">{error}</p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={launching}
                onClick={() => void handleLaunchStory()}
                className="inline-flex items-center gap-1.5 rounded-full border border-red-300/40 bg-red-500/20 px-4 py-1.5 font-semibold text-white hover:bg-red-500/30"
                data-testid="retry-launch-btn"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{locale === "bn" ? "আবার চেষ্টা করুন" : "Retry Starting Scene 1"}</span>
              </button>
              {errorCode === "GUEST_LIMIT_REACHED" && (
                <>
                  <Link href="/register" className="rounded-full border border-amber-300/50 px-3.5 py-1.5 font-semibold text-amber-200">
                    {locale === "bn" ? "ফ্রি অ্যাকাউন্ট খুলুন" : "Create Free Account"}
                  </Link>
                  <Link href="/app/universes" className="rounded-full border border-white/20 px-3.5 py-1.5 text-slate-200">
                    {locale === "bn" ? "আমার যাত্রা দেখুন" : "Open My Journeys"}
                  </Link>
                </>
              )}
            </div>
          </div>
        )}

        {/* STEP CONTENT */}
        <div className="mt-6">
          {currentQ.id === "mode" && (
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { id: "REWRITE_PAST", en: "Rewrite My Past", bn: "অতীত নতুন করে লিখি" },
                { id: "SIMULATE_FUTURE", en: "Explore My Future", bn: "ভবিষ্যৎ কল্পনা করি" },
                { id: "NEW_LIFE", en: "Start a New Life", bn: "নতুন জীবন শুরু করি" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id as ModeType)}
                  className="rounded-2xl border p-4 text-left transition-colors"
                  style={{
                    borderColor: mode === m.id ? "var(--accent-gold)" : "var(--border-subtle)",
                    backgroundColor: mode === m.id ? "rgba(139,92,246,0.22)" : "transparent",
                  }}
                >
                  <p className="font-display text-xl font-semibold">{locale === "bn" ? m.bn : m.en}</p>
                </button>
              ))}
            </div>
          )}

          {currentQ.id !== "mode" && currentQ.id !== "confirm" && (
            <div className="space-y-4">
              <input
                type="text"
                disabled={currentQ.id === "name" && isAnonymous}
                value={getCurrentValue()}
                onChange={(e) => setCurrentValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void analyzeFieldAndContinue(false);
                  }
                }}
                placeholder={
                  currentQ.examples?.[0] ||
                  (locale === "bn" ? "এখানে লিখুন..." : "Type naturally in English, Bangla, or Banglish...")
                }
                className="w-full rounded-2xl border bg-transparent px-5 py-4 text-base"
                style={{ borderColor: "var(--border)" }}
                data-testid={`intro-input-${currentQ.id}`}
                autoFocus
              />

              {currentQ.id === "name" && (
                <label className="inline-flex items-center gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                  />
                  <span>{locale === "bn" ? "অজ্ঞাতনামা (Anonymous) চরিত্র হিসেবে শুরু করুন" : "Keep my character anonymous"}</span>
                </label>
              )}

              {currentQ.examples && (
                <div className="flex flex-wrap gap-2">
                  {currentQ.examples.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => {
                        if (currentQ.id === "name" && ex === "Anonymous Traveler") {
                          setIsAnonymous(true);
                        } else {
                          setIsAnonymous(false);
                          setCurrentValue(ex);
                        }
                      }}
                      className="rounded-full border px-3.5 py-1.5 text-xs transition-colors hover:border-amber-300/60"
                      style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
                    >
                      “{ex}”
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentQ.id === "confirm" && (
            <div className="space-y-5">
              <div className="space-y-2.5 rounded-2xl border p-5 text-sm" style={{ borderColor: "var(--border-subtle)" }}>
                <p>
                  <strong style={{ color: "var(--accent-gold)" }}>
                    {locale === "bn" ? "চরিত্র: " : "Character: "}
                  </strong>
                  {isAnonymous ? "Anonymous Traveler" : nameInput.trim() || "Pranto"} (
                  {locale === "bn" ? `বয়স ${extractAgeFromText(ageInput) ?? 23}` : `Age ${extractAgeFromText(ageInput) ?? 23}`})
                </p>
                <p>
                  <strong style={{ color: "var(--accent-gold)" }}>
                    {locale === "bn" ? "শৈশব: " : "Upbringing: "}
                  </strong>
                  {locale === "bn" ? liveUpbringing.normalizedMeaningBn : liveUpbringing.normalizedMeaningEn}
                </p>
                {dreamInput.trim() && (
                  <p>
                    <strong style={{ color: "var(--accent-gold)" }}>
                      {locale === "bn" ? "শৈশবের স্বপ্ন: " : "Childhood Dream: "}
                    </strong>
                    {(locale === "bn" ? liveDream.normalizedMeaningBn : liveDream.normalizedMeaningEn)
                      .replace(/^(Childhood dream:|শৈশবের স্বপ্ন:)\s*/i, "")}
                  </p>
                )}
                {alternateInput.trim() && (
                  <p>
                    <strong style={{ color: "var(--accent-teal)" }}>
                      {locale === "bn" ? "বিকল্প পথ: " : "Parallel Crossroads: "}
                    </strong>
                    {locale === "bn" ? liveAlt.normalizedMeaningBn : liveAlt.normalizedMeaningEn}
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  {locale === "bn" ? "গল্পের ভাষা নির্বাচন করুন" : "Choose Story Narration Language"}
                </p>
                <div className="mt-2 grid grid-cols-3 gap-2.5">
                  {[
                    { id: "bn", label: "বাংলা" },
                    { id: "en", label: "English" },
                    { id: "banglish", label: "Banglish" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setStoryOutputLanguage(opt.id as StoryOutputLanguage)}
                      className="rounded-xl border py-2.5 text-sm font-medium"
                      style={{
                        borderColor:
                          storyOutputLanguage === opt.id ? "var(--accent-gold)" : "var(--border-subtle)",
                        backgroundColor:
                          storyOutputLanguage === opt.id ? "rgba(139,92,246,0.22)" : "transparent",
                      }}
                      data-testid={`story-lang-${opt.id}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Footer */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-6" style={{ borderColor: "var(--border-subtle)" }}>
          {stepIdx > 0 ? (
            <button
              type="button"
              onClick={() => setStepIdx((i) => i - 1)}
              className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-medium"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{locale === "bn" ? "পেছনে" : "Back"}</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2.5">
            {currentQ.skippable && (
              <button
                type="button"
                onClick={() => void analyzeFieldAndContinue(true)}
                className="inline-flex items-center gap-1 rounded-full border px-4 py-2.5 text-xs"
                style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
              >
                <SkipForward className="h-3.5 w-3.5" />
                <span>{locale === "bn" ? "এড়িয়ে যান" : "Skip"}</span>
              </button>
            )}

            {currentQ.id !== "confirm" ? (
              <button
                type="button"
                onClick={() => void analyzeFieldAndContinue(false)}
                className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
                data-testid="creator-next-btn"
              >
                <span>{locale === "bn" ? "পরবর্তী" : "Next"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={launching}
                onClick={() => void handleLaunchStory()}
                className="btn-primary inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold"
                data-testid="creator-launch-btn"
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  {launching
                    ? locale === "bn"
                      ? "দৃশ্য ১ প্রস্তুত হচ্ছে..."
                      : "Opening Scene 1..."
                    : locale === "bn"
                    ? "সমান্তরাল চলচ্চিত্র শুরু করুন"
                    : "Start Scene 1"}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CharacterCreatePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Preparing introduction...</div>}>
      <ConversationalOnboardingInner />
    </Suspense>
  );
}
