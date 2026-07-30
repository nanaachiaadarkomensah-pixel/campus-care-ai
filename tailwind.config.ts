import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    container: {
      center: true,
      padding: "1.25rem",
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        /* ---- CampusCare brand palette ---- */
        emerald: {
          DEFAULT: "#059669",
          50: "#ECFDF5",
          100: "#D1FAE5",
          200: "#A7F3D0",
          300: "#6EE7B7",
          400: "#34D399",
          500: "#10B981",
          600: "#059669",
          700: "#047857",
          800: "#065F46",
          900: "#064E3B",
          950: "#022C22",
        },
        medical: {
          DEFAULT: "#2563EB",
          50: "#EFF6FF",
          100: "#DBEAFE",
          200: "#BFDBFE",
          400: "#60A5FA",
          500: "#3B82F6",
          600: "#2563EB",
          700: "#1D4ED8",
          900: "#1E3A8A",
        },
        mint: "#34D399",
        /* ---- semantic tokens (CSS vars, theme-aware) ---- */
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        /* ---- 4-tier triage scale ---- */
        risk: {
          low: "#059669",
          moderate: "#D97706",
          high: "#EA580C",
          critical: "#DC2626",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        "4xl": "2rem",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(5,150,105,0.12), 0 18px 50px -18px rgba(5,150,105,0.35)",
        "glow-blue":
          "0 0 0 1px rgba(37,99,235,0.14), 0 18px 50px -18px rgba(37,99,235,0.38)",
        glass:
          "0 1px 0 0 rgba(255,255,255,0.6) inset, 0 24px 60px -28px rgba(2,44,34,0.28)",
        lift: "0 24px 60px -30px rgba(2,44,34,0.35)",
      },
      backgroundImage: {
        "mesh-hero":
          "radial-gradient(at 12% 8%, rgba(52,211,153,0.28) 0px, transparent 55%), radial-gradient(at 88% 12%, rgba(37,99,235,0.24) 0px, transparent 50%), radial-gradient(at 70% 92%, rgba(5,150,105,0.22) 0px, transparent 55%), radial-gradient(at 20% 85%, rgba(59,130,246,0.16) 0px, transparent 50%)",
        "grid-fade":
          "linear-gradient(to right, rgba(2,44,34,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(2,44,34,0.06) 1px, transparent 1px)",
        "brand-gradient": "linear-gradient(120deg, #059669 0%, #34D399 45%, #2563EB 100%)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        heartbeat: {
          "0%, 100%": { transform: "scale(1)" },
          "14%": { transform: "scale(1.12)" },
          "28%": { transform: "scale(1)" },
          "42%": { transform: "scale(1.09)" },
          "70%": { transform: "scale(1)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.75)", opacity: "0.7" },
          "80%, 100%": { transform: "scale(1.9)", opacity: "0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-14px)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0px) translateX(0px)" },
          "50%": { transform: "translateY(-22px) translateX(10px)" },
        },
        "ecg-dash": {
          from: { strokeDashoffset: "1000" },
          to: { strokeDashoffset: "0" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "spin-slow": {
          to: { transform: "rotate(360deg)" },
        },
        "emergency-flash": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
        "border-spin": {
          to: { "--angle": "360deg" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "dot-bounce": {
          "0%, 80%, 100%": { transform: "translateY(0)", opacity: "0.4" },
          "40%": { transform: "translateY(-5px)", opacity: "1" },
        },
      },
      animation: {
        heartbeat: "heartbeat 1.8s ease-in-out infinite",
        "pulse-ring": "pulse-ring 2.4s cubic-bezier(0.24,0,0.38,1) infinite",
        float: "float 6s ease-in-out infinite",
        "float-slow": "float-slow 11s ease-in-out infinite",
        "ecg-dash": "ecg-dash 3s linear infinite",
        shimmer: "shimmer 2.2s infinite",
        "spin-slow": "spin-slow 18s linear infinite",
        "emergency-flash": "emergency-flash 1s steps(1,end) infinite",
        "fade-up": "fade-up 0.5s ease-out both",
        "dot-bounce": "dot-bounce 1.2s infinite ease-in-out",
      },
    },
  },
  plugins: [animate],
};

export default config;
