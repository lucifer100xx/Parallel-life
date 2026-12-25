"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ReactFlow, Background, Controls, MiniMap, type Node, type Edge } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { GitBranch, List, Network, Plus } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";

interface MultiverseUniverse {
  id: string;
  name: string;
  color: string;
  currentAge: number;
  currentYear: number;
  currentChapter: number;
  currentLocation: string;
  parentUniverseId: string | null;
  character: { name: string };
  _count: { timelineNodes: number; milestones: number };
}

export default function MultiverseCanvasPage() {
  const { locale } = useApp();
  const [universes, setUniverses] = useState<MultiverseUniverse[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"canvas" | "list">("canvas");
  const [selected, setSelected] = useState<MultiverseUniverse | null>(null);

  useEffect(() => {
    fetch("/api/universes", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) {
          const list = json.data.universes || [];
          setUniverses(list);
          if (list[0]) setSelected(list[0]);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const { nodes, edges } = useMemo(() => {
    const builtNodes: Node[] = universes.map((u, idx) => {
      const depth = u.parentUniverseId ? 1 : 0;
      return {
        id: u.id,
        position: { x: depth * 340 + (idx % 2) * 40, y: idx * 140 },
        data: {
          label: (
            <div className="text-left">
              <div className="flex items-center gap-1.5 text-[11px] opacity-80">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: u.color }} />
                <span>{u.character.name}</span>
              </div>
              <div className="mt-1 font-semibold">{u.name}</div>
              <div className="mt-0.5 text-[11px] opacity-75">
                Age {u.currentAge} • {u.currentYear} • {Math.max(0, u._count.timelineNodes - 1)} choices
              </div>
            </div>
          ),
        },
        style: {
          background: "#211E32",
          color: "#F8F6FF",
          border: `2px solid ${u.color}`,
          borderRadius: 16,
          padding: 12,
          width: 250,
          boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
        },
      };
    });

    const builtEdges: Edge[] = universes
      .filter((u) => u.parentUniverseId && universes.some((p) => p.id === u.parentUniverseId))
      .map((u) => ({
        id: `e-${u.parentUniverseId}-${u.id}`,
        source: u.parentUniverseId!,
        target: u.id,
        animated: true,
        style: { stroke: u.color, strokeWidth: 2.5 },
        label: "Branched",
      }));

    return { nodes: builtNodes, edges: builtEdges };
  }, [universes]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 lg:pb-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-teal)" }}>
            {locale === "bn" ? "মাল্টিভার্স এক্সপ্লোরার" : "Multiverse Explorer"}
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold sm:text-5xl">
            {locale === "bn" ? "আপনার সমান্তরাল শাখার মানচিত্র" : "Interactive Multiverse Canvas"}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setViewMode("canvas")}
            className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium"
            style={{
              borderColor: viewMode === "canvas" ? "var(--accent-gold)" : "var(--border-subtle)",
              backgroundColor: viewMode === "canvas" ? "rgba(139,92,246,0.2)" : "transparent",
            }}
          >
            <Network className="h-3.5 w-3.5" /> Visual Graph
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium"
            style={{
              borderColor: viewMode === "list" ? "var(--accent-gold)" : "var(--border-subtle)",
              backgroundColor: viewMode === "list" ? "rgba(139,92,246,0.2)" : "transparent",
            }}
          >
            <List className="h-3.5 w-3.5" /> Accessible Tree List
          </button>
          <Link href="/app/create" className="btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold">
            <Plus className="h-3.5 w-3.5" /> New Branch
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 text-center text-sm opacity-70">Loading multiverse...</div>
      ) : universes.length === 0 ? (
        <div className="surface-card mt-8 rounded-3xl p-10 text-center">
          <p className="font-display text-2xl">No universes created yet.</p>
          <Link href="/app/create" className="btn-primary mt-4 inline-flex rounded-full px-6 py-2.5 text-sm">
            Create Your First Universe
          </Link>
        </div>
      ) : viewMode === "canvas" ? (
        <div className="mt-6 grid gap-5 lg:grid-cols-12">
          <div
            className="surface-gold-border h-[520px] overflow-hidden rounded-3xl lg:col-span-8"
            aria-label="Interactive branching multiverse graph"
          >
            <ReactFlow
              nodes={nodes}
              edges={edges}
              fitView
              onNodeClick={(_, node) => {
                const match = universes.find((u) => u.id === node.id);
                if (match) setSelected(match);
              }}
            >
              <Background gap={22} color="#3B3556" />
              <Controls />
              <MiniMap nodeColor="#8B5CF6" maskColor="rgba(20,19,34,0.75)" />
            </ReactFlow>
          </div>

          <aside className="surface-card rounded-3xl p-6 lg:col-span-4">
            {selected ? (
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: selected.color }} />
                  <span>{selected.character.name}</span>
                </div>
                <h2 className="font-display mt-2 text-3xl font-semibold">{selected.name}</h2>
                <p className="mt-2 text-xs" style={{ color: "var(--accent-gold)" }}>
                  Age {selected.currentAge} • {selected.currentYear} • {selected.currentLocation}
                </p>
                <p className="mt-3 text-xs" style={{ color: "var(--text-muted)" }}>
                  {Math.max(0, selected._count.timelineNodes - 1)} decisions • {selected._count.milestones} milestones
                </p>
                <div className="mt-6 flex flex-col gap-2.5">
                  <Link href={`/app/story/${selected.id}`} className="btn-primary rounded-full py-2.5 text-center text-xs font-semibold">
                    Continue Story
                  </Link>
                  <Link href={`/app/universes/${selected.id}`} className="btn-gold-outline rounded-full py-2.5 text-center text-xs font-medium">
                    Open Full Timeline & Replay
                  </Link>
                  <Link href={`/app/reveal/${selected.id}`} className="rounded-full border py-2.5 text-center text-xs" style={{ borderColor: "var(--border-subtle)" }}>
                    Generate Life Reveal
                  </Link>
                </div>
              </div>
            ) : (
              <p className="text-sm opacity-70">Select a universe node to inspect its details.</p>
            )}
          </aside>
        </div>
      ) : (
        <ul className="mt-6 space-y-3" aria-label="Accessible universe tree">
          {universes.map((u) => (
            <li
              key={u.id}
              className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5"
              style={{ marginLeft: u.parentUniverseId ? 24 : 0 }}
            >
              <div>
                <div className="flex items-center gap-2">
                  <GitBranch className="h-4 w-4" style={{ color: u.color }} />
                  <span className="font-semibold">{u.name}</span>
                  <span className="text-xs opacity-70">({u.character.name})</span>
                </div>
                <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                  Age {u.currentAge} • {u.currentYear} • {u.currentLocation}
                </p>
              </div>
              <div className="flex gap-2">
                <Link href={`/app/story/${u.id}`} className="btn-primary rounded-full px-4 py-2 text-xs font-semibold">
                  Open Story
                </Link>
                <Link href={`/app/universes/${u.id}`} className="btn-gold-outline rounded-full px-4 py-2 text-xs">
                  Timeline
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
