"use client";

import * as React from "react";
import { BarChart3, Table2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useChartTheme } from "@/lib/chart-theme";

/* ============================================================
   Shared chart chrome.

   Every chart card ships a table-view twin, so no value is ever
   reachable only through colour or a hover tooltip.
   ============================================================ */

export function ChartCard({
  title,
  subtitle,
  legend,
  table,
  children,
  className,
  height = 300,
}: {
  title: string;
  subtitle?: string;
  /** legend node — required whenever the chart draws ≥ 2 series */
  legend?: React.ReactNode;
  /** the WCAG-clean equivalent of the chart */
  table: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  height?: number;
}) {
  const [view, setView] = React.useState<"chart" | "table">("chart");

  return (
    <section
      className={cn("glass flex flex-col overflow-hidden rounded-3xl p-5 sm:p-6", className)}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-base font-bold tracking-tight">{title}</h3>
          {subtitle && (
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{subtitle}</p>
          )}
        </div>

        <div
          className="flex shrink-0 rounded-lg border border-border bg-secondary/60 p-0.5"
          role="tablist"
          aria-label={`${title} view`}
        >
          {(
            [
              { key: "chart", icon: BarChart3, label: "Chart" },
              { key: "table", icon: Table2, label: "Table" },
            ] as const
          ).map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              role="tab"
              aria-selected={view === key}
              onClick={() => setView(key)}
              className={cn(
                "focus-ring inline-flex items-center gap-1.5 rounded-[0.4rem] px-2.5 py-1 text-[11px] font-bold transition-colors",
                view === key
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-3" />
              {label}
            </button>
          ))}
        </div>
      </header>

      {legend && view === "chart" && <div className="mt-4">{legend}</div>}

      {view === "chart" ? (
        /* Height includes the x-axis band so labels are never clipped. */
        <div className="mt-4 w-full" style={{ height }}>
          {children}
        </div>
      ) : (
        <div className="thin-scrollbar mt-4 overflow-x-auto" style={{ maxHeight: height + 40 }}>
          {table}
        </div>
      )}
    </section>
  );
}

/* ---------- Legend: identity is never colour-alone ---------- */

export function ChartLegend({
  items,
}: {
  items: { label: string; color: string; value?: string }[];
}) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5 text-[11px] font-medium">
          <span
            className="size-2.5 shrink-0 rounded-[3px]"
            style={{ background: item.color }}
            aria-hidden
          />
          <span className="text-muted-foreground">{item.label}</span>
          {item.value && <span className="font-bold tabular-nums text-foreground">{item.value}</span>}
        </li>
      ))}
    </ul>
  );
}

/* ---------- Tooltip ---------- */

export function ChartTooltip({
  active,
  payload,
  label,
  valueSuffix = "",
  labelFormatter,
}: {
  active?: boolean;
  payload?: any[];
  label?: string | number;
  valueSuffix?: string;
  labelFormatter?: (label: any) => string;
}) {
  const theme = useChartTheme();
  if (!active || !payload?.length) return null;

  return (
    <div
      className="rounded-xl border px-3 py-2.5 shadow-lift backdrop-blur-md"
      style={{
        background: theme.tooltipBg,
        borderColor: theme.tooltipBorder,
        color: theme.ink,
      }}
    >
      {label !== undefined && (
        <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide" style={{ color: theme.muted }}>
          {labelFormatter ? labelFormatter(label) : label}
        </p>
      )}
      <ul className="space-y-1">
        {payload.map((entry, i) => (
          <li key={i} className="flex items-center gap-2 text-[12px]">
            <span
              className="size-2 shrink-0 rounded-[2px]"
              style={{ background: entry.color ?? entry.payload?.fill }}
              aria-hidden
            />
            <span className="mr-2" style={{ color: theme.muted }}>
              {entry.name}
            </span>
            <span className="ml-auto font-bold tabular-nums">
              {typeof entry.value === "number" ? entry.value.toLocaleString() : entry.value}
              {valueSuffix}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Data table twin ---------- */

export function DataTable({
  columns,
  rows,
  caption,
}: {
  columns: string[];
  rows: (string | number)[][];
  caption?: string;
}) {
  return (
    <table className="w-full border-collapse text-left text-[12px]">
      {caption && <caption className="sr-only">{caption}</caption>}
      <thead>
        <tr className="border-b border-border">
          {columns.map((col, i) => (
            <th
              key={col}
              scope="col"
              className={cn(
                "whitespace-nowrap px-2.5 py-2 font-bold uppercase tracking-wide text-muted-foreground",
                i > 0 && "text-right",
              )}
            >
              {col}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, r) => (
          <tr key={r} className="border-b border-border/50 last:border-0">
            {row.map((cell, c) => (
              <td
                key={c}
                className={cn(
                  "whitespace-nowrap px-2.5 py-2",
                  c === 0 ? "font-semibold" : "text-right tabular-nums",
                )}
              >
                {typeof cell === "number" ? cell.toLocaleString() : cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
