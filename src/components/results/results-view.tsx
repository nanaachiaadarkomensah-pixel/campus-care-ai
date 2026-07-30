"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  Building2,
  CalendarCheck,
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileDown,
  Loader2,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
  Siren,
  Stethoscope,
  TriangleAlert,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AmbientBackground } from "@/components/visuals/ambient-background";
import { RiskBadge } from "./risk-badge";
import { useAppStore } from "@/store/use-app-store";
import { useMounted } from "@/hooks/use-mounted";
import { DISCLAIMER, KNUST, RISK_TIERS } from "@/lib/constants";
import { generateTriagePdf } from "@/lib/pdf";
import { cn, formatTimestamp } from "@/lib/utils";

export function ResultsView() {
  const mounted = useMounted();
  const session = useAppStore((s) => s.session);
  const profile = useAppStore((s) => s.profile);
  const profileComplete = useAppStore((s) => s.profileComplete);

  const [downloading, setDownloading] = React.useState(false);
  const [pdfError, setPdfError] = React.useState<string | null>(null);

  const assessment = session?.assessment ?? null;

  async function handleDownload() {
    if (!assessment) return;
    setDownloading(true);
    setPdfError(null);
    try {
      await generateTriagePdf({
        assessment,
        profile: profileComplete ? profile : null,
        session,
      });
    } catch (e) {
      console.error(e);
      setPdfError("The PDF couldn't be generated. Try again, or use your browser's print to PDF.");
    } finally {
      setDownloading(false);
    }
  }

  if (!mounted) {
    return (
      <div className="container flex min-h-dvh items-center justify-center">
        <Loader2 className="size-6 animate-spin text-emerald-600" />
      </div>
    );
  }

  /* ---------- Empty state ---------- */
  if (!assessment) {
    return <NoResults />;
  }

  const meta = RISK_TIERS[assessment.riskTier];
  const isEmergency = meta.emergency;

  return (
    <div className="relative pb-20 pt-24 sm:pt-28">
      <AmbientBackground intensity="subtle" showEcg={false} />

      <div className="container">
        {/* ================= Emergency override banner ================= */}
        <AnimatePresence>
          {isEmergency && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              className="no-print mb-6 overflow-hidden rounded-2xl bg-red-600 emergency-scanline"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="flex items-start gap-3">
                  <Siren className="mt-0.5 size-6 shrink-0 animate-heartbeat text-white" />
                  <div>
                    <p className="font-display text-base font-extrabold uppercase tracking-wide text-white">
                      <span className="animate-emergency-flash">
                        Critical — emergency care required now
                      </span>
                    </p>
                    <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-red-50">
                      Routine appointment booking is intentionally disabled for this tier. Go to the
                      Emergency &amp; Accident Unit or call for help immediately.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild className="bg-white text-red-700 hover:bg-red-50">
                    <Link href="/emergency">
                      <Siren />
                      Open Emergency Mode
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white">
                    <a href={`tel:${KNUST.emergencyPhone}`}>
                      <Phone />
                      Call {KNUST.emergencyPhoneDisplay}
                    </a>
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ================= Header ================= */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200/70 bg-emerald-50/70 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300">
              <ShieldCheck className="size-3.5" />
              Triage summary
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Your AI Clinical Triage Result
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5" />
                {formatTimestamp(session?.completedAt ?? session?.startedAt ?? new Date())}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Brain className="size-3.5" />
                {session?.engine === "llm" ? "LLM clinical reasoning" : "Built-in rule engine"}
              </span>
              {session?.usedImage && (
                <span className="inline-flex items-center gap-1.5">
                  <Camera className="size-3.5" />
                  Image assessed
                </span>
              )}
            </p>
          </div>

          <div className="no-print flex flex-wrap gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/triage">
                <RotateCcw />
                New consultation
              </Link>
            </Button>
          </div>
        </div>

        {/* ================= Main grid ================= */}
        <div className="grid gap-6 lg:grid-cols-[1fr_21rem] lg:items-start">
          {/* ---------------- Left column ---------------- */}
          <div className="space-y-6">
            {/* ---------- Summary card ---------- */}
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="gradient-border glass overflow-hidden rounded-3xl p-6 shadow-lift sm:p-8"
            >
              <div className="grid gap-7 sm:grid-cols-[auto_1fr] sm:gap-8">
                <div className="sm:w-52">
                  <RiskBadge tier={assessment.riskTier} confidence={assessment.confidence} />
                </div>

                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    Clinical impression
                  </p>
                  <h2 className="mt-2 font-display text-xl font-extrabold leading-snug tracking-tight sm:text-2xl">
                    {assessment.headline}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {meta.summary}
                  </p>

                  <div
                    className={cn(
                      "mt-5 rounded-2xl border p-4",
                      isEmergency
                        ? "border-red-200 bg-red-50/70 dark:border-red-500/25 dark:bg-red-500/10"
                        : "border-emerald-200 bg-emerald-50/70 dark:border-emerald-500/25 dark:bg-emerald-500/10",
                    )}
                  >
                    <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-800 dark:text-emerald-300">
                      <Stethoscope className="size-3.5" />
                      Recommended action
                    </p>
                    <p className="mt-2 text-sm font-semibold leading-relaxed">
                      {assessment.recommendedAction}
                    </p>
                  </div>

                  {/* facts */}
                  <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                    <Fact label="Chief complaint" value={assessment.chiefComplaint} />
                    <Fact label="Duration" value={assessment.duration} />
                    <Fact
                      label="Routed to"
                      value={assessment.suggestedDepartment}
                      icon={Building2}
                    />
                    <Fact
                      label="Patient"
                      value={
                        profileComplete
                          ? `${profile.fullName}${profile.age ? `, ${profile.age}` : ""}`
                          : "No profile on file"
                      }
                      icon={UserRound}
                    />
                  </dl>
                </div>
              </div>

              {/* symptoms */}
              <div className="mt-7 border-t border-border/70 pt-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  Reported symptoms
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {assessment.reportedSymptoms.map((symptom) => (
                    <span
                      key={symptom}
                      className="rounded-full border border-border bg-card px-3 py-1.5 text-[12px] font-medium"
                    >
                      {symptom}
                    </span>
                  ))}
                </div>
              </div>
            </motion.section>

            {/* ---------- Explainable AI ---------- */}
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="glass rounded-3xl p-6 sm:p-8"
            >
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-xl bg-medical-500/10 text-medical-600">
                  <Brain className="size-[18px]" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold tracking-tight">
                    Why the AI suggests this
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Explainable reasoning — every factor that shaped the tier
                  </p>
                </div>
              </div>

              <ol className="mt-5 space-y-3">
                {assessment.reasoning.map((reason, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + i * 0.06 }}
                    className="flex gap-3 rounded-2xl border border-border/70 bg-card/60 p-3.5"
                  >
                    <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-emerald-500/10 text-[11px] font-black text-emerald-700 dark:text-emerald-300">
                      {i + 1}
                    </span>
                    <p className="text-[13px] leading-relaxed text-foreground/90">{reason}</p>
                  </motion.li>
                ))}
              </ol>

              {assessment.profileEscalation && (
                <div className="mt-5 rounded-2xl border border-amber-200/80 bg-amber-50/80 p-4 dark:border-amber-500/25 dark:bg-amber-500/10">
                  <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-amber-800 dark:text-amber-300">
                    <TriangleAlert className="size-3.5" />
                    Escalated by your health profile
                  </p>
                  <p className="mt-2 text-[13px] font-semibold leading-relaxed text-amber-900 dark:text-amber-200/90">
                    {assessment.profileEscalation}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-amber-900/75 dark:text-amber-200/70">
                    Because of this, your severity level was raised above what the symptoms alone
                    would suggest.
                  </p>
                </div>
              )}

              {assessment.imageFindings && (
                <div className="mt-5 rounded-2xl border border-medical-200/80 bg-medical-50/70 p-4 dark:border-medical-600/25 dark:bg-medical-600/10">
                  <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-medical-800 dark:text-medical-300">
                    <Camera className="size-3.5" />
                    Image assessment (vision AI)
                  </p>
                  <p className="mt-2 text-[13px] leading-relaxed text-medical-900/90 dark:text-medical-100/85">
                    {assessment.imageFindings}
                  </p>
                </div>
              )}
            </motion.section>

            {/* ---------- First aid ---------- */}
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="glass rounded-3xl p-6 sm:p-8"
            >
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600">
                  <CheckCircle2 className="size-[18px]" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold tracking-tight">
                    {isEmergency ? "Immediate first aid" : "First aid & self-care"}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Do these now, in order
                  </p>
                </div>
              </div>

              <ol className="mt-5 space-y-2.5">
                {assessment.firstAid.map((step, i) => (
                  <li key={i} className="flex gap-3.5 rounded-2xl bg-secondary/50 p-3.5">
                    <span className="grid size-7 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-medical-600 text-[12px] font-bold text-white">
                      {i + 1}
                    </span>
                    <p className="pt-0.5 text-[13px] leading-relaxed">{step}</p>
                  </li>
                ))}
              </ol>
            </motion.section>

            {/* ---------- Escalation signs ---------- */}
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="rounded-3xl border-2 border-red-200 bg-red-50/60 p-6 dark:border-red-500/30 dark:bg-red-500/[0.07] sm:p-8"
            >
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-xl bg-red-500/10 text-red-600">
                  <AlertTriangle className="size-[18px]" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold tracking-tight text-red-800 dark:text-red-300">
                    Go to hospital immediately if you develop
                  </h2>
                  <p className="text-xs text-red-700/70 dark:text-red-300/70">
                    These override everything above
                  </p>
                </div>
              </div>

              <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {assessment.escalationSigns.map((sign, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 rounded-xl border border-red-200/70 bg-card/70 p-3 text-[13px] leading-relaxed dark:border-red-500/20"
                  >
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-red-600" />
                    {sign}
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap gap-2">
                <Button asChild variant="emergency" size="sm">
                  <a href={`tel:${KNUST.emergencyPhone}`}>
                    <Phone />
                    KNUST emergency · {KNUST.emergencyPhoneDisplay}
                  </a>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <a href={`tel:${KNUST.ambulancePhone}`}>
                    Ambulance · {KNUST.ambulancePhone}
                  </a>
                </Button>
              </div>
            </motion.section>
          </div>

          {/* ---------------- Right column: actions ---------------- */}
          <aside className="space-y-4 lg:sticky lg:top-24">
            {/* ---------- Primary actions ---------- */}
            <div className="gradient-border glass rounded-3xl p-5 shadow-lift">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                Next step
              </p>

              <div className="mt-4 space-y-2.5">
                {/* Emergency overrides booking entirely */}
                {isEmergency ? (
                  <>
                    <Button asChild variant="emergency" size="lg" className="w-full">
                      <Link href="/emergency">
                        <Siren className="animate-heartbeat" />
                        Open Emergency Mode
                      </Link>
                    </Button>
                    <p className="rounded-xl bg-red-50 p-3 text-[11px] leading-relaxed text-red-800 dark:bg-red-500/10 dark:text-red-300">
                      <strong className="font-bold">Booking disabled.</strong> Appointment booking is
                      suppressed at this tier by design — immediate in-person care takes priority over
                      a scheduled visit.
                    </p>
                  </>
                ) : meta.showBooking ? (
                  <Button asChild variant="brand" size="lg" className="w-full">
                    <a href={KNUST.bookingUrl} target="_blank" rel="noopener noreferrer">
                      <CalendarCheck />
                      Book at KNUST Students&apos; Clinic
                      <ExternalLink className="size-3.5" />
                    </a>
                  </Button>
                ) : (
                  <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/70 p-3.5 dark:border-emerald-500/25 dark:bg-emerald-500/10">
                    <p className="flex items-center gap-2 text-[12px] font-bold text-emerald-800 dark:text-emerald-300">
                      <CheckCircle2 className="size-4" />
                      Self-care is appropriate
                    </p>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-emerald-900/80 dark:text-emerald-200/75">
                      No appointment is needed right now. Monitor for 24–48 hours and book if things
                      change or don&apos;t improve.
                    </p>
                    <Button asChild variant="outline" size="sm" className="mt-3 w-full">
                      <a href={KNUST.bookingUrl} target="_blank" rel="noopener noreferrer">
                        Book anyway
                        <ExternalLink className="size-3" />
                      </a>
                    </Button>
                  </div>
                )}

                <Button
                  onClick={handleDownload}
                  disabled={downloading}
                  variant="outline"
                  size="lg"
                  className="w-full"
                >
                  {downloading ? <Loader2 className="animate-spin" /> : <FileDown />}
                  {downloading ? "Generating…" : "Download Clinical Summary (PDF)"}
                </Button>

                {pdfError && (
                  <p className="rounded-xl bg-red-50 p-2.5 text-[11px] text-red-700 dark:bg-red-500/10 dark:text-red-300">
                    {pdfError}
                  </p>
                )}
              </div>
            </div>

            {/* ---------- Clinic location ---------- */}
            {(meta.showLocation || meta.showBooking) && (
              <div className="glass rounded-3xl p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  Where to go
                </p>
                <p className="mt-3 font-display text-sm font-bold">{KNUST.clinicName}</p>
                <p className="mt-1.5 flex items-start gap-2 text-[12px] leading-relaxed text-muted-foreground">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                  {KNUST.location}
                </p>
                <p className="mt-2 flex items-start gap-2 text-[12px] leading-relaxed text-muted-foreground">
                  <Clock className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                  {KNUST.openingHours}
                </p>
                <p className="mt-2 flex items-start gap-2 text-[12px] leading-relaxed">
                  <Building2 className="mt-0.5 size-3.5 shrink-0 text-medical-600" />
                  <span>
                    Ask for <strong className="font-bold">{assessment.suggestedDepartment}</strong>
                  </span>
                </p>
                <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                  <a href={KNUST.mapsUrl} target="_blank" rel="noopener noreferrer">
                    <MapPin />
                    Open in Maps
                    <ExternalLink className="size-3" />
                  </a>
                </Button>
              </div>
            )}

            {/* ---------- Portal link ---------- */}
            <div className="rounded-3xl border border-border/70 bg-card/60 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                KNUST University Health Services
              </p>
              <p className="mt-2.5 text-[12px] leading-relaxed text-muted-foreground">
                Manage appointments, records and referrals on the official UHS portal.
              </p>
              <Button asChild variant="ghost" size="sm" className="mt-3 w-full justify-between">
                <a href={KNUST.portalUrl} target="_blank" rel="noopener noreferrer">
                  Open UHS Portal
                  <ArrowRight className="size-3.5" />
                </a>
              </Button>
            </div>

            {/* ---------- Disclaimer ---------- */}
            <div className="rounded-3xl border border-amber-200/70 bg-amber-50/70 p-5 dark:border-amber-500/25 dark:bg-amber-500/10">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-amber-800 dark:text-amber-300">
                <AlertTriangle className="size-3.5" />
                Important
              </p>
              <p className="mt-2.5 text-[11px] leading-relaxed text-amber-900/85 dark:text-amber-200/80">
                {DISCLAIMER}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   Fact row
   ============================================================ */

function Fact({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-xl border border-border/70 bg-card/50 px-3.5 py-2.5">
      <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        {Icon && <Icon className="size-3" />}
        {label}
      </dt>
      <dd className="mt-1 text-[13px] font-semibold leading-snug">{value}</dd>
    </div>
  );
}

/* ============================================================
   Empty state
   ============================================================ */

function NoResults() {
  const history = useAppStore((s) => s.history);

  return (
    <div className="relative flex min-h-dvh items-center pt-24">
      <AmbientBackground />
      <div className="container">
        <div className="glass mx-auto max-w-xl rounded-3xl p-8 text-center shadow-lift sm:p-10">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-600">
            <Stethoscope className="size-7" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-extrabold tracking-tight">
            No triage result yet
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Complete an AI consultation and your severity classification, clinical reasoning,
            first-aid guidance and PDF summary will appear here.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
            <Button asChild variant="brand" size="lg">
              <Link href="/triage">
                Start AI Consultation
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/emergency">
                <Siren />
                Emergency help
              </Link>
            </Button>
          </div>

          {history.length > 0 && (
            <div className="mt-8 border-t border-border/70 pt-6 text-left">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                Previous consultations
              </p>
              <ul className="mt-3 space-y-2">
                {history.slice(0, 4).map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-card/60 px-3.5 py-2.5"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-semibold">
                        {s.assessment?.headline ?? "Incomplete consultation"}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {formatTimestamp(s.startedAt)}
                      </span>
                    </span>
                    {s.assessment && (
                      <span
                        className={cn(
                          "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase",
                          RISK_TIERS[s.assessment.riskTier].badge,
                        )}
                      >
                        {RISK_TIERS[s.assessment.riskTier].shortLabel}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
