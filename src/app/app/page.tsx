"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookHeart,
  Compass,
  FlaskConical,
  GitBranch,
  Plus,
  Sparkles,
  UserPlus,
  Image as ImageIcon,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { CHAPTER_DEFINITIONS } from "@/domain/events/schema";

interface UniverseSummary {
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
    mode: string;
  };
  _count: {
    timelineNodes: number;
    milestones: number;
  };
}

export default function AppDashboardPage() {
  const { locale, auth, ensureGuestSession } = useApp();
  const [universes, setUniverses] = useState<UniverseSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (auth.loading) return;
      if (auth.actorType === "NONE") {
        await ensureGuestSession();
      }
      try {
        const res = await fetch("/api/universes", { cache: "no-store" });
        const json = await res.json();
        if (json.ok) setUniverses(json.data.universes || []);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [auth.actorType, auth.loading, ensureGuestSession]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 lg:pb-14">
      {/* Welcome header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
            {auth.user
              ? locale === "bn"
                ? `স্বাগতম, ${auth.user.name}`
                : `Welcome back, ${auth.user.name}`
              : locale === "bn"
              ? "অতিথি সেশন সক্রিয়"
              : "Guest Session Active"}
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold sm:text-5xl">
            {locale === "bn" ? "আপনার সমান্তরাল জগৎ" : "Your Parallel Universes"}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/app/create"
            className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" />
            <span>{locale === "bn" ? "নতুন জীবন শুরু করুন" : "Create New Life"}</span>
          </Link>
          <Link
            href="/app/multiverse"
            className="btn-gold-outline inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium"
          >
            <GitBranch className="h-4 w-4" />
            <span>{locale === "bn" ? "মাল্টিভার্স ক্যানভাস" : "Multiverse Canvas"}</span>
          </Link>
        </div>
      </div>

      {/* Guest save-progress banner */}
      {auth.actorType === "GUEST" && (
        <div
          className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center"
          style={{
            borderColor: "var(--border)",
            backgroundColor: "rgba(139, 92, 246, 0.12)",
          }}
        >
          <div>
            <p className="text-sm font-semibold">
              {locale === "bn"
                ? `অতিথি হিসেবে সর্বোচ্চ ${auth.guestSession?.maxUniverses ?? 3}টি মহাবিশ্ব তৈরি করা যাবে`
                : `Guest mode allows up to ${auth.guestSession?.maxUniverses ?? 3} active universes`}
            </p>
            <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
              {locale === "bn"
                ? "বিনামূল্যে অ্যাকাউন্ট খুললে আপনার সব অগ্রগতি নিরাপদে স্থানান্তরিত হবে এবং ব্যক্তিগত ডায়েরি চালু হবে।"
                : "Register a free account anytime to transfer all guest progress safely, unlock unlimited universes, and access your Private Diary."}
            </p>
          </div>
          <Link
            href="/register"
            className="btn-gold-outline inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
          >
            <UserPlus className="h-4 w-4" />
            <span>{locale === "bn" ? "অগ্রগতি সংরক্ষণ করুন" : "Save Progress to Account"}</span>
          </Link>
        </div>
      )}

      {/* Active Universes */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold">
            {locale === "bn" ? "চলমান মহাবিশ্বসমূহ" : "Active Timelines"}
          </h2>
          <Link href="/app/universes" className="text-xs font-medium hover:underline" style={{ color: "var(--accent-gold)" }}>
            {locale === "bn" ? "সব দেখুন →" : "Manage all →"}
          </Link>
        </div>

        {loading ? (
          <div className="mt-4 grid gap-5 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="surface-card h-48 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : universes.length === 0 ? (
          <div className="surface-gold-border mt-4 rounded-3xl p-10 text-center">
            <h3 className="font-display text-3xl font-semibold">
              {locale === "bn" ? "আপনার প্রথম সমান্তরাল গল্প শুরু করুন" : "Begin your first parallel story"}
            </h3>
            <p className="mx-auto mt-2 max-w-xl text-sm" style={{ color: "var(--text-muted)" }}>
              {locale === "bn"
                ? "অতীত নতুন করে লিখুন, ভবিষ্যৎ কল্পনা করুন অথবা বাংলাদেশের যেকোনো প্রান্ত থেকে নতুন কাল্পনিক চরিত্র গড়ে তুলুন।"
                : "Rewrite a past crossroads, simulate a 10-year future, or craft a brand new Bangladeshi character from childhood."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/app/create?mode=REWRITE_PAST" className="btn-primary rounded-full px-6 py-3 text-sm font-semibold">
                {locale === "bn" ? "অতীত নতুন করে লিখুন" : "Rewrite the Past"}
              </Link>
              <Link href="/app/create?mode=NEW_LIFE" className="btn-gold-outline rounded-full px-6 py-3 text-sm font-medium">
                {locale === "bn" ? "নতুন কাল্পনিক জীবন" : "Create a New Life"}
              </Link>
              <Link href="/app/create?mode=SIMULATE_FUTURE" className="btn-gold-outline rounded-full px-6 py-3 text-sm font-medium">
                {locale === "bn" ? "ভবিষ্যৎ কল্পনা" : "Simulate the Future"}
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {universes.map((u) => {
              const chMeta = CHAPTER_DEFINITIONS.find((c) => c.chapter === u.currentChapter) ?? CHAPTER_DEFINITIONS[0];
              return (
                <div key={u.id} className="surface-card flex flex-col justify-between rounded-2xl p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: u.color }} />
                        {u.character.name}
                      </span>
                      <span className="rounded-full border px-2.5 py-0.5 text-[11px]" style={{ borderColor: "var(--border-subtle)" }}>
                        {locale === "bn" ? `বয়স ${u.currentAge}` : `Age ${u.currentAge}`} • {u.currentYear}
                      </span>
                    </div>
                    <h3 className="font-display mt-3 text-2xl font-semibold">{u.name}</h3>
                    <p className="mt-1 text-xs" style={{ color: "var(--accent-gold)" }}>
                      {locale === "bn" ? chMeta.titleBn : chMeta.titleEn} — {u.currentLocation}
                    </p>
                    <p className="mt-3 text-xs" style={{ color: "var(--text-muted)" }}>
                      {Math.max(0, u._count.timelineNodes - 1)}{" "}
                      {locale === "bn" ? "টি সিদ্ধান্ত" : "decisions"} • {u._count.milestones}{" "}
                      {locale === "bn" ? "টি মাইলফলক" : "milestones"}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2 border-t pt-4" style={{ borderColor: "var(--border-subtle)" }}>
                    <Link
                      href={`/app/story/${u.id}`}
                      className="btn-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                    >
                      <span>{locale === "bn" ? "গল্প চালিয়ে যান" : "Continue Story"}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={`/app/reveal/${u.id}`}
                      className="btn-gold-outline inline-flex items-center justify-center rounded-full px-3.5 py-2 text-xs font-medium"
                    >
                      {locale === "bn" ? "রিভিল" : "Reveal"}
                    </Link>
                    <Link
                      href={`/app/universes/${u.id}`}
                      className="inline-flex items-center justify-center rounded-full border px-3 py-2 text-xs"
                      style={{ borderColor: "var(--border-subtle)" }}
                    >
                      {locale === "bn" ? "বিস্তারিত" : "Details"}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Quick Tools Grid */}
      <section className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { href: "/app/multiverse", icon: GitBranch, en: "Multiverse Canvas", bn: "মাল্টিভার্স ক্যানভাস" },
          { href: "/app/compare", icon: Compass, en: "Compare Universes", bn: "মহাবিশ্ব তুলনা" },
          { href: "/app/lab", icon: FlaskConical, en: "Simulation Lab", bn: "সিমুলেশন ল্যাব" },
          { href: "/app/diary", icon: BookHeart, en: "Private Diary", bn: "ব্যক্তিগত ডায়েরি" },
          { href: "/app/museum", icon: ImageIcon, en: "Life Museum", bn: "লাইফ মিউজিয়াম" },
          { href: "/app/share-studio", icon: Sparkles, en: "Share Studio (20)", bn: "শেয়ার স্টুডিও (২০)" },
        ].slice(0, 5).map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.href}
              href={tool.href}
              className="surface-card flex items-center gap-3 rounded-2xl p-4 transition-transform hover:-translate-y-0.5"
            >
              <Icon className="h-5 w-5 shrink-0" style={{ color: "var(--accent-gold)" }} />
              <span className="text-sm font-medium">{locale === "bn" ? tool.bn : tool.en}</span>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
