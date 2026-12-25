"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Compass, GitBranch, Sparkles, Clock, BookOpen, Share2 } from "lucide-react";
import { motion } from "motion/react";
import { useApp } from "@/components/providers/AppProvider";
import { UI_COPY } from "@/lib/i18n";

interface SampleDecision {
  id: string;
  age: number;
  promptEn: string;
  promptBn: string;
  actualPathEn: string[];
  actualPathBn: string[];
  parallelPathEn: string[];
  parallelPathBn: string[];
  choiceLabelEn: string;
  choiceLabelBn: string;
}

const SAMPLE_DECISIONS: SampleDecision[] = [
  {
    id: "abroad",
    age: 22,
    choiceLabelEn: "Apply for a scholarship abroad",
    choiceLabelBn: "উচ্চশিক্ষার স্কলারশিপের জন্য আবেদন",
    promptEn: "After university in Dhaka, a professor mentions a research scholarship overseas.",
    promptBn: "ঢাকায় স্নাতক শেষে একজন শিক্ষক বিদেশে গবেষণার বৃত্তির খবর দিলেন।",
    actualPathEn: [
      "Studied at a local university in Dhaka",
      "Started a steady engineering role in Banani",
      "Built close roots beside parents and old friends",
    ],
    actualPathBn: [
      "ঢাকার স্থানীয় বিশ্ববিদ্যালয়ে পড়াশোনা শেষ",
      "বনানীতে স্থিতিশীল একটি চাকরিতে যোগদান",
      "মা-বাবা আর পুরোনো বন্ধুদের কাছাকাছি থিতু হওয়া",
    ],
    parallelPathEn: [
      "Moved abroad for a funded Master's degree",
      "Joined an international product team across time zones",
      "Visited home every Eid carrying new perspectives",
    ],
    parallelPathBn: [
      "বৃত্তি নিয়ে বিদেশে মাস্টার্স করতে পাড়ি জমানো",
      "আন্তর্জাতিক একটি টিমে কাজ ও নতুন শহরের অভিজ্ঞতা",
      "প্রতি ঈদে নতুন দৃষ্টিভঙ্গি নিয়ে দেশে ফেরা",
    ],
  },
  {
    id: "coding",
    age: 14,
    choiceLabelEn: "Learn programming in school",
    choiceLabelBn: "স্কুলেই প্রোগ্রামিং শেখা শুরু",
    promptEn: "A cousin leaves an old desktop computer and a Bengali C programming book at your home.",
    promptBn: "একজন কাজিন বাসায় পুরোনো একটি কম্পিউটার আর বাংলায় সি-প্রোগ্রামিংয়ের বই রেখে গেলেন।",
    actualPathEn: [
      "Focused strictly on board exam guidebooks",
      "Followed a conventional commerce track",
      "Discovered digital tools years later at work",
    ],
    actualPathBn: [
      "শুধু বোর্ড পরীক্ষার গাইডবইয়ে মনোযোগ দেওয়া",
      "চেনা ছকের শিক্ষাপথে এগিয়ে যাওয়া",
      "কর্মজীবনে এসে অনেক পরে প্রযুক্তির সাথে পরিচয়",
    ],
    parallelPathEn: [
      "Built a small school notice app at age 16",
      "Joined a university programming community at 20",
      "Launched an independent Bangladeshi software studio at 27",
    ],
    parallelPathBn: [
      "১৬ বছরেই স্কুলের জন্য ছোট্ট একটি অ্যাপ তৈরি",
      "২০ বছরে ক্যাম্পাসের প্রোগ্রামিং ক্লাবে নেতৃত্ব",
      "২৭ বছরে ঢাকায় নিজের সফটওয়্যার উদ্যোগের শুরু",
    ],
  },
  {
    id: "dream",
    age: 18,
    choiceLabelEn: "Never give up a creative dream",
    choiceLabelBn: "ছোটবেলার শিল্পস্বপ্ন ধরে রাখা",
    promptEn: "After HSC, everyone urges a safe track—yet your notebooks are overflowing with stories.",
    promptBn: "এইচএসসির পর সবাই নিরাপদ পথের কথা বলছে—অথচ আপনার খাতাজুড়ে জমে আছে অজস্র গল্প।",
    actualPathEn: [
      "Packed notebooks away in an old wooden trunk",
      "Pursued a predictable corporate desk job",
      "Rediscovered writing quietly in midlife",
    ],
    actualPathBn: [
      "গল্পের খাতাগুলো পুরোনো ট্রাঙ্কে তুলে রাখা",
      "নির্দিষ্ট ছকের একটি কর্পোরেট চাকরি বেছে নেওয়া",
      "মধ্যবয়সে এসে আবার নীরবে লেখালেখিতে ফেরা",
    ],
    parallelPathEn: [
      "Published first short story collection at Ekushey Boi Mela",
      "Directed an independent film set in rural Barishal",
      "Mentored young Bangladeshi storytellers across districts",
    ],
    parallelPathBn: [
      "একুশে বইমেলায় প্রথম গল্পগ্রন্থ প্রকাশ",
      "বরিশালের নদীঘেরা পটভূমিতে স্বতন্ত্র চলচ্চিত্র নির্মাণ",
      "সারাদেশের তরুণ গল্পকারদের নিয়ে কর্মশালা গড়ে তোলা",
    ],
  },
];

export default function LandingPage() {
  const { locale, auth, ensureGuestSession } = useApp();
  const router = useRouter();
  const copy = UI_COPY[locale];
  const [selectedSampleId, setSelectedSampleId] = useState<string>("abroad");
  const [starting, setStarting] = useState(false);

  const activeSample =
    SAMPLE_DECISIONS.find((s) => s.id === selectedSampleId) ?? SAMPLE_DECISIONS[0];

  const handleStartJourney = async (mode: string) => {
    setStarting(true);
    await ensureGuestSession();
    router.push(`/app/create?mode=${mode}`);
  };

  return (
    <div className="relative">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b" style={{ borderColor: "var(--border-subtle)" }}>
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:pb-24 lg:pt-14">
          <div className="relative overflow-hidden rounded-3xl border shadow-2xl" style={{ borderColor: "var(--border)" }}>
            <div className="relative min-h-[460px] w-full sm:min-h-[480px] sm:aspect-[16/8.2] lg:aspect-[16/7.4]">
              <img
                src="/images/art/hero-crossroads.jpg"
                alt={
                  locale === "bn"
                    ? "বাংলাদেশের গ্রাম ও আধুনিক ঢাকা শহরের সমান্তরাল পথের শিল্পচিত্র"
                    : "Split horizon illustration contrasting rural Bangladeshi sunset paddy fields with twilight modern Dhaka skyline and Metro Rail"
                }
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(20,19,34,0.82) 0%, rgba(20,19,34,0.34) 45%, rgba(20,19,34,0.92) 100%)",
                }}
              />

              <div className="relative z-10 flex min-h-[460px] flex-col items-center justify-between p-6 text-center sm:min-h-full sm:p-10 lg:p-14">
                <motion.div
                  initial={false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="max-w-3xl"
                >
                  <p className="text-xs font-medium uppercase tracking-[0.22em] text-amber-200/90">
                    {copy.tagline}
                  </p>
                  <h1 className="font-display mt-3 text-3xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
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
                  <p className="mx-auto mt-3 hidden max-w-2xl text-sm text-slate-200/90 sm:block sm:text-base">
                    {copy.heroSub}
                  </p>
                </motion.div>

                <motion.div
                  initial={false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="flex flex-wrap items-center justify-center gap-3"
                >
                  <button
                    type="button"
                    disabled={starting}
                    onClick={() => void handleStartJourney("REWRITE_PAST")}
                    className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold shadow-lg sm:px-8 sm:py-3.5 sm:text-base"
                    data-testid="hero-primary-cta"
                  >
                    <span>{copy.ctaPrimary}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    disabled={starting}
                    onClick={() => void handleStartJourney("NEW_LIFE")}
                    className="btn-gold-outline inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-white sm:px-6 sm:py-3.5"
                    data-testid="hero-newlife-cta"
                  >
                    <span>{copy.ctaSecondaryNew}</span>
                  </button>

                  {auth.universeCount > 0 && (
                    <Link
                      href="/app"
                      className="inline-flex items-center gap-2 rounded-full border border-teal-400/50 bg-teal-950/60 px-5 py-3 text-sm font-medium text-teal-100 hover:bg-teal-900/70"
                    >
                      <span>{copy.ctaSecondaryContinue}</span>
                    </Link>
                  )}
                </motion.div>
              </div>
            </div>
          </div>

          <p className="mt-4 text-center text-xs" style={{ color: "var(--text-muted)" }}>
            {copy.disclaimerShort}
          </p>
        </div>
      </section>

      {/* MAIN EXPERIENCES — CHOOSE YOUR STARTING POINT */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex items-center justify-center gap-4 text-center">
          <span className="h-px w-12 sm:w-20" style={{ backgroundColor: "var(--border)" }} />
          <h2 className="font-display text-2xl font-semibold sm:text-4xl">
            {locale === "bn" ? "আপনার শুরুর পথ বেছে নিন" : "Choose your starting point"}
          </h2>
          <span className="h-px w-12 sm:w-20" style={{ backgroundColor: "var(--border)" }} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              mode: "REWRITE_PAST",
              img: "/images/art/mode-memories.jpg",
              title: copy.modes.REWRITE_PAST.title,
              desc: copy.modes.REWRITE_PAST.desc,
            },
            {
              mode: "SIMULATE_FUTURE",
              img: "/images/art/chapter-career.jpg",
              title: copy.modes.SIMULATE_FUTURE.title,
              desc: copy.modes.SIMULATE_FUTURE.desc,
            },
            {
              mode: "NEW_LIFE",
              img: "/images/art/mode-abroad.jpg",
              title: copy.modes.NEW_LIFE.title,
              desc: copy.modes.NEW_LIFE.desc,
            },
            {
              mode: "PARALLEL_UNIVERSE",
              img: "/images/art/chapter-university.jpg",
              title: copy.modes.PARALLEL_UNIVERSE.title,
              desc: copy.modes.PARALLEL_UNIVERSE.desc,
            },
          ].map((card) => (
            <button
              key={card.mode}
              type="button"
              onClick={() => void handleStartJourney(card.mode)}
              className="surface-gold-border group flex flex-col overflow-hidden rounded-2xl text-left transition-transform hover:-translate-y-1"
            >
              <div className="relative h-40 w-full overflow-hidden">
                <img
                  src={card.img}
                  alt={card.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141322]/90 via-[#141322]/25 to-transparent" />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-display text-xl font-semibold">{card.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed sm:text-sm" style={{ color: "var(--text-muted)" }}>
                    {card.desc}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold" style={{ color: "var(--accent-gold)" }}>
                  <span>{locale === "bn" ? "শুরু করুন" : "Begin"}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* INTERACTIVE PREVIEW — ACTUAL LIFE VS PARALLEL LIFE */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-teal)" }}>
              {locale === "bn" ? "ইন্টারেক্টিভ নমুনা" : "Interactive Preview"}
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold sm:text-3xl">
              {locale === "bn" ? "একটি ছোট্ট সিদ্ধান্ত কীভাবে গল্প বদলে দেয়" : "See how one turning point branches a story"}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {SAMPLE_DECISIONS.map((item) => {
              const active = item.id === activeSample.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedSampleId(item.id)}
                  className="rounded-full border px-4 py-2 text-xs font-medium transition-colors"
                  style={{
                    borderColor: active ? "var(--accent-gold)" : "var(--border-subtle)",
                    backgroundColor: active ? "rgba(139, 92, 246, 0.22)" : "var(--surface)",
                    color: "var(--text)",
                  }}
                >
                  {locale === "bn" ? item.choiceLabelBn : item.choiceLabelEn}
                </button>
              );
            })}
          </div>
        </div>

        <p className="mb-5 text-sm italic" style={{ color: "var(--text-muted)" }}>
          {locale === "bn" ? `বয়স ${activeSample.age}: ${activeSample.promptBn}` : `Age ${activeSample.age}: ${activeSample.promptEn}`}
        </p>

        <div className="grid gap-5 md:grid-cols-2">
          {/* Actual Life */}
          <div className="surface-card relative overflow-hidden rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-2xl font-semibold">
                  {locale === "bn" ? "মূল জীবনরেখা" : "Actual Life"}
                </h3>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {locale === "bn" ? "পরিচিত পথ ধরে এগিয়ে চলা।" : "The familiar path preserved intact."}
                </p>
              </div>
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: "var(--accent-primary)" }} />
            </div>
            <ul className="mt-6 space-y-4">
              {(locale === "bn" ? activeSample.actualPathBn : activeSample.actualPathEn).map((step, i) => (
                <li
                  key={i}
                  className="flex items-center gap-3 border-b pb-3 text-sm last:border-none"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                    style={{ backgroundColor: "rgba(139, 92, 246, 0.2)", color: "var(--accent-primary)" }}
                  >
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Parallel Life */}
          <div className="surface-gold-border relative overflow-hidden rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-2xl font-semibold" style={{ color: "var(--accent-gold)" }}>
                  {locale === "bn" ? "সমান্তরাল জীবন" : "Parallel Life"}
                </h3>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {locale === "bn" ? "ভিন্ন একটি সিদ্ধান্তে গড়ে ওঠা কাল্পনিক পথ।" : "A fictional alternate path shaped by another choice."}
                </p>
              </div>
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: "var(--accent-gold)" }} />
            </div>
            <ul className="mt-6 space-y-4">
              {(locale === "bn" ? activeSample.parallelPathBn : activeSample.parallelPathEn).map((step, i) => (
                <li
                  key={i}
                  className="flex items-center gap-3 border-b pb-3 text-sm last:border-none"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                    style={{ backgroundColor: "rgba(245, 196, 120, 0.2)", color: "var(--accent-gold)" }}
                  >
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* SOCIAL RECAP PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
              {locale === "bn" ? "শেয়ার স্টুডিও ও লাইফ রিভিল" : "Share Studio & Life Reveal"}
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold sm:text-4xl">
              {locale === "bn" ? "আপনার কাল্পনিক গল্পটি সুন্দর কার্ডে শেয়ার করুন" : "Turn your alternate journey into cinema-grade recap cards"}
            </h2>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-medium"
            style={{ color: "var(--accent-gold)" }}
          >
            <span>{locale === "bn" ? "পাবলিক গ্যালারি দেখুন" : "Browse Explore Gallery"}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              tag: locale === "bn" ? "মিডনাইট সিনেমাটিক" : "Cinematic Dark",
              title: locale === "bn" ? "যে জীবনটা আমার হতে পারত" : "The Life I Could Have Lived",
              quote:
                locale === "bn"
                  ? "“বগুড়ার একটি ছোট মাঠ থেকে শুরু করে ঢাকার প্রযুক্তি উদ্যোক্তা—একটি বই বদলে দিয়েছিল সব।”"
                  : "“From a monsoon cricket field in Bogura to building an independent studio in Dhaka.”",
              img: "/images/art/chapter-school.jpg",
              bg: "#171528",
              text: "#F8F6FF",
              accent: "#F5C478",
            },
            {
              tag: locale === "bn" ? "নস্টালজিক বাংলাদেশ" : "Nostalgic Bangladesh",
              title: locale === "bn" ? "শৈশবের সোনালি স্মৃতি" : "Childhood Memories",
              quote:
                locale === "bn"
                  ? "“নানাবাড়ির আমবাগান আর ঈদের ভোরের আনন্দ আজও সমান্তরাল জীবনে বেঁচে আছে।”"
                  : "“Mango orchards at nanabari, paper boats in monsoon rain, and promises kept across decades.”",
              img: "/images/art/chapter-childhood.jpg",
              bg: "#F5EFE5",
              text: "#3F342B",
              accent: "#B56D43",
            },
            {
              tag: locale === "bn" ? "উত্তরাধিকার" : "My Legacy",
              title: locale === "bn" ? "ভবিষ্যতের আমির চিঠি" : "Letter From My Future Self",
              quote:
                locale === "bn"
                  ? "“কোনো পথই ভুল ছিল না; প্রতিটি বাঁক তোমাকে নতুন করে ভাবতে শিখিয়েছে।”"
                  : "“No detour was wasted—every quiet season taught you what truly mattered.”",
              img: "/images/art/chapter-legacy.jpg",
              bg: "#1E1C1A",
              text: "#FBF5E9",
              accent: "#14B8A6",
            },
          ].map((card, i) => (
            <div
              key={i}
              className="flex flex-col overflow-hidden rounded-2xl border p-5 shadow-xl"
              style={{ backgroundColor: card.bg, color: card.text, borderColor: `${card.accent}55` }}
            >
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider">
                <span style={{ color: card.accent }}>{card.tag}</span>
                <span className="opacity-70">ParallelLife</span>
              </div>
              <div className="mt-3 overflow-hidden rounded-xl">
                <img src={card.img} alt={card.title} className="h-44 w-full object-cover" />
              </div>
              <h3 className="font-display mt-4 text-2xl font-semibold">{card.title}</h3>
              <p className="mt-2 flex-1 text-xs leading-relaxed opacity-85">{card.quote}</p>
              <p className="mt-4 border-t pt-3 text-[10px] opacity-65" style={{ borderColor: `${card.accent}33` }}>
                {locale === "bn" ? "কাল্পনিক সিমুলেশন • ২০টি টেমপ্লেট" : "Fictional Simulation • 20 Export Templates"}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="border-t py-16"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
              {locale === "bn" ? "চারটি সহজ ধাপ" : "How It Works"}
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold sm:text-4xl">
              {locale === "bn" ? "একটি জীবন থেকে অসংখ্য গল্পের যাত্রা" : "From one beginning to infinite stories"}
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: "01",
                icon: Compass,
                titleEn: "Create your character",
                titleBn: "আপনার চরিত্র তৈরি করুন",
                descEn: "Begin immediately as a guest or registered member—from any Bangladeshi division, village, town, or city.",
                descBn: "নিবন্ধন ছাড়াই অতিথি হিসেবে অথবা অ্যাকাউন্ট খুলে বাংলাদেশের যেকোনো প্রান্ত থেকে শুরু করুন।",
              },
              {
                num: "02",
                icon: BookOpen,
                titleEn: "Explore your decisions",
                titleBn: "সিদ্ধান্তের গল্পে হাঁটুন",
                descEn: "Experience 8 complete life chapters and 300+ culturally authentic bilingual events with butterfly effects.",
                descBn: "৮টি জীবন-অধ্যায় ও ৩০০+ বাংলা-ইংরেজি ঘটনার মধ্য দিয়ে বাটারফ্লাই ইফেক্ট অনুভব করুন।",
              },
              {
                num: "03",
                icon: GitBranch,
                titleEn: "Discover alternative timelines",
                titleBn: "সমান্তরাল মহাবিশ্ব খুলুন",
                descEn: "Branch from any past decision into independent universes and compare trade-offs without judgment.",
                descBn: "যেকোনো সিদ্ধান্ত থেকে নতুন শাখা তৈরি করুন এবং পাশাপাশি তুলনা করে দেখুন।",
              },
              {
                num: "04",
                icon: Share2,
                titleEn: "Reveal and share your story",
                titleBn: "আপনার গল্প প্রকাশ করুন",
                descEn: "Generate cinematic Life Reveals, 20-template PNG cards in Bangla or English, and friend challenges.",
                descBn: "সিনেমাটিক লাইফ রিভিল, ২০টি টেমপ্লেটে PNG কার্ড এবং বন্ধুদের চ্যালেঞ্জ লিংক তৈরি করুন।",
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.num} className="surface-card rounded-2xl p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-3xl font-bold" style={{ color: "var(--accent-gold)" }}>
                      {step.num}
                    </span>
                    <Icon className="h-5 w-5" style={{ color: "var(--accent-teal)" }} />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">
                    {locale === "bn" ? step.titleBn : step.titleEn}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {locale === "bn" ? step.descBn : step.descEn}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => void handleStartJourney("NEW_LIFE")}
              className="btn-primary inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold"
            >
              <Sparkles className="h-4 w-4" />
              <span>{copy.ctaPrimary}</span>
            </button>
            <Link
              href="/app/lab"
              className="btn-gold-outline inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium"
            >
              <Clock className="h-4 w-4" />
              <span>{locale === "bn" ? "সিমুলেশন ল্যাব দেখুন" : "Try Simulation Lab"}</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
