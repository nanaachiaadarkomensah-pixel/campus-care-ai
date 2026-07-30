import type { Metadata } from "next";
import { EmergencyMode } from "@/components/emergency/emergency-mode";

export const metadata: Metadata = {
  title: "Emergency Mode",
  description:
    "Immediate first-aid instructions, one-touch KNUST emergency contacts and live location sharing for critical student health emergencies.",
};

export default function EmergencyPage() {
  return <EmergencyMode />;
}
