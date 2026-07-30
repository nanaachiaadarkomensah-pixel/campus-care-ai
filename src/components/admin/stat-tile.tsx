"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

/* ============================================================
   Stat tile — the number IS the chart.
   Proportional figures on the value (never tabular-nums at display size).
   ============================================================ */

export function StatTile({
  label,
  value,
  unit,
  change,
  /** whether an increase is a good thing — controls the delta colour */
  increaseIsGood = true,
  caption,
  icon: Icon,
  accent = "emerald",
  index = 0,
}: {
  label: string;
  value: string | number;
  unit?: string;
  change?: number;
  increaseIsGood?: boolean;
  caption?: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: "emerald" | "blue" | "amber" | "red";
  index?: number;
}) {
  const accentClass = {
    emerald: "bg-emerald-500/10 text-emerald-600",
    blue: "bg-medical-500/10 text-medical-600",
    amber: "bg-amber-500/10 text-amber-600",
    red: "bg-red-500/10 text-red-600",
  }[accent];

  const isFlat = change === undefined || Math.abs(change) < 0.5;
  const isUp = (change ?? 0) > 0;
  const isGood = isUp === increaseIsGood;

  const DeltaIcon = isFlat ? Minus : isUp ? ArrowUpRight : ArrowDownRight;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      className="glass group rounded-2xl p-5 transition-shadow hover:shadow-glow"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
          {label}
        </p>
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", accentClass)}>
          <Icon className="size-[17px]" />
        </span>
      </div>

      <p className="mt-3 font-display text-[2rem] font-extrabold leading-none tracking-tight">
        {typeof value === "number" ? value.toLocaleString() : value}
        {unit && (
          <span className="ml-1 text-base font-bold text-muted-foreground">{unit}</span>
        )}
      </p>

      <div className="mt-2.5 flex items-center gap-2">
        {change !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums",
              isFlat
                ? "bg-secondary text-muted-foreground"
                : isGood
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "bg-red-500/10 text-red-700 dark:text-red-400",
            )}
          >
            <DeltaIcon className="size-3" />
            {isFlat ? "flat" : `${Math.abs(change).toFixed(1)}%`}
          </span>
        )}
        {caption && (
          <span className="min-w-0 truncate text-[11px] text-muted-foreground">{caption}</span>
        )}
      </div>
    </motion.article>
  );
}
