"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/* ============================================================
   Glowing ambient medical motifs:
   mesh gradient + grid + floating health nodes + ECG trace.
   Purely decorative — aria-hidden throughout.
   ============================================================ */

const NODES = [
  { top: "12%", left: "8%", size: 8, delay: 0, hue: "emerald" },
  { top: "24%", left: "88%", size: 6, delay: 1.2, hue: "blue" },
  { top: "62%", left: "5%", size: 5, delay: 2.1, hue: "mint" },
  { top: "78%", left: "82%", size: 9, delay: 0.6, hue: "emerald" },
  { top: "40%", left: "94%", size: 4, delay: 1.8, hue: "mint" },
  { top: "88%", left: "38%", size: 6, delay: 2.6, hue: "blue" },
  { top: "8%", left: "58%", size: 5, delay: 3.1, hue: "emerald" },
] as const;

const HUE_CLASS: Record<string, string> = {
  emerald: "bg-emerald-500/70 shadow-[0_0_18px_6px_rgba(5,150,105,0.35)]",
  blue: "bg-medical-500/70 shadow-[0_0_18px_6px_rgba(37,99,235,0.32)]",
  mint: "bg-mint/80 shadow-[0_0_18px_6px_rgba(52,211,153,0.4)]",
};

export function AmbientBackground({
  className,
  showNodes = true,
  showEcg = true,
  intensity = "default",
}: {
  className?: string;
  showNodes?: boolean;
  showEcg?: boolean;
  intensity?: "subtle" | "default" | "vivid";
}) {
  const opacity = intensity === "subtle" ? 0.5 : intensity === "vivid" ? 1 : 0.78;

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}
    >
      {/* mesh gradient */}
      <div className="absolute inset-0 bg-mesh-hero" style={{ opacity }} />

      {/* faded grid */}
      <div className="grid-backdrop opacity-70 dark:opacity-30" />

      {/* large slow orbs */}
      <motion.div
        className="ambient-orb -left-32 -top-32 size-[34rem] bg-emerald-400/25 dark:bg-emerald-500/15"
        animate={{ x: [0, 40, 0], y: [0, 24, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="ambient-orb -right-28 top-16 size-[28rem] bg-medical-500/20 dark:bg-medical-600/15"
        animate={{ x: [0, -32, 0], y: [0, 36, 0], scale: [1, 1.12, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
      />
      <motion.div
        className="ambient-orb bottom-[-10rem] left-1/3 size-[30rem] bg-mint/20 dark:bg-emerald-400/10"
        animate={{ x: [0, 28, 0], y: [0, -20, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 3 }}
      />

      {/* floating health nodes */}
      {showNodes &&
        NODES.map((node, i) => (
          <motion.span
            key={i}
            className={cn("absolute rounded-full", HUE_CLASS[node.hue])}
            style={{ top: node.top, left: node.left, width: node.size, height: node.size }}
            animate={{ y: [0, -18, 0], opacity: [0.35, 1, 0.35] }}
            transition={{
              duration: 5 + i * 0.7,
              repeat: Infinity,
              ease: "easeInOut",
              delay: node.delay,
            }}
          />
        ))}

      {/* connecting filaments between nodes */}
      {showNodes && (
        <svg className="absolute inset-0 size-full opacity-[0.13] dark:opacity-[0.09]">
          <line x1="8%" y1="12%" x2="58%" y2="8%" stroke="#059669" strokeWidth="1" strokeDasharray="4 6" />
          <line x1="58%" y1="8%" x2="88%" y2="24%" stroke="#2563EB" strokeWidth="1" strokeDasharray="4 6" />
          <line x1="5%" y1="62%" x2="38%" y2="88%" stroke="#059669" strokeWidth="1" strokeDasharray="4 6" />
          <line x1="38%" y1="88%" x2="82%" y2="78%" stroke="#34D399" strokeWidth="1" strokeDasharray="4 6" />
          <line x1="94%" y1="40%" x2="82%" y2="78%" stroke="#2563EB" strokeWidth="1" strokeDasharray="4 6" />
        </svg>
      )}

      {/* horizon ECG trace */}
      {showEcg && (
        <svg
          className="absolute bottom-[18%] left-0 w-full opacity-[0.22] dark:opacity-[0.16]"
          height="60"
          viewBox="0 0 1200 60"
          preserveAspectRatio="none"
        >
          <path
            d="M0 34h180l14-20 18 40 22-52 20 66 18-42 14 24 16-12h240l14-20 18 40 22-52 20 66 18-42 14 24 16-12h480"
            stroke="#059669"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeDasharray="1400"
            className="animate-ecg-dash"
            style={{ animationDuration: "9s" }}
          />
        </svg>
      )}

      {/* bottom fade into page background */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
    </div>
  );
}

/* ---------- Small reusable heartbeat pulse dot ---------- */

export function PulseDot({
  className,
  color = "emerald",
}: {
  className?: string;
  color?: "emerald" | "red" | "amber" | "blue";
}) {
  const map = {
    emerald: "bg-emerald-500",
    red: "bg-red-500",
    amber: "bg-amber-500",
    blue: "bg-medical-500",
  } as const;

  return (
    <span className={cn("relative flex size-2.5", className)}>
      <span
        className={cn("absolute inline-flex size-full rounded-full opacity-75 animate-pulse-ring", map[color])}
      />
      <span className={cn("relative inline-flex size-2.5 rounded-full", map[color])} />
    </span>
  );
}

/* ---------- Heartbeat icon wrapper ---------- */

export function HeartbeatRing({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("relative inline-flex items-center justify-center", className)}>
      <span className="absolute inset-0 rounded-full bg-emerald-500/20 animate-pulse-ring" />
      <span className="relative animate-heartbeat">{children}</span>
    </span>
  );
}
