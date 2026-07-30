"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Check, Loader2, Lock, ShieldCheck } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CampusCareLogo } from "@/components/brand/campus-care-logo";
import { GoogleIcon } from "./google-icon";
import { useAppStore } from "@/store/use-app-store";
import { DEMO_STUDENTS, authMode, isKnustEmail, signInWithGoogle } from "@/lib/auth-client";

type Stage = "idle" | "consent" | "authenticating" | "success";

export function AuthModal() {
  const router = useRouter();
  const open = useAppStore((s) => s.authModalOpen);
  const setOpen = useAppStore((s) => s.setAuthModalOpen);
  const signIn = useAppStore((s) => s.signIn);
  const profileComplete = useAppStore((s) => s.profileComplete);

  const [stage, setStage] = React.useState<Stage>("idle");
  const [email, setEmail] = React.useState(DEMO_STUDENTS[0].email);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setStage("idle");
      setError(null);
    }
  }, [open]);

  async function handleGoogle() {
    setError(null);

    if (authMode() === "demo") {
      if (!email.trim()) {
        setError("Enter your KNUST student email to continue.");
        return;
      }
      setStage("consent");
      return;
    }

    await authenticate();
  }

  async function authenticate() {
    setStage("authenticating");
    try {
      const user = await signInWithGoogle({ email });
      signIn(user);
      setStage("success");
      setTimeout(() => {
        setOpen(false);
        if (!profileComplete) router.push("/profile");
      }, 800);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign-in failed. Please try again.");
      setStage("idle");
    }
  }

  const busy = stage === "authenticating" || stage === "success";

  return (
    <Dialog open={open} onOpenChange={(v) => !busy && setOpen(v)}>
      <DialogContent className="max-w-md">
        <DialogHeader className="items-center text-center sm:text-center">
          <div className="mb-1 flex justify-center">
            <span className="relative">
              <span className="ambient-orb -inset-3 bg-emerald-400/30" />
              <CampusCareLogo size={52} animated className="relative" idSuffix="auth" />
            </span>
          </div>
          <DialogTitle>Sign in to Campus Care</DialogTitle>
          <DialogDescription>
            Use your KNUST student account. Your health profile lets the AI personalise every triage
            decision.
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {/* ---------- Stage: email + Google button ---------- */}
          {stage === "idle" && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="auth-email">KNUST student email</Label>
                <Input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@st.knust.edu.gh"
                />
                {email.trim() && !isKnustEmail(email) && (
                  <p className="flex items-start gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                    <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                    This doesn&apos;t look like a KNUST address. In production, sign-in is restricted to
                    the knust.edu.gh domain.
                  </p>
                )}
              </div>

              {error && (
                <p className="flex items-start gap-1.5 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700 dark:bg-red-500/10 dark:text-red-300">
                  <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                  {error}
                </p>
              )}

              <Button onClick={handleGoogle} variant="outline" size="lg" className="w-full gap-2.5">
                <GoogleIcon className="size-5" />
                Continue with Google
              </Button>

              <div className="flex items-center gap-3">
                <span className="h-px flex-1 bg-border" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  or
                </span>
                <span className="h-px flex-1 bg-border" />
              </div>

              <Button
                variant="ghost"
                className="w-full text-sm"
                onClick={() => {
                  setEmail(DEMO_STUDENTS[0].email);
                  void authenticate();
                }}
              >
                Explore as a demo student
              </Button>

              <p className="flex items-start gap-2 rounded-xl bg-secondary/60 p-3 text-[11px] leading-relaxed text-muted-foreground">
                <Lock className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                Health data stays on your device in this prototype. Nothing is uploaded to a server
                except the symptom text and any image you explicitly send for AI assessment.
              </p>
            </motion.div>
          )}

          {/* ---------- Stage: simulated Google consent ---------- */}
          {stage === "consent" && (
            <motion.div
              key="consent"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="space-y-4 rounded-2xl border border-border bg-card p-5"
            >
              <div className="flex items-center gap-2.5">
                <GoogleIcon className="size-6" />
                <span className="text-sm font-semibold text-muted-foreground">
                  Sign in with Google
                </span>
              </div>

              <div>
                <p className="text-base font-bold">Choose an account</p>
                <p className="text-xs text-muted-foreground">to continue to Campus Care</p>
              </div>

              <button
                onClick={() => void authenticate()}
                className="focus-ring flex w-full items-center gap-3 rounded-xl border border-border p-3 text-left transition-colors hover:bg-secondary"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-medical-600 text-xs font-bold text-white">
                  {email.slice(0, 2).toUpperCase()}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{email}</span>
                  <span className="block text-xs text-muted-foreground">KNUST student account</span>
                </span>
              </button>

              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Campus Care will receive your name, email address and profile picture. This is a
                simulated consent screen — see{" "}
                <code className="rounded bg-secondary px-1 py-0.5 text-[10px]">
                  src/lib/auth-client.ts
                </code>{" "}
                to connect real Firebase Google OAuth.
              </p>

              <div className="flex gap-2">
                <Button variant="ghost" className="flex-1" onClick={() => setStage("idle")}>
                  Cancel
                </Button>
                <Button variant="brand" className="flex-1" onClick={() => void authenticate()}>
                  Allow
                </Button>
              </div>
            </motion.div>
          )}

          {/* ---------- Stage: authenticating / success ---------- */}
          {busy && (
            <motion.div
              key="busy"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3 py-8"
            >
              {stage === "success" ? (
                <>
                  <span className="grid size-14 place-items-center rounded-full bg-emerald-100 dark:bg-emerald-500/15">
                    <Check className="size-7 text-emerald-600" />
                  </span>
                  <p className="text-sm font-semibold">Signed in. Redirecting…</p>
                </>
              ) : (
                <>
                  <Loader2 className="size-8 animate-spin text-emerald-600" />
                  <p className="text-sm font-semibold text-muted-foreground">
                    Verifying your KNUST account…
                  </p>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck className="size-3.5 text-emerald-600" />
          AI triage support only — not a medical diagnosis.
        </p>
      </DialogContent>
    </Dialog>
  );
}
