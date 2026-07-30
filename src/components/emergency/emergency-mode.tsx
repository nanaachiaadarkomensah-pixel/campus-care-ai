"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Ban,
  Check,
  Copy,
  Crosshair,
  FileDown,
  Loader2,
  MapPin,
  Phone,
  Radio,
  ShieldAlert,
  Siren,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CampusCareLogo } from "@/components/brand/campus-care-logo";
import { useAppStore } from "@/store/use-app-store";
import { useMounted } from "@/hooks/use-mounted";
import { KNUST } from "@/lib/constants";
import { FIRST_AID, getProtocol } from "@/lib/first-aid";
import { scanRedFlags } from "@/lib/clinical-rules";
import { generateTriagePdf } from "@/lib/pdf";
import { cn } from "@/lib/utils";
import { useEmergencyAlert } from "./use-emergency-alert";

export function EmergencyMode() {
  const mounted = useMounted();
  const session = useAppStore((s) => s.session);
  const profile = useAppStore((s) => s.profile);
  const profileComplete = useAppStore((s) => s.profileComplete);

  const assessment = session?.assessment ?? null;

  /* ---------- resolve the protocol to show ---------- */
  const transcript = React.useMemo(
    () =>
      (session?.messages ?? [])
        .filter((m) => m.role === "user")
        .map((m) => m.content)
        .join("\n"),
    [session?.messages],
  );

  const detectedRules = React.useMemo(() => scanRedFlags(transcript), [transcript]);
  const autoProtocolKey = detectedRules[0]?.protocol ?? null;

  const [protocolKey, setProtocolKey] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (autoProtocolKey) setProtocolKey(autoProtocolKey);
  }, [autoProtocolKey]);

  const protocol = getProtocol(protocolKey);
  const isCritical = assessment?.riskTier === "critical";

  const alert = useEmergencyAlert(isCritical);

  const [downloading, setDownloading] = React.useState(false);

  async function handleDownload() {
    if (!assessment) return;
    setDownloading(true);
    try {
      await generateTriagePdf({
        assessment,
        profile: profileComplete ? profile : null,
        session,
      });
    } finally {
      setDownloading(false);
    }
  }

  const primaryNumber =
    protocol.primaryContact === "ambulance"
      ? { label: "National Ambulance Service", number: KNUST.ambulancePhone, display: KNUST.ambulancePhone }
      : { label: "KNUST Hospital emergency", number: KNUST.emergencyPhone, display: KNUST.emergencyPhoneDisplay };

  if (!mounted) {
    return (
      <div className="grid min-h-dvh place-items-center bg-[#1A0505]">
        <Loader2 className="size-7 animate-spin text-red-400" />
      </div>
    );
  }

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#1A0505] text-white">
      {/* ================= Ambient emergency backdrop ================= */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(at_20%_10%,rgba(220,38,38,0.35)_0px,transparent_55%),radial-gradient(at_85%_75%,rgba(153,27,27,0.4)_0px,transparent_50%)]" />
        <motion.div
          className="absolute inset-0 bg-red-600/10"
          animate={{ opacity: [0.06, 0.22, 0.06] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="emergency-scanline absolute inset-0 opacity-40" />
      </div>

      {/* ================= Blinking warning header ================= */}
      <header className="relative z-10 border-b-2 border-red-500/40 bg-red-700/40 backdrop-blur-md">
        <motion.div
          className="h-1 w-full bg-red-500"
          animate={{ opacity: [1, 0.25, 1] }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
        <div className="container flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-3.5">
            <span className="relative grid size-12 shrink-0 place-items-center rounded-2xl bg-red-600">
              <span className="absolute inset-0 animate-pulse-ring rounded-2xl bg-red-500/70" />
              <Siren className="relative size-6 animate-heartbeat" />
            </span>
            <div>
              <p className="font-display text-lg font-black uppercase leading-tight tracking-wider sm:text-2xl">
                <span className="animate-emergency-flash">Emergency Mode</span>
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-red-200/85 sm:text-xs">
                {isCritical
                  ? "Critical triage detected — act now"
                  : "Immediate help & first aid"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={alert.toggle}
              className="focus-ring inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-[11px] font-bold uppercase tracking-wide transition-colors hover:bg-white/20"
              aria-label={alert.enabled ? "Mute audio alert" : "Enable audio alert"}
            >
              {alert.enabled ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}
              {alert.enabled ? "Alert on" : "Alert off"}
            </button>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              <Link href="/">
                <ArrowLeft />
                Exit
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* ================= Body ================= */}
      <div className="container relative z-10 py-8 pb-20">
        {/* ---------- One-touch actions ---------- */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <CallTile
            href={`tel:${primaryNumber.number}`}
            icon={Phone}
            title={`Call ${primaryNumber.display}`}
            subtitle={primaryNumber.label}
            primary
          />
          <CallTile
            href={`tel:${KNUST.emergencyPhone}`}
            icon={ShieldAlert}
            title="KNUST Hospital"
            subtitle={KNUST.emergencyPhoneDisplay}
          />
          <CallTile
            href={`tel:${KNUST.securityPhone}`}
            icon={Users}
            title="Campus Security"
            subtitle={KNUST.securityPhoneDisplay}
          />
          {profileComplete && profile.emergencyContact ? (
            <CallTile
              href={`tel:${profile.emergencyContact}`}
              icon={Phone}
              title="Your emergency contact"
              subtitle={
                profile.emergencyContactName
                  ? `${profile.emergencyContactName} · ${profile.emergencyContact}`
                  : profile.emergencyContact
              }
            />
          ) : (
            <CallTile
              href={`tel:${KNUST.nationalEmergency}`}
              icon={Radio}
              title="National Emergency"
              subtitle={KNUST.nationalEmergency}
            />
          )}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_21rem] lg:items-start">
          {/* ---------------- First aid ---------------- */}
          <div className="space-y-6">
            <section className="rounded-3xl border border-white/15 bg-white/[0.07] p-6 backdrop-blur-xl sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-red-300">
                    Immediate first aid
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                    {protocol.title}
                  </h2>
                  <p className="mt-2 text-sm font-semibold text-red-200">{protocol.urgency}</p>
                </div>
                {detectedRules[0] && (
                  <span className="rounded-full border border-red-400/40 bg-red-500/20 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-red-100">
                    Auto-detected
                  </span>
                )}
              </div>

              {/* steps */}
              <ol className="mt-6 space-y-3">
                {protocol.steps.map((step, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07 }}
                    className="flex gap-4 rounded-2xl border border-white/10 bg-black/25 p-4"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-red-600 text-sm font-black">
                      {i + 1}
                    </span>
                    <p className="pt-1 text-[14px] font-medium leading-relaxed text-red-50">{step}</p>
                  </motion.li>
                ))}
              </ol>

              {/* do not */}
              <div className="mt-6 rounded-2xl border border-white/15 bg-black/30 p-5">
                <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-red-300">
                  <Ban className="size-3.5" />
                  Do not
                </p>
                <ul className="mt-3 space-y-2">
                  {protocol.doNot.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-red-100/90">
                      <X className="mt-0.5 size-3.5 shrink-0 text-red-400" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* ---------- Protocol switcher ---------- */}
            <section className="rounded-3xl border border-white/15 bg-white/[0.05] p-6 backdrop-blur-xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-red-300">
                Not the right situation? Choose the emergency
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  "chest-pain",
                  "breathing",
                  "anaphylaxis",
                  "bleeding",
                  "unconscious",
                  "stroke",
                  "meningitis",
                  "crisis",
                  "obstetric",
                  "head-injury",
                  "eye",
                  "wound",
                ].map((key) => {
                  const p = FIRST_AID[key];
                  if (!p) return null;
                  const active = protocol.key === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setProtocolKey(key)}
                      className={cn(
                        "focus-ring rounded-xl border px-3 py-2 text-[12px] font-semibold transition-all",
                        active
                          ? "border-red-400 bg-red-600 text-white shadow-lg shadow-red-900/50"
                          : "border-white/15 bg-white/5 text-red-100/80 hover:border-white/35 hover:bg-white/10",
                      )}
                    >
                      {p.title.replace(/\s*[—(].*$/, "")}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* ---------------- Sidebar ---------------- */}
          <aside className="space-y-4">
            {/* ---------- Live location ---------- */}
            <LocationShare />

            {/* ---------- Where to go ---------- */}
            <div className="rounded-3xl border border-white/15 bg-white/[0.07] p-5 backdrop-blur-xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-red-300">
                Go here now
              </p>
              <p className="mt-3 font-display text-sm font-bold">Emergency &amp; Accident Unit</p>
              <p className="mt-1 text-[12px] leading-relaxed text-red-100/80">
                {KNUST.clinicName}
              </p>
              <p className="mt-2 flex items-start gap-2 text-[12px] leading-relaxed text-red-100/70">
                <MapPin className="mt-0.5 size-3.5 shrink-0 text-red-400" />
                {KNUST.location}
              </p>
              <p className="mt-2 rounded-lg bg-black/30 px-2.5 py-1.5 text-[11px] font-semibold text-red-200">
                Emergency unit: open 24 hours
              </p>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="mt-4 w-full border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                <a href={KNUST.mapsUrl} target="_blank" rel="noopener noreferrer">
                  <MapPin />
                  Directions
                </a>
              </Button>
            </div>

            {/* ---------- Booking override notice ---------- */}
            <div className="rounded-3xl border border-red-400/40 bg-red-600/20 p-5">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-red-200">
                <Ban className="size-3.5" />
                Booking disabled
              </p>
              <p className="mt-2.5 text-[12px] leading-relaxed text-red-100/85">
                Routine appointment booking is intentionally suppressed in Emergency Mode. Immediate
                in-person care always takes priority over a scheduled visit.
              </p>
            </div>

            {/* ---------- Medical profile for responders ---------- */}
            {profileComplete && (
              <div className="rounded-3xl border border-white/15 bg-white/[0.07] p-5 backdrop-blur-xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-red-300">
                  Show this to responders
                </p>
                <dl className="mt-3 space-y-2 text-[12px]">
                  <ResponderRow label="Name" value={profile.fullName} />
                  <ResponderRow label="Age" value={profile.age ? `${profile.age} years` : "—"} />
                  <ResponderRow label="Blood group" value={profile.bloodGroup || "Unknown"} />
                  <ResponderRow label="Allergies" value={profile.allergies || "None recorded"} highlight />
                  <ResponderRow
                    label="Conditions"
                    value={profile.existingConditions || "None recorded"}
                    highlight
                  />
                  <ResponderRow
                    label="Medications"
                    value={profile.currentMedications || "None recorded"}
                  />
                </dl>
              </div>
            )}

            {/* ---------- Assessment context / PDF ---------- */}
            {assessment ? (
              <div className="rounded-3xl border border-white/15 bg-white/[0.05] p-5 backdrop-blur-xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-red-300">
                  Triage record
                </p>
                <p className="mt-2.5 text-[13px] font-bold leading-snug">{assessment.headline}</p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-red-100/70">
                  {assessment.chiefComplaint}
                </p>
                <Button
                  onClick={handleDownload}
                  disabled={downloading}
                  variant="outline"
                  size="sm"
                  className="mt-4 w-full border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  {downloading ? <Loader2 className="animate-spin" /> : <FileDown />}
                  {downloading ? "Generating…" : "Download summary (PDF)"}
                </Button>
              </div>
            ) : (
              <div className="rounded-3xl border border-white/15 bg-white/[0.05] p-5 backdrop-blur-xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-red-300">
                  No triage on record
                </p>
                <p className="mt-2.5 text-[12px] leading-relaxed text-red-100/80">
                  You opened Emergency Mode directly. Get help first. Once you are safe, a
                  consultation helps document what happened.
                </p>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="mt-4 w-full border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  <Link href="/triage">Start consultation later</Link>
                </Button>
              </div>
            )}
          </aside>
        </div>

        {/* ================= Footer ================= */}
        <div className="mt-10 flex flex-col items-center gap-3 border-t border-white/10 pt-6 text-center">
          <CampusCareLogo size={28} animated idSuffix="emergency" />
          <p className="max-w-2xl text-[11px] leading-relaxed text-red-200/70">
            CampusCare AI is an AI triage assistant, not a doctor, and this is not a medical
            diagnosis. First-aid guidance is general and does not replace professional emergency
            care. If you are unsure, always call for help.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   One-touch call tile
   ============================================================ */

function CallTile({
  href,
  icon: Icon,
  title,
  subtitle,
  primary,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
  primary?: boolean;
}) {
  return (
    <a
      href={href}
      className={cn(
        "focus-ring group relative flex items-center gap-3.5 overflow-hidden rounded-2xl border p-4 transition-all duration-200 active:scale-[0.98]",
        primary
          ? "border-red-300/50 bg-red-600 shadow-xl shadow-red-950/50 hover:bg-red-500"
          : "border-white/15 bg-white/[0.07] backdrop-blur-xl hover:bg-white/[0.14]",
      )}
    >
      {primary && (
        <span className="absolute inset-0 animate-pulse bg-red-400/10" aria-hidden />
      )}
      <span
        className={cn(
          "relative grid size-11 shrink-0 place-items-center rounded-xl",
          primary ? "bg-white/20" : "bg-red-500/20 text-red-300",
        )}
      >
        <Icon className={cn("size-5", primary && "animate-heartbeat")} />
      </span>
      <span className="relative min-w-0">
        <span className="block truncate text-[13px] font-bold leading-tight">{title}</span>
        <span className="block truncate text-[11px] text-red-100/75">{subtitle}</span>
      </span>
    </a>
  );
}

function ResponderRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex gap-2">
      <dt className="w-[5.5rem] shrink-0 font-semibold text-red-300/80">{label}</dt>
      <dd
        className={cn(
          "min-w-0 flex-1 break-words font-medium",
          highlight && value !== "None recorded" && "font-bold text-amber-300",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

/* ============================================================
   Live location sharing (Geolocation API)
   ============================================================ */

function LocationShare() {
  const [state, setState] = React.useState<"idle" | "locating" | "shared" | "error">("idle");
  const [coords, setCoords] = React.useState<{ lat: number; lng: number; accuracy: number } | null>(
    null,
  );
  const [message, setMessage] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  function share() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setState("error");
      setMessage("Location isn't available in this browser. Describe your landmark on the call instead.");
      return;
    }

    setState("locating");
    setMessage(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: Math.round(position.coords.accuracy),
        });
        setState("shared");
      },
      (err) => {
        setState("error");
        setMessage(
          err.code === err.PERMISSION_DENIED
            ? "Location permission was denied. Allow it in your browser, or tell the responder your hall and nearest landmark."
            : "Couldn't get your location. Tell the responder your hall and nearest landmark.",
        );
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
    );
  }

  const mapsLink = coords
    ? `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`
    : null;

  async function copyLink() {
    if (!mapsLink) return;
    try {
      await navigator.clipboard.writeText(
        `EMERGENCY — I need help. My location: ${mapsLink} (accuracy ±${coords?.accuracy}m)`,
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setMessage("Couldn't copy automatically — long-press the link to copy it.");
    }
  }

  return (
    <div className="rounded-3xl border border-white/15 bg-white/[0.07] p-5 backdrop-blur-xl">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-red-300">
        Share live location
      </p>

      <AnimatePresence mode="wait">
        {state === "shared" && coords ? (
          <motion.div
            key="shared"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 space-y-3"
          >
            <div className="flex items-center gap-2 rounded-xl bg-emerald-500/15 px-3 py-2">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-pulse-ring rounded-full bg-emerald-400" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wide text-emerald-300">
                Location acquired
              </span>
            </div>

            <dl className="space-y-1 text-[11px]">
              <div className="flex justify-between gap-2">
                <dt className="text-red-300/80">Latitude</dt>
                <dd className="font-mono font-semibold">{coords.lat.toFixed(6)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-red-300/80">Longitude</dt>
                <dd className="font-mono font-semibold">{coords.lng.toFixed(6)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-red-300/80">Accuracy</dt>
                <dd className="font-semibold">±{coords.accuracy} m</dd>
              </div>
            </dl>

            <div className="flex gap-2">
              <Button
                onClick={copyLink}
                size="sm"
                className="flex-1 bg-white/15 text-white hover:bg-white/25"
              >
                {copied ? <Check /> : <Copy />}
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button asChild size="sm" className="flex-1 bg-white/15 text-white hover:bg-white/25">
                <a href={mapsLink!} target="_blank" rel="noopener noreferrer">
                  <MapPin />
                  View
                </a>
              </Button>
            </div>

            <p className="text-[10px] leading-relaxed text-red-100/60">
              Prototype simulation: the coordinates are real, but they are not transmitted to a
              dispatch system. Read them out or send the copied link.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-3 space-y-3"
          >
            <p className="text-[12px] leading-relaxed text-red-100/80">
              Responders need to find you fast. Share your coordinates so they can be read out on the
              call.
            </p>
            <Button
              onClick={share}
              disabled={state === "locating"}
              size="sm"
              className="w-full bg-white text-red-700 hover:bg-red-50"
            >
              {state === "locating" ? <Loader2 className="animate-spin" /> : <Crosshair />}
              {state === "locating" ? "Locating…" : "Share my location"}
            </Button>
            {message && (
              <p className="rounded-xl bg-black/30 p-2.5 text-[11px] leading-relaxed text-red-200">
                {message}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
