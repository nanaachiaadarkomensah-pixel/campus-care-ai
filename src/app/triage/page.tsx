import type { Metadata } from "next";
import { TriageConsultation } from "@/components/triage/triage-consultation";

export const metadata: Metadata = {
  title: "AI Consultation",
  description:
    "Dynamic AI nurse triage consultation — adaptive symptom intake by text, voice or photo, with live clinical reasoning progress.",
};

export default function TriagePage() {
  return <TriageConsultation />;
}
