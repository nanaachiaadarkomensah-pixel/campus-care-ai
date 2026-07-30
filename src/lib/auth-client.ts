import type { AuthUser } from "./types";
import { sleep, uid } from "./utils";

/* ============================================================
   Authentication adapter.

   The app talks only to `signInWithGoogle()` / `signOutUser()`, so
   swapping the demo provider for Firebase, Clerk, Supabase Auth or
   NextAuth is a change to this file alone.

   Demo mode (default, zero config) simulates the Google OAuth
   round-trip so the whole product is clickable out of the box.
   ============================================================ */

export type AuthMode = "demo" | "firebase";

export function authMode(): AuthMode {
  return process.env.NEXT_PUBLIC_FIREBASE_API_KEY ? "firebase" : "demo";
}

const DEMO_STUDENTS = [
  { name: "Nana Adjei Mensah", email: "nadarkomensah@st.knust.edu.gh" },
  { name: "Akosua Boateng", email: "aboateng@st.knust.edu.gh" },
  { name: "Kwabena Osei", email: "kosei@st.knust.edu.gh" },
];

export interface GoogleSignInOptions {
  /** used in demo mode so the flow feels like a real account chooser */
  email?: string;
  name?: string;
}

export async function signInWithGoogle(options: GoogleSignInOptions = {}): Promise<AuthUser> {
  if (authMode() === "firebase") {
    /* ----------------------------------------------------------
       Firebase Google OAuth — enable by:
         1. npm install firebase
         2. set the NEXT_PUBLIC_FIREBASE_* variables in .env.local
         3. uncomment the block below

       import { initializeApp, getApps } from "firebase/app";
       import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

       const config = {
         apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
         authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
         projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
       };
       const app = getApps().length ? getApps()[0] : initializeApp(config);
       const credential = await signInWithPopup(getAuth(app), new GoogleAuthProvider());
       return {
         id: credential.user.uid,
         name: credential.user.displayName ?? "KNUST Student",
         email: credential.user.email ?? "",
         image: credential.user.photoURL,
         provider: "google",
       };
       ---------------------------------------------------------- */
    throw new Error(
      "Firebase mode is configured but the SDK is not installed. Run `npm install firebase` and enable the block in src/lib/auth-client.ts.",
    );
  }

  // ---- Demo mode: simulate the OAuth consent round-trip ----
  await sleep(900);

  const fallback = DEMO_STUDENTS[0];
  const email = options.email?.trim() || fallback.email;
  const name = options.name?.trim() || deriveName(email) || fallback.name;

  return {
    id: uid("user"),
    name,
    email,
    image: null,
    provider: "demo",
  };
}

export async function signOutUser(): Promise<void> {
  if (authMode() === "firebase") {
    // await getAuth().signOut();
  }
  await sleep(150);
}

function deriveName(email: string) {
  const local = email.split("@")[0];
  if (!local) return "";
  return local
    .replace(/[._-]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function isKnustEmail(email: string) {
  return /@(st\.)?knust\.edu\.gh$/i.test(email.trim());
}

export { DEMO_STUDENTS };
