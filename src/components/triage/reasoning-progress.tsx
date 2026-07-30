"use client";

import { motion } from "framer-motion";
import { Check, Circle, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { INTAKE_SLOTS, type IntakeSlot } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ReasoningProgress({
  slots,
  progress,
  busy,
  compact,
}: {
  slots: IntakeSlot[];
  progress: number;
  busy?: boolean;
  compact?: boolean;
}) {
  const filled = new Set(slots);
  const nextSlot = INTAKE_SLOTS.find((s) => !filled.has(s.key));

  return (
    <div className={cn("space-y-3", compact && "space-y-2")}>
      <div className="flex items-baseline justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
            Clinical reasoning progress
          </p>
          {!compact && (
            <p className="mt-1 text-xs text-muted-foreground">
              {progress >= 100 ? (
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  Intake complete — assessment ready
                </span>
              ) : busy ? (
                <span className="inline-flex items-center gap-1.5">
                  <Loader2 className="size-3 animate-spin" />
                  Analysing your answer…
                </span>
              ) : nextSlot ? (
                <>
                  Next: <span className="font-semibold text-foreground">{nextSlot.label}</span>
                </>
              ) : (
                "Finalising"
              )}
            </p>
          )}
        </div>
        <span className="font-display text-2xl font-extrabold tabular-nums text-gradient">
          {Math.round(progress)}%
        </span>
      </div>

      <Progress value={progress} className="h-1.5" />

      {!compact && (
        <ul className="mt-4 space-y-1.5">
          {INTAKE_SLOTS.map((slot, i) => {
            const done = filled.has(slot.key);
            const isNext = !done && nextSlot?.key === slot.key;
            return (
              <motion.li
                key={slot.key}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[12px] transition-colors",
                  done && "text-foreground",
                  isNext && "bg-emerald-500/10 font-semibold text-emerald-700 dark:text-emerald-300",
                  !done && !isNext && "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "grid size-4 shrink-0 place-items-center rounded-full border transition-colors",
                    done
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : isNext
                        ? "border-emerald-500"
                        : "border-border",
                  )}
                >
                  {done ? (
                    <Check className="size-2.5" strokeWidth={3.5} />
                  ) : isNext ? (
                    <Circle className="size-1.5 fill-emerald-500 text-emerald-500" />
                  ) : null}
                </span>
                {slot.label}
              </motion.li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
