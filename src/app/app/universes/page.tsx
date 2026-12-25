"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Copy, Edit3, GitBranch, Plus, Search, Trash2, Users } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";

interface UniverseCard {
  id: string;
  name: string;
  description: string | null;
  color: string;
  isOriginal: boolean;
  currentAge: number;
  currentYear: number;
  currentChapter: number;
  currentLocation: string;
  status: string;
  parentUniverse: { id: string; name: string } | null;
  character: { name: string; mode: string };
  _count: { timelineNodes: number; milestones: number; childUniverses: number };
}

export default function MyUniversesPage() {
  const { locale } = useApp();
  const [universes, setUniverses] = useState<UniverseCard[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState("");
  const [challengeUrl, setChallengeUrl] = useState<string | null>(null);

  const loadUniverses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/universes?q=${encodeURIComponent(q)}`, { cache: "no-store" });
      const json = await res.json();
      if (json.ok) setUniverses(json.data.universes || []);
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    void loadUniverses();
  }, [loadUniverses]);

  const handleRename = async (id: string) => {
    if (!renameVal.trim()) return;
    await fetch(`/api/universes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: renameVal.trim() }),
    });
    setRenamingId(null);
    void loadUniverses();
  };

  const handleDuplicate = async (id: string) => {
    await fetch(`/api/universes/${id}/duplicate`, { method: "POST" });
    void loadUniverses();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/universes/${id}`, { method: "DELETE" });
    void loadUniverses();
  };

  const handleCreateChallenge = async (u: UniverseCard) => {
    const res = await fetch("/api/challenges", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        universeId: u.id,
        titleEn: `${u.name} — Parallel Challenge`,
        titleBn: `${u.name} — বন্ধুদের চ্যালেঞ্জ`,
        descriptionEn: `Start from the same anonymized Bangladeshi origin and see how differently your choices shape life.`,
        descriptionBn: `একই শুরুর পটভূমি থেকে ভিন্ন সিদ্ধান্ত নিয়ে দেখুন আপনার সমান্তরাল জীবন কেমন হয়।`,
      }),
    });
    const json = await res.json();
    if (json.ok) {
      setChallengeUrl(`${window.location.origin}/challenge/${json.data.challenge.slug}`);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 lg:pb-14">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold sm:text-5xl">
            {locale === "bn" ? "আমার মহাবিশ্বসমূহ" : "My Universes"}
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
            {locale === "bn"
              ? "আপনার প্রতিটি মূল ও শাখা মহাবিশ্ব এখানে স্বাধীনভাবে সংরক্ষিত থাকে।"
              : "Search, rename, duplicate, compare, or invite friends to challenge any universe."}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/app/compare" className="btn-gold-outline rounded-full px-5 py-2.5 text-xs font-medium">
            {locale === "bn" ? "তুলনা করুন" : "Compare Universes"}
          </Link>
          <Link href="/app/create" className="btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold">
            <Plus className="h-4 w-4" />
            <span>{locale === "bn" ? "নতুন মহাবিশ্ব" : "New Universe"}</span>
          </Link>
        </div>
      </div>

      {challengeUrl && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-400/40 bg-teal-500/10 p-4 text-xs">
          <span>
            {locale === "bn" ? "বন্ধুদের চ্যালেঞ্জ লিংক তৈরি হয়েছে: " : "Friend Challenge link created: "}
            <strong className="underline">{challengeUrl}</strong>
          </span>
          <button
            type="button"
            onClick={() => void navigator.clipboard.writeText(challengeUrl)}
            className="rounded-full border border-teal-400/50 px-3 py-1 font-medium"
          >
            Copy Link
          </button>
        </div>
      )}

      <div className="relative mt-6 max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 opacity-60" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={locale === "bn" ? "মহাবিশ্ব খুঁজুন..." : "Search universes by name or location..."}
          className="w-full rounded-full border bg-transparent py-2.5 pl-10 pr-4 text-sm"
          style={{ borderColor: "var(--border-subtle)" }}
        />
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <p className="text-sm opacity-70">Loading universes...</p>
        ) : universes.length === 0 ? (
          <p className="text-sm opacity-70">No universes found. Create your first parallel life to begin.</p>
        ) : (
          universes.map((u) => (
            <div key={u.id} className="surface-card flex flex-col justify-between rounded-2xl p-5">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: u.color }} />
                    {u.character.name}
                  </span>
                  <span style={{ color: "var(--accent-gold)" }}>
                    Age {u.currentAge} ({u.currentYear})
                  </span>
                </div>

                {renamingId === u.id ? (
                  <div className="mt-3 flex gap-2">
                    <input
                      value={renameVal}
                      onChange={(e) => setRenameVal(e.target.value)}
                      className="flex-1 rounded-lg border bg-transparent px-2.5 py-1 text-sm"
                      style={{ borderColor: "var(--border)" }}
                    />
                    <button
                      type="button"
                      onClick={() => void handleRename(u.id)}
                      className="btn-primary rounded-lg px-3 py-1 text-xs"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <h2 className="font-display mt-3 text-2xl font-semibold">{u.name}</h2>
                )}

                {u.parentUniverse && (
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px]" style={{ color: "var(--accent-teal)" }}>
                    <GitBranch className="h-3 w-3" /> Branched from {u.parentUniverse.name}
                  </p>
                )}

                <p className="mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
                  {u.currentLocation} • {Math.max(0, u._count.timelineNodes - 1)} decisions • {u._count.milestones} milestones
                </p>
              </div>

              <div className="mt-5 space-y-2 border-t pt-4" style={{ borderColor: "var(--border-subtle)" }}>
                <div className="flex gap-2">
                  <Link href={`/app/story/${u.id}`} className="btn-primary flex-1 rounded-full py-2 text-center text-xs font-semibold">
                    {locale === "bn" ? "খেলুন" : "Play"}
                  </Link>
                  <Link href={`/app/universes/${u.id}`} className="btn-gold-outline flex-1 rounded-full py-2 text-center text-xs font-medium">
                    {locale === "bn" ? "টাইমলাইন" : "Timeline"}
                  </Link>
                  <Link href={`/app/reveal/${u.id}`} className="rounded-full border px-3 py-2 text-xs" style={{ borderColor: "var(--border-subtle)" }}>
                    {locale === "bn" ? "রিভিল" : "Reveal"}
                  </Link>
                </div>

                <div className="flex items-center justify-between pt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                  <button
                    type="button"
                    onClick={() => {
                      setRenamingId(u.id);
                      setRenameVal(u.name);
                    }}
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Rename
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDuplicate(u.id)}
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    <Copy className="h-3.5 w-3.5" /> Duplicate
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCreateChallenge(u)}
                    className="inline-flex items-center gap-1 hover:underline"
                    style={{ color: "var(--accent-teal)" }}
                  >
                    <Users className="h-3.5 w-3.5" /> Challenge
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(u.id)}
                    className="inline-flex items-center gap-1 text-red-400 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
