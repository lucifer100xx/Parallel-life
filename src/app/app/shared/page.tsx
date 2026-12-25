"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, ExternalLink, Trash2 } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatDateLocalized } from "@/lib/i18n";

interface SharedItem {
  id: string;
  publicSlug: string;
  title: string;
  category: string;
  isPublished: boolean;
  moderationStatus: string;
  viewCount: number;
  publishedAt: string;
}

export default function MySharedStoriesPage() {
  const { locale } = useApp();
  const [shares, setShares] = useState<SharedItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadShares = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/shares", { cache: "no-store" });
      const json = await res.json();
      if (json.ok) setShares(json.data.shares || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadShares();
  }, [loadShares]);

  const togglePublish = async (slug: string, nextState: boolean) => {
    await fetch(`/api/shares/${slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: nextState }),
    });
    void loadShares();
  };

  const handleDelete = async (slug: string) => {
    await fetch(`/api/shares/${slug}`, { method: "DELETE" });
    void loadShares();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 pb-24 sm:px-6 lg:pb-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold sm:text-5xl">
            {locale === "bn" ? "আমার প্রকাশিত গল্পসমূহ" : "My Shared Stories"}
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
            {locale === "bn"
              ? "আপনি যেকোনো সময় আপনার পাবলিক লিংক অপ্রকাশিত বা স্থায়ীভাবে মুছে ফেলতে পারবেন।"
              : "Control every public recap link you have published—unpublish or permanently delete anytime."}
          </p>
        </div>
        <Link href="/app/share-studio" className="btn-primary rounded-full px-5 py-2.5 text-xs font-semibold">
          Open Share Studio
        </Link>
      </div>

      <div className="mt-8 space-y-4">
        {loading ? (
          <p className="text-sm opacity-70">Loading shared stories...</p>
        ) : shares.length === 0 ? (
          <div className="surface-card rounded-2xl p-8 text-center text-sm opacity-75">
            No public recap pages published yet.
          </div>
        ) : (
          shares.map((s) => (
            <div key={s.id} className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span
                    className="rounded-full px-2.5 py-0.5 font-medium"
                    style={{
                      backgroundColor: s.isPublished ? "rgba(20,184,166,0.2)" : "rgba(255,255,255,0.1)",
                      color: s.isPublished ? "var(--accent-teal)" : "var(--text-muted)",
                    }}
                  >
                    {s.isPublished ? "Published" : "Unpublished"}
                  </span>
                  <span className="opacity-70">
                    {s.viewCount} views • {formatDateLocalized(s.publishedAt, locale)}
                  </span>
                </div>
                <h2 className="font-display mt-2 text-2xl font-semibold">{s.title}</h2>
                <p className="text-xs opacity-70">/share/{s.publicSlug}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {s.isPublished && (
                  <Link
                    href={`/share/${s.publicSlug}`}
                    className="btn-gold-outline inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> View
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => void togglePublish(s.publicSlug, !s.isPublished)}
                  className="inline-flex items-center gap-1 rounded-full border px-4 py-2 text-xs"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  {s.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{s.isPublished ? "Unpublish" : "Republish"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(s.publicSlug)}
                  className="inline-flex items-center gap-1 rounded-full border border-red-500/40 px-4 py-2 text-xs text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
