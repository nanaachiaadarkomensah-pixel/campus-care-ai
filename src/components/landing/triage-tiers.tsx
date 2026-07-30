"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CalendarCheck, HeartPulse, Home, Siren } from "lucide-react";
import { SectionHeading } from "./features";
import { RISK_ORDER, RISK_TIERS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const TIER_DETAIL = {
  low: {
    icon: Home,
    what: "Basic self-care and monitoring",
    detail:
      "Rest, fluids, paracetamol as directed, and a clear list of warning signs. Review in 48 hours if it hasn't settled.",
    cta: null,
  },
  moderate: {
    icon: CalendarCheck,
    what: "Medical evaluation recommended",
    detail:
      "You need a clinician to examine you and likely run a test — most commonly a malaria rapid test or urinalysis. Booking opens directly.",
    cta: "Book Appointment",
  },
  high: {
    icon: HeartPulse,
    what: "Urgent hospital evaluation",
    detail:
      "Attend the clinic today. Booking opens along with the hospital location and directions — don't wait for symptoms to settle overnight.",
    cta: "Book + Directions",
  },
  critical: {
    icon: Siren,
    what: "Emergency Mode triggered instantly",
    detail:
      "The interview stops. You get condition-specific first aid, one-touch emergency dialling, and location sharing. Routine booking is disabled by design.",
    cta: "Emergency Mode",
  },
} as const;

export function TriageTiers() {
  return (
    <section className="relative py-24 lg:py-28">
      <div className="container">
        <SectionHeading
          eyebrow="Severity classification"
          title="Four tiers. One clear next step each."
          subtitle="Every consultation resolves to exactly one tier, with the action attached. Urgency always beats convenience."
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {RISK_ORDER.map((tier, i) => {
            const meta = RISK_TIERS[tier];
            const detail = TIER_DETAIL[tier];
            const Icon = detail.icon;

            return (
              <motion.div
                key={tier}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.09 }}
                className={cn(
                  "group relative overflow-hidden rounded-3xl border bg-card/70 p-6 backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:shadow-lift",
                  tier === "critical"
                    ? "border-red-300/70 dark:border-red-500/30"
                    : "border-border/70",
                )}
              >
                {/* top severity strip */}
                <span
                  className={cn(
                    "absolute inset-x-0 top-0 h-1 bg-gradient-to-r",
                    meta.bar,
                  )}
                />

                <div className="flex items-start justify-between">
                  <span
                    className={cn(
                      "grid size-11 place-items-center rounded-2xl",
                      tier === "low" && "bg-emerald-500/10 text-emerald-600",
                      tier === "moderate" && "bg-amber-500/10 text-amber-600",
                      tier === "high" && "bg-orange-500/10 text-orange-600",
                      tier === "critical" && "bg-red-500/10 text-red-600",
                    )}
                  >
                    <Icon className={cn("size-5", tier === "critical" && "animate-heartbeat")} />
                  </span>
                  <span className="font-display text-3xl font-black text-foreground/[0.08]">
                    {i + 1}
                  </span>
                </div>

                <h3 className={cn("mt-5 font-display text-lg font-extrabold tracking-tight", meta.text)}>
                  {meta.label}
                </h3>
                <p className="mt-1 text-[13px] font-semibold text-foreground/80">{detail.what}</p>
                <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
                  {detail.detail}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4">
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    {meta.targetWait}
                  </span>
                  {detail.cta && (
                    <Link
                      href={tier === "critical" ? "/emergency" : "/results"}
                      className={cn(
                        "inline-flex items-center gap-1 text-[11px] font-bold transition-colors",
                        meta.text,
                      )}
                    >
                      {detail.cta}
                      <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
