"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Image as ImageIcon, Trash2, Upload } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { CHAPTER_DEFINITIONS, ILLUSTRATION_PATHS } from "@/domain/events/schema";

interface UploadedMedia {
  id: string;
  altText: string;
  museumSection: string | null;
  sourceType: "USER_UPLOAD" | "GENERATED_ART";
  createdAt: string;
}

const MUSEUM_SECTIONS = [
  { id: "childhood_album", en: "Childhood Album", bn: "শৈশবের অ্যালবাম" },
  { id: "school_memories", en: "School Memories", bn: "স্কুলের স্মৃতি" },
  { id: "university_memories", en: "University Memories", bn: "বিশ্ববিদ্যালয়ের দিনগুলো" },
  { id: "career_milestones", en: "Career Milestones", bn: "কর্মজীবনের অর্জন" },
  { id: "relationships", en: "Important Relationships", bn: "প্রিয় সম্পর্ক" },
  { id: "fictional_future", en: "Fictional Future Memories", bn: "কাল্পনিক ভবিষ্যৎ স্মৃতি" },
];

export default function LifeMuseumPage() {
  const { locale, ensureGuestSession } = useApp();
  const [assets, setAssets] = useState<UploadedMedia[]>([]);
  const [section, setSection] = useState("childhood_album");
  const [altText, setAltText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAssets = useCallback(async () => {
    const res = await fetch("/api/media", { cache: "no-store" });
    const json = await res.json();
    if (json.ok) setAssets(json.data.assets || []);
  }, []);

  useEffect(() => {
    void loadAssets();
  }, [loadAssets]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setError(null);
    await ensureGuestSession();
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("altText", altText || file.name);
      form.append("museumSection", section);
      const res = await fetch("/api/media", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error?.message || "Upload failed.");
      } else {
        setFile(null);
        setAltText("");
        void loadAssets();
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/media/${id}`, { method: "DELETE" });
    void loadAssets();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 lg:pb-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
            {locale === "bn" ? "লাইফ মিউজিয়াম" : "Life Museum"}
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold sm:text-5xl">
            {locale === "bn" ? "বাস্তব স্মৃতি ও কাল্পনিক ছবির সংগ্রহশালা" : "Visual Gallery of Memories & Parallel Art"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm" style={{ color: "var(--text-muted)" }}>
            {locale === "bn"
              ? "আপনার আপলোড করা বাস্তব ছবি এবং ParallelLife-এর কাল্পনিক অধ্যায়চিত্রগুলো এখানে স্পষ্টভাবে আলাদা করে দেখানো হয়।"
              : "Every item is explicitly labeled so your real uploaded memories remain clearly distinguished from generated fictional illustrations."}
          </p>
        </div>
      </div>

      {/* Upload Personal Memory */}
      <form onSubmit={handleUpload} className="surface-gold-border mt-8 grid gap-4 rounded-3xl p-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-4">
          <label className="block text-xs font-medium" style={{ color: "var(--text-muted)" }}>
            {locale === "bn" ? "ছবি নির্বাচন করুন (JPG/PNG/WebP, সর্বোচ্চ ৫ MB)" : "Upload Personal Photo (JPG/PNG/WebP, max 5 MB)"}
          </label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="mt-1.5 w-full rounded-xl border px-3 py-2 text-xs"
            style={{ borderColor: "var(--border-subtle)" }}
          />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs font-medium" style={{ color: "var(--text-muted)" }}>
            {locale === "bn" ? "সংগ্রহশালার বিভাগ" : "Museum Wing"}
          </label>
          <select
            value={section}
            onChange={(e) => setSection(e.target.value)}
            className="mt-1.5 w-full rounded-xl border bg-transparent px-3 py-2.5 text-xs"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            {MUSEUM_SECTIONS.map((s) => (
              <option key={s.id} value={s.id} className="bg-[#141322] text-white">
                {locale === "bn" ? s.bn : s.en}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs font-medium" style={{ color: "var(--text-muted)" }}>
            {locale === "bn" ? "ছবির বর্ণনা (Alt text)" : "Memory Caption / Alt Text"}
          </label>
          <input
            type="text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder={locale === "bn" ? "যেমন: ঈদের বিকেলে নানাবাড়ি" : "e.g., Eid afternoon at nanabari"}
            className="mt-1.5 w-full rounded-xl border bg-transparent px-3 py-2.5 text-xs"
            style={{ borderColor: "var(--border-subtle)" }}
          />
        </div>
        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={uploading || !file}
            className="btn-primary inline-flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{uploading ? "..." : locale === "bn" ? "আপলোড" : "Add Memory"}</span>
          </button>
        </div>
        {error && <p className="text-xs text-red-300 md:col-span-12">{error}</p>}
      </form>

      {/* Real Uploaded Memories */}
      <section className="mt-10">
        <div className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5" style={{ color: "var(--accent-teal)" }} />
          <h2 className="font-display text-2xl font-semibold">
            {locale === "bn" ? "আপনার বাস্তব স্মৃতির ছবি (Real Uploads)" : "Your Uploaded Real Memories"}
          </h2>
        </div>
        {assets.length === 0 ? (
          <p className="mt-3 text-sm opacity-75">
            {locale === "bn"
              ? "এখনো কোনো বাস্তব ছবি আপলোড করা হয়নি। ওপরের ফর্ম থেকে ব্যক্তিগত ছবি যুক্ত করুন।"
              : "No personal photographs uploaded yet. Add a keepsake above—it stays private to your account."}
          </p>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {assets.map((item) => (
              <figure key={item.id} className="surface-card overflow-hidden rounded-2xl">
                <div className="relative h-52 w-full">
                  <img
                    src={`/api/media/${item.id}`}
                    alt={item.altText}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-teal-950/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-teal-200">
                    Real Uploaded Memory
                  </span>
                </div>
                <figcaption className="flex items-center justify-between p-4 text-xs">
                  <span>{item.altText}</span>
                  <button
                    type="button"
                    onClick={() => void handleDelete(item.id)}
                    className="text-red-400 hover:underline"
                    aria-label="Delete uploaded photo"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {/* Fictional Chapter Art Gallery */}
      <section className="mt-14 border-t pt-10" style={{ borderColor: "var(--border-subtle)" }}>
        <h2 className="font-display text-2xl font-semibold">
          {locale === "bn" ? "বাংলাদেশের ৮ অধ্যায়ের কাল্পনিক চিত্রকলা" : "Generated Fictional Chapter Illustrations"}
        </h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CHAPTER_DEFINITIONS.map((ch) => (
            <figure key={ch.chapter} className="surface-card overflow-hidden rounded-2xl">
              <div className="relative h-44 w-full">
                <img
                  src={ILLUSTRATION_PATHS[ch.illustrationKey]}
                  alt={locale === "bn" ? ch.titleBn : ch.titleEn}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-[#141322]/85 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200">
                  Fictional Illustration
                </span>
              </div>
              <figcaption className="p-4">
                <p className="text-xs font-semibold" style={{ color: "var(--accent-gold)" }}>
                  Chapter {ch.chapter} ({ch.minAge}–{ch.maxAge})
                </p>
                <p className="font-display mt-1 text-lg font-semibold">
                  {locale === "bn" ? ch.titleBn : ch.titleEn}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
