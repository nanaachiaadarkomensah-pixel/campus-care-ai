"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  ChevronDown,
  LogOut,
  Menu,
  MessageSquareHeart,
  Siren,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { CampusCareWordmark } from "@/components/brand/campus-care-logo";
import { Button } from "@/components/ui/button";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { ThemeToggle } from "./theme-toggle";
import { useAppStore } from "@/store/use-app-store";
import { useMounted } from "@/hooks/use-mounted";
import { cn, initials } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/triage", label: "AI Consultation", icon: MessageSquareHeart },
  { href: "/results", label: "Triage Results" },
  { href: "/profile", label: "Health Profile", icon: UserRound },
  { href: "/admin", label: "Analytics", icon: BarChart3 },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const mounted = useMounted();

  const user = useAppStore((s) => s.user);
  const signOut = useAppStore((s) => s.signOut);
  const profile = useAppStore((s) => s.profile);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  // Emergency Mode owns the whole viewport — no chrome.
  if (pathname === "/emergency") return null;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-300",
        scrolled ? "py-2" : "py-3.5",
      )}
    >
      <div className="container">
        <div
          className={cn(
            "flex items-center justify-between gap-3 rounded-2xl px-3 py-2 transition-all duration-300 sm:px-4",
            scrolled ? "glass-strong shadow-lift" : "border border-transparent",
          )}
        >
          {/* --- Brand --- */}
          <Link href="/" className="focus-ring rounded-xl" aria-label="Campus Care home">
            <CampusCareWordmark />
          </Link>

          {/* --- Desktop nav --- */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors",
                    active
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-lg bg-emerald-500/10"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* --- Actions --- */}
          <div className="flex items-center gap-2">
            <ThemeToggle className="hidden sm:grid" />

            <Button
              asChild
              variant="emergency"
              size="sm"
              className="hidden gap-1.5 sm:inline-flex"
            >
              <Link href="/emergency">
                <Siren className="animate-heartbeat" />
                <span className="hidden md:inline">Emergency Triage</span>
                <span className="md:hidden">SOS</span>
              </Link>
            </Button>

            {mounted && user ? (
              <div className="relative hidden lg:block">
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  className="focus-ring flex items-center gap-2 rounded-xl border border-border bg-card/70 py-1.5 pl-1.5 pr-2.5 text-sm font-semibold backdrop-blur transition-colors hover:bg-secondary"
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                >
                  <span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-emerald-500 to-medical-600 text-[11px] font-bold text-white">
                    {initials(profile.fullName || user.name)}
                  </span>
                  <span className="max-w-[7rem] truncate">
                    {(profile.fullName || user.name).split(" ")[0]}
                  </span>
                  <ChevronDown className={cn("size-3.5 transition-transform", menuOpen && "rotate-180")} />
                </button>

                <AnimatePresence>
                  {menuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      role="menu"
                      className="glass-strong absolute right-0 mt-2 w-60 rounded-2xl p-2 shadow-lift"
                    >
                      <div className="px-3 py-2">
                        <p className="truncate text-sm font-bold">{profile.fullName || user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      </div>
                      <div className="my-1 h-px bg-border" />
                      <Link
                        href="/profile"
                        role="menuitem"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary"
                      >
                        <UserRound className="size-4 text-emerald-600" />
                        Health Profile
                      </Link>
                      <Link
                        href="/triage"
                        role="menuitem"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary"
                      >
                        <Sparkles className="size-4 text-medical-600" />
                        New Consultation
                      </Link>
                      <button
                        role="menuitem"
                        onClick={() => {
                          signOut();
                          setMenuOpen(false);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-500/10"
                      >
                        <LogOut className="size-4" />
                        Sign out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <GoogleAuthButton size="sm" className="hidden lg:inline-flex" />
            )}

            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="focus-ring grid size-10 place-items-center rounded-xl border border-border bg-card/70 backdrop-blur lg:hidden"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* --- Mobile sheet --- */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="glass-strong mt-2 overflow-hidden rounded-2xl lg:hidden"
              aria-label="Mobile navigation"
            >
              <div className="flex flex-col p-3">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
                      pathname === link.href
                        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "hover:bg-secondary",
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="my-2 h-px bg-border" />
                {mounted && user ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 rounded-xl bg-secondary/60 px-4 py-3">
                      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-medical-600 text-xs font-bold text-white">
                        {initials(profile.fullName || user.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{profile.fullName || user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <Button variant="outline" className="w-full" onClick={signOut}>
                      <LogOut className="size-4" />
                      Sign out
                    </Button>
                  </div>
                ) : (
                  <GoogleAuthButton className="w-full" />
                )}
                <Button asChild variant="emergency" className="mt-2 w-full">
                  <Link href="/emergency">
                    <Siren />
                    Emergency Triage
                  </Link>
                </Button>
                <div className="mt-2 flex items-center justify-between rounded-xl bg-secondary/60 px-4 py-2.5">
                  <span className="text-[13px] font-semibold">Appearance</span>
                  <ThemeToggle className="size-9" />
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
