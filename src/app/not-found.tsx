import Link from "next/link";
import { ArrowRight, Siren, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CampusCareLogo } from "@/components/brand/campus-care-logo";

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh items-center pt-24">
      <div className="container">
        <div className="glass mx-auto max-w-lg rounded-3xl p-8 text-center shadow-lift sm:p-10">
          <span className="mx-auto flex justify-center">
            <CampusCareLogo size={52} animated idSuffix="404" />
          </span>
          <p className="mt-6 font-display text-5xl font-black tracking-tight text-gradient">404</p>
          <h1 className="mt-2 font-display text-xl font-extrabold tracking-tight">
            This page isn&apos;t on the chart
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            The page you were looking for doesn&apos;t exist. If you need help with a health concern,
            start a consultation — or go straight to emergency help.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
            <Button asChild variant="brand" size="lg">
              <Link href="/triage">
                <Stethoscope />
                Start AI Consultation
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/emergency">
                <Siren />
                Emergency help
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
