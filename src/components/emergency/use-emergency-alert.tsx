"use client";

import * as React from "react";

/* ============================================================
   Audible emergency alert.

   Uses the Web Audio API rather than an audio file so there is no
   asset to ship. Browsers block autoplay until a user gesture, so
   the first attempt may be deferred until the student interacts —
   the visual alert never depends on audio succeeding.
   ============================================================ */

export function useEmergencyAlert(autoStart: boolean) {
  const [enabled, setEnabled] = React.useState(autoStart);
  const [blocked, setBlocked] = React.useState(false);
  const ctxRef = React.useRef<AudioContext | null>(null);
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  const beep = React.useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx || ctx.state === "closed") return;

    const now = ctx.currentTime;

    // Two-tone alert, like a clinical alarm.
    [0, 0.28].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(i === 0 ? 880 : 660, now + offset);

      gain.gain.setValueAtTime(0, now + offset);
      gain.gain.linearRampToValueAtTime(0.16, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.22);

      osc.connect(gain).connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.24);
    });
  }, []);

  const stop = React.useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const start = React.useCallback(() => {
    if (typeof window === "undefined") return;

    const Ctor =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) {
      setBlocked(true);
      return;
    }

    if (!ctxRef.current || ctxRef.current.state === "closed") {
      ctxRef.current = new Ctor();
    }

    const ctx = ctxRef.current;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => setBlocked(true));
    }

    beep();
    stop();
    timerRef.current = setInterval(beep, 2600);
  }, [beep, stop]);

  /* ---- honour the enabled flag ---- */
  React.useEffect(() => {
    if (enabled) start();
    else stop();
    return stop;
  }, [enabled, start, stop]);

  /* ---- vibrate too, where supported ---- */
  React.useEffect(() => {
    if (!enabled || typeof navigator === "undefined" || !("vibrate" in navigator)) return;
    try {
      navigator.vibrate?.([300, 150, 300, 150, 300]);
    } catch {
      /* unsupported */
    }
  }, [enabled]);

  /* ---- resume audio on the first user gesture if it was blocked ---- */
  React.useEffect(() => {
    if (!enabled) return;
    const resume = () => {
      const ctx = ctxRef.current;
      if (ctx?.state === "suspended") ctx.resume().catch(() => undefined);
    };
    window.addEventListener("pointerdown", resume, { once: true });
    window.addEventListener("keydown", resume, { once: true });
    return () => {
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
    };
  }, [enabled]);

  /* ---- tear down on unmount ---- */
  React.useEffect(() => {
    return () => {
      stop();
      ctxRef.current?.close().catch(() => undefined);
      ctxRef.current = null;
    };
  }, [stop]);

  return {
    enabled,
    blocked,
    toggle: () => setEnabled((v) => !v),
    setEnabled,
  };
}
