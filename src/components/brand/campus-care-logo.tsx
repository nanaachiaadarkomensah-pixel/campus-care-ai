import * as React from "react";
import { cn } from "@/lib/utils";

/* ============================================================
   CampusCareLogo
   A protective shield + medical cross + green digital pulse wave.
   ============================================================ */

export interface CampusCareLogoProps extends React.SVGProps<SVGSVGElement> {
  /** pixel size of the mark */
  size?: number;
  /** animate the pulse wave tracing across the shield */
  animated?: boolean;
  /** render as a flat single-colour mark (for favicons / print) */
  monochrome?: boolean;
  /** unique-ish suffix so multiple instances don't share gradient ids */
  idSuffix?: string;
}

export function CampusCareLogo({
  size = 40,
  animated = false,
  monochrome = false,
  idSuffix = "default",
  className,
  ...props
}: CampusCareLogoProps) {
  const shieldId = `cc-shield-${idSuffix}`;
  const crossId = `cc-cross-${idSuffix}`;
  const pulseId = `cc-pulse-${idSuffix}`;
  const glowId = `cc-glow-${idSuffix}`;
  const clipId = `cc-clip-${idSuffix}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Campus Care"
      className={cn("shrink-0", className)}
      {...props}
    >
      <defs>
        <linearGradient id={shieldId} x1="6" y1="2" x2="42" y2="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="#059669" />
          <stop offset="0.52" stopColor="#10B981" />
          <stop offset="1" stopColor="#2563EB" />
        </linearGradient>

        <linearGradient id={crossId} x1="16" y1="12" x2="34" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#D1FAE5" />
        </linearGradient>

        <linearGradient id={pulseId} x1="8" y1="30" x2="40" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#34D399" stopOpacity="0.15" />
          <stop offset="0.35" stopColor="#34D399" />
          <stop offset="0.7" stopColor="#A7F3D0" />
          <stop offset="1" stopColor="#34D399" stopOpacity="0.2" />
        </linearGradient>

        <filter id={glowId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.1" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Shield silhouette, reused to clip the pulse wave */}
        <clipPath id={clipId}>
          <path d="M24 2.6 41.2 8.2a2.4 2.4 0 0 1 1.65 2.35v12.2c0 10.35-6.6 19.55-16.4 22.85a2.5 2.5 0 0 1-1.6 0C15.05 42.3 8.45 33.1 8.45 22.75v-12.2A2.4 2.4 0 0 1 10.1 8.2Z" />
        </clipPath>
      </defs>

      {/* --- Protective shield --- */}
      <path
        d="M24 2.6 41.2 8.2a2.4 2.4 0 0 1 1.65 2.35v12.2c0 10.35-6.6 19.55-16.4 22.85a2.5 2.5 0 0 1-1.6 0C15.05 42.3 8.45 33.1 8.45 22.75v-12.2A2.4 2.4 0 0 1 10.1 8.2Z"
        fill={monochrome ? "currentColor" : `url(#${shieldId})`}
      />

      {/* inner bevel */}
      {!monochrome && (
        <path
          d="M24 6.1 38.2 10.7a1 1 0 0 1 .7 1v11.05c0 8.75-5.5 16.6-13.6 19.5a1.1 1.1 0 0 1-.7 0c-8.1-2.9-13.6-10.75-13.6-19.5V11.7a1 1 0 0 1 .7-1Z"
          stroke="#FFFFFF"
          strokeOpacity="0.28"
          strokeWidth="1.1"
          fill="none"
        />
      )}

      {/* --- Medical cross --- */}
      <path
        d="M21.05 11.9h5.9a1.5 1.5 0 0 1 1.5 1.5v5.15h5.15a1.5 1.5 0 0 1 1.5 1.5v5.9a1.5 1.5 0 0 1-1.5 1.5H28.45v2.2h-8.9v-2.2H14.4a1.5 1.5 0 0 1-1.5-1.5v-5.9a1.5 1.5 0 0 1 1.5-1.5h5.15V13.4a1.5 1.5 0 0 1 1.5-1.5Z"
        fill={monochrome ? "#FFFFFF" : `url(#${crossId})`}
        fillOpacity={monochrome ? 0.92 : 1}
      />

      {/* --- Digital pulse / ECG wave --- */}
      <g clipPath={`url(#${clipId})`}>
        <path
          d="M4 31.4h7.6l2.4-4.4 2.85 8.5 3.35-11.4 3.3 14.4 3.15-9.9 2.3 5.1 2.4-2.3H48"
          stroke={monochrome ? "#FFFFFF" : `url(#${pulseId})`}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          filter={monochrome ? undefined : `url(#${glowId})`}
          strokeDasharray={animated ? "56 1000" : undefined}
          className={animated ? "animate-ecg-dash" : undefined}
        />
        {/* static baseline trace behind the animated head */}
        {animated && (
          <path
            d="M4 31.4h7.6l2.4-4.4 2.85 8.5 3.35-11.4 3.3 14.4 3.15-9.9 2.3 5.1 2.4-2.3H48"
            stroke="#A7F3D0"
            strokeOpacity="0.35"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        )}
      </g>

      {/* --- Health node accents --- */}
      {!monochrome && (
        <>
          <circle cx="15.3" cy="35.4" r="1.15" fill="#ECFDF5" fillOpacity="0.9" />
          <circle cx="32.7" cy="34.2" r="1.15" fill="#ECFDF5" fillOpacity="0.7" />
        </>
      )}
    </svg>
  );
}

/* ============================================================
   Full lock-up: mark + wordmark
   ============================================================ */

export interface CampusCareWordmarkProps {
  size?: number;
  animated?: boolean;
  showTagline?: boolean;
  className?: string;
  idSuffix?: string;
}

export function CampusCareWordmark({
  size = 38,
  animated = true,
  showTagline = false,
  className,
  idSuffix = "wordmark",
}: CampusCareWordmarkProps) {
  return (
    <span className={cn("group flex items-center gap-2.5", className)}>
      <span className="relative flex items-center justify-center">
        <span className="ambient-orb -inset-2 bg-emerald-400/25 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <CampusCareLogo
          size={size}
          animated={animated}
          idSuffix={idSuffix}
          className="relative drop-shadow-[0_4px_14px_rgba(5,150,105,0.35)] transition-transform duration-300 group-hover:scale-105"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[17px] font-extrabold tracking-tight text-foreground">
          Campus<span className="text-gradient">Care</span>
        </span>
        {showTagline ? (
          <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            AI Health Triage
          </span>
        ) : (
          <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-600/80 dark:text-emerald-400/80">
            KNUST
          </span>
        )}
      </span>
    </span>
  );
}
