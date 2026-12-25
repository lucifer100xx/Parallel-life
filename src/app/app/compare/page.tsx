"use client";

import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useApp } from "@/components/providers/AppProvider";
import { ATTRIBUTE_LABELS, formatBdt } from "@/lib/i18n";

interface UniverseOption {
  id: string;
  name: string;
  color: string;
  currentAge: number;
  currentLocation: string;
  character: { name: string };
}

interface ComparedUniverse {
  id: string;
  name: string;
  color: string;
  currentAge: number;
  currentYear: number;
  currentLocation: string;
  character: { name: string };
  lifeState: Record<string, number | string[]>;
  timelineNodes: Array<{
    id: string;
    age: number;
    eventTitleEn: string;
    eventTitleBn: string;
    choiceLabelEn: string | null;
    choiceLabelBn: string | null;
    isTurningPoint: boolean;
  }>;
  milestones: Array<{ id: string; age: number; titleEn: string; titleBn: string }>;
  relationships: Array<{ id: string; name: string; closeness: number }>;
}

const COMPARE_DIMENSIONS = [
  "educationExperience",
  "technicalExperience",
  "creativeDevelopment",
  "careerExperience",
  "financialResources",
  "availableTime",
  "socialConnections",
  "familyResponsibilities",
  "personalFreedom",
  "personalSatisfaction",
];

export default function CompareUniversesPage() {
  const { locale } = useApp();
  const [allUniverses, setAllUniverses] = useState<UniverseOption[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [compared, setCompared] = useState<ComparedUniverse[]>([]);
  const [selectedDims, setSelectedDims] = useState<string[]>([
    "careerExperience",
    "availableTime",
    "personalFreedom",
    "familyResponsibilities",
    "personalSatisfaction",
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/universes", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) {
          const list = json.data.universes || [];
          setAllUniverses(list);
          if (list.length >= 2) {
            setSelectedIds([list[0].id, list[1].id]);
          }
        }
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedIds.length < 2) {
      setCompared([]);
      return;
    }
    fetch(`/api/universes/compare?ids=${selectedIds.join(",")}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) setCompared(json.data.universes || []);
      });
  }, [selectedIds]);

  const toggleUniverse = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return prev;
      return [...prev, id];
    });
  };

  const chartData = selectedDims.map((dim) => {
    const row: Record<string, string | number> = {
      dimension: locale === "bn" ? ATTRIBUTE_LABELS[dim]?.bn || dim : ATTRIBUTE_LABELS[dim]?.en || dim,
    };
    compared.forEach((u) => {
      row[u.name] = Number(u.lifeState?.[dim] ?? 0);
    });
    return row;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 lg:pb-14">
      <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
        {locale === "bn" ? "সমান্তরাল তুলনা" : "Life Comparison"}
      </p>
      <h1 className="font-display mt-1 text-3xl font-semibold sm:text-5xl">
        {locale === "bn" ? "একাধিক মহাবিশ্ব পাশাপাশি দেখুন" : "Compare Alternate Universes"}
      </h1>
      <p className="mt-2 max-w-2xl text-sm" style={{ color: "var(--text-muted)" }}>
        {locale === "bn"
          ? "কোনো জীবনকে 'বিজয়ী' বা 'ব্যর্থ' না বলে প্রতিটি পথের আলাদা অভিজ্ঞতা, সময় ও দায়িত্বের ভারসাম্য দেখুন।"
          : "Explore how different choices shaped time, priorities, location, and milestones—without ever declaring a universal winner."}
      </p>

      {/* Universe Selector */}
      <div className="mt-6 flex flex-wrap gap-2">
        {loading ? (
          <p className="text-sm opacity-70">Loading universes...</p>
        ) : allUniverses.length < 2 ? (
          <div className="surface-card rounded-2xl p-6 text-sm">
            {locale === "bn"
              ? "তুলনা করার জন্য কমপক্ষে ২টি মহাবিশ্ব প্রয়োজন। স্টোরি মোড থেকে যেকোনো সিদ্ধান্তে নতুন শাখা তৈরি করুন।"
              : "Create or branch at least two universes to compare them side by side."}
          </div>
        ) : (
          allUniverses.map((u) => {
            const active = selectedIds.includes(u.id);
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => toggleUniverse(u.id)}
                className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium"
                style={{
                  borderColor: active ? u.color : "var(--border-subtle)",
                  backgroundColor: active ? `${u.color}25` : "transparent",
                }}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: u.color }} />
                <span>{u.name} (Age {u.currentAge})</span>
              </button>
            );
          })
        )}
      </div>

      {compared.length >= 2 && (
        <>
          {/* Dimension Picker */}
          <div className="mt-6 flex flex-wrap gap-1.5">
            {COMPARE_DIMENSIONS.map((d) => {
              const active = selectedDims.includes(d);
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() =>
                    setSelectedDims((prev) =>
                      prev.includes(d)
                        ? prev.length > 2
                          ? prev.filter((x) => x !== d)
                          : prev
                        : [...prev, d]
                    )
                  }
                  className="rounded-full border px-3 py-1 text-[11px]"
                  style={{
                    borderColor: active ? "var(--accent-teal)" : "var(--border-subtle)",
                    color: active ? "var(--accent-teal)" : "var(--text-muted)",
                  }}
                >
                  {locale === "bn" ? ATTRIBUTE_LABELS[d]?.bn : ATTRIBUTE_LABELS[d]?.en}
                </button>
              );
            })}
          </div>

          {/* Chart */}
          <div className="surface-gold-border mt-6 rounded-3xl p-6">
            <h2 className="font-display text-2xl font-semibold">
              {locale === "bn" ? "পছন্দের মাত্রাগুলোর তুলনা" : "Selected Life Dimensions"}
            </h2>
            <div className="mt-4 h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="dimension" stroke="#B9B2CF" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} stroke="#B9B2CF" />
                  <Tooltip contentStyle={{ backgroundColor: "#141322", borderColor: "#F5C478", borderRadius: 12 }} />
                  <Legend />
                  {compared.map((u) => (
                    <Bar key={u.id} dataKey={u.name} fill={u.color} radius={[6, 6, 0, 0]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Side-by-side breakdown */}
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {compared.map((u) => (
              <div key={u.id} className="surface-card rounded-3xl p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-2xl font-semibold" style={{ color: u.color }}>
                    {u.name}
                  </h3>
                  <span className="text-xs opacity-75">
                    Age {u.currentAge} • {u.currentLocation}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border p-3" style={{ borderColor: "var(--border-subtle)" }}>
                    <span className="opacity-70">{locale === "bn" ? "মাসিক আয় (আনুমানিক)" : "Assumed Monthly Income"}</span>
                    <p className="mt-1 font-semibold">
                      {formatBdt(Number(u.lifeState?.monthlyIncomeBdt ?? 0), locale)}
                    </p>
                  </div>
                  <div className="rounded-xl border p-3" style={{ borderColor: "var(--border-subtle)" }}>
                    <span className="opacity-70">{locale === "bn" ? "সঞ্চয় (আনুমানিক)" : "Assumed Savings"}</span>
                    <p className="mt-1 font-semibold">
                      {formatBdt(Number(u.lifeState?.savingsBdt ?? 0), locale)}
                    </p>
                  </div>
                </div>

                <h4 className="mt-5 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-gold)" }}>
                  {locale === "bn" ? "প্রধান বাঁকবদল" : "Key Turning Points"}
                </h4>
                <ul className="mt-2 space-y-2 text-xs">
                  {u.timelineNodes
                    .filter((n) => n.isTurningPoint)
                    .slice(0, 5)
                    .map((n) => (
                      <li key={n.id} className="rounded-lg border px-3 py-2" style={{ borderColor: "var(--border-subtle)" }}>
                        <strong>Age {n.age}:</strong> {locale === "bn" ? n.eventTitleBn : n.eventTitleEn}
                        {n.choiceLabelEn && (
                          <span className="block opacity-75">
                            → {locale === "bn" ? n.choiceLabelBn : n.choiceLabelEn}
                          </span>
                        )}
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
