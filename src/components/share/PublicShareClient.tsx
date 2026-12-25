"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { Copy, Download, Flag, Check, Sparkles } from "lucide-react";
import { renderRecapToPngBlob } from "@/lib/recap-canvas";
import type { PublicRecapSanitizedPayload } from "@/domain/recap/templates";

export function PublicShareClient({
  slug,
  title,
  payload,
}: {
  slug: string;
  title: string;
  payload: PublicRecapSanitizedPayload;
}) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("inappropriate");
  const [reportDetails, setReportDetails] = useState("");
  const [reportSent, setReportSent] = useState(false);

  const shareUrl =
    typeof window !== "undefined" ? `${window.location.origin}/share/${slug}` : `/share/${slug}`;

  useEffect(() => {
    QRCode.toDataURL(shareUrl, { width: 180, margin: 1 })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [shareUrl]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      const { blob } = await renderRecapToPngBlob({
        templateSlug: payload.templateSlug || "my-parallel-life",
        dimension: "fb_portrait",
        locale: payload.locale === "bn" ? "bn" : "en",
        headline: payload.headline || title,
        quote: payload.quote,
        displayName: payload.displayName,
        universeName: payload.universeName,
        origin: payload.origin,
        currentAge: payload.currentAge,
        currentLocation: payload.currentLocation,
        archetypeTitle: payload.archetypeTitle,
        milestones: payload.milestones.map((m) => ({ age: m.age, title: m.title })),
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `parallellife-${slug}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/shares/${slug}/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: reportReason, details: reportDetails }),
    });
    if (res.ok) {
      setReportSent(true);
      setTimeout(() => setReportOpen(false), 1500);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="surface-gold-border overflow-hidden rounded-3xl p-7 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="rounded-full border px-3 py-1 font-medium" style={{ borderColor: "var(--border)", color: "var(--accent-gold)" }}>
            {payload.archetypeTitle || "ParallelLife Story"}
          </span>
          <span style={{ color: "var(--text-muted)" }}>
            {payload.displayName} • {payload.universeName}
          </span>
        </div>

        <h1 className="font-display mt-4 text-3xl font-semibold sm:text-5xl">
          {payload.headline || title}
        </h1>

        <p className="mt-3 text-sm" style={{ color: "var(--accent-teal)" }}>
          {payload.origin} → {payload.currentLocation} ({payload.locale === "bn" ? `বয়স ${payload.currentAge}` : `Age ${payload.currentAge}`})
        </p>

        <blockquote
          className="mt-6 rounded-2xl border p-5 text-base italic leading-relaxed"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "rgba(139, 92, 246, 0.08)" }}
        >
          {payload.quote}
        </blockquote>

        <p className="mt-6 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
          {payload.reflection}
        </p>

        {payload.turningPoints?.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
              {payload.locale === "bn" ? "উল্লেখযোগ্য বাঁকবদল" : "Key Turning Points"}
            </h2>
            <ul className="mt-3 space-y-2.5">
              {payload.turningPoints.map((tp, idx) => (
                <li
                  key={idx}
                  className="rounded-xl border px-4 py-3 text-sm"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <span className="font-semibold" style={{ color: "var(--accent-gold)" }}>
                    {payload.locale === "bn" ? `বয়স ${tp.age}` : `Age ${tp.age}`}:
                  </span>{" "}
                  <span>{tp.eventTitle}</span>
                  {tp.choiceLabel && (
                    <span className="block text-xs" style={{ color: "var(--text-muted)" }}>
                      → {tp.choiceLabel}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-8 flex flex-col items-start justify-between gap-6 border-t pt-6 sm:flex-row sm:items-center" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void handleDownloadPng()}
              disabled={downloading}
              className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
            >
              <Download className="h-4 w-4" />
              <span>{downloading ? "Rendering PNG..." : "Download Card PNG"}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="btn-gold-outline inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
            >
              {copied ? <Check className="h-4 w-4 text-teal-400" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? "Copied Link" : "Copy Link"}</span>
            </button>
            <Link
              href="/app/create"
              className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <Sparkles className="h-4 w-4" style={{ color: "var(--accent-gold)" }} />
              <span>Explore Your Own Parallel Life</span>
            </Link>
          </div>

          {qrDataUrl && (
            <div className="rounded-xl bg-white p-2 shadow">
              <img src={qrDataUrl} alt="QR code for this public ParallelLife recap" className="h-24 w-24" />
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
          <span>{payload.fictionalNotice}</span>
          <button
            type="button"
            onClick={() => setReportOpen((o) => !o)}
            className="inline-flex items-center gap-1 hover:underline"
          >
            <Flag className="h-3.5 w-3.5" /> Report content
          </button>
        </div>

        {reportOpen && (
          <form
            onSubmit={handleReport}
            className="mt-4 space-y-3 rounded-2xl border p-4"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            {reportSent ? (
              <p className="text-sm text-teal-300">Report submitted for moderator review. Thank you.</p>
            ) : (
              <>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <option value="inappropriate" className="bg-[#141322]">Inappropriate content</option>
                  <option value="private_info" className="bg-[#141322]">Exposes private information</option>
                  <option value="harassment" className="bg-[#141322]">Harassment</option>
                  <option value="spam" className="bg-[#141322]">Spam</option>
                  <option value="other" className="bg-[#141322]">Other</option>
                </select>
                <textarea
                  rows={2}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Optional details..."
                  className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
                  style={{ borderColor: "var(--border-subtle)" }}
                />
                <button type="submit" className="btn-gold-outline rounded-full px-4 py-1.5 text-xs font-medium">
                  Submit Report
                </button>
              </>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
