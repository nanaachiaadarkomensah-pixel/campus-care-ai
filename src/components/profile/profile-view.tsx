"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  HeartPulse,
  Info,
  Lock,
  Pill,
  Phone,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  TriangleAlert,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AmbientBackground } from "@/components/visuals/ambient-background";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { EMPTY_PROFILE, useAppStore } from "@/store/use-app-store";
import { useMounted } from "@/hooks/use-mounted";
import { evaluateProfileEscalations } from "@/lib/clinical-rules";
import type { StudentProfile } from "@/lib/types";
import { cn, formatTimestamp, initials } from "@/lib/utils";

const KNUST_COLLEGES = [
  "College of Science",
  "College of Engineering",
  "College of Health Sciences",
  "College of Humanities & Social Sciences",
  "College of Art & Built Environment",
  "College of Agriculture & Natural Resources",
  "Institute of Distance Learning",
];

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"];

/* Chips that make the free-text fields fast to fill on mobile. */
const CONDITION_CHIPS = [
  "Asthma",
  "Sickle cell disease",
  "Diabetes",
  "Hypertension",
  "Epilepsy",
  "Peptic ulcer",
  "Anaemia",
  "Migraine",
  "Anxiety",
  "Depression",
];

const ALLERGY_CHIPS = [
  "Penicillin",
  "Sulfa drugs",
  "Aspirin/NSAIDs",
  "Peanuts",
  "Shellfish",
  "Dust",
  "Pollen",
  "Latex",
];

export function ProfileView() {
  const router = useRouter();
  const mounted = useMounted();

  const user = useAppStore((s) => s.user);
  const stored = useAppStore((s) => s.profile);
  const profileComplete = useAppStore((s) => s.profileComplete);
  const saveProfile = useAppStore((s) => s.saveProfile);
  const clearProfile = useAppStore((s) => s.clearProfile);

  const [form, setForm] = React.useState<StudentProfile>(EMPTY_PROFILE);
  const [errors, setErrors] = React.useState<Partial<Record<keyof StudentProfile, string>>>({});
  const [saved, setSaved] = React.useState(false);

  /* ---- hydrate from the store once mounted ---- */
  React.useEffect(() => {
    if (!mounted) return;
    setForm({
      ...EMPTY_PROFILE,
      ...stored,
      fullName: stored.fullName || user?.name || "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  function set<K extends keyof StudentProfile>(key: K, value: StudentProfile[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setSaved(false);
  }

  function appendChip(key: "existingConditions" | "allergies", chip: string) {
    const current = form[key] ?? "";
    const parts = current
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.some((p) => p.toLowerCase() === chip.toLowerCase())) {
      set(
        key,
        parts.filter((p) => p.toLowerCase() !== chip.toLowerCase()).join(", "),
      );
    } else {
      set(key, [...parts, chip].join(", "));
    }
  }

  function chipActive(key: "existingConditions" | "allergies", chip: string) {
    return (form[key] ?? "")
      .split(",")
      .some((p) => p.trim().toLowerCase() === chip.toLowerCase());
  }

  function validate() {
    const next: Partial<Record<keyof StudentProfile, string>> = {};

    if (!form.fullName.trim()) next.fullName = "Your full name is required.";

    const age = Number(form.age);
    if (!form.age.trim()) next.age = "Age is required — it changes how risk is weighted.";
    else if (!Number.isFinite(age) || age < 10 || age > 100)
      next.age = "Enter an age between 10 and 100.";

    const phone = form.emergencyContact.replace(/[\s-]/g, "");
    if (!phone) next.emergencyContact = "An emergency contact number is required.";
    else if (!/^(\+?\d{9,15})$/.test(phone))
      next.emergencyContact = "Enter a valid phone number, e.g. +233 24 123 4567.";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) {
      document.getElementById("profile-form")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    saveProfile(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 4000);
  }

  /* ---- live preview of which escalation rules this profile would trigger ---- */
  const escalations = React.useMemo(() => {
    const probe =
      "breathlessness wheeze chest tightness pain fever bleeding vomiting headache rash swelling infection wound dizzy";
    return evaluateProfileEscalations(form, probe);
  }, [form]);

  if (!mounted) return null;

  return (
    <div className="relative pb-20 pt-24 sm:pt-28">
      <AmbientBackground intensity="subtle" showEcg={false} />

      <div className="container">
        {/* ================= Header ================= */}
        <div className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200/70 bg-emerald-50/70 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300">
            <UserRound className="size-3.5" />
            Student health profile
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Your health context
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            This is what turns generic advice into personal triage. Your allergies, conditions and
            medications are injected into the AI&apos;s reasoning on every consultation — and can raise
            your severity level automatically.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
          {/* ================= Form ================= */}
          <form
            id="profile-form"
            onSubmit={handleSubmit}
            className="gradient-border glass space-y-8 rounded-3xl p-6 shadow-lift sm:p-8"
          >
            {/* ---------- Identity ---------- */}
            <FormSection
              icon={UserRound}
              title="Identity"
              hint="Used on your clinical PDF and by responders in an emergency."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Full name"
                  required
                  error={errors.fullName}
                  className="sm:col-span-2"
                >
                  <Input
                    value={form.fullName}
                    onChange={(e) => set("fullName", e.target.value)}
                    placeholder="e.g. Nana Adjei Mensah"
                    autoComplete="name"
                    aria-invalid={Boolean(errors.fullName)}
                  />
                </Field>

                <Field label="Age" required error={errors.age}>
                  <Input
                    type="number"
                    inputMode="numeric"
                    min={10}
                    max={100}
                    value={form.age}
                    onChange={(e) => set("age", e.target.value)}
                    placeholder="21"
                    aria-invalid={Boolean(errors.age)}
                  />
                </Field>

                <Field label="Sex">
                  <Select
                    value={form.sex || undefined}
                    onValueChange={(v) => set("sex", v as StudentProfile["sex"])}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>

                <Field label="Student ID">
                  <Input
                    value={form.studentId ?? ""}
                    onChange={(e) => set("studentId", e.target.value)}
                    placeholder="e.g. 20812345"
                  />
                </Field>

                <Field label="Blood group">
                  <Select
                    value={form.bloodGroup || undefined}
                    onValueChange={(v) => set("bloodGroup", v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {BLOOD_GROUPS.map((g) => (
                        <SelectItem key={g} value={g}>
                          {g}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field label="College">
                  <Select
                    value={form.college || undefined}
                    onValueChange={(v) => set("college", v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select your college" />
                    </SelectTrigger>
                    <SelectContent>
                      {KNUST_COLLEGES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field label="Hall of residence">
                  <Input
                    value={form.hall ?? ""}
                    onChange={(e) => set("hall", e.target.value)}
                    placeholder="e.g. Unity Hall, Republic Hall, Ayeduase"
                  />
                </Field>
              </div>
            </FormSection>

            {/* ---------- Clinical ---------- */}
            <FormSection
              icon={HeartPulse}
              title="Clinical history"
              hint="Be thorough — this is what the AI escalates on. Leave blank only if genuinely none."
            >
              <div className="space-y-5">
                <Field label="Known allergies">
                  <Textarea
                    value={form.allergies}
                    onChange={(e) => set("allergies", e.target.value)}
                    placeholder="e.g. Penicillin (rash and swelling), peanuts (anaphylaxis). Write 'None known' if you have none."
                    rows={2}
                  />
                  <ChipRow
                    chips={ALLERGY_CHIPS}
                    isActive={(c) => chipActive("allergies", c)}
                    onToggle={(c) => appendChip("allergies", c)}
                  />
                </Field>

                <Field label="Existing conditions">
                  <Textarea
                    value={form.existingConditions}
                    onChange={(e) => set("existingConditions", e.target.value)}
                    placeholder="e.g. Asthma (diagnosed 2018), sickle cell trait. Include anything you're under review for."
                    rows={2}
                  />
                  <ChipRow
                    chips={CONDITION_CHIPS}
                    isActive={(c) => chipActive("existingConditions", c)}
                    onToggle={(c) => appendChip("existingConditions", c)}
                  />
                </Field>

                <Field label="Current medications">
                  <Textarea
                    value={form.currentMedications}
                    onChange={(e) => set("currentMedications", e.target.value)}
                    placeholder="e.g. Salbutamol inhaler as needed, folic acid 5mg daily. Include contraceptives and supplements."
                    rows={2}
                  />
                  <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
                    <Pill className="mt-0.5 size-3 shrink-0 text-emerald-600" />
                    Medications matter twice: they reveal conditions, and they change what&apos;s safe to
                    suggest.
                  </p>
                </Field>
              </div>
            </FormSection>

            {/* ---------- Emergency contact ---------- */}
            <FormSection
              icon={Phone}
              title="Emergency contact"
              hint="Surfaced with one-touch dialling in Emergency Mode."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Contact name">
                  <Input
                    value={form.emergencyContactName ?? ""}
                    onChange={(e) => set("emergencyContactName", e.target.value)}
                    placeholder="e.g. Mrs. Akua Mensah (mother)"
                  />
                </Field>
                <Field label="Contact number" required error={errors.emergencyContact}>
                  <Input
                    type="tel"
                    inputMode="tel"
                    value={form.emergencyContact}
                    onChange={(e) => set("emergencyContact", e.target.value)}
                    placeholder="+233 24 123 4567"
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.emergencyContact)}
                  />
                </Field>
              </div>
            </FormSection>

            {/* ---------- Actions ---------- */}
            <div className="flex flex-col gap-3 border-t border-border/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
                <Lock className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                Stored in your browser only. Swap the storage adapter in{" "}
                <code className="rounded bg-secondary px-1">src/store</code> for Supabase or Firestore
                in production.
              </p>

              <div className="flex shrink-0 gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    clearProfile();
                    setForm(EMPTY_PROFILE);
                    setSaved(false);
                  }}
                >
                  <Trash2 />
                  Clear
                </Button>
                <Button type="submit" variant="brand" size="lg">
                  {saved ? <Check /> : <Save />}
                  {saved ? "Saved" : "Save profile"}
                </Button>
              </div>
            </div>

            <AnimatePresence>
              {saved && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10"
                >
                  <p className="flex items-center gap-2 text-[13px] font-semibold text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="size-4" />
                    Profile saved. Every consultation from now on is personalised.
                  </p>
                  <Button size="sm" variant="brand" onClick={() => router.push("/triage")}>
                    <Sparkles />
                    Start consultation
                    <ArrowRight />
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          {/* ================= Sidebar ================= */}
          <aside className="space-y-4 lg:sticky lg:top-24">
            {/* ---------- Account ---------- */}
            <div className="glass rounded-3xl p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                Account
              </p>
              {user ? (
                <div className="mt-3 flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 to-medical-600 text-sm font-bold text-white">
                    {initials(form.fullName || user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{form.fullName || user.name}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{user.email}</p>
                    <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-600">
                      {user.provider === "google" ? "Google account" : "Demo session"}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-3 space-y-3">
                  <p className="text-[12px] leading-relaxed text-muted-foreground">
                    Sign in with your KNUST Google account to keep your profile across devices.
                  </p>
                  <GoogleAuthButton className="w-full" size="sm" />
                </div>
              )}

              <div className="mt-4 flex items-center gap-2 rounded-xl bg-secondary/60 px-3 py-2">
                <span
                  className={cn(
                    "size-2 shrink-0 rounded-full",
                    profileComplete ? "bg-emerald-500" : "bg-amber-500",
                  )}
                />
                <span className="text-[11px] font-semibold">
                  {profileComplete ? "Profile complete" : "Profile incomplete"}
                </span>
              </div>
              {stored.updatedAt && (
                <p className="mt-2 text-[10px] text-muted-foreground">
                  Last updated {formatTimestamp(stored.updatedAt)}
                </p>
              )}
            </div>

            {/* ---------- Live escalation preview ---------- */}
            <div className="glass rounded-3xl p-5">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                <ShieldCheck className="size-3.5 text-emerald-600" />
                How this changes your triage
              </p>

              {escalations.length > 0 ? (
                <>
                  <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
                    Based on what you&apos;ve entered, these rules will fire automatically if you report
                    matching symptoms:
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {escalations.map((esc) => (
                      <li
                        key={esc.matched}
                        className={cn(
                          "rounded-xl border p-3",
                          esc.tier === "critical"
                            ? "border-red-200 bg-red-50/70 dark:border-red-500/25 dark:bg-red-500/10"
                            : "border-orange-200 bg-orange-50/70 dark:border-orange-500/25 dark:bg-orange-500/10",
                        )}
                      >
                        <p className="flex items-start gap-1.5 text-[12px] font-bold">
                          <TriangleAlert
                            className={cn(
                              "mt-0.5 size-3.5 shrink-0",
                              esc.tier === "critical" ? "text-red-600" : "text-orange-600",
                            )}
                          />
                          <span>
                            {esc.matched}
                            <span
                              className={cn(
                                "ml-1.5 rounded-full px-1.5 py-0.5 text-[9px] font-black uppercase",
                                esc.tier === "critical"
                                  ? "bg-red-600 text-white"
                                  : "bg-orange-500 text-white",
                              )}
                            >
                              {esc.tier}
                            </span>
                          </span>
                        </p>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                          {esc.reason}
                        </p>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
                  No automatic escalation rules match your profile yet. Add any conditions,
                  allergies or medications above and they&apos;ll appear here immediately.
                </p>
              )}
            </div>

            {/* ---------- Why it matters ---------- */}
            <div className="rounded-3xl border border-amber-200/70 bg-amber-50/70 p-5 dark:border-amber-500/25 dark:bg-amber-500/10">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-amber-800 dark:text-amber-300">
                <Info className="size-3.5" />
                Worked example
              </p>
              <p className="mt-2.5 text-[12px] leading-relaxed text-amber-900/85 dark:text-amber-200/80">
                Two students both say <em>&ldquo;I feel a bit short of breath&rdquo;</em>. The one with{" "}
                <strong>asthma</strong> on file is escalated to{" "}
                <strong className="text-red-700 dark:text-red-300">Critical</strong> as a possible
                acute exacerbation. The other is triaged on symptoms alone. Same words, different
                answer — because of the profile.
              </p>
            </div>

            <div className="rounded-3xl border border-border/70 bg-card/60 p-5">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                <AlertTriangle className="size-3.5 text-amber-600" />
                Not a medical record
              </p>
              <p className="mt-2.5 text-[12px] leading-relaxed text-muted-foreground">
                This profile supports AI triage only. It does not replace your official KNUST
                University Health Services record.
              </p>
              <Button asChild variant="ghost" size="sm" className="mt-3 w-full justify-between">
                <Link href="/triage">
                  Go to consultation
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   Form building blocks
   ============================================================ */

function FormSection({
  icon: Icon,
  title,
  hint,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-4 flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600">
          <Icon className="size-[18px]" />
        </span>
        <div>
          <h2 className="font-display text-base font-bold tracking-tight">{title}</h2>
          <p className="text-[12px] leading-relaxed text-muted-foreground">{hint}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  required,
  error,
  children,
  className,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const id = React.useId();
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id}>
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </Label>
      <div id={id}>{children}</div>
      {error && (
        <p className="flex items-start gap-1.5 text-[11px] font-medium text-red-600 dark:text-red-400">
          <AlertTriangle className="mt-0.5 size-3 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

function ChipRow({
  chips,
  isActive,
  onToggle,
}: {
  chips: readonly string[];
  isActive: (chip: string) => boolean;
  onToggle: (chip: string) => void;
}) {
  return (
    <div className="mt-2.5 flex flex-wrap gap-1.5">
      {chips.map((chip) => {
        const active = isActive(chip);
        return (
          <button
            key={chip}
            type="button"
            onClick={() => onToggle(chip)}
            aria-pressed={active}
            className={cn(
              "focus-ring rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all",
              active
                ? "border-emerald-500 bg-emerald-500 text-white"
                : "border-border bg-card text-muted-foreground hover:border-emerald-300 hover:text-foreground",
            )}
          >
            {active && <Check className="mr-1 inline size-2.5" strokeWidth={3.5} />}
            {chip}
          </button>
        );
      })}
    </div>
  );
}
