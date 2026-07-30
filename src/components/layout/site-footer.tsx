"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, MapPin, Phone, ShieldAlert } from "lucide-react";
import { CampusCareWordmark } from "@/components/brand/campus-care-logo";
import { DISCLAIMER, KNUST } from "@/lib/constants";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/emergency") return null;

  return (
    <footer className="no-print relative mt-24 border-t border-border/70 bg-secondary/30">
      <div className="container py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* --- Brand --- */}
          <div className="lg:col-span-2">
            <CampusCareWordmark showTagline animated={false} idSuffix="footer" />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              An AI nurse triage assistant built for KNUST students — dynamic symptom intake,
              four-tier severity assessment, first-aid guidance and direct routing to the
              University Hospital.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={KNUST.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold transition-colors hover:bg-secondary"
              >
                Book at KNUST Clinic
                <ExternalLink className="size-3" />
              </a>
              <a
                href={KNUST.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold transition-colors hover:bg-secondary"
              >
                UHS Portal
                <ExternalLink className="size-3" />
              </a>
            </div>
          </div>

          {/* --- Navigate --- */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Navigate
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { href: "/", label: "Home" },
                { href: "/triage", label: "AI Consultation" },
                { href: "/results", label: "Triage Results" },
                { href: "/profile", label: "Health Profile" },
                { href: "/admin", label: "Analytics Dashboard" },
                { href: "/emergency", label: "Emergency Mode" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground transition-colors hover:text-emerald-600 dark:hover:text-emerald-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* --- Emergency --- */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              In an emergency
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={`tel:${KNUST.emergencyPhone}`}
                  className="group flex items-start gap-2.5 font-semibold text-red-600 hover:underline dark:text-red-400"
                >
                  <Phone className="mt-0.5 size-4 shrink-0" />
                  <span>
                    {KNUST.emergencyPhoneDisplay}
                    <span className="block text-xs font-normal text-muted-foreground">
                      University Hospital emergency
                    </span>
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${KNUST.ambulancePhone}`}
                  className="flex items-start gap-2.5 font-semibold hover:underline"
                >
                  <ShieldAlert className="mt-0.5 size-4 shrink-0 text-red-600" />
                  <span>
                    {KNUST.ambulancePhone}
                    <span className="block text-xs font-normal text-muted-foreground">
                      National Ambulance Service
                    </span>
                  </span>
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-muted-foreground">
                <MapPin className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                <span className="text-xs leading-relaxed">{KNUST.location}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* --- Disclaimer --- */}
        <div className="mt-12 rounded-2xl border border-amber-200/70 bg-amber-50/70 p-4 dark:border-amber-500/25 dark:bg-amber-500/10">
          <p className="text-xs leading-relaxed text-amber-900 dark:text-amber-200/90">
            <strong className="font-bold">Medical disclaimer.</strong> {DISCLAIMER}
          </p>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>
            © {new Date().getFullYear()} CampusCare AI · Built for Kwame Nkrumah University of
            Science and Technology.
          </p>
          <p className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Prototype — for demonstration and evaluation
          </p>
        </div>
      </div>
    </footer>
  );
}
