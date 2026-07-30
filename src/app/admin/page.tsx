import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/admin-dashboard";

export const metadata: Metadata = {
  title: "Healthcare Analytics",
  description:
    "Anonymised campus health analytics for KNUST University Health Services — triage volumes, weekly symptom trends, emergency detections and referral routing.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminDashboard />;
}
