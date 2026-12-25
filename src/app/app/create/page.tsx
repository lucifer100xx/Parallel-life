"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Sparkles, Check } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { BANGLADESH_DIVISIONS } from "@/domain/events/schema";
import { CHARACTER_PRESETS } from "@/domain/simulation/types";

const INTEREST_OPTIONS = [
  { id: "programming", en: "Programming & Tech", bn: "প্রোগ্রামিং ও প্রযুক্তি" },
  { id: "cricket", en: "Cricket & Sports", bn: "ক্রিকেট ও খেলাধুলা" },
  { id: "writing", en: "Writing & Literature", bn: "লেখালেখি ও সাহিত্য" },
  { id: "music", en: "Music & Arts", bn: "সঙ্গীত ও শিল্পকলা" },
  { id: "science", en: "Science & Research", bn: "বিজ্ঞান ও গবেষণা" },
  { id: "business", en: "Business & Trade", bn: "ব্যবসা ও উদ্যোগ" },
  { id: "photography", en: "Photography & Film", bn: "ফটোগ্রাফি ও চলচ্চিত্র" },
  { id: "community", en: "Teaching & Community", bn: "শিক্ষকতা ও সমাজসেবা" },
];

const DREAM_OPTIONS = [
  { id: "public_university", en: "Public University Campus", bn: "পাবলিক বিশ্ববিদ্যালয়" },
  { id: "software_engineering", en: "Software & Innovation", bn: "সফটওয়্যার ও উদ্ভাবন" },
  { id: "global_career", en: "Higher Studies / Career Abroad", bn: "বিদেশে উচ্চশিক্ষা বা ক্যারিয়ার" },
  { id: "own_company", en: "Build Own Business", bn: "নিজস্ব ব্যবসা গড়া" },
  { id: "author", en: "Creative & Artistic Voice", bn: "সৃজনশীল শিল্পী হওয়া" },
  { id: "support_family", en: "Peaceful Family Life in BD", bn: "পরিবার নিয়ে শান্তিপূর্ণ জীবন" },
];

function CharacterCreatorInner() {
  const { locale, refreshAuth } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = (searchParams.get("mode") as "REWRITE_PAST" | "SIMULATE_FUTURE" | "NEW_LIFE" | "PARALLEL_UNIVERSE") || "NEW_LIFE";

  const [step, setStep] = useState(1);
  const [mode, setMode] = useState(initialMode);
  const [presetKey, setPresetKey] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [birthYear, setBirthYear] = useState(2001);
  const [startingAge, setStartingAge] = useState(initialMode === "SIMULATE_FUTURE" ? 23 : 6);
  const [gender, setGender] = useState("");
  const [division, setDivision] = useState("Dhaka");
  const [district, setDistrict] = useState("Dhaka");
  const [settlementType, setSettlementType] = useState<"VILLAGE" | "TOWN" | "CITY">("CITY");
  const [financialResources, setFinancialResources] = useState<"modest" | "moderate" | "comfortable">("moderate");
  const [familySupport, setFamilySupport] = useState<"warm" | "supportive" | "practical" | "mixed">("supportive");
  const [responsibilities, setResponsibilities] = useState<"light" | "balanced" | "moderate" | "high">("balanced");
  const [educationBackground, setEducationBackground] = useState("");
  const [interests, setInterests] = useState<string[]>(["programming", "writing"]);
  const [dreams, setDreams] = useState<string[]>(["software_engineering"]);
  const [universeName, setUniverseName] = useState("");
  const [timeHorizonYears, setTimeHorizonYears] = useState(10);
  const [rewritePrompt, setRewritePrompt] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applyPreset = (key: string) => {
    const preset = CHARACTER_PRESETS.find((p) => p.key === key);
    if (!preset) return;
    setPresetKey(key);
    setBirthYear(preset.defaults.birthYear);
    setStartingAge(preset.defaults.startingAge);
    setDivision(preset.defaults.division);
    setDistrict(preset.defaults.district);
    setSettlementType(preset.defaults.settlementType);
    setFinancialResources(preset.defaults.financialResources as "modest" | "moderate" | "comfortable");
    setFamilySupport(preset.defaults.familySupport as "warm" | "supportive" | "practical" | "mixed");
    setResponsibilities(preset.defaults.responsibilities as "light" | "balanced" | "moderate" | "high");
    setInterests(preset.defaults.interests);
    setDreams(preset.defaults.dreams);
  };

  const toggleSelection = (list: string[], setList: (v: string[]) => void, id: string) => {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: isAnonymous ? "Anonymous Traveler" : name.trim() || "Ayan",
          isAnonymous,
          mode,
          presetKey,
          birthYear,
          startingAge,
          gender: gender || null,
          country: "Bangladesh",
          division,
          district,
          settlementType,
          financialResources,
          educationBackground: educationBackground || null,
          interests,
          dreams,
          familySupport,
          responsibilities,
          universeName: universeName.trim() || undefined,
          timeHorizonYears: mode === "SIMULATE_FUTURE" ? timeHorizonYears : undefined,
          realLifeBaseline:
            mode === "REWRITE_PAST"
              ? { turningPointPrompt: rewritePrompt || "Exploring an alternate past crossroads" }
              : null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error?.message || "Could not create character.");
      } else {
        await refreshAuth();
        router.push(`/app/story/${json.data.universe.id}`);
      }
    } catch {
      setError("Network error creating character.");
    } finally {
      setSubmitting(false);
    }
  };

  const divisions = Object.keys(BANGLADESH_DIVISIONS);
  const districts = BANGLADESH_DIVISIONS[division] || ["Dhaka"];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 pb-24 sm:px-6 lg:pb-14">
      <div className="surface-gold-border rounded-3xl p-6 sm:p-10">
        {/* Progress Indicator */}
        <div className="flex items-center justify-between text-xs">
          <span style={{ color: "var(--accent-gold)" }} className="font-semibold uppercase tracking-widest">
            {locale === "bn" ? `ধাপ ${step} / ৪` : `Step ${step} of 4`}
          </span>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map((n) => (
              <span
                key={n}
                className="h-2 w-8 rounded-full transition-colors"
                style={{
                  backgroundColor: n <= step ? "var(--accent-gold)" : "var(--border-subtle)",
                }}
              />
            ))}
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* STEP 1: Mode & Presets */}
        {step === 1 && (
          <div className="mt-6">
            <h1 className="font-display text-3xl font-semibold sm:text-4xl">
              {locale === "bn" ? "আপনার অভিজ্ঞতার ধরন ও প্রিসেট বেছে নিন" : "Choose your mode & starting inspiration"}
            </h1>
            <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
              {locale === "bn"
                ? "সব দৃশ্যকল্প কাল্পনিক—যেকোনো সংবেদনশীল প্রশ্ন আপনি এড়িয়ে যেতে পারবেন।"
                : "All scenarios are fictional storytelling. You can skip any optional field at any step."}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { id: "REWRITE_PAST", en: "Rewrite the Past", bn: "অতীত নতুন করে লিখুন", sub: "Return to a key childhood/youth choice" },
                { id: "SIMULATE_FUTURE", en: "Simulate the Future", bn: "ভবিষ্যৎ কল্পনা করুন", sub: "Explore 1, 5, 10, or 20-year horizons" },
                { id: "NEW_LIFE", en: "Create a New Life", bn: "নতুন কাল্পনিক জীবন", sub: "Start fresh from childhood or any age" },
                { id: "PARALLEL_UNIVERSE", en: "Parallel Universe", bn: "সমান্তরাল মহাবিশ্ব", sub: "Build a branch-ready alternate timeline" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id as typeof mode)}
                  className="rounded-2xl border p-4 text-left transition-colors"
                  style={{
                    borderColor: mode === m.id ? "var(--accent-gold)" : "var(--border-subtle)",
                    backgroundColor: mode === m.id ? "rgba(139, 92, 246, 0.16)" : "transparent",
                  }}
                >
                  <p className="font-semibold">{locale === "bn" ? m.bn : m.en}</p>
                  <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>{m.sub}</p>
                </button>
              ))}
            </div>

            <div className="mt-8">
              <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-teal)" }}>
                {locale === "bn" ? "দ্রুত কাল্পনিক প্রিসেট (ঐচ্ছিক)" : "Quick Fictional Presets (Optional)"}
              </h2>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {CHARACTER_PRESETS.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => applyPreset(p.key)}
                    className="rounded-xl border p-3 text-left text-xs transition-colors"
                    style={{
                      borderColor: presetKey === p.key ? "var(--accent-teal)" : "var(--border-subtle)",
                      backgroundColor: presetKey === p.key ? "rgba(20, 184, 166, 0.15)" : "transparent",
                    }}
                  >
                    <p className="font-semibold">{locale === "bn" ? p.nameBn : p.nameEn}</p>
                    <p className="mt-1 line-clamp-2 opacity-75">
                      {locale === "bn" ? p.descriptionBn : p.descriptionEn}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Identity & Bangladeshi Origin */}
        {step === 2 && (
          <div className="mt-6 space-y-5">
            <h1 className="font-display text-3xl font-semibold">
              {locale === "bn" ? "চরিত্রের পরিচয় ও বাংলাদেশের শিকড়" : "Identity & Bangladeshi Roots"}
            </h1>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  {locale === "bn" ? "চরিত্রের নাম" : "Character Name"}
                </label>
                <input
                  type="text"
                  disabled={isAnonymous}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={locale === "bn" ? "যেমন: তানভীর বা মেহজাবিন" : "e.g., Tanvir or Mehjabin"}
                  className="mt-1.5 w-full rounded-xl border bg-transparent px-4 py-3 text-sm"
                  style={{ borderColor: "var(--border-subtle)" }}
                  data-testid="character-name-input"
                />
                <label className="mt-2 inline-flex items-center gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                  />
                  <span>{locale === "bn" ? "অজ্ঞাতনামা (Anonymous) চরিত্র হিসেবে খেলুন" : "Use anonymous fictional identity"}</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  {locale === "bn" ? "লিঙ্গ (ঐচ্ছিক — এড়িয়ে যেতে পারেন)" : "Gender (Optional — safe to skip)"}
                </label>
                <input
                  type="text"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  placeholder={locale === "bn" ? "ঐচ্ছিক" : "Optional"}
                  className="mt-1.5 w-full rounded-xl border bg-transparent px-4 py-3 text-sm"
                  style={{ borderColor: "var(--border-subtle)" }}
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  {locale === "bn" ? "জন্মসাল (ঐতিহাসিক প্রেক্ষাপট নির্ধারণ করে)" : "Birth Year (Sets Historical Era)"}
                </label>
                <input
                  type="number"
                  min={1960}
                  max={2024}
                  value={birthYear}
                  onChange={(e) => setBirthYear(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border bg-transparent px-4 py-3 text-sm"
                  style={{ borderColor: "var(--border-subtle)" }}
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  {locale === "bn" ? "শুরুর বয়স (০–৬৫)" : "Starting Age (0–65)"}
                </label>
                <input
                  type="number"
                  min={0}
                  max={65}
                  value={startingAge}
                  onChange={(e) => setStartingAge(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border bg-transparent px-4 py-3 text-sm"
                  style={{ borderColor: "var(--border-subtle)" }}
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  {locale === "bn" ? "বিভাগ (Division)" : "Division"}
                </label>
                <select
                  value={division}
                  onChange={(e) => {
                    const nextDiv = e.target.value;
                    setDivision(nextDiv);
                    setDistrict(BANGLADESH_DIVISIONS[nextDiv]?.[0] || nextDiv);
                  }}
                  className="mt-1.5 w-full rounded-xl border bg-transparent px-4 py-3 text-sm"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  {divisions.map((div) => (
                    <option key={div} value={div} className="bg-[#141322] text-white">
                      {div}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  {locale === "bn" ? "জেলা (District)" : "District"}
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border bg-transparent px-4 py-3 text-sm"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  {districts.map((dist) => (
                    <option key={dist} value={dist} className="bg-[#141322] text-white">
                      {dist}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                {locale === "bn" ? "বেড়ে ওঠার পরিবেশ" : "Growing Up Setting"}
              </label>
              <div className="mt-2 grid grid-cols-3 gap-3">
                {[
                  { id: "VILLAGE", en: "Village (গ্রাম)", bn: "গ্রাম" },
                  { id: "TOWN", en: "District Town (মফস্বল)", bn: "জেলা শহর / মফস্বল" },
                  { id: "CITY", en: "City (শহর)", bn: "বড় শহর" },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSettlementType(s.id as typeof settlementType)}
                    className="rounded-xl border py-3 text-xs font-medium"
                    style={{
                      borderColor: settlementType === s.id ? "var(--accent-gold)" : "var(--border-subtle)",
                      backgroundColor: settlementType === s.id ? "rgba(245, 196, 120, 0.14)" : "transparent",
                    }}
                  >
                    {locale === "bn" ? s.bn : s.en}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Family, Resources, Interests & Dreams */}
        {step === 3 && (
          <div className="mt-6 space-y-6">
            <h1 className="font-display text-3xl font-semibold">
              {locale === "bn" ? "পরিবার, আগ্রহ ও স্বপ্ন" : "Family Context, Interests & Dreams"}
            </h1>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {locale === "bn"
                ? "কোনো সামাজিক বা আর্থিক পটভূমি কখনোই কোনো চরিত্রের সক্ষমতা বা জীবনের মূল্য সীমাবদ্ধ করে না।"
                : "Background settings only color early storytelling context—they never limit capability or human worth."}
            </p>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                  {locale === "bn" ? "আর্থিক অবস্থা" : "Financial Context"}
                </label>
                <select
                  value={financialResources}
                  onChange={(e) => setFinancialResources(e.target.value as typeof financialResources)}
                  className="mt-1.5 w-full rounded-xl border bg-transparent px-3 py-2.5 text-sm"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <option value="modest" className="bg-[#141322] text-white">Modest / Tight</option>
                  <option value="moderate" className="bg-[#141322] text-white">Moderate / Middle</option>
                  <option value="comfortable" className="bg-[#141322] text-white">Comfortable</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                  {locale === "bn" ? "পরিবারের সমর্থন" : "Family Support"}
                </label>
                <select
                  value={familySupport}
                  onChange={(e) => setFamilySupport(e.target.value as typeof familySupport)}
                  className="mt-1.5 w-full rounded-xl border bg-transparent px-3 py-2.5 text-sm"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <option value="warm" className="bg-[#141322] text-white">Warm & Encouraging</option>
                  <option value="supportive" className="bg-[#141322] text-white">Supportive</option>
                  <option value="practical" className="bg-[#141322] text-white">Practical / Cautious</option>
                  <option value="mixed" className="bg-[#141322] text-white">Mixed / Complex</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                  {locale === "bn" ? "পারিবারিক দায়িত্ব" : "Responsibilities"}
                </label>
                <select
                  value={responsibilities}
                  onChange={(e) => setResponsibilities(e.target.value as typeof responsibilities)}
                  className="mt-1.5 w-full rounded-xl border bg-transparent px-3 py-2.5 text-sm"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <option value="light" className="bg-[#141322] text-white">Light</option>
                  <option value="balanced" className="bg-[#141322] text-white">Balanced</option>
                  <option value="moderate" className="bg-[#141322] text-white">Moderate</option>
                  <option value="high" className="bg-[#141322] text-white">High</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider" style={{ color: "var(--accent-gold)" }}>
                {locale === "bn" ? "আগ্রহ ও শখ (একাধিক বাছাই করুন)" : "Interests & Hobbies"}
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((opt) => {
                  const active = interests.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleSelection(interests, setInterests, opt.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium"
                      style={{
                        borderColor: active ? "var(--accent-teal)" : "var(--border-subtle)",
                        backgroundColor: active ? "rgba(20, 184, 166, 0.18)" : "transparent",
                      }}
                    >
                      {active && <Check className="h-3 w-3" />}
                      <span>{locale === "bn" ? opt.bn : opt.en}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider" style={{ color: "var(--accent-gold)" }}>
                {locale === "bn" ? "ব্যক্তিগত স্বপ্ন (Dream Life Builder)" : "Personal Dreams (Dream Life Builder)"}
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {DREAM_OPTIONS.map((opt) => {
                  const active = dreams.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleSelection(dreams, setDreams, opt.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium"
                      style={{
                        borderColor: active ? "var(--accent-gold)" : "var(--border-subtle)",
                        backgroundColor: active ? "rgba(245, 196, 120, 0.16)" : "transparent",
                      }}
                    >
                      {active && <Check className="h-3 w-3" />}
                      <span>{locale === "bn" ? opt.bn : opt.en}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Universe Name & Launch */}
        {step === 4 && (
          <div className="mt-6 space-y-5">
            <h1 className="font-display text-3xl font-semibold">
              {locale === "bn" ? "আপনার প্রথম মহাবিশ্বের নাম দিন" : "Name your first parallel universe"}
            </h1>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                {locale === "bn" ? "মহাবিশ্বের নাম (ঐচ্ছিক)" : "Universe Name (Optional)"}
              </label>
              <input
                type="text"
                value={universeName}
                onChange={(e) => setUniverseName(e.target.value)}
                placeholder={locale === "bn" ? "যেমন: ঢাকার স্বপ্নযাত্রা" : "e.g., What If I Studied Coding Earlier"}
                className="mt-1.5 w-full rounded-xl border bg-transparent px-4 py-3 text-sm"
                style={{ borderColor: "var(--border-subtle)" }}
              />
            </div>

            {mode === "REWRITE_PAST" && (
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  {locale === "bn" ? "অতীতের কোন সিদ্ধান্তটি বদলে দেখতে চান?" : "Which past crossroads are you re-imagining?"}
                </label>
                <input
                  type="text"
                  value={rewritePrompt}
                  onChange={(e) => setRewritePrompt(e.target.value)}
                  placeholder={locale === "bn" ? "যেমন: যদি আমি গ্রামে না থেকে ঢাকায় বড় হতাম..." : "e.g., What if I grew up in Dhaka instead of a village?"}
                  className="mt-1.5 w-full rounded-xl border bg-transparent px-4 py-3 text-sm"
                  style={{ borderColor: "var(--border-subtle)" }}
                />
              </div>
            )}

            {mode === "SIMULATE_FUTURE" && (
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  {locale === "bn" ? "সময়ের পরিসর (বছর)" : "Future Time Horizon (Years)"}
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[1, 5, 10, 20].map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setTimeHorizonYears(yr)}
                      className="rounded-full border px-4 py-2 text-xs font-medium"
                      style={{
                        borderColor: timeHorizonYears === yr ? "var(--accent-gold)" : "var(--border-subtle)",
                        backgroundColor: timeHorizonYears === yr ? "rgba(139, 92, 246, 0.2)" : "transparent",
                      }}
                    >
                      {yr} {locale === "bn" ? "বছর" : yr === 1 ? "Year" : "Years"}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                {locale === "bn" ? "শিক্ষাগত পটভূমি (ঐচ্ছিক)" : "Education Background (Optional)"}
              </label>
              <input
                type="text"
                value={educationBackground}
                onChange={(e) => setEducationBackground(e.target.value)}
                placeholder={locale === "bn" ? "যেমন: বিজ্ঞান বিভাগ, পলিটেকনিক, স্বশিক্ষিত..." : "e.g., Science track, Polytechnic, Humanities..."}
                className="mt-1.5 w-full rounded-xl border bg-transparent px-4 py-3 text-sm"
                style={{ borderColor: "var(--border-subtle)" }}
              />
            </div>

            <div className="rounded-2xl border p-4 text-xs" style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}>
              <p className="font-semibold" style={{ color: "var(--text)" }}>
                {isAnonymous ? "Anonymous Traveler" : name || "Ayan"} • {district}, {division} ({settlementType})
              </p>
              <p className="mt-1">
                {locale === "bn"
                  ? `জন্ম ${birthYear}, শুরু বয়স ${startingAge} (${birthYear + startingAge} সাল)`
                  : `Born ${birthYear}, starting at age ${startingAge} (Year ${birthYear + startingAge})`}
              </p>
            </div>
          </div>
        )}

        {/* Navigation buttons */}
        <div className="mt-8 flex items-center justify-between border-t pt-6" style={{ borderColor: "var(--border-subtle)" }}>
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex items-center gap-1.5 rounded-full border px-5 py-2.5 text-sm font-medium"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{locale === "bn" ? "পেছনে" : "Back"}</span>
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
              data-testid="creator-next-btn"
            >
              <span>{locale === "bn" ? "পরবর্তী ধাপ" : "Continue"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleSubmit()}
              className="btn-primary inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold"
              data-testid="creator-launch-btn"
            >
              <Sparkles className="h-4 w-4" />
              <span>
                {submitting
                  ? locale === "bn"
                    ? "মহাবিশ্ব তৈরি হচ্ছে..."
                    : "Creating Universe..."
                  : locale === "bn"
                  ? "সমান্তরাল জীবন শুরু করুন"
                  : "Enter My Parallel Life"}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CharacterCreatePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading character creator...</div>}>
      <CharacterCreatorInner />
    </Suspense>
  );
}
