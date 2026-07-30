"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ExternalLink, Siren, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CampusCareLogo } from "@/components/brand/campus-care-logo";
import { KNUST } from "@/lib/constants";

export function CtaSection() {
  return (
    <section className="relative py-20 lg:py-24">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="gradient-border relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-950 via-emerald-900 to-medical-900 px-6 py-14 text-center shadow-lift sm:px-12 lg:py-20"
        >
          {/* ambient */}
          <div className="ambient-orb -left-20 -top-20 size-96 bg-emerald-400/25" />
          <div className="ambient-orb -bottom-24 -right-16 size-96 bg-medical-500/25" />
          <svg
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-8 w-full opacity-20"
            height="50"
            viewBox="0 0 1200 50"
            preserveAspectRatio="none"
          >
            <path
              d="M0 28h200l12-16 16 34 20-44 18 56 16-36 12 20 14-10h400l12-16 16 34 20-44 18 56 16-36 12 20 14-10h400"
              stroke="#34D399"
              strokeWidth="2"
              fill="none"
              strokeDasharray="1500"
              className="animate-ecg-dash"
              style={{ animationDuration: "7s" }}
            />
          </svg>

          <div className="relative mx-auto max-w-2xl">
            <span className="mx-auto flex justify-center">
              <CampusCareLogo size={60} animated idSuffix="cta" />
            </span>

            <h2 className="mt-7 font-display text-3xl font-extrabold leading-tight tracking-tight text-white text-balance sm:text-4xl lg:text-[2.75rem]">
              Don&apos;t guess whether it&apos;s serious.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-emerald-100/85 text-pretty sm:text-lg">
              Two minutes of questions gives you a clear severity level, first-aid steps you can act
              on immediately, and the right door to walk through at the University Hospital.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
              <Button asChild size="xl" className="group bg-white text-emerald-900 shadow-xl hover:bg-emerald-50">
                <Link href="/triage">
                  <Sparkles className="transition-transform group-hover:rotate-12" />
                  Start AI Consultation
                  <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
              <Button asChild size="xl" variant="emergency">
                <Link href="/emergency">
                  <Siren className="animate-heartbeat" />
                  Emergency Help
                </Link>
              </Button>
              <Button
                asChild
                size="xl"
                variant="outline"
                className="border-white/25 bg-white/5 text-white hover:bg-white/15 hover:text-white"
              >
                <a href={KNUST.bookingUrl} target="_blank" rel="noopener noreferrer">
                  Book at KNUST Clinic
                  <ExternalLink className="size-3.5" />
                </a>
              </Button>
            </div>

            <p className="mt-8 text-xs text-emerald-200/70">
              AI triage support only — not a medical diagnosis. {KNUST.openingHours}
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
