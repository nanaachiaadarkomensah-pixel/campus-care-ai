"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  Building2,
  Camera,
  Clock,
  Download,
  Flame,
  Info,
  Lock,
  Mic,
  Siren,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AmbientBackground } from "@/components/visuals/ambient-background";
import { Button } from "@/components/ui/button";
import { ChartCard, ChartLegend, ChartTooltip, DataTable } from "./chart-primitives";
import { StatTile } from "./stat-tile";
import { useChartTheme } from "@/lib/chart-theme";
import {
  RANGES,
  SYMPTOM_CATEGORIES,
  type RangeKey,
  departmentReferrals,
  insights,
  metricSummary,
  tierDistribution,
  topComplaints,
  weeklySeries,
} from "@/lib/analytics-data";
import { cn } from "@/lib/utils";

export function AdminDashboard() {
  const [range, setRange] = React.useState<RangeKey>("30d");
  const theme = useChartTheme();

  const weekly = React.useMemo(() => weeklySeries(range), [range]);
  const complaints = React.useMemo(() => topComplaints(range), [range]);
  const tiers = React.useMemo(() => tierDistribution(range), [range]);
  const departments = React.useMemo(() => departmentReferrals(range), [range]);
  const metrics = React.useMemo(() => metricSummary(range), [range]);
  const narrative = React.useMemo(() => insights(range), [range]);

  /* Shared axis styling — solid hairlines, recessive. */
  const axisProps = {
    stroke: theme.axis,
    tick: { fill: theme.muted, fontSize: 11 },
    tickLine: false,
  } as const;

  return (
    <div className="relative pb-20 pt-24 sm:pt-28">
      <AmbientBackground intensity="subtle" showEcg={false} showNodes={false} />

      <div className="container">
        {/* ================= Header ================= */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-medical-200/70 bg-medical-50/70 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-medical-700 dark:border-medical-600/25 dark:bg-medical-600/10 dark:text-medical-400">
              <Activity className="size-3.5" />
              Healthcare analytics
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Campus Health Intelligence
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Anonymised, aggregated triage activity across KNUST. Built for the University Health
              Services team to spot outbreaks and staff the right clinics.
            </p>
          </div>

          <Button variant="outline" size="sm" className="shrink-0">
            <Download />
            Export CSV
          </Button>
        </div>

        {/* ================= Privacy notice ================= */}
        <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-border/70 bg-card/60 px-4 py-3">
          <Lock className="mt-0.5 size-4 shrink-0 text-emerald-600" />
          <p className="text-[12px] leading-relaxed text-muted-foreground">
            <strong className="font-bold text-foreground">Anonymised aggregate view.</strong> No
            names, student IDs or transcripts are exposed. Production deployments suppress any cell
            with fewer than five sessions to prevent re-identification. Figures on this page are
            illustrative prototype data.
          </p>
        </div>

        {/* ================= Filter row — one row, scopes everything ================= */}
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
            Period
          </span>
          <div
            className="flex rounded-xl border border-border bg-secondary/60 p-0.5"
            role="tablist"
            aria-label="Reporting period"
          >
            {RANGES.map((r) => (
              <button
                key={r.key}
                role="tab"
                aria-selected={range === r.key}
                onClick={() => setRange(r.key)}
                className={cn(
                  "focus-ring rounded-[0.55rem] px-3 py-1.5 text-[12px] font-bold transition-colors",
                  range === r.key
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* ================= Key metric tiles ================= */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile
            index={0}
            label="Total triage sessions"
            value={metrics.sessions}
            change={metrics.sessionsChange}
            caption="vs previous period"
            icon={Users}
            accent="emerald"
          />
          <StatTile
            index={1}
            label="Emergency cases detected"
            value={metrics.emergencies}
            change={metrics.emergenciesChange}
            increaseIsGood={false}
            caption="routed to A&E"
            icon={Siren}
            accent="red"
          />
          <StatTile
            index={2}
            label="Top symptom trend"
            value={metrics.topSymptom}
            change={metrics.topSymptomChange}
            increaseIsGood={false}
            caption="fastest-rising complaint"
            icon={Flame}
            accent="amber"
          />
          <StatTile
            index={3}
            label="Top referral department"
            value={metrics.topDepartment}
            caption={`${metrics.topDepartmentShare}% of all referrals`}
            icon={Building2}
            accent="blue"
          />
        </div>

        {/* ---------- Secondary tiles ---------- */}
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile
            index={4}
            label="Median time to decision"
            value={metrics.medianSeconds}
            unit="s"
            change={metrics.medianChange}
            increaseIsGood={false}
            caption="symptom to triage tier"
            icon={Clock}
            accent="emerald"
          />
          <StatTile
            index={5}
            label="Booking follow-through"
            value={metrics.bookingRate}
            unit="%"
            change={metrics.bookingChange}
            caption="of moderate/high tiers"
            icon={TrendingUp}
            accent="blue"
          />
          <StatTile
            index={6}
            label="Voice intake used"
            value={metrics.voiceShare}
            unit="%"
            caption="of all sessions"
            icon={Mic}
            accent="emerald"
          />
          <StatTile
            index={7}
            label="Image assessment used"
            value={metrics.imageShare}
            unit="%"
            caption="of all sessions"
            icon={Camera}
            accent="blue"
          />
        </div>

        {/* ================= Insights ================= */}
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {narrative.map((insight, i) => (
            <motion.div
              key={insight.headline}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 + i * 0.07 }}
              className={cn(
                "rounded-2xl border p-5",
                insight.severity === "alert"
                  ? "border-red-200 bg-red-50/70 dark:border-red-500/25 dark:bg-red-500/10"
                  : insight.severity === "watch"
                    ? "border-amber-200 bg-amber-50/70 dark:border-amber-500/25 dark:bg-amber-500/10"
                    : "border-border/70 bg-card/60",
              )}
            >
              <p
                className={cn(
                  "inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.12em]",
                  insight.severity === "alert"
                    ? "text-red-700 dark:text-red-400"
                    : insight.severity === "watch"
                      ? "text-amber-700 dark:text-amber-400"
                      : "text-muted-foreground",
                )}
              >
                {insight.severity === "alert" ? (
                  <AlertTriangle className="size-3" />
                ) : insight.severity === "watch" ? (
                  <TrendingUp className="size-3" />
                ) : (
                  <Info className="size-3" />
                )}
                {insight.severity === "alert" ? "Action needed" : insight.severity === "watch" ? "Watch" : "Observation"}
              </p>
              <h3 className="mt-2 font-display text-[15px] font-bold leading-snug tracking-tight">
                {insight.headline}
              </h3>
              <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">{insight.body}</p>
            </motion.div>
          ))}
        </div>

        {/* ================= Charts ================= */}
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {/* ---------- Weekly symptom trends: 5 categorical series ---------- */}
          <ChartCard
            className="lg:col-span-2"
            title="Weekly symptom trends across campus"
            subtitle="Sessions per category, per week. Fixed colour per category — filtering never repaints a series."
            height={340}
            legend={
              <ChartLegend
                items={SYMPTOM_CATEGORIES.map((c) => ({
                  label: c.label,
                  color: theme.series[c.slot],
                }))}
              />
            }
            table={
              <DataTable
                caption="Weekly symptom category counts"
                columns={["Week", ...SYMPTOM_CATEGORIES.map((c) => c.label)]}
                rows={weekly.map((w) => [
                  w.weekLabel,
                  w.febrile,
                  w.respiratory,
                  w.gastro,
                  w.mental,
                  w.musculoskeletal,
                ])}
              />
            }
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weekly} margin={{ top: 8, right: 16, bottom: 4, left: -12 }}>
                <CartesianGrid stroke={theme.grid} strokeWidth={1} vertical={false} />
                <XAxis dataKey="week" {...axisProps} axisLine={{ stroke: theme.axis }} />
                <YAxis {...axisProps} axisLine={false} width={44} />
                <Tooltip
                  content={<ChartTooltip labelFormatter={(l) => `Week ${String(l).slice(1)}`} />}
                  cursor={{ stroke: theme.axis, strokeWidth: 1 }}
                />
                {SYMPTOM_CATEGORIES.map((c) => (
                  <Line
                    key={c.key}
                    type="monotone"
                    dataKey={c.key}
                    name={c.label}
                    stroke={theme.series[c.slot]}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{
                      r: 4.5,
                      strokeWidth: 2,
                      stroke: theme.surface,
                    }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* ---------- Presenting complaints: ONE series, ONE colour ---------- */}
          <ChartCard
            title="Most common presenting complaints"
            subtitle={`Total sessions per complaint · ${RANGES.find((r) => r.key === range)?.label.toLowerCase()}`}
            height={330}
            table={
              <DataTable
                caption="Presenting complaints with change versus the previous period"
                columns={["Complaint", "Sessions", "Change %"]}
                rows={complaints.map((c) => [
                  c.symptom,
                  c.count,
                  `${c.change > 0 ? "+" : ""}${c.change}`,
                ])}
              />
            }
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={complaints}
                layout="vertical"
                margin={{ top: 4, right: 44, bottom: 4, left: 8 }}
                barCategoryGap={6}
              >
                <CartesianGrid stroke={theme.grid} strokeWidth={1} horizontal={false} />
                <XAxis type="number" {...axisProps} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey="symptom"
                  {...axisProps}
                  axisLine={false}
                  width={132}
                />
                <Tooltip
                  content={<ChartTooltip />}
                  cursor={{ fill: theme.grid, fillOpacity: 0.5 }}
                />
                <Bar
                  dataKey="count"
                  name="Sessions"
                  fill={theme.primary}
                  radius={[0, 4, 4, 0]}
                  maxBarSize={16}
                  label={{
                    position: "right",
                    fill: theme.muted,
                    fontSize: 11,
                    fontWeight: 700,
                    formatter: (v: number) => v.toLocaleString(),
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* ---------- Triage tier distribution: status scale, labelled ---------- */}
          <ChartCard
            title="Triage severity distribution"
            subtitle="Ordered severity tiers. Status colours are reserved and always paired with a label."
            height={330}
            legend={
              <ChartLegend
                items={tiers.map((t) => ({
                  label: t.label,
                  color: theme.status[t.tier],
                  value: `${t.share}%`,
                }))}
              />
            }
            table={
              <DataTable
                caption="Triage tier distribution"
                columns={["Tier", "Sessions", "Share %"]}
                rows={tiers.map((t) => [t.label, t.count, t.share])}
              />
            }
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={tiers}
                margin={{ top: 20, right: 12, bottom: 4, left: -12 }}
                barCategoryGap={18}
              >
                <CartesianGrid stroke={theme.grid} strokeWidth={1} vertical={false} />
                <XAxis dataKey="label" {...axisProps} axisLine={{ stroke: theme.axis }} />
                <YAxis {...axisProps} axisLine={false} width={44} />
                <Tooltip
                  content={<ChartTooltip />}
                  cursor={{ fill: theme.grid, fillOpacity: 0.5 }}
                />
                <Bar
                  dataKey="count"
                  name="Sessions"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={54}
                  label={{
                    position: "top",
                    fill: theme.muted,
                    fontSize: 11,
                    fontWeight: 700,
                    formatter: (v: number) => v.toLocaleString(),
                  }}
                >
                  {tiers.map((t) => (
                    <Cell key={t.tier} fill={theme.status[t.tier]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* ---------- Emergency detections over time: single series ---------- */}
          <ChartCard
            title="Critical cases detected per week"
            subtitle="Sessions the safety net escalated to Emergency Mode"
            height={300}
            table={
              <DataTable
                caption="Critical cases detected per week"
                columns={["Week", "Critical cases", "Total sessions"]}
                rows={weekly.map((w) => [w.weekLabel, w.emergencies, w.sessions])}
              />
            }
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weekly} margin={{ top: 8, right: 16, bottom: 4, left: -12 }}>
                <defs>
                  <linearGradient id="emergencyFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={theme.status.critical} stopOpacity={0.28} />
                    <stop offset="100%" stopColor={theme.status.critical} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={theme.grid} strokeWidth={1} vertical={false} />
                <XAxis dataKey="week" {...axisProps} axisLine={{ stroke: theme.axis }} />
                <YAxis {...axisProps} axisLine={false} width={44} allowDecimals={false} />
                <Tooltip
                  content={<ChartTooltip labelFormatter={(l) => `Week ${String(l).slice(1)}`} />}
                  cursor={{ stroke: theme.axis, strokeWidth: 1 }}
                />
                <Area
                  type="monotone"
                  dataKey="emergencies"
                  name="Critical cases"
                  stroke={theme.status.critical}
                  strokeWidth={2}
                  fill="url(#emergencyFill)"
                  dot={false}
                  activeDot={{ r: 4.5, strokeWidth: 2, stroke: theme.surface }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* ---------- Referral departments: ONE series ---------- */}
          <ChartCard
            title="Top referral departments"
            subtitle="Where CampusCare AI routed students this period"
            height={300}
            table={
              <DataTable
                caption="Referrals by department"
                columns={["Department", "Referrals"]}
                rows={departments.map((d) => [d.department, d.referrals])}
              />
            }
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={departments}
                layout="vertical"
                margin={{ top: 4, right: 44, bottom: 4, left: 8 }}
                barCategoryGap={6}
              >
                <CartesianGrid stroke={theme.grid} strokeWidth={1} horizontal={false} />
                <XAxis type="number" {...axisProps} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey="short"
                  {...axisProps}
                  axisLine={false}
                  width={104}
                />
                <Tooltip
                  content={<ChartTooltip />}
                  cursor={{ fill: theme.grid, fillOpacity: 0.5 }}
                />
                <Bar
                  dataKey="referrals"
                  name="Referrals"
                  fill={theme.primary}
                  radius={[0, 4, 4, 0]}
                  maxBarSize={16}
                  label={{
                    position: "right",
                    fill: theme.muted,
                    fontSize: 11,
                    fontWeight: 700,
                    formatter: (v: number) => v.toLocaleString(),
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* ================= Footnote ================= */}
        <p className="mt-8 text-[11px] leading-relaxed text-muted-foreground">
          Every chart on this page has a table view (toggle top-right), so no value depends on colour
          or a hover tooltip alone. Severity uses reserved status colours paired with labels; symptom
          categories use a validated categorical palette assigned in fixed order.
        </p>
      </div>
    </div>
  );
}
