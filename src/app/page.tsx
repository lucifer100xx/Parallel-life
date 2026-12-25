"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Film, Sparkles, Compass, Clock, Share2 } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { UI_COPY } from "@/lib/i18n";
import { CinematicScenePlayer } from "@/components/cinema/CinematicScenePlayer";
import { CURATED_SCENE_LIBRARY } from "@/domain/scenes/catalog";

interface SampleCrossroads {
  id: string;
  labelEn: string;
  labelBn: string;
  age: number;
  actualEn: string[];
  actualBn: string[];
  parallelEn: string[];
  parallelBn: string[];
}

const SAMPLES: SampleCrossroads[] = [
  {
    id: "coding",
    labelEn: "Learn programming at age 12",
    labelBn: "১২ বছর বয়সে প্রোগ্রামিং শেখা",
    age: 12,
    actualEn: [
      "Kept coding as a distant curiosity",
      "Studied a conventional university subject",
      "Entered tech years later in Dhaka",
    ],
    actualBn: [
      "কম্পিউটার শেখাটা দূরেই থেকে গেল",
      "চেনা ছকের বিশ্ববিদ্যালয়ে পড়াশোনা",
      "অনেক পরে কর্মজীবনে প্রযুক্তির সাথে পরিচয়",
    ],
    parallelEn: [
      "Built a small village-school tool by age 16",
      "Found early mentors & campus hackathons",
      "Co-founded an independent Dhaka product studio",
    ],
    parallelBn: [
      "১৬ বছরেই স্কুলের জন্য ছোট্ট একটি সফটওয়্যার তৈরি",
      "ক্যাম্পাসের প্রোগ্রামিং আড্ডা ও মেন্টরদের সান্নিধ্য",
      "ঢাকায় নিজের স্বাধীন প্রযুক্তি উদ্যোগের শুরু",
    ],
  },
  {
    id: "abroad",
    labelEn: "Apply for a scholarship abroad",
    labelBn: "বিদেশে উচ্চশিক্ষার স্কলারশিপ",
    age: 22,
    actualEn: [
      "Started a steady role in Dhaka",
      "Stayed close to family and old friends",
      "Built deep roots in a familiar neighborhood",
    ],
    actualBn: [
      "ঢাকায় স্থিতিশীল একটি চাকরিতে যোগদান",
      "মা-বাবা আর পুরোনো বন্ধুদের কাছাকাছি থাকা",
      "চেনা শহরের মায়ায় গড়ে ওঠা জীবন",
    ],
    parallelEn: [
      "Flew out for a funded Master's degree",
      "Navigated winter cities and global teams",
      "Returned every Eid carrying a wider horizon",
    ],
    parallelBn: [
      "বৃত্তি নিয়ে বিদেশে মাস্টার্স করতে পাড়ি জমানো",
      "নতুন শহরের শীত আর আন্তর্জাতিক টিমে কাজ",
      "প্রতি ঈদে নতুন অভিজ্ঞতা নিয়ে দেশে ফেরা",
    ],
  },
  {
    id: "dream",
    labelEn: "Follow a childhood dream",
    labelBn: "ছোটবেলার স্বপ্ন ধরে রাখা",
    age: 18,
    actualEn: [
      "Packed notebooks away after HSC",
      "Prioritized a predictable routine",
      "Wondered quietly what might have been",
    ],
    actualBn: [
      "এইচএসসির পর স্বপ্নের খাতা তুলে রাখা",
      "নিরাপদ ও পরিচিত রুটিন বেছে নেওয়া",
      "মাঝে মাঝে মনে প্রশ্ন জাগা—যদি চেষ্টা করতাম?",
    ],
    parallelEn: [
      "Weathered early doubts and late-night practice",
      "Found a small community who believed in the craft",
      "Turned a village dream into a defining chapter",
    ],
    parallelBn: [
      "শুরুর অনিশ্চয়তা আর রাত জাগা অনুশীলন পেরিয়ে এগিয়ে চলা",
      "সমমনা মানুষদের ভালোবাসা আর অনুপ্রেরণা পাওয়া",
      "শৈশবের সেই স্বপ্নকেই জীবনের গল্পে পরিণত করা",
    ],
  },
];

export default function LandingPage() {
  const { locale, auth, ensureGuestSession } = useApp();
  const router = useRouter();
  const copy = UI_COPY[locale];
  const [sampleId, setSampleId] = useState("coding");
  const [starting, setStarting] = useState(false);

  const activeSample = SAMPLES.find((s) => s.id === sampleId) ?? SAMPLES[0];

  const handleStart = async (mode: "REWRITE_PAST" | "SIMULATE_FUTURE" | "NEW_LIFE") => {
    setStarting(true);
    await ensureGuestSession();
    router.push(`/app/create?mode=${mode}`);
  };

  return (
    <div className="relative pb-20 md:pb-8">
      {/* CINEMATIC ANIMATED SPLIT-WORLD HERO */}
      <section className="mx-auto max-w-7xl px-4 pb-12 pt-6 sm:px-6 lg:pt-10">
        <CinematicScenePlayer
          scene={CURATED_SCENE_LIBRARY["hero-crossroads"]}
          alt={
            locale === "bn"
              ? "বাংলাদেশের গ্রাম ও আধুনিক ঢাকা শহরের সমান্তরাল পথের দৃশ্য"
              : "A traveler standing between a golden Bangladeshi village and twilight Dhaka skyline"
          }
          minHeightClass="min-h-[470px] sm:min-h-[540px]"
        >
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-200/95">
              {copy.tagline}
            </p>
            <h1 className="font-display mt-3 text-4xl font-semibold leading-tight text-white sm:text-6xl">
              {locale === "en" ? (
                <>
                  What if your life had taken a{" "}
                  <span className="italic" style={{ color: "#F5C478" }}>
                    different path?
                  </span>
                </>
              ) : (
                <>
                  জীবনটা{" "}
                  <span className="italic" style={{ color: "#F5C478" }}>
                    অন্য পথে
                  </span>{" "}
                  গেলে কেমন হতো?
                </>
              )}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-200/95 sm:text-base">
              {locale === "bn"
                ? "৫–১০ মিনিটের একটি অ্যানিমেটেড ইন্টারেক্টিভ গল্পে পা রাখুন—বাংলা, English বা Banglish-এ আপনার সিদ্ধান্তেই বদলে যাবে প্রতিটি দৃশ্য।"
                : "Step into a 5–10 minute personalized animated short film set in Bangladesh. Speak in Bengali, English, or Banglish—every decision reshapes the story."}
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={starting}
                onClick={() => void handleStart("REWRITE_PAST")}
                className="btn-primary inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold shadow-xl sm:text-base"
                data-testid="hero-primary-cta"
              >
                <Film className="h-4 w-4" />
                <span>{locale === "bn" ? "আমার সমান্তরাল গল্প শুরু করুন" : "Begin Your Parallel Story"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                disabled={starting}
                onClick={() => void handleStart("NEW_LIFE")}
                className="btn-gold-outline inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium text-white"
                data-testid="hero-newlife-cta"
              >
                <span>{locale === "bn" ? "নতুন কাল্পনিক জীবন" : "Start a New Life"}</span>
              </button>

              {auth.universeCount > 0 && (
                <Link
                  href="/app/universes"
                  className="inline-flex items-center gap-2 rounded-full border border-teal-400/50 bg-teal-950/60 px-5 py-3.5 text-sm font-medium text-teal-100 hover:bg-teal-900/70"
                >
                  <span>{locale === "bn" ? "আমার যাত্রা চালিয়ে যান" : "Continue My Journey"}</span>
                </Link>
              )}
            </div>
          </div>
        </CinematicScenePlayer>

        <p className="mt-4 text-center text-xs" style={{ color: "var(--text-muted)" }}>
          {copy.disclaimerShort}
        </p>
      </section>

      {/* THREE SIMPLE EXPERIENCE MODES */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex items-center justify-center gap-4 text-center">
          <span className="h-px w-12 sm:w-20" style={{ backgroundColor: "var(--border)" }} />
          <h2 className="font-display text-2xl font-semibold sm:text-4xl">
            {locale === "bn" ? "তিনটি অভিজ্ঞতার একটি বেছে নিন" : "Choose your story"}
          </h2>
          <span className="h-px w-12 sm:w-20" style={{ backgroundColor: "var(--border)" }} />
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              mode: "REWRITE_PAST" as const,
              img: "/images/art/mode-memories.jpg",
              titleEn: "Rewrite My Past",
              titleBn: "অতীত নতুন করে লিখি",
              descEn: "Return to an earlier crossroads—village school, coding, subject choice, or a childhood dream—and watch a different life unfold.",
              descBn: "শৈশব বা ছাত্রজীবনের কোনো এক সিদ্ধান্ত বদলে দেখুন—অন্য পথে গেলে গল্পটা কেমন হতো।",
            },
            {
              mode: "SIMULATE_FUTURE" as const,
              img: "/images/art/chapter-career.jpg",
              titleEn: "Explore My Future",
              titleBn: "ভবিষ্যতের সম্ভাবনা দেখি",
              descEn: "Step forward from where you are today across meaningful turning points over the coming decades.",
              descBn: "আপনার বর্তমান অবস্থান থেকে আগামী বছরগুলোর কাল্পনিক সম্ভাবনা আর সিদ্ধান্তের গল্প দেখুন।",
            },
            {
              mode: "NEW_LIFE" as const,
              img: "/images/art/mode-abroad.jpg",
              titleEn: "Start a New Life",
              titleBn: "নতুন একটি জীবন শুরু করি",
              descEn: "Create an original fictional character anywhere in Bangladesh and live an interactive short film from childhood to legacy.",
              descBn: "বাংলাদেশের যেকোনো প্রান্তে সম্পূর্ণ নতুন এক কাল্পনিক চরিত্র নিয়ে জীবনের চলচ্চিত্র খেলুন।",
            },
          ].map((card) => (
            <button
              key={card.mode}
              type="button"
              onClick={() => void handleStart(card.mode)}
              className="surface-gold-border group flex flex-col overflow-hidden rounded-3xl text-left transition-transform hover:-translate-y-1.5"
            >
              <div className="relative h-48 w-full overflow-hidden">
                <img
                  src={card.img}
                  alt={locale === "bn" ? card.titleBn : card.titleEn}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141322]/95 via-[#141322]/25 to-transparent" />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h3 className="font-display text-2xl font-semibold">
                    {locale === "bn" ? card.titleBn : card.titleEn}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {locale === "bn" ? card.descBn : card.descEn}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--accent-gold)" }}>
                  <span>{locale === "bn" ? "অ্যাকাউন্ট ছাড়াই শুরু করুন" : "Start instantly — no account needed"}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* INTERACTIVE PREVIEW: ACTUAL LIFE VS PARALLEL LIFE */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-teal)" }}>
              {locale === "bn" ? "একটি সিদ্ধান্তের প্রতিধ্বনি" : "One Choice, Two Worlds"}
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold sm:text-4xl">
              {locale === "bn" ? "দেখুন কীভাবে একটি মুহূর্ত দুটি গল্প তৈরি করে" : "See how a single crossroads splits the story"}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {SAMPLES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSampleId(s.id)}
                className="rounded-full border px-4 py-2 text-xs font-medium transition-colors"
                style={{
                  borderColor: s.id === activeSample.id ? "var(--accent-gold)" : "var(--border-subtle)",
                  backgroundColor: s.id === activeSample.id ? "rgba(139, 92, 246, 0.22)" : "var(--surface)",
                }}
              >
                {locale === "bn" ? s.labelBn : s.labelEn}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="surface-card rounded-3xl p-6 sm:p-8">
            <h3 className="font-display text-2xl font-semibold">
              {locale === "bn" ? "পরিচিত জীবনরেখা" : "Actual Life"}
            </h3>
            <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
              {locale === "bn" ? "মূল পথটি যেমন ছিল।" : "The familiar path preserved intact."}
            </p>
            <ul className="mt-5 space-y-3.5">
              {(locale === "bn" ? activeSample.actualBn : activeSample.actualEn).map((line, idx) => (
                <li key={idx} className="flex items-center gap-3 text-sm">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: "var(--accent-primary)" }} />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface-gold-border rounded-3xl p-6 sm:p-8">
            <h3 className="font-display text-2xl font-semibold" style={{ color: "var(--accent-gold)" }}>
              {locale === "bn" ? "সমান্তরাল জীবন" : "Parallel Life"}
            </h3>
            <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
              {locale === "bn" ? "ভিন্ন একটি সিদ্ধান্তে গড়ে ওঠা কাল্পনিক গল্প।" : "An imaginative fictional world shaped by another choice."}
            </p>
            <ul className="mt-5 space-y-3.5">
              {(locale === "bn" ? activeSample.parallelBn : activeSample.parallelEn).map((line, idx) => (
                <li key={idx} className="flex items-center gap-3 text-sm">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: "var(--accent-gold)" }} />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* SIMPLE 4-STEP CINEMATIC JOURNEY */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Compass,
              titleEn: "1. Short Chat Intro",
              titleBn: "১. ছোট্ট পরিচিতি",
              descEn: "Answer 5–7 natural questions in Bangla, English, or Banglish like “Choto belay grame boro hoici”.",
              descBn: "বাংলা, English বা Banglish-এ মাত্র ৫–৭টি সহজ প্রশ্নের উত্তর দিন।",
            },
            {
              icon: Film,
              titleEn: "2. Animated Story Scenes",
              titleBn: "২. অ্যানিমেটেড গল্পের দৃশ্য",
              descEn: "Live through 10+ atmospheric Bangladeshi scenes with rain, sunlight, clouds, and optional custom decisions.",
              descBn: "বৃষ্টি, রোদ আর চেনা পরিবেশের ১০+ সিনেমাটিক দৃশ্যে নিজের সিদ্ধান্ত নিন।",
            },
            {
              icon: Clock,
              titleEn: "3. Branch Any Turning Point",
              titleBn: "৩. যেকোনো বাঁকে ফিরে যান",
              descEn: "Return to any earlier decision anytime to explore another branch without changing your original story.",
              descBn: "মূল গল্প অক্ষত রেখে যেকোনো পুরোনো সিদ্ধান্ত থেকে নতুন শাখা খুলুন।",
            },
            {
              icon: Share2,
              titleEn: "4. Final Life Reveal Poster",
              titleBn: "৪. সিনেমাটিক ফাইনাল পোস্টার",
              descEn: "Watch a 5-scene animated ending and download high-res Bangla/English posters for Instagram & Facebook.",
              descBn: "৫ দৃশ্যের অ্যানিমেটেড সমাপ্তি দেখুন আর ইনস্টাগ্রাম/ফেসবুকের জন্য পোস্টার ডাউনলোড করুন।",
            },
          ].map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={i} className="surface-card rounded-2xl p-6">
                <Icon className="h-5 w-5" style={{ color: "var(--accent-gold)" }} />
                <h3 className="mt-3 text-base font-semibold">
                  {locale === "bn" ? step.titleBn : step.titleEn}
                </h3>
                <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {locale === "bn" ? step.descBn : step.descEn}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => void handleStart("REWRITE_PAST")}
            className="btn-primary inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold shadow-lg"
          >
            <Sparkles className="h-4 w-4" />
            <span>{locale === "bn" ? "৫ মিনিটের যাত্রা শুরু করুন" : "Start Your 5-Minute Parallel Film"}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
