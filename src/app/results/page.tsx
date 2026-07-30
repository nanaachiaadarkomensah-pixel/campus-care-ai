import type { Metadata } from "next";
import { ResultsView } from "@/components/results/results-view";

export const metadata: Metadata = {
  title: "Triage Results",
  description:
    "Structured AI triage summary — four-tier severity classification, explainable clinical reasoning, first-aid guidance, KNUST clinic routing and PDF export.",
};

export default function ResultsPage() {
  return <ResultsView />;
}
