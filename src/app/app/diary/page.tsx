"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BookHeart, Lock, Plus, Search, Trash2 } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatDateLocalized } from "@/lib/i18n";

interface JournalEntry {
  id: string;
  title: string;
  content: string;
  entryDate: string;
  category: string;
  tags: string[];
  mood: string | null;
}

const CATEGORIES = [
  "ALL",
  "DAILY",
  "CHILDHOOD",
  "DECISION",
  "REFLECTION",
  "MILESTONE",
  "DREAM",
  "LESSON",
] as const;

export default function PersonalDiaryPage() {
  const { locale, auth } = useApp();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("ALL");

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [entryCategory, setEntryCategory] = useState("REFLECTION");
  const [tagsText, setTagsText] = useState("");
  const [mood, setMood] = useState("");
  const [saving, setSaving] = useState(false);

  const loadDiary = useCallback(async () => {
    if (!auth.user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (category !== "ALL") params.set("category", category);
      const res = await fetch(`/api/diary?${params.toString()}`, { cache: "no-store" });
      const json = await res.json();
      if (json.ok) setEntries(json.data.journals || []);
    } finally {
      setLoading(false);
    }
  }, [auth.user, category, q]);

  useEffect(() => {
    if (!auth.loading) void loadDiary();
  }, [auth.loading, loadDiary]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const tags = tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const res = await fetch("/api/diary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          category: entryCategory,
          tags,
          mood: mood || undefined,
        }),
      });
      if (res.ok) {
        setTitle("");
        setContent("");
        setTagsText("");
        setMood("");
        void loadDiary();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/diary/${id}`, { method: "DELETE" });
    void loadDiary();
  };

  if (!auth.loading && !auth.user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="surface-gold-border rounded-3xl p-10">
          <Lock className="mx-auto h-10 w-10" style={{ color: "var(--accent-gold)" }} />
          <h1 className="font-display mt-4 text-3xl font-semibold">
            {locale === "bn" ? "একান্ত ব্যক্তিগত বাস্তব জীবনের ডায়েরি" : "Private Real-Life Diary"}
          </h1>
          <p className="mt-3 text-sm" style={{ color: "var(--text-muted)" }}>
            {locale === "bn"
              ? "আপনার বাস্তব জীবনের স্মৃতি ও অনুভূতিগুলো সিমুলেশন থেকে সম্পূর্ণ আলাদা ও গোপন রাখার জন্য নিবন্ধিত অ্যাকাউন্ট প্রয়োজন।"
              : "Real-life diary entries are private by default and strictly separated from simulated fiction. Sign in or create a free account to write privately."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/register" className="btn-primary rounded-full px-6 py-3 text-sm font-semibold">
              {locale === "bn" ? "অ্যাকাউন্ট খুলুন" : "Create Free Account"}
            </Link>
            <Link href="/login" className="btn-gold-outline rounded-full px-6 py-3 text-sm font-medium">
              {locale === "bn" ? "লগইন" : "Sign In"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 pb-24 sm:px-6 lg:pb-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
            <Lock className="h-3.5 w-3.5" />
            {locale === "bn" ? "ব্যক্তিগত ও গোপন (সিমুলেশন থেকে আলাদা)" : "Private Real-Life Diary (Isolated from Fiction)"}
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold sm:text-5xl">
            {locale === "bn" ? "আমার বাস্তব স্মৃতির পাতা" : "My Real-Life Diary"}
          </h1>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Compose Form */}
        <form onSubmit={handleSave} className="surface-gold-border space-y-4 rounded-3xl p-6 lg:col-span-5">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <BookHeart className="h-4 w-4" style={{ color: "var(--accent-gold)" }} />
            <span>{locale === "bn" ? "নতুন স্মৃতি বা ভাবনা লিখুন" : "Record a Real Memory"}</span>
          </div>

          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={locale === "bn" ? "শিরোনাম..." : "Entry title..."}
            className="w-full rounded-xl border bg-transparent px-4 py-2.5 text-sm"
            style={{ borderColor: "var(--border-subtle)" }}
          />

          <div className="grid grid-cols-2 gap-3">
            <select
              value={entryCategory}
              onChange={(e) => setEntryCategory(e.target.value)}
              className="rounded-xl border bg-transparent px-3 py-2 text-xs"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              {CATEGORIES.filter((c) => c !== "ALL").map((c) => (
                <option key={c} value={c} className="bg-[#141322] text-white">
                  {c}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              placeholder={locale === "bn" ? "অনুভূতি (ঐচ্ছিক)" : "Mood (optional)"}
              className="rounded-xl border bg-transparent px-3 py-2 text-xs"
              style={{ borderColor: "var(--border-subtle)" }}
            />
          </div>

          <textarea
            required
            rows={6}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              locale === "bn"
                ? "আপনার বাস্তব অভিজ্ঞতা, শৈশবের স্মৃতি বা গুরুত্বপূর্ণ সিদ্ধান্তের কথা লিখুন। এটি কখনোই পাবলিক রিক্যাপে যাবে না।"
                : "Write freely. All diary entries are private by default and never included in public shares."
            }
            className="w-full rounded-xl border bg-transparent px-4 py-3 text-sm"
            style={{ borderColor: "var(--border-subtle)" }}
          />

          <input
            type="text"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder={locale === "bn" ? "ট্যাগ (কমা দিয়ে: পরিবার, ঢাকা, স্বপ্ন)" : "Tags (comma separated: family, dhaka, dream)"}
            className="w-full rounded-xl border bg-transparent px-4 py-2 text-xs"
            style={{ borderColor: "var(--border-subtle)" }}
          />

          <button
            type="submit"
            disabled={saving}
            className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" />
            <span>{saving ? "Saving..." : locale === "bn" ? "ডায়েরিতে সংরক্ষণ করুন" : "Save Private Entry"}</span>
          </button>
        </form>

        {/* Entries List */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 opacity-60" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={locale === "bn" ? "ডায়েরি খুঁজুন..." : "Search private entries..."}
                className="w-full rounded-full border bg-transparent py-2 pl-9 pr-4 text-xs"
                style={{ borderColor: "var(--border-subtle)" }}
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-full border bg-transparent px-4 py-2 text-xs"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c} className="bg-[#141322] text-white">
                  {c}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <p className="text-sm opacity-70">Loading private diary...</p>
          ) : entries.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center text-sm opacity-75">
              {locale === "bn" ? "এখনো কোনো ডায়েরি এন্ট্রি নেই।" : "No diary entries yet. Write your first private memory on the left."}
            </div>
          ) : (
            entries.map((entry) => (
              <article key={entry.id} className="surface-card rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-semibold uppercase" style={{ color: "var(--accent-gold)" }}>
                      {entry.category} • {formatDateLocalized(entry.entryDate, locale)}
                      {entry.mood ? ` • ${entry.mood}` : ""}
                    </span>
                    <h2 className="font-display mt-1 text-2xl font-semibold">{entry.title}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDelete(entry.id)}
                    className="rounded-full p-2 text-red-400 hover:bg-red-500/10"
                    aria-label="Delete diary entry"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {entry.content}
                </p>
                {Array.isArray(entry.tags) && entry.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {entry.tags.map((t) => (
                      <span key={t} className="rounded-full border px-2.5 py-0.5 text-[11px]" style={{ borderColor: "var(--border-subtle)" }}>
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
