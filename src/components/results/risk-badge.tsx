"use client";

import { motion } from "framer-motion";
import { CheckCircle2, HeartPulse, Siren, TriangleAlert } from "lucide-react";
import { RISK_ORDER, RISK_TIERS } from "@/lib/constants";
import type { RiskTier } from "@/lib/types";
import { cn } from "@/lib/utils";

const ICONS = {
  low: CheckCircle2,
  moderate: TriangleAlert,
  high: HeartPulse,
  critical: Siren,
} as const;

export function RiskBadge({ tier, confidence }: { tier: RiskTier; confidence?: number }) {
  const meta = RISK_TIERS[tier];
  const Icon = ICONS[tier];
  const index = RISK_ORDER.indexOf(tier);

  return (
    <div className="space-y-4">
      {/* ---------- Badge ---------- */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
        className={cn(
          "inline-flex items-center gap-3 rounded-2xl border px-4 py-3 ring-1",
          meta.badge,
          meta.ring,
        )}
      >
        <span className="relative grid size-10 shrink-0 place-items-center">
          {tier === "critical" && (
            <span className="absolute inset-0 animate-pulse-ring rounded-full bg-red-500/40" />
          )}
          <Icon
            className={cn(
              "relative size-8",
              tier === "critical" && "animate-heartbeat",
            )}
            strokeWidth={2.2}
          />
        </span>
        <span>
          <span className="block font-display text-xl font-extrabold leading-tight tracking-tight">
            {meta.label}
          </span>
          <span className="block text-[11px] font-semibold opacity-80">{meta.targetWait}</span>
        </span>
      </motion.div>

      {/* ---------- Severity scale ---------- */}
      <div>
        <div className="flex gap-1.5">
          {RISK_ORDER.map((t, i) => {
            const m = RISK_TIERS[t];
            const active = i <= index;
            return (
              <motion.div
                key={t}
                className="flex-1"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.07 }}
              >
                <div
                  className={cn(
                    "h-1.5 rounded-full transition-colors",
                    active ? m.bg : "bg-border",
                    i === index && "ring-2 ring-offset-2 ring-offset-background",
                    i === index && m.ring,
                  )}
                />
                <p
                  className={cn(
                    "mt-1.5 text-[10px] font-bold uppercase tracking-wide",
                    i === index ? m.text : "text-muted-foreground/60",
                  )}
                >
                  {m.shortLabel}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* ---------- Confidence ---------- */}
      {typeof confidence === "number" && (
        <div className="rounded-xl border border-border/70 bg-secondary/50 px-3.5 py-2.5">
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span className="text-muted-foreground">Triage-level confidence</span>
            <span className="tabular-nums">{confidence}%</span>
          </div>
          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-emerald-950/10 dark:bg-white/10">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-medical-500"
              initial={{ width: 0 }}
              animate={{ width: `${confidence}%` }}
              transition={{ duration: 0.9, delay: 0.3, ease: "easeOut" }}
            />
          </div>
          <p className="mt-1.5 text-[10px] leading-snug text-muted-foreground">
            Confidence in the urgency level — not in any diagnosis.
          </p>
        </div>
      )}
    </div>
  );
}
