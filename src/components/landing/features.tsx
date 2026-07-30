"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Brain,
  Camera,
  FileDown,
  Layers,
  Mic,
  ShieldCheck,
  Siren,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ============================================================
   Interactive features section — tab-style selector on desktop,
   stacked cards on mobile.
   ============================================================ */

const FEATURES = [
  {
    id: "voice",
    icon: Mic,
    title: "Voice symptom intake",
    tagline: "Speak, don't type",
    body: "Too weak to type? Tap the microphone and describe how you feel in your own words. The Web Speech API transcribes it live into the consultation, so intake works even when you can barely sit up.",
    bullets: [
      "Live interim transcription as you speak",
      "Works hands-free on mobile",
      "Falls back to typing if unsupported",
    ],
    accent: "emerald",
    demo: VoiceDemo,
  },
  {
    id: "vision",
    icon: Camera,
    title: "Photo assessment",
    tagline: "Vision AI for what you can see",
    body: "Rashes, eye redness, swelling, wounds and bites are visual problems. Upload a photograph and the vision model describes the site, colour, spread and any visible red flags — feeding straight into the triage decision.",
    bullets: [
      "Objective description, never a diagnosis",
      "Flags spreading redness, black tissue, non-blanching rash",
      "States plainly when a photo isn't enough",
    ],
    accent: "blue",
    demo: VisionDemo,
  },
  {
    id: "triage",
    icon: Layers,
    title: "Four-tier triage",
    tagline: "Low · Moderate · High · Critical",
    body: "Every consultation ends in one of four clear tiers, each with its own action. Moderate and high open direct booking at the KNUST clinic. Critical bypasses booking entirely and opens Emergency Mode.",
    bullets: [
      "Deterministic red-flag rules run over every result",
      "Under-triage is treated as the only unacceptable error",
      "Explainable reasoning for every decision",
    ],
    accent: "amber",
    demo: TriageDemo,
  },
  {
    id: "pdf",
    icon: FileDown,
    title: "Clinical PDF summary",
    tagline: "Walk in already documented",
    body: "Export a structured clinical summary — demographics, reported symptoms and duration, severity tier, AI reasoning, recommended action and first-aid guidance, with a timestamp and disclaimer. Show it at the OPD desk.",
    bullets: [
      "Generated client-side with jsPDF",
      "Timestamped and disclaimer-stamped",
      "Saves the clinician re-taking your history",
    ],
    accent: "blue",
    demo: PdfDemo,
  },
  {
    id: "profile",
    icon: UserRound,
    title: "Profile-aware reasoning",
    tagline: "Your history changes the answer",
    body: "Your allergies, existing conditions and medications are injected into the AI's context. An asthmatic reporting breathlessness is escalated automatically — the same words from a different student may not be.",
    bullets: [
      "Asthma + breathlessness → critical",
      "Blood thinner + any bleeding → critical",
      "Sickle cell + pain or fever → high",
    ],
    accent: "emerald",
    demo: ProfileDemo,
  },
  {
    id: "emergency",
    icon: Siren,
    title: "Emergency Mode",
    tagline: "Overrides everything else",
    body: "A detected red flag stops the interview instantly. Emergency Mode gives condition-specific first-aid steps, one-touch KNUST emergency dialling and live-location sharing — and never offers a routine appointment.",
    bullets: [
      "Condition-specific first-aid protocols",
      "One-touch emergency dialling",
      "Live location sharing for responders",
    ],
    accent: "red",
    demo: EmergencyDemo,
  },
] as const;

const ACCENT: Record<string, { chip: string; icon: string; glow: string; ring: string }> = {
  emerald: {
    chip: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    icon: "text-emerald-600",
    glow: "from-emerald-400/25",
    ring: "ring-emerald-500/25",
  },
  blue: {
    chip: "bg-medical-500/10 text-medical-700 dark:text-medical-400",
    icon: "text-medical-600",
    glow: "from-medical-500/25",
    ring: "ring-medical-500/25",
  },
  amber: {
    chip: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    icon: "text-amber-600",
    glow: "from-amber-400/25",
    ring: "ring-amber-500/25",
  },
  red: {
    chip: "bg-red-500/10 text-red-700 dark:text-red-300",
    icon: "text-red-600",
    glow: "from-red-400/25",
    ring: "ring-red-500/25",
  },
};

export function Features() {
  const [active, setActive] = React.useState(0);
  const feature = FEATURES[active];
  const accent = ACCENT[feature.accent];
  const Demo = feature.demo;

  return (
    <section id="features" className="relative py-24 lg:py-32">
      <div className="container">
        <SectionHeading
          eyebrow="Capabilities"
          title="Built for how students actually get sick"
          subtitle="Multi-modal intake, clinical reasoning you can audit, and routing that respects urgency over convenience."
        />

        <div className="mt-14 grid gap-8 lg:grid-cols-[22rem_1fr] lg:gap-12">
          {/* ---------- Selector ---------- */}
          <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar lg:flex-col lg:overflow-visible lg:pb-0">
            {FEATURES.map((f, i) => {
              const a = ACCENT[f.accent];
              const isActive = i === active;
              return (
                <button
                  key={f.id}
                  onClick={() => setActive(i)}
                  aria-pressed={isActive}
                  className={cn(
                    "focus-ring group relative flex min-w-[15rem] shrink-0 items-start gap-3.5 rounded-2xl border p-4 text-left transition-all duration-300 lg:min-w-0",
                    isActive
                      ? cn("glass ring-1 shadow-lift", a.ring)
                      : "border-border/60 bg-card/40 hover:border-border hover:bg-card/70",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-xl transition-colors",
                      isActive ? a.chip : "bg-secondary text-muted-foreground",
                    )}
                  >
                    <f.icon className="size-[18px]" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold leading-tight">{f.title}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{f.tagline}</span>
                  </span>
                  {isActive && (
                    <motion.span
                      layoutId="feature-indicator"
                      className="absolute inset-y-3 -left-px w-[3px] rounded-full bg-gradient-to-b from-emerald-500 to-medical-600"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* ---------- Detail panel ---------- */}
          <motion.div
            key={feature.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="gradient-border glass relative overflow-hidden rounded-3xl p-7 shadow-lift lg:p-9"
          >
            <div
              className={cn(
                "ambient-orb -right-16 -top-16 size-64 bg-gradient-to-br to-transparent",
                accent.glow,
              )}
            />

            <div className="relative">
              <span className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wider", accent.chip)}>
                <feature.icon className="size-3.5" />
                {feature.tagline}
              </span>

              <h3 className="mt-5 font-display text-2xl font-extrabold tracking-tight lg:text-3xl">
                {feature.title}
              </h3>

              <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">{feature.body}</p>

              <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {feature.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-sm">
                    <ShieldCheck className={cn("mt-0.5 size-4 shrink-0", accent.icon)} />
                    <span className="text-foreground/85">{b}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <Demo />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   Section heading (shared)
   ============================================================ */

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6 }}
      className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}
    >
      <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200/70 bg-emerald-50/70 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300">
        <Brain className="size-3.5" />
        {eyebrow}
      </span>
      <h2 className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-tight text-balance sm:text-4xl lg:text-[2.85rem]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}

/* ============================================================
   Miniature demos
   ============================================================ */

function DemoShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-background/60 p-4 backdrop-blur">
      {children}
    </div>
  );
}

function VoiceDemo() {
  return (
    <DemoShell>
      <div className="flex items-center gap-3">
        <span className="relative grid size-11 shrink-0 place-items-center rounded-full bg-red-500 text-white">
          <span className="absolute inset-0 animate-pulse-ring rounded-full bg-red-500/60" />
          <Mic className="relative size-4" />
        </span>
        <div className="flex flex-1 items-end gap-[3px]">
          {Array.from({ length: 32 }).map((_, i) => (
            <motion.span
              key={i}
              className="w-full rounded-full bg-emerald-500/70"
              animate={{ height: [4, 6 + ((i * 7) % 22), 4] }}
              transition={{
                duration: 0.9 + (i % 5) * 0.14,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.035,
              }}
            />
          ))}
        </div>
      </div>
      <p className="mt-3 text-xs italic text-muted-foreground">
        &ldquo;I&apos;ve had a fever since Monday and my whole body is aching…&rdquo;
      </p>
    </DemoShell>
  );
}

function VisionDemo() {
  return (
    <DemoShell>
      <div className="flex gap-3.5">
        <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-rose-200 via-rose-300 to-rose-400 dark:from-rose-900/60 dark:to-rose-700/60">
          <Camera className="size-5 text-white/80" />
          <motion.span
            className="absolute inset-x-0 h-[2px] bg-medical-400 shadow-[0_0_12px_2px_rgba(37,99,235,0.6)]"
            animate={{ top: ["8%", "88%", "8%"] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
        <div className="min-w-0 text-xs leading-relaxed">
          <p className="font-bold text-medical-700 dark:text-medical-400">Vision findings</p>
          <p className="mt-1 text-muted-foreground">
            Raised erythematous patch on the left forearm, roughly 4 cm, well-demarcated border, no
            discharge or blistering. No visible red flags.{" "}
            <span className="font-medium text-foreground/80">
              A photograph cannot replace physical examination.
            </span>
          </p>
        </div>
      </div>
    </DemoShell>
  );
}

function TriageDemo() {
  const tiers = [
    { label: "Low", color: "bg-emerald-500", w: "w-full" },
    { label: "Moderate", color: "bg-amber-500", w: "w-full" },
    { label: "High", color: "bg-orange-500", w: "w-full" },
    { label: "Critical", color: "bg-red-600", w: "w-full" },
  ];
  return (
    <DemoShell>
      <div className="grid grid-cols-4 gap-2">
        {tiers.map((t, i) => (
          <div key={t.label}>
            <motion.div
              className={cn("h-1.5 rounded-full", t.color)}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
              style={{ originX: 0 }}
            />
            <p className="mt-2 text-[11px] font-bold">{t.label}</p>
            <p className="text-[10px] leading-snug text-muted-foreground">
              {["Self-care", "Book 24–48h", "Same day", "Now"][i]}
            </p>
          </div>
        ))}
      </div>
    </DemoShell>
  );
}

function PdfDemo() {
  return (
    <DemoShell>
      <div className="flex items-center gap-3.5">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-medical-200 bg-medical-50 text-medical-600 dark:border-medical-600/30 dark:bg-medical-600/10">
          <FileDown className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold">CampusCare-Triage-Summary.pdf</p>
          <div className="mt-2 space-y-1.5">
            {["Patient & demographics", "Symptoms · duration · severity tier", "AI reasoning · first aid · disclaimer"].map(
              (line, i) => (
                <motion.div
                  key={line}
                  className="flex items-center gap-2"
                  initial={{ opacity: 0, x: -8 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 * i }}
                >
                  <span className="size-1 rounded-full bg-medical-500" />
                  <span className="text-[10px] text-muted-foreground">{line}</span>
                </motion.div>
              ),
            )}
          </div>
        </div>
      </div>
    </DemoShell>
  );
}

function ProfileDemo() {
  return (
    <DemoShell>
      <div className="space-y-2.5 text-xs">
        <div className="flex items-center justify-between rounded-xl bg-secondary/70 px-3 py-2">
          <span className="font-semibold">Profile: Asthma, penicillin allergy</span>
          <span className="text-[10px] font-bold uppercase text-emerald-600">loaded</span>
        </div>
        <div className="flex items-center gap-2 px-1 text-muted-foreground">
          <span className="italic">&ldquo;I feel a bit short of breath&rdquo;</span>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-3 py-2 dark:border-red-500/25 dark:bg-red-500/10">
          <span className="font-bold text-red-700 dark:text-red-300">
            Escalated → Critical Emergency
          </span>
          <Siren className="size-4 text-red-600" />
        </div>
      </div>
    </DemoShell>
  );
}

function EmergencyDemo() {
  return (
    <DemoShell>
      <div className="overflow-hidden rounded-xl bg-red-600 p-3.5 emergency-scanline">
        <p className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white">
          <Siren className="size-4 animate-heartbeat" />
          <span className="animate-emergency-flash">Emergency mode active</span>
        </p>
        <p className="mt-2 text-[11px] leading-relaxed text-red-50">
          Sit upright. Call the KNUST emergency line now. Use your reliever inhaler — 1 puff every 30
          seconds, up to 10 puffs.
        </p>
        <p className="mt-2 inline-flex rounded-lg bg-white/15 px-2 py-1 text-[10px] font-bold text-white">
          Routine booking disabled
        </p>
      </div>
    </DemoShell>
  );
}
