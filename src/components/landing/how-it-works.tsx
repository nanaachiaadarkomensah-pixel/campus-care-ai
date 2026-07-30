"use client";

import { motion } from "framer-motion";
import { ClipboardList, FileDown, MessagesSquare, Route, UserRound } from "lucide-react";
import { SectionHeading } from "./features";

const STEPS = [
  {
    icon: UserRound,
    title: "Set up your health profile",
    body: "Name, age, allergies, existing conditions, current medications and an emergency contact. This is what makes the triage personal rather than generic.",
  },
  {
    icon: MessagesSquare,
    title: "Answer one question at a time",
    body: "The AI adapts every follow-up to your last answer — location, duration, severity, associated symptoms, then an explicit red-flag screen. Type, speak, or send a photo.",
  },
  {
    icon: ClipboardList,
    title: "Get your tier and the reasoning",
    body: "A four-tier severity badge with an explainable bullet list of exactly why the AI landed there — including any escalation your profile triggered.",
  },
  {
    icon: Route,
    title: "Get routed, not just informed",
    body: "Moderate and high open direct booking at the KNUST Students' Clinic with the right department. Critical opens Emergency Mode instead.",
  },
  {
    icon: FileDown,
    title: "Walk in with a summary",
    body: "Export the clinical PDF and show it at the desk. The clinician starts from your history instead of taking it again from scratch.",
  },
];

export function HowItWorks() {
  return (
    <section className="relative py-24 lg:py-28">
      <div className="container">
        <SectionHeading
          eyebrow="How it works"
          title="From symptom to the right door"
          subtitle="Five steps, about two minutes, and no guessing whether you should bother going in."
        />

        <div className="relative mx-auto mt-14 max-w-3xl">
          {/* vertical connector */}
          <span
            aria-hidden
            className="absolute left-[1.4rem] top-3 hidden h-[calc(100%-2rem)] w-px bg-gradient-to-b from-emerald-500/60 via-medical-500/40 to-transparent sm:block"
          />

          <ol className="space-y-6">
            {STEPS.map((step, i) => (
              <motion.li
                key={step.title}
                initial={{ opacity: 0, x: -18 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="relative flex gap-5"
              >
                <span className="relative z-10 grid size-11 shrink-0 place-items-center rounded-2xl border border-emerald-200/70 bg-card text-emerald-600 shadow-sm dark:border-emerald-500/25">
                  <step.icon className="size-5" />
                </span>
                <div className="glass flex-1 rounded-2xl p-5">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-[11px] font-black uppercase tracking-widest text-emerald-600/70">
                      Step {i + 1}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-bold tracking-tight sm:text-lg">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
                    {step.body}
                  </p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
