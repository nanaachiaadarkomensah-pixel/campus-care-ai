import type { Metadata } from "next";
import { ProfileView } from "@/components/profile/profile-view";

export const metadata: Metadata = {
  title: "Student Health Profile",
  description:
    "Your KNUST student health profile — allergies, existing conditions, current medications and emergency contact, injected directly into the AI's triage reasoning.",
};

export default function ProfilePage() {
  return <ProfileView />;
}
