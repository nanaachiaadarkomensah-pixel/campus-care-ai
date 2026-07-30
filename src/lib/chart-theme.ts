"use client";

import { useTheme } from "next-themes";
import { useMounted } from "@/hooks/use-mounted";

/* ============================================================
   Chart palette — CampusCare brand instance.

   Both modes are SELECTED, not flipped, and both were verified with
   the data-viz validator (5 categorical slots, adjacent pairlist):

   light  surface #FFFFFF  → lightness band PASS · chroma PASS
                             CVD worst adjacent ΔE 13.5 · normal 19.8
                             contrast all ≥ 3:1
   dark   surface #0E1B17  → lightness band PASS · chroma PASS
                             CVD worst adjacent ΔE 12.7 · normal 19.1
                             contrast all ≥ 3:1

   None of the five series hexes collides with a triage status hex
   (#059669 / #D97706 / #EA580C / #DC2626), so a status colour can
   never impersonate a series.
   ============================================================ */

export interface ChartTheme {
  isDark: boolean;
  /** categorical slots — assigned in FIXED order, never cycled */
  series: [string, string, string, string, string];
  /** single-series bar / area colour = categorical slot 1 */
  primary: string;
  /** ordered severity scale — status semantics, always paired with a label */
  status: { low: string; moderate: string; high: string; critical: string };
  surface: string;
  grid: string;
  axis: string;
  muted: string;
  ink: string;
  tooltipBg: string;
  tooltipBorder: string;
}

const LIGHT: ChartTheme = {
  isDark: false,
  series: ["#2563EB", "#0D9488", "#A16207", "#7C3AED", "#DB2777"],
  primary: "#2563EB",
  status: { low: "#059669", moderate: "#D97706", high: "#EA580C", critical: "#DC2626" },
  surface: "#FFFFFF",
  grid: "#E4EDE9",
  axis: "#C6D5CF",
  muted: "#6B7C76",
  ink: "#0F221C",
  tooltipBg: "rgba(255,255,255,0.97)",
  tooltipBorder: "rgba(15,34,28,0.12)",
};

const DARK: ChartTheme = {
  isDark: true,
  series: ["#3B82F6", "#0D9488", "#B4790B", "#8B5CF6", "#EC4899"],
  primary: "#3B82F6",
  status: { low: "#059669", moderate: "#D97706", high: "#EA580C", critical: "#DC2626" },
  surface: "#0E1B17",
  grid: "#22322C",
  axis: "#33453E",
  muted: "#8FA39C",
  ink: "#EAF3EF",
  tooltipBg: "rgba(11,22,18,0.97)",
  tooltipBorder: "rgba(255,255,255,0.14)",
};

export function useChartTheme(): ChartTheme {
  const { resolvedTheme } = useTheme();
  const mounted = useMounted();
  // Render light on the server pass to avoid a hydration mismatch.
  return mounted && resolvedTheme === "dark" ? DARK : LIGHT;
}

export { LIGHT as LIGHT_CHART_THEME, DARK as DARK_CHART_THEME };
