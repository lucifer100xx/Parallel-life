"use client";

import React, { useEffect, useState } from "react";
import { Mail, Download } from "lucide-react";

interface UniverseLetterCardProps {
  characterName: string;
  universeName: string;
  letterText: string;
  locale: "en" | "bn";
}

export function UniverseLetterCard({
  characterName,
  universeName,
  letterText,
  locale,
}: UniverseLetterCardProps) {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownloadLetter = () => {
    const content = [
      "ParallelLife — Letter From Another Universe",
      `Universe: ${universeName}`,
      `To: ${characterName}`,
      "----------------------------------------",
      letterText,
      "----------------------------------------",
      locale === "bn"
        ? "কাল্পনিক সমান্তরাল গল্প • বাস্তব জীবনের ভবিষ্যদ্বাণী নয়।"
        : "Fictional alternate-universe letter • Not a real prediction.",
    ].join("\n\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `parallellife-letter-${universeName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  };

  return (
    <div
      className="relative overflow-hidden rounded-3xl border p-6 shadow-xl sm:p-8"
      style={{
        background: "linear-gradient(155deg, #211A35 0%, #161529 100%)",
        borderColor: "rgba(242, 200, 121, 0.35)",
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4" style={{ borderColor: "rgba(242, 200, 121, 0.18)" }}>
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "#F2C879" }}>
          <Mail className="h-4 w-4" />
          <span>{locale === "bn" ? "অন্য মহাবিশ্ব থেকে চিঠি" : "Letter From Another Universe"}</span>
        </div>
        <button
          type="button"
          onClick={handleDownloadLetter}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 px-3.5 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-300/10"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{downloaded ? "Saved!" : locale === "bn" ? "চিঠি ডাউনলোড" : "Download Letter"}</span>
        </button>
      </div>

      <p className="mt-5 whitespace-pre-line font-bengali text-sm leading-relaxed text-slate-100/95 sm:text-base">
        {letterText}
      </p>

      <p className="mt-5 text-right text-xs italic" style={{ color: "#7292CE" }}>
        — {characterName} ({universeName})
      </p>
    </div>
  );
}

/**
 * Subtitle-style typewriter narration with instant click-to-reveal.
 */
export function TypewriterSubtitle({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const [count, setCount] = useState(0);
  const done = count >= text.length;

  useEffect(() => {
    setCount(0);
    const step = Math.max(1, Math.ceil(text.length / 75));
    const timer = setInterval(() => {
      setCount((c) => {
        if (c + step >= text.length) {
          clearInterval(timer);
          return text.length;
        }
        return c + step;
      });
    }, 24);
    return () => clearInterval(timer);
  }, [text]);

  return (
    <p
      className={`cursor-pointer select-text ${className}`}
      onClick={() => setCount(text.length)}
      title={done ? undefined : "Click to reveal full line"}
    >
      {text.slice(0, count)}
      {!done && <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-amber-300 align-middle" />}
    </p>
  );
}
