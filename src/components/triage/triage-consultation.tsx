"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Cpu,
  Info,
  RotateCcw,
  ShieldCheck,
  Siren,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AmbientBackground, PulseDot } from "@/components/visuals/ambient-background";
import { ChatBubbleRow, TypingBubble } from "./chat-bubble";
import { Composer } from "./composer";
import { ReasoningProgress } from "./reasoning-progress";
import { useAppStore } from "@/store/use-app-store";
import { useMounted } from "@/hooks/use-mounted";
import { COMMON_COMPLAINTS, RISK_TIERS, SHORT_DISCLAIMER } from "@/lib/constants";
import { OPENING_QUESTION } from "@/lib/triage-engine";
import type {
  Attachment,
  ChatMessage,
  IntakeSlot,
  TriageApiResponse,
} from "@/lib/types";
import { cn, uid } from "@/lib/utils";

export function TriageConsultation() {
  const router = useRouter();
  const mounted = useMounted();

  const session = useAppStore((s) => s.session);
  const profile = useAppStore((s) => s.profile);
  const profileComplete = useAppStore((s) => s.profileComplete);
  const startSession = useAppStore((s) => s.startSession);
  const addMessage = useAppStore((s) => s.addMessage);
  const setSlots = useAppStore((s) => s.setSlots);
  const completeSession = useAppStore((s) => s.completeSession);
  const resetSession = useAppStore((s) => s.resetSession);
  const markVoiceUsed = useAppStore((s) => s.markVoiceUsed);
  const markImageUsed = useAppStore((s) => s.markImageUsed);

  const [busy, setBusy] = React.useState(false);
  const [quickReplies, setQuickReplies] = React.useState<string[]>([
    "I have a fever",
    "Bad headache",
    "Stomach pain",
    "Skin rash",
  ]);
  const [progress, setProgress] = React.useState(0);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [visionNote, setVisionNote] = React.useState<string | null>(null);

  const scrollRef = React.useRef<HTMLDivElement>(null);
  const bottomRef = React.useRef<HTMLDivElement>(null);

  /* ---------- bootstrap the session with the opening question ---------- */
  React.useEffect(() => {
    if (!mounted) return;
    if (session && session.messages.length > 0) {
      setProgress(
        session.assessment
          ? 100
          : Math.round((session.slotsFilled.length / 7) * 100),
      );
      return;
    }
    if (!session) startSession();
    addMessage({
      id: uid("msg"),
      role: "assistant",
      content: OPENING_QUESTION,
      createdAt: new Date().toISOString(),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  /* ---------- autoscroll ---------- */
  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [session?.messages.length, busy]);

  const assessment = session?.assessment ?? null;
  const messages = session?.messages ?? [];
  const finished = Boolean(assessment);

  /* ============================================================
     Send a turn
     ============================================================ */
  async function handleSend(text: string, attachments: Attachment[]) {
    if (busy || finished) return;
    setError(null);
    setNotice(null);
    setQuickReplies([]);

    const userMessage: ChatMessage = {
      id: uid("msg"),
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
      attachments: attachments.length ? attachments : undefined,
    };
    addMessage(userMessage);
    setBusy(true);

    const history = [...messages, userMessage];

    /* ---- run vision assessment in parallel when an image is attached ---- */
    let visionFindings: string | null = null;
    if (attachments.length > 0) {
      setVisionNote("Analysing your photograph…");
      try {
        const res = await fetch("/api/vision", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: attachments[0].dataUrl, note: text }),
        });
        const data = await res.json();
        visionFindings = data.findings ?? null;
      } catch {
        visionFindings = null;
      }
      setVisionNote(null);

      if (visionFindings) {
        const visionMessage: ChatMessage = {
          id: uid("msg"),
          role: "assistant",
          content: `**Image assessment**\n\n${visionFindings}`,
          createdAt: new Date().toISOString(),
        };
        addMessage(visionMessage);
        history.push({
          ...visionMessage,
          // give the interviewer the findings as context
          content: `[Vision module findings] ${visionFindings}`,
        });
      }
    }

    /* ---- main triage turn ---- */
    try {
      const res = await fetch("/api/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map((m) => ({
            role: m.role,
            content: m.content,
            attachments: m.attachments?.map((a) => ({ ...a })),
          })),
          profile: profileComplete ? profile : null,
          turn: history.filter((m) => m.role === "user").length,
        }),
      });

      if (!res.ok) throw new Error(`Triage service returned ${res.status}`);

      const data = (await res.json()) as TriageApiResponse;

      addMessage({
        id: uid("msg"),
        role: "assistant",
        content: data.message,
        createdAt: new Date().toISOString(),
        offline: data.engine === "offline",
        // Records which slot this question asked, so the next turn knows it
        // was answered regardless of how the student phrased their reply.
        slot: data.pendingSlot ?? undefined,
      });

      setSlots(data.slotsFilled as IntakeSlot[]);
      setProgress(data.progress ?? 0);
      setQuickReplies(data.quickReplies ?? []);
      if (data.notice) setNotice(data.notice);

      if (data.kind === "assessment" && data.assessment) {
        const withImage = visionFindings
          ? { ...data.assessment, imageFindings: visionFindings }
          : data.assessment;
        completeSession(withImage);
        setProgress(100);

        // Emergency routing takes precedence over everything else.
        if (withImage.riskTier === "critical") {
          setTimeout(() => router.push("/emergency"), 1600);
        } else {
          setTimeout(() => router.push("/results"), 1400);
        }
      }
    } catch (e) {
      console.error(e);
      setError(
        "I couldn't reach the triage service. Check your connection and try again. If this is an emergency, don't wait — call the KNUST emergency line or go straight to the University Hospital.",
      );
    } finally {
      setBusy(false);
    }
  }

  function handleRestart() {
    resetSession();
    const fresh = startSession();
    addMessage({
      id: uid("msg"),
      role: "assistant",
      content: OPENING_QUESTION,
      createdAt: new Date().toISOString(),
    });
    setProgress(0);
    setNotice(null);
    setError(null);
    setQuickReplies(["I have a fever", "Bad headache", "Stomach pain", "Skin rash"]);
    return fresh;
  }

  if (!mounted) {
    return (
      <div className="container flex min-h-dvh items-center justify-center pt-24">
        <PulseDot />
      </div>
    );
  }

  return (
    <div className="relative pb-16 pt-24 sm:pt-28">
      <AmbientBackground intensity="subtle" showEcg={false} />

      <div className="container">
        {/* ================= Page head ================= */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200/70 bg-emerald-50/70 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300">
              <PulseDot />
              Live consultation
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              AI Nurse Triage Consultation
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              I&apos;ll ask one question at a time and adapt to your answers. You can type, speak, or
              send a photo at any point. {SHORT_DISCLAIMER}
            </p>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleRestart}>
              <RotateCcw />
              Restart
            </Button>
            <Button asChild variant="emergency" size="sm">
              <Link href="/emergency">
                <Siren className="animate-heartbeat" />
                Emergency
              </Link>
            </Button>
          </div>
        </div>

        {/* ================= Profile prompt ================= */}
        <AnimatePresence>
          {!profileComplete && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200/70 bg-amber-50/70 px-4 py-3 dark:border-amber-500/25 dark:bg-amber-500/10"
            >
              <p className="flex items-start gap-2.5 text-[13px] leading-relaxed text-amber-900 dark:text-amber-200/90">
                <UserRound className="mt-0.5 size-4 shrink-0" />
                <span>
                  <strong className="font-bold">Your health profile is incomplete.</strong> Adding
                  your allergies, conditions and medications lets the AI escalate correctly — an
                  asthmatic reporting breathlessness is treated very differently.
                </span>
              </p>
              <Button asChild size="sm" variant="outline" className="shrink-0">
                <Link href="/profile">
                  Complete profile
                  <ArrowRight />
                </Link>
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ================= Main grid ================= */}
        <div className="grid gap-6 lg:grid-cols-[1fr_19rem] lg:items-start">
          {/* ---------------- Chat column ---------------- */}
          <div className="gradient-border glass flex min-h-[32rem] flex-col overflow-hidden rounded-3xl shadow-lift">
            {/* mobile progress strip */}
            <div className="border-b border-border/70 px-5 py-3.5 lg:hidden">
              <ReasoningProgress slots={session?.slotsFilled ?? []} progress={progress} busy={busy} compact />
            </div>

            {/* transcript */}
            <div
              ref={scrollRef}
              className="thin-scrollbar flex-1 space-y-5 overflow-y-auto px-4 py-6 sm:px-6"
              style={{ maxHeight: "min(62dvh, 46rem)" }}
              role="log"
              aria-live="polite"
              aria-label="Consultation transcript"
            >
              {messages.map((message) => (
                <ChatBubbleRow key={message.id} message={message} studentName={profile.fullName} />
              ))}

              {/* quick-start chips before the first answer */}
              {messages.length === 1 && !busy && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="pl-12"
                >
                  <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Common on campus
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {COMMON_COMPLAINTS.map((c) => (
                      <button
                        key={c.label}
                        onClick={() => void handleSend(c.label, [])}
                        className="focus-ring rounded-xl border border-border bg-card px-3 py-2 text-[13px] font-medium transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-sm"
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              <AnimatePresence>
                {visionNote && <TypingBubble key="vision" label={visionNote} />}
                {busy && !visionNote && <TypingBubble key="typing" />}
              </AnimatePresence>

              {/* assessment complete banner */}
              <AnimatePresence>
                {finished && assessment && (
                  <motion.div
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className={cn(
                      "rounded-2xl border p-4",
                      assessment.riskTier === "critical"
                        ? "border-red-300 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10"
                        : "border-emerald-300 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10",
                    )}
                  >
                    <p className="flex items-center gap-2 text-sm font-bold">
                      {assessment.riskTier === "critical" ? (
                        <>
                          <Siren className="size-4 animate-heartbeat text-red-600" />
                          <span className="text-red-700 dark:text-red-300">
                            Emergency Mode opening…
                          </span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="size-4 text-emerald-600" />
                          <span className="text-emerald-800 dark:text-emerald-300">
                            Triage complete — {RISK_TIERS[assessment.riskTier].label}
                          </span>
                        </>
                      )}
                    </p>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                      {assessment.headline}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button asChild size="sm" variant={assessment.riskTier === "critical" ? "emergency" : "brand"}>
                        <Link href={assessment.riskTier === "critical" ? "/emergency" : "/results"}>
                          {assessment.riskTier === "critical" ? "Open Emergency Mode" : "View full results"}
                          <ArrowRight />
                        </Link>
                      </Button>
                      <Button size="sm" variant="outline" onClick={handleRestart}>
                        <RotateCcw />
                        New consultation
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {error && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-[13px] leading-relaxed text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  {error}
                </div>
              )}

              {notice && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-medical-200 bg-medical-50 p-3.5 text-xs leading-relaxed text-medical-900 dark:border-medical-600/30 dark:bg-medical-600/10 dark:text-medical-200">
                  <Cpu className="mt-0.5 size-3.5 shrink-0" />
                  {notice}
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* composer */}
            <div className="border-t border-border/70 bg-background/40 p-4 sm:p-5">
              <Composer
                busy={busy}
                disabled={finished}
                quickReplies={quickReplies}
                placeholder={
                  finished ? "This consultation is complete — start a new one to continue." : undefined
                }
                onSend={handleSend}
                onVoiceUsed={markVoiceUsed}
                onImageUsed={markImageUsed}
              />
            </div>
          </div>

          {/* ---------------- Sidebar ---------------- */}
          <aside className="hidden space-y-4 lg:block">
            <div className="glass rounded-3xl p-5">
              <ReasoningProgress
                slots={session?.slotsFilled ?? []}
                progress={progress}
                busy={busy}
              />
            </div>

            {/* profile chip */}
            <div className="glass rounded-3xl p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                Context applied
              </p>
              {profileComplete ? (
                <dl className="mt-3 space-y-2.5 text-[12px]">
                  <ContextRow label="Student" value={profile.fullName} />
                  <ContextRow label="Age" value={profile.age ? `${profile.age} years` : "—"} />
                  <ContextRow label="Allergies" value={profile.allergies || "None recorded"} />
                  <ContextRow
                    label="Conditions"
                    value={profile.existingConditions || "None recorded"}
                  />
                  <ContextRow
                    label="Medications"
                    value={profile.currentMedications || "None recorded"}
                  />
                </dl>
              ) : (
                <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
                  No profile loaded. The AI is triaging on your answers alone.
                </p>
              )}
              <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                <Link href="/profile">
                  <UserRound />
                  {profileComplete ? "Edit profile" : "Add profile"}
                </Link>
              </Button>
            </div>

            {/* safety card */}
            <div className="rounded-3xl border border-amber-200/70 bg-amber-50/70 p-5 dark:border-amber-500/25 dark:bg-amber-500/10">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-amber-800 dark:text-amber-300">
                <Info className="size-3.5" />
                How to read this
              </p>
              <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-amber-900/90 dark:text-amber-200/85">
                <li>• I&apos;m an AI triage assistant, not a doctor, and I won&apos;t diagnose you.</li>
                <li>• If a red flag appears, I stop asking questions and route you to emergency care.</li>
                <li>• Answer honestly — under-reporting is the main cause of wrong triage.</li>
              </ul>
            </div>

            <div className="rounded-3xl border border-border/70 bg-card/60 p-5">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                <Sparkles className="size-3.5 text-emerald-600" />
                Multi-modal intake
              </p>
              <p className="mt-2.5 text-[12px] leading-relaxed text-muted-foreground">
                Tap the microphone to describe symptoms aloud, or the camera to send a photo of a
                rash, wound, eye or swelling for vision assessment.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function ContextRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="w-[5.5rem] shrink-0 font-semibold text-muted-foreground">{label}</dt>
      <dd className="min-w-0 flex-1 break-words font-medium">{value}</dd>
    </div>
  );
}
