"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Camera,
  ExternalLink,
  FileDown,
  Mic,
  ShieldCheck,
  Siren,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AmbientBackground, PulseDot } from "@/components/visuals/ambient-background";
import { CampusCareLogo } from "@/components/brand/campus-care-logo";
import { KNUST, RISK_TIERS } from "@/lib/constants";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.09, ease: [0.21, 0.47, 0.32, 0.98] as const },
  }),
};

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-20 pt-32 sm:pt-36 lg:pb-28 lg:pt-44">
      <AmbientBackground intensity="vivid" />

      <div className="container">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          {/* ==================== Copy ==================== */}
          <div className="max-w-2xl">
            <motion.div variants={fadeUp} custom={0} initial="hidden" animate="show">
              <span className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold">
                <PulseDot />
                <span className="text-emerald-700 dark:text-emerald-300">
                  Live for KNUST students
                </span>
                <span className="text-muted-foreground">· AI nurse triage</span>
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              custom={1}
              initial="hidden"
              animate="show"
              className="mt-6 font-display text-[2.6rem] font-extrabold leading-[1.05] tracking-tight text-balance sm:text-6xl lg:text-[4.1rem]"
            >
              Know how urgently
              <br />
              you need care —{" "}
              <span className="relative inline-block">
                <span className="text-gradient">in two minutes.</span>
                <motion.svg
                  aria-hidden
                  viewBox="0 0 300 12"
                  className="absolute -bottom-2 left-0 w-full"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.1, delay: 0.8 }}
                >
                  <motion.path
                    d="M2 8C60 3 140 2 298 6"
                    stroke="#34D399"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.1, delay: 0.8 }}
                  />
                </motion.svg>
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              custom={2}
              initial="hidden"
              animate="show"
              className="mt-7 text-lg leading-relaxed text-muted-foreground text-pretty sm:text-xl"
            >
              CampusCare AI interviews you like an experienced nurse — adapting each question to your
              answers, reading your health profile, and even assessing a photo. You get a clear
              severity level, first-aid steps, and a direct route to the{" "}
              <span className="font-semibold text-foreground">KNUST Students&apos; Clinic</span>.
            </motion.p>

            {/* ---------- CTAs ---------- */}
            <motion.div
              variants={fadeUp}
              custom={3}
              initial="hidden"
              animate="show"
              className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
            >
              <Button asChild size="xl" variant="brand" className="group">
                <Link href="/triage">
                  <Sparkles className="transition-transform group-hover:rotate-12" />
                  Start AI Consultation
                  <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>

              <Button asChild size="xl" variant="emergency" className="group">
                <Link href="/emergency">
                  <Siren className="animate-heartbeat" />
                  Immediate Emergency Help
                </Link>
              </Button>

              <Button asChild size="xl" variant="glass">
                <a href={KNUST.bookingUrl} target="_blank" rel="noopener noreferrer">
                  KNUST Portal
                  <ExternalLink className="size-3.5" />
                </a>
              </Button>
            </motion.div>

            {/* ---------- Trust row ---------- */}
            <motion.div
              variants={fadeUp}
              custom={4}
              initial="hidden"
              animate="show"
              className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-muted-foreground"
            >
              {[
                { icon: ShieldCheck, label: "Emergency routing overrides booking" },
                { icon: Stethoscope, label: "Never diagnoses — triage only" },
                { icon: Activity, label: "Personalised by your health profile" },
              ].map(({ icon: Icon, label }) => (
                <span key={label} className="inline-flex items-center gap-1.5">
                  <Icon className="size-3.5 text-emerald-600" />
                  {label}
                </span>
              ))}
            </motion.div>
          </div>

          {/* ==================== Visual ==================== */}
          <HeroVisual />
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   Floating glass card cluster
   ============================================================ */

function HeroVisual() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.25, ease: [0.21, 0.47, 0.32, 0.98] }}
      className="relative mx-auto w-full max-w-[26rem] lg:max-w-none"
    >
      {/* halo */}
      <div className="ambient-orb inset-4 bg-gradient-to-br from-emerald-400/30 via-mint/20 to-medical-500/25" />

      {/* ---------- Main consultation card ---------- */}
      <div className="gradient-border glass relative rounded-[1.75rem] p-5 shadow-lift">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CampusCareLogo size={32} animated idSuffix="hero" />
            <div>
              <p className="text-sm font-bold leading-tight">CampusCare AI</p>
              <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <PulseDot />
                Nurse triage assistant
              </p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            Live
          </span>
        </div>

        {/* progress */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span className="text-muted-foreground">Clinical reasoning</span>
            <span className="text-emerald-600 dark:text-emerald-400">71%</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-emerald-950/10 dark:bg-white/10">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-mint to-medical-500"
              initial={{ width: 0 }}
              animate={{ width: "71%" }}
              transition={{ duration: 1.4, delay: 0.9, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* transcript */}
        <div className="mt-5 space-y-3">
          <ChatBubble side="ai" delay={1.0}>
            You mentioned a fever for three days. Along with it, do you have a headache, vomiting, or
            joint pains?
          </ChatBubble>
          <ChatBubble side="user" delay={1.5}>
            Headache and joint pains. I feel very weak.
          </ChatBubble>
          <ChatBubble side="ai" delay={2.0}>
            Thank you. Is your neck stiff when you bend your chin to your chest?
          </ChatBubble>
        </div>

        {/* input row */}
        <div className="mt-5 flex items-center gap-2 rounded-2xl border border-border bg-background/70 p-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600">
            <Mic className="size-4" />
          </span>
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-medical-500/10 text-medical-600">
            <Camera className="size-4" />
          </span>
          <span className="flex-1 text-xs text-muted-foreground">Type, speak or send a photo…</span>
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-600 to-medical-600 text-white">
            <ArrowRight className="size-4" />
          </span>
        </div>
      </div>

      {/* ---------- Floating: triage tier ---------- */}
      <motion.div
        initial={{ opacity: 0, x: 28, y: 12 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.7, delay: 1.3 }}
        className="glass-strong absolute -right-3 top-[18%] w-[10.5rem] rounded-2xl p-3.5 shadow-lift sm:-right-8"
      >
        <div className="animate-float-slow">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Triage tier
          </p>
          <p className="mt-1 flex items-center gap-1.5 font-display text-base font-extrabold text-amber-600 dark:text-amber-400">
            <span className="size-2 rounded-full bg-amber-500" />
            {RISK_TIERS.moderate.label}
          </p>
          <p className="mt-1.5 text-[10px] leading-snug text-muted-foreground">
            Malaria screening recommended within 24h
          </p>
          <div className="mt-2.5 flex gap-1">
            <span className="h-1 flex-1 rounded-full bg-emerald-500" />
            <span className="h-1 flex-1 rounded-full bg-amber-500" />
            <span className="h-1 flex-1 rounded-full bg-border" />
            <span className="h-1 flex-1 rounded-full bg-border" />
          </div>
        </div>
      </motion.div>

      {/* ---------- Floating: PDF ---------- */}
      <motion.div
        initial={{ opacity: 0, x: -26, y: -10 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.7, delay: 1.55 }}
        className="glass-strong absolute -left-3 bottom-[14%] w-[9.5rem] rounded-2xl p-3.5 shadow-lift sm:-left-8"
      >
        <div className="animate-float">
          <span className="grid size-8 place-items-center rounded-xl bg-medical-500/10 text-medical-600">
            <FileDown className="size-4" />
          </span>
          <p className="mt-2 text-[11px] font-bold leading-tight">Clinical summary</p>
          <p className="text-[10px] text-muted-foreground">PDF ready to export</p>
        </div>
      </motion.div>

      {/* ---------- Floating: profile chip ---------- */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 1.75 }}
        className="glass-strong absolute -bottom-5 right-6 rounded-2xl px-3.5 py-2.5 shadow-lift"
      >
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="size-3.5" />
          Profile applied
        </p>
        <p className="mt-0.5 text-[10px] text-muted-foreground">Asthma · Penicillin allergy</p>
      </motion.div>
    </motion.div>
  );
}

function ChatBubble({
  side,
  children,
  delay,
}: {
  side: "ai" | "user";
  children: React.ReactNode;
  delay: number;
}) {
  const isAi = side === "ai";
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      className={isAi ? "flex justify-start" : "flex justify-end"}
    >
      <p
        className={
          isAi
            ? "max-w-[85%] rounded-2xl rounded-tl-md border border-border bg-card px-3.5 py-2.5 text-xs leading-relaxed"
            : "max-w-[80%] rounded-2xl rounded-tr-md bg-gradient-to-br from-emerald-600 to-emerald-700 px-3.5 py-2.5 text-xs leading-relaxed text-white"
        }
      >
        {children}
      </p>
    </motion.div>
  );
}
