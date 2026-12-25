"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ShieldCheck, Activity, Flag, Layers, Users, ToggleLeft, FileText } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";

interface AdminOverview {
  metrics: {
    userCount: number;
    guestCount: number;
    universeCount: number;
    activeUniverseCount: number;
    publicShareCount: number;
    openReportCount: number;
    totalEvents: number;
    aiCalls: number;
    aiTokens: number;
    aiEstimatedCostUsd: number;
  };
  events: Array<{
    id: string;
    code: string;
    chapter: number;
    minAge: number;
    maxAge: number;
    category: string;
    titleEn: string;
    titleBn: string;
    status: string;
    currentVersion: number;
  }>;
  reports: Array<{
    id: string;
    reason: string;
    details: string | null;
    status: string;
    publicShare: { id: string; publicSlug: string; title: string; moderationStatus: string; isFeatured: boolean };
  }>;
  users: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    status: string;
    _count: { universes: number; publicShares: number };
  }>;
  featureFlags: Array<{ id: string; key: string; name: string; description: string; enabled: boolean }>;
  templates: Array<{ id: string; slug: string; nameEn: string; nameBn: string; isActive: boolean }>;
  auditLogs: Array<{ id: string; action: string; targetType: string; createdAt: string; actor: { email: string } | null }>;
}

export default function AdminPanelPage() {
  const { auth } = useApp();
  const [data, setData] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"overview" | "events" | "moderation" | "users" | "flags" | "audit">("overview");
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [editEn, setEditEn] = useState("");
  const [editBn, setEditBn] = useState("");

  const loadAdmin = useCallback(async () => {
    setError(null);
    const res = await fetch("/api/admin/overview", { cache: "no-store" });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setError(json.error?.message || "Admin access required.");
    } else {
      setData(json.data);
    }
  }, []);

  useEffect(() => {
    if (!auth.loading) void loadAdmin();
  }, [auth.loading, loadAdmin]);

  const runAction = async (payload: Record<string, unknown>) => {
    await fetch("/api/admin/moderation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    void loadAdmin();
  };

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="surface-card rounded-3xl p-8">
          <ShieldCheck className="mx-auto h-10 w-10 text-red-400" />
          <h1 className="font-display mt-3 text-3xl font-semibold">Restricted Admin Console</h1>
          <p className="mt-2 text-sm text-red-300">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return <div className="p-12 text-center">Loading Admin Dashboard...</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 lg:pb-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-teal)" }}>
            <ShieldCheck className="h-4 w-4" /> Role-Protected Administrator Console
          </p>
          <h1 className="font-display mt-1 text-4xl font-semibold">ParallelLife Operations</h1>
          <p className="mt-1 text-xs opacity-75">
            Privacy guardrail active: Private user diaries are inaccessible from admin tools. All actions are audit-logged.
          </p>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { id: "overview", icon: Activity, label: "Overview & Health" },
          { id: "events", icon: Layers, label: `Events & Translations (${data.metrics.totalEvents})` },
          { id: "moderation", icon: Flag, label: `Moderation (${data.metrics.openReportCount})` },
          { id: "users", icon: Users, label: `Users (${data.metrics.userCount})` },
          { id: "flags", icon: ToggleLeft, label: "Flags & Templates" },
          { id: "audit", icon: FileText, label: "Audit Logs" },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium"
              style={{
                borderColor: tab === t.id ? "var(--accent-gold)" : "var(--border-subtle)",
                backgroundColor: tab === t.id ? "rgba(139,92,246,0.2)" : "transparent",
              }}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === "overview" && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Registered Users", val: data.metrics.userCount },
            { label: "Active Guest Sessions", val: data.metrics.guestCount },
            { label: "Total Universes", val: data.metrics.universeCount },
            { label: "Active Simulations", val: data.metrics.activeUniverseCount },
            { label: "Published Public Recaps", val: data.metrics.publicShareCount },
            { label: "Open Content Reports", val: data.metrics.openReportCount },
            { label: "Published Story Events", val: data.metrics.totalEvents },
            { label: "AI Usage (Calls / Est. USD)", val: `${data.metrics.aiCalls} / $${data.metrics.aiEstimatedCostUsd}` },
          ].map((m) => (
            <div key={m.label} className="surface-card rounded-2xl p-5">
              <p className="text-xs opacity-75">{m.label}</p>
              <p className="font-display mt-2 text-3xl font-bold" style={{ color: "var(--accent-gold)" }}>
                {m.val}
              </p>
            </div>
          ))}
        </div>
      )}

      {tab === "events" && (
        <div className="mt-6 space-y-3">
          {data.events.map((ev) => (
            <div key={ev.id} className="surface-card rounded-2xl p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-amber-300">{ev.code}</span> • Ch {ev.chapter} (Age {ev.minAge}–{ev.maxAge}) • v{ev.currentVersion}
                  <p className="mt-1 text-sm font-semibold">{ev.titleEn}</p>
                  <p className="opacity-80">{ev.titleBn}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingEventId(ev.id);
                      setEditEn(ev.titleEn);
                      setEditBn(ev.titleBn);
                    }}
                    className="rounded-full border px-3 py-1"
                    style={{ borderColor: "var(--border)" }}
                  >
                    Edit Translation
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void runAction({
                        action: "event_status",
                        eventId: ev.id,
                        status: ev.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED",
                      })
                    }
                    className="rounded-full border px-3 py-1"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    {ev.status === "PUBLISHED" ? "Set Draft" : "Publish"}
                  </button>
                </div>
              </div>
              {editingEventId === ev.id && (
                <div className="mt-3 grid gap-2 border-t pt-3 sm:grid-cols-3" style={{ borderColor: "var(--border-subtle)" }}>
                  <input value={editEn} onChange={(e) => setEditEn(e.target.value)} className="rounded-lg border bg-transparent px-3 py-1.5" style={{ borderColor: "var(--border-subtle)" }} />
                  <input value={editBn} onChange={(e) => setEditBn(e.target.value)} className="rounded-lg border bg-transparent px-3 py-1.5" style={{ borderColor: "var(--border-subtle)" }} />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await runAction({ action: "update_translation", eventId: ev.id, titleEn: editEn, titleBn: editBn });
                        setEditingEventId(null);
                      }}
                      className="btn-primary rounded-lg px-4 py-1.5"
                    >
                      Save
                    </button>
                    <button type="button" onClick={() => setEditingEventId(null)} className="rounded-lg border px-3 py-1.5">Cancel</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "moderation" && (
        <div className="mt-6 space-y-3">
          {data.reports.length === 0 ? (
            <p className="text-sm opacity-75">Moderation queue is clear.</p>
          ) : (
            data.reports.map((rep) => (
              <div key={rep.id} className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 text-xs">
                <div>
                  <span className="font-semibold text-amber-300">{rep.reason}</span> ({rep.status})
                  <p className="mt-1 text-sm font-medium">{rep.publicShare.title} (/share/{rep.publicShare.publicSlug})</p>
                  {rep.details && <p className="opacity-75">{rep.details}</p>}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void runAction({
                        action: "moderate_share",
                        publicShareId: rep.publicShare.id,
                        moderationStatus: "HIDDEN",
                        reportId: rep.id,
                      })
                    }
                    className="rounded-full border border-red-400/50 px-3 py-1.5 text-red-300"
                  >
                    Hide Share
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void runAction({
                        action: "moderate_share",
                        publicShareId: rep.publicShare.id,
                        moderationStatus: "VISIBLE",
                        reportId: rep.id,
                      })
                    }
                    className="rounded-full border px-3 py-1.5"
                  >
                    Keep Visible
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "users" && (
        <div className="mt-6 space-y-3">
          {data.users.map((u) => (
            <div key={u.id} className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 text-xs">
              <div>
                <p className="text-sm font-semibold">{u.name} ({u.role})</p>
                <p className="opacity-75">{u.email} • {u._count.universes} universes • Status: {u.status}</p>
              </div>
              {u.role !== "ADMIN" && (
                <button
                  type="button"
                  onClick={() =>
                    void runAction({
                      action: "user_status",
                      userId: u.id,
                      status: u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE",
                    })
                  }
                  className="rounded-full border px-4 py-1.5"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  {u.status === "ACTIVE" ? "Suspend User" : "Reactivate User"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "flags" && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-semibold">Feature Flags</h2>
            {data.featureFlags.map((f) => (
              <div key={f.id} className="surface-card flex items-center justify-between rounded-2xl p-4 text-xs">
                <div>
                  <p className="font-semibold">{f.name}</p>
                  <p className="opacity-75">{f.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void runAction({ action: "toggle_flag", key: f.key, enabled: !f.enabled })}
                  className="rounded-full border px-4 py-1.5 font-semibold"
                  style={{ borderColor: f.enabled ? "var(--accent-teal)" : "var(--border-subtle)" }}
                >
                  {f.enabled ? "Enabled" : "Disabled"}
                </button>
              </div>
            ))}
          </div>
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-semibold">Share Studio Templates ({data.templates.length})</h2>
            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {data.templates.map((t) => (
                <div key={t.id} className="surface-card flex items-center justify-between rounded-xl p-3 text-xs">
                  <span>{t.nameEn} / {t.nameBn}</span>
                  <button
                    type="button"
                    onClick={() => void runAction({ action: "toggle_template", templateId: t.id, isActive: !t.isActive })}
                    className="rounded-full border px-3 py-1"
                  >
                    {t.isActive ? "Active" : "Paused"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "audit" && (
        <div className="mt-6 space-y-2">
          {data.auditLogs.length === 0 ? (
            <p className="text-sm opacity-75">No admin audit entries recorded yet.</p>
          ) : (
            data.auditLogs.map((log) => (
              <div key={log.id} className="surface-card flex justify-between rounded-xl p-3.5 text-xs">
                <span>
                  <strong>{log.action}</strong> on {log.targetType} by {log.actor?.email || "system"}
                </span>
                <span className="opacity-70">{new Date(log.createdAt).toLocaleString()}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
