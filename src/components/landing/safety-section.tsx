"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Ban, Eye, Lock, ShieldCheck, Stethoscope } from "lucide-react";
import { SectionHeading } from "./features";
import { DISCLAIMER } from "@/lib/constants";

const RULES = [
  {
    icon: Stethoscope,
    title: "Never claims to be a doctor",
    body: "CampusCare AI introduces itself as an AI nurse triage assistant on every consultation, and never implies clinical authority it does not have.",
  },
  {
    icon: Ban,
    title: "Never issues a diagnosis",
    body: "The output is a severity tier and a route to care. The AI may say symptoms are 'consistent with' a pattern — never that you have a specific condition.",
  },
  {
    icon: AlertTriangle,
    title: "Emergencies override booking",
    body: "When a red flag fires, appointment booking is disabled entirely. The student is routed to immediate in-person care instead — no competing call to action.",
  },
  {
    icon: ShieldCheck,
    title: "Deterministic safety net",
    body: "A rule engine scans every transcript independently of the language model. If it detects a red flag the model missed, it raises the tier and says why.",
  },
  {
    icon: Eye,
    title: "Reasoning is always shown",
    body: "Every result carries an explainable bullet list — which symptoms drove it, which profile factors escalated it, and what would change the answer.",
  },
  {
    icon: Lock,
    title: "Minimal data footprint",
    body: "Health profile and history stay in your browser. Only the symptom text and any image you explicitly send leave the device for AI assessment.",
  },
];

export function SafetySection() {
  return (
    <section className="relative overflow-hidden py-24 lg:py-28">
      <div className="ambient-orb left-1/2 top-0 size-[36rem] -translate-x-1/2 bg-emerald-400/10" />

      <div className="container relative">
        <SectionHeading
          eyebrow="Clinical safety"
          title="The guardrails are the product"
          subtitle="An AI that gets triage wrong is worse than no AI at all. These constraints are enforced in the system prompt and again in code."
        />

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {RULES.map((rule, i) => (
            <motion.div
              key={rule.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: i * 0.07 }}
              className="group rounded-2xl border border-border/70 bg-card/60 p-5 backdrop-blur transition-all duration-300 hover:border-emerald-300/60 hover:bg-card hover:shadow-glow"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600 transition-transform duration-300 group-hover:scale-110">
                <rule.icon className="size-[18px]" />
              </span>
              <h3 className="mt-4 font-display text-base font-bold tracking-tight">{rule.title}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{rule.body}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mx-auto mt-10 max-w-3xl rounded-2xl border border-amber-200/70 bg-amber-50/70 p-5 dark:border-amber-500/25 dark:bg-amber-500/10"
        >
          <p className="flex gap-3 text-[13px] leading-relaxed text-amber-900 dark:text-amber-200/90">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span>
              <strong className="font-bold">Disclaimer.</strong> {DISCLAIMER}
            </span>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
