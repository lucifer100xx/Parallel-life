"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Search, Sparkles, Star, Users, ArrowRight } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatDateLocalized } from "@/lib/i18n";

interface ExploreItem {
  id: string;
  publicSlug: string;
  title: string;
  subtitle: string | null;
  locale: string;
  category: string;
  isFeatured: boolean;
  viewCount: number;
  publishedAt: string;
  sanitizedPayload: {
    displayName?: string;
    universeName?: string;
    origin?: string;
    currentAge?: number;
    archetypeTitle?: string | null;
    quote?: string;
  };
}

interface ChallengeItem {
  id: string;
  slug: string;
  titleEn: string;
  titleBn: string;
  descriptionEn: string;
  descriptionBn: string;
  startingAge: number;
  participantCount: number;
}

export default function ExplorePage() {
  const { locale } = useApp();
  const [items, setItems] = useState<ExploreItem[]>([]);
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (category !== "all") params.set("category", category);
      if (featuredOnly) params.set("featured", "true");

      const [expRes, chalRes] = await Promise.all([
        fetch(`/api/explore?${params.toString()}`),
        fetch("/api/challenges"),
      ]);
      const expJson = await expRes.json();
      const chalJson = await chalRes.json();
      if (expJson.ok) setItems(expJson.data.items || []);
      if (chalJson.ok) setChallenges(chalJson.data.challenges || []);
    } finally {
      setLoading(false);
    }
  }, [category, featuredOnly, q]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
            {locale === "bn" ? "পাবলিক গ্যালারি" : "Explore Gallery"}
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold sm:text-5xl">
            {locale === "bn" ? "সমান্তরাল জীবনের প্রকাশিত গল্পগুলো" : "Published Parallel Life Stories"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm" style={{ color: "var(--text-muted)" }}>
            {locale === "bn"
              ? "শুধুমাত্র ব্যবহারকারীদের স্বেচ্ছায় প্রকাশিত ও নাম-গোপন করা কাল্পনিক রিক্যাপগুলো এখানে দেখা যায়।"
              : "Opt-in fictional recaps explicitly published by travelers—always anonymized and free of private diary entries."}
          </p>
        </div>

        <Link href="/app/create" className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold">
          <Sparkles className="h-4 w-4" />
          <span>{locale === "bn" ? "নিজের গল্প শুরু করুন" : "Create Your Own Story"}</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 opacity-60" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={locale === "bn" ? "গল্প খুঁজুন..." : "Search published stories..."}
            className="w-full rounded-full border bg-transparent py-2.5 pl-10 pr-4 text-sm"
            style={{ borderColor: "var(--border-subtle)" }}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", en: "All", bn: "সব" },
            { id: "alternate_life", en: "Alternate Life", bn: "সমান্তরাল জীবন" },
            { id: "childhood", en: "Childhood", bn: "শৈশব" },
            { id: "career", en: "Career", bn: "কর্মজীবন" },
            { id: "future", en: "Future", bn: "ভবিষ্যৎ" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className="rounded-full border px-4 py-2 text-xs font-medium"
              style={{
                borderColor: category === tab.id ? "var(--accent-gold)" : "var(--border-subtle)",
                backgroundColor: category === tab.id ? "rgba(139, 92, 246, 0.2)" : "transparent",
              }}
            >
              {locale === "bn" ? tab.bn : tab.en}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setFeaturedOnly((f) => !f)}
            className="inline-flex items-center gap-1 rounded-full border px-4 py-2 text-xs font-medium"
            style={{
              borderColor: featuredOnly ? "var(--accent-gold)" : "var(--border-subtle)",
              color: featuredOnly ? "var(--accent-gold)" : "var(--text)",
            }}
          >
            <Star className="h-3.5 w-3.5" />
            <span>{locale === "bn" ? "নির্বাচিত" : "Featured"}</span>
          </button>
        </div>
      </div>

      {/* Stories Grid */}
      <div className="mt-8">
        {loading ? (
          <div className="grid gap-5 md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="surface-card h-56 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="surface-card rounded-2xl p-10 text-center">
            <p className="font-display text-2xl font-semibold">
              {locale === "bn" ? "এখনো কোনো পাবলিক গল্প প্রকাশিত হয়নি" : "No published stories match yet"}
            </p>
            <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
              {locale === "bn"
                ? "শেয়ার স্টুডিও থেকে আপনার প্রথম কাল্পনিক রিক্যাপ প্রকাশ করে গ্যালারিটি শুরু করুন।"
                : "Be the first to publish an anonymized fictional recap from Share Studio."}
            </p>
            <Link href="/app/share-studio" className="btn-gold-outline mt-5 inline-flex rounded-full px-6 py-2.5 text-sm font-medium">
              {locale === "bn" ? "শেয়ার স্টুডিওতে যান" : "Open Share Studio"}
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Link
                key={item.id}
                href={`/share/${item.publicSlug}`}
                className="surface-gold-border group flex flex-col justify-between rounded-2xl p-6 transition-transform hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span style={{ color: "var(--accent-gold)" }}>
                      {item.sanitizedPayload?.archetypeTitle || item.category}
                    </span>
                    {item.isFeatured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] text-amber-300">
                        <Star className="h-3 w-3" /> Featured
                      </span>
                    )}
                  </div>
                  <h2 className="font-display mt-3 text-2xl font-semibold">{item.title}</h2>
                  <p className="mt-2 line-clamp-3 text-sm italic" style={{ color: "var(--text-muted)" }}>
                    {item.sanitizedPayload?.quote || item.subtitle}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t pt-3 text-xs" style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}>
                  <span>
                    {item.sanitizedPayload?.displayName || "Traveler"} •{" "}
                    {formatDateLocalized(item.publishedAt, locale)}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium" style={{ color: "var(--accent-gold)" }}>
                    {locale === "bn" ? "পড়ুন" : "Read"} <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Friend Challenges Section */}
      {challenges.length > 0 && (
        <section className="mt-16 border-t pt-12" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5" style={{ color: "var(--accent-teal)" }} />
            <h2 className="font-display text-3xl font-semibold">
              {locale === "bn" ? "বন্ধুদের চ্যালেঞ্জ" : "Open Friend Challenges"}
            </h2>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {challenges.map((ch) => (
              <Link
                key={ch.id}
                href={`/challenge/${ch.slug}`}
                className="surface-card flex flex-col justify-between rounded-2xl p-6 transition-transform hover:-translate-y-1"
              >
                <div>
                  <h3 className="font-display text-xl font-semibold">
                    {locale === "bn" ? ch.titleBn : ch.titleEn}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {locale === "bn" ? ch.descriptionBn : ch.descriptionEn}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs" style={{ color: "var(--accent-teal)" }}>
                  <span>
                    {ch.participantCount} {locale === "bn" ? "অংশগ্রহণকারী" : "participants"}
                  </span>
                  <span className="font-semibold">{locale === "bn" ? "চ্যালেঞ্জ নিন →" : "Join Challenge →"}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
