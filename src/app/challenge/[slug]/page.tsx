"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Users, Sparkles, ArrowRight } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";

interface ChallengeDetail {
  id: string;
  slug: string;
  titleEn: string;
  titleBn: string;
  descriptionEn: string;
  descriptionBn: string;
  startingAge: number;
  startingChapter: number;
  participantCount: number;
  anonymizedProfile: {
    birthYear?: number;
    division?: string;
    district?: string;
    settlementType?: string;
  };
  participations: Array<{
    id: string;
    participantLabel: string;
    createdAt: string;
  }>;
}

export default function FriendChallengePage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { locale, refreshAuth } = useApp();
  const [challenge, setChallenge] = useState<ChallengeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/challenges/${params.slug}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) setChallenge(json.data.challenge);
      })
      .finally(() => setLoading(false));
  }, [params.slug]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoining(true);
    setError(null);
    try {
      const res = await fetch(`/api/challenges/${params.slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participantName: name }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error?.message || "Could not start challenge.");
      } else {
        await refreshAuth();
        router.push(`/app/story/${json.data.universe.id}`);
      }
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-2xl px-4 py-16 text-center">Loading challenge...</div>;
  }

  if (!challenge) {
    return <div className="mx-auto max-w-2xl px-4 py-16 text-center">Challenge not found.</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="surface-gold-border rounded-3xl p-8 sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium" style={{ borderColor: "var(--border)", color: "var(--accent-teal)" }}>
          <Users className="h-3.5 w-3.5" />
          <span>{locale === "bn" ? "বন্ধুর চ্যালেঞ্জ" : "Friend Challenge"}</span>
        </div>

        <h1 className="font-display mt-4 text-3xl font-semibold sm:text-5xl">
          {locale === "bn" ? challenge.titleBn : challenge.titleEn}
        </h1>
        <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
          {locale === "bn" ? challenge.descriptionBn : challenge.descriptionEn}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border p-4 text-xs sm:grid-cols-3" style={{ borderColor: "var(--border-subtle)" }}>
          <div>
            <span style={{ color: "var(--text-muted)" }}>{locale === "bn" ? "শুরুর বয়স" : "Starting Age"}</span>
            <p className="mt-1 font-semibold">{challenge.startingAge}</p>
          </div>
          <div>
            <span style={{ color: "var(--text-muted)" }}>{locale === "bn" ? "জন্মসাল" : "Birth Year"}</span>
            <p className="mt-1 font-semibold">{challenge.anonymizedProfile?.birthYear || 2000}</p>
          </div>
          <div>
            <span style={{ color: "var(--text-muted)" }}>{locale === "bn" ? "অংশগ্রহণকারী" : "Travelers"}</span>
            <p className="mt-1 font-semibold">{challenge.participantCount}</p>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleJoin} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={locale === "bn" ? "আপনার কাল্পনিক নাম লিখুন" : "Enter your fictional traveler name"}
            className="flex-1 rounded-full border bg-transparent px-5 py-3 text-sm"
            style={{ borderColor: "var(--border-subtle)" }}
          />
          <button
            type="submit"
            disabled={joining}
            className="btn-primary inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
          >
            <Sparkles className="h-4 w-4" />
            <span>{joining ? "Starting..." : locale === "bn" ? "একই শুরু থেকে খেলুন" : "Accept & Play Scenario"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {challenge.participations.length > 0 && (
          <div className="mt-8 border-t pt-6" style={{ borderColor: "var(--border-subtle)" }}>
            <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
              {locale === "bn" ? "যারা এই চ্যালেঞ্জ নিয়েছেন" : "Recent Travelers in This Scenario"}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {challenge.participations.map((p) => (
                <span
                  key={p.id}
                  className="rounded-full border px-3 py-1 text-xs"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  {p.participantLabel}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
