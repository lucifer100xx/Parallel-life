"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { AlertTriangle, FlaskConical } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatBdt } from "@/lib/i18n";
import type { LabSimulationResult } from "@/domain/simulation/engine";

const LAB_CATEGORIES = [
  { id: "job_vs_business", en: "Job vs Business", bn: "চাকরি বনাম ব্যবসা" },
  { id: "higher_studies_vs_job", en: "Higher Studies vs Job", bn: "উচ্চশিক্ষা বনাম চাকরি" },
  { id: "stay_bd_vs_abroad", en: "Bangladesh vs Moving Abroad", bn: "বাংলাদেশ বনাম বিদেশ" },
  { id: "early_skill", en: "Early Skill Learning", bn: "আগেভাগে দক্ষতা অর্জন" },
  { id: "time_allocation", en: "Work vs Family Time", bn: "কাজ ও পরিবারের সময়" },
  { id: "career_switch", en: "Career Switch", bn: "পেশা পরিবর্তন" },
] as const;

export default function SimulationLabPage() {
  const { locale } = useApp();
  const [category, setCategory] = useState<(typeof LAB_CATEGORIES)[number]["id"]>("job_vs_business");
  const [horizonYears, setHorizonYears] = useState(10);
  const [startingMonthlyIncomeBdt, setStartingMonthlyIncomeBdt] = useState(45000);
  const [monthlyExpenseBdt, setMonthlyExpenseBdt] = useState(30000);
  const [initialSavingsBdt, setInitialSavingsBdt] = useState(120000);
  const [weeklySkillHours, setWeeklySkillHours] = useState(8);
  const [familySupportHours, setFamilySupportHours] = useState(10);
  const [riskTolerance, setRiskTolerance] = useState<"cautious" | "balanced" | "bold">("balanced");
  const [result, setResult] = useState<LabSimulationResult | null>(null);

  const runModel = useCallback(async () => {
    const res = await fetch("/api/lab/simulate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category,
        horizonYears,
        startingMonthlyIncomeBdt,
        monthlyExpenseBdt,
        initialSavingsBdt,
        weeklySkillHours,
        familySupportHours,
        riskTolerance,
      }),
    });
    const json = await res.json();
    if (json.ok) setResult(json.data.result);
  }, [
    category,
    familySupportHours,
    horizonYears,
    initialSavingsBdt,
    monthlyExpenseBdt,
    riskTolerance,
    startingMonthlyIncomeBdt,
    weeklySkillHours,
  ]);

  useEffect(() => {
    void runModel();
  }, [runModel]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 lg:pb-14">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-teal)" }}>
        <FlaskConical className="h-4 w-4" />
        <span>{locale === "bn" ? "অ্যাডভান্সড সিমুলেশন ল্যাব" : "Advanced Simulation Laboratory"}</span>
      </div>
      <h1 className="font-display mt-1 text-3xl font-semibold sm:text-5xl">
        {locale === "bn" ? "যদি এমন হতো? — কাস্টম সিনারিও ল্যাব" : "Customizable What-If Scenario Lab"}
      </h1>
      <p className="mt-2 max-w-3xl text-sm" style={{ color: "var(--text-muted)" }}>
        {locale === "bn"
          ? "টাকায় (BDT) আনুমানিক আয়-ব্যয়, সময় ও ঝুঁকির মাত্রা পরিবর্তন করে দুটি কাল্পনিক পথের অনিশ্চয়তার পরিসর দেখুন।"
          : "Adjust Bangladeshi Taka (BDT) assumptions, weekly skill hours, and family commitments to compare uncertainty ranges across two fictional paths."}
      </p>

      {/* Category Pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        {LAB_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className="rounded-full border px-4 py-2 text-xs font-medium"
            style={{
              borderColor: category === cat.id ? "var(--accent-gold)" : "var(--border-subtle)",
              backgroundColor: category === cat.id ? "rgba(139,92,246,0.22)" : "transparent",
            }}
          >
            {locale === "bn" ? cat.bn : cat.en}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Editable Parameters */}
        <div className="surface-card space-y-5 rounded-3xl p-6 lg:col-span-4">
          <h2 className="font-display text-2xl font-semibold">
            {locale === "bn" ? "সিমুলেশন প্যারামিটার" : "Editable Parameters"}
          </h2>

          <div>
            <div className="flex justify-between text-xs">
              <span>{locale === "bn" ? "সময়ের পরিসর" : "Horizon"}</span>
              <strong>{horizonYears} {locale === "bn" ? "বছর" : "years"}</strong>
            </div>
            <input type="range" min={1} max={20} value={horizonYears} onChange={(e) => setHorizonYears(Number(e.target.value))} className="mt-1 w-full" />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span>{locale === "bn" ? "শুরুর মাসিক আয়" : "Starting Monthly Income"}</span>
              <strong>{formatBdt(startingMonthlyIncomeBdt, locale)}</strong>
            </div>
            <input type="range" min={15000} max={300000} step={5000} value={startingMonthlyIncomeBdt} onChange={(e) => setStartingMonthlyIncomeBdt(Number(e.target.value))} className="mt-1 w-full" />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span>{locale === "bn" ? "মাসিক ব্যয়" : "Monthly Expenses"}</span>
              <strong>{formatBdt(monthlyExpenseBdt, locale)}</strong>
            </div>
            <input type="range" min={10000} max={200000} step={2500} value={monthlyExpenseBdt} onChange={(e) => setMonthlyExpenseBdt(Number(e.target.value))} className="mt-1 w-full" />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span>{locale === "bn" ? "শুরুর সঞ্চয়" : "Initial Savings"}</span>
              <strong>{formatBdt(initialSavingsBdt, locale)}</strong>
            </div>
            <input type="range" min={0} max={2000000} step={20000} value={initialSavingsBdt} onChange={(e) => setInitialSavingsBdt(Number(e.target.value))} className="mt-1 w-full" />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span>{locale === "bn" ? "সাপ্তাহিক দক্ষতা চর্চা" : "Weekly Skill Practice"}</span>
              <strong>{weeklySkillHours} hrs/wk</strong>
            </div>
            <input type="range" min={0} max={25} value={weeklySkillHours} onChange={(e) => setWeeklySkillHours(Number(e.target.value))} className="mt-1 w-full" />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span>{locale === "bn" ? "পারিবারিক দায়িত্ব" : "Family Responsibility"}</span>
              <strong>{familySupportHours} hrs/wk</strong>
            </div>
            <input type="range" min={0} max={25} value={familySupportHours} onChange={(e) => setFamilySupportHours(Number(e.target.value))} className="mt-1 w-full" />
          </div>

          <div>
            <span className="block text-xs">{locale === "bn" ? "অনিশ্চয়তা / ঝুঁকির মাত্রা" : "Uncertainty Tolerance"}</span>
            <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
              {(["cautious", "balanced", "bold"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRiskTolerance(r)}
                  className="rounded-xl border py-2 capitalize"
                  style={{
                    borderColor: riskTolerance === r ? "var(--accent-gold)" : "var(--border-subtle)",
                    backgroundColor: riskTolerance === r ? "rgba(245,196,120,0.16)" : "transparent",
                  }}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Visualization & Explicit Assumptions */}
        <div className="space-y-5 lg:col-span-8">
          {result && (
            <>
              <div className="surface-gold-border rounded-3xl p-6">
                <h2 className="font-display text-2xl font-semibold">
                  {locale === "bn"
                    ? `${result.pathALabelBn} বনাম ${result.pathBLabelBn}`
                    : `${result.pathALabelEn} vs ${result.pathBLabelEn}`}
                </h2>
                <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                  {locale === "bn"
                    ? "কাল্পনিক সঞ্চয়ের মধ্যম মান ও অনিশ্চয়তার পরিসর (BDT)"
                    : "Illustrative median savings and high/low uncertainty bounds (BDT)"}
                </p>

                <div className="mt-5 h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={result.points}>
                      <XAxis dataKey="yearOffset" stroke="#B9B2CF" tickFormatter={(v) => `Y${v}`} />
                      <YAxis stroke="#B9B2CF" tickFormatter={(v) => `৳${Math.round(v / 100000)}L`} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#141322", borderColor: "#F5C478", borderRadius: 12 }}
                        formatter={(val) => formatBdt(Number(val), locale)}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="pathAMedianBdt"
                        name={locale === "bn" ? result.pathALabelBn : result.pathALabelEn}
                        stroke="#8B5CF6"
                        fill="#8B5CF6"
                        fillOpacity={0.22}
                        strokeWidth={2.5}
                      />
                      <Area
                        type="monotone"
                        dataKey="pathBMedianBdt"
                        name={locale === "bn" ? result.pathBLabelBn : result.pathBLabelEn}
                        stroke="#14B8A6"
                        fill="#14B8A6"
                        fillOpacity={0.22}
                        strokeWidth={2.5}
                      />
                      <Area
                        type="monotone"
                        dataKey="pathBHighBdt"
                        name={locale === "bn" ? "পথ বি (উচ্চ সম্ভাবনা)" : "Path B (Upper Range)"}
                        stroke="#F5C478"
                        fill="transparent"
                        strokeDasharray="4 4"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {result.points.length > 0 && (
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border p-4 text-xs" style={{ borderColor: "var(--border-subtle)" }}>
                      <p className="font-semibold" style={{ color: "var(--accent-primary)" }}>
                        {locale === "bn" ? result.pathALabelBn : result.pathALabelEn} (Year {horizonYears})
                      </p>
                      <p className="mt-1 text-base font-bold">
                        {formatBdt(result.points[result.points.length - 1].pathAMedianBdt, locale)}
                      </p>
                      <p className="mt-1 opacity-75">
                        Range: {formatBdt(result.points[result.points.length - 1].pathALowBdt, locale)} –{" "}
                        {formatBdt(result.points[result.points.length - 1].pathAHighBdt, locale)}
                      </p>
                      <p className="mt-1 opacity-75">
                        Est. Free Time: ~{result.points[result.points.length - 1].pathAFreeHoursWeek} hrs/week
                      </p>
                    </div>
                    <div className="rounded-2xl border p-4 text-xs" style={{ borderColor: "var(--border-subtle)" }}>
                      <p className="font-semibold" style={{ color: "var(--accent-teal)" }}>
                        {locale === "bn" ? result.pathBLabelBn : result.pathBLabelEn} (Year {horizonYears})
                      </p>
                      <p className="mt-1 text-base font-bold">
                        {formatBdt(result.points[result.points.length - 1].pathBMedianBdt, locale)}
                      </p>
                      <p className="mt-1 opacity-75">
                        Range: {formatBdt(result.points[result.points.length - 1].pathBLowBdt, locale)} –{" "}
                        {formatBdt(result.points[result.points.length - 1].pathBHighBdt, locale)}
                      </p>
                      <p className="mt-1 opacity-75">
                        Est. Free Time: ~{result.points[result.points.length - 1].pathBFreeHoursWeek} hrs/week
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Assumptions & Limitations */}
              <div className="surface-card rounded-3xl p-6 text-xs">
                <div className="flex items-center gap-2 font-semibold" style={{ color: "var(--accent-gold)" }}>
                  <AlertTriangle className="h-4 w-4" />
                  <span>{locale === "bn" ? "মডেলের অনুমান ও সীমাবদ্ধতা" : "Model Assumptions & Limitations"}</span>
                </div>
                <ul className="mt-3 list-disc space-y-1.5 pl-5" style={{ color: "var(--text-muted)" }}>
                  {(locale === "bn" ? result.assumptionsBn : result.assumptionsEn).map((a, idx) => (
                    <li key={idx}>{a}</li>
                  ))}
                </ul>
                <p className="mt-3 rounded-xl border p-3 font-medium" style={{ borderColor: "var(--border)", color: "var(--text)" }}>
                  {locale === "bn" ? result.disclaimerBn : result.disclaimerEn}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
