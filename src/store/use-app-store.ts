"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "./persist-helper";
import type {
  AuthUser,
  ChatMessage,
  IntakeSlot,
  StudentProfile,
  TriageAssessment,
  TriageSession,
} from "@/lib/types";
import { uid } from "@/lib/utils";

export const EMPTY_PROFILE: StudentProfile = {
  fullName: "",
  studentId: "",
  age: "",
  sex: "",
  college: "",
  hall: "",
  allergies: "",
  existingConditions: "",
  currentMedications: "",
  emergencyContactName: "",
  emergencyContact: "",
  bloodGroup: "",
};

interface AppState {
  /* ---- auth ---- */
  user: AuthUser | null;
  authModalOpen: boolean;
  signIn: (user: AuthUser) => void;
  signOut: () => void;
  setAuthModalOpen: (open: boolean) => void;

  /* ---- profile ---- */
  profile: StudentProfile;
  profileComplete: boolean;
  saveProfile: (profile: StudentProfile) => void;
  clearProfile: () => void;

  /* ---- active triage session ---- */
  session: TriageSession | null;
  startSession: () => TriageSession;
  addMessage: (message: ChatMessage) => void;
  updateLastAssistantMessage: (content: string) => void;
  setSlots: (slots: IntakeSlot[]) => void;
  completeSession: (assessment: TriageAssessment) => void;
  markVoiceUsed: () => void;
  markImageUsed: () => void;
  resetSession: () => void;

  /* ---- history (for the admin dashboard + repeat visits) ---- */
  history: TriageSession[];
}

function isProfileComplete(p: StudentProfile) {
  return Boolean(p.fullName.trim() && p.age.trim() && p.emergencyContact.trim());
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      /* ---- auth ---- */
      user: null,
      authModalOpen: false,
      signIn: (user) => set({ user, authModalOpen: false }),
      signOut: () => set({ user: null }),
      setAuthModalOpen: (authModalOpen) => set({ authModalOpen }),

      /* ---- profile ---- */
      profile: EMPTY_PROFILE,
      profileComplete: false,
      saveProfile: (profile) =>
        set({
          profile: { ...profile, updatedAt: new Date().toISOString() },
          profileComplete: isProfileComplete(profile),
        }),
      clearProfile: () => set({ profile: EMPTY_PROFILE, profileComplete: false }),

      /* ---- session ---- */
      session: null,
      history: [],

      startSession: () => {
        const session: TriageSession = {
          id: uid("session"),
          startedAt: new Date().toISOString(),
          messages: [],
          slotsFilled: [],
          engine: "offline",
        };
        set({ session });
        return session;
      },

      addMessage: (message) =>
        set((state) => {
          if (!state.session) return state;
          return {
            session: {
              ...state.session,
              messages: [...state.session.messages, message],
            },
          };
        }),

      updateLastAssistantMessage: (content) =>
        set((state) => {
          if (!state.session) return state;
          const messages = [...state.session.messages];
          for (let i = messages.length - 1; i >= 0; i--) {
            if (messages[i].role === "assistant") {
              messages[i] = { ...messages[i], content };
              break;
            }
          }
          return { session: { ...state.session, messages } };
        }),

      setSlots: (slots) =>
        set((state) =>
          state.session ? { session: { ...state.session, slotsFilled: slots } } : state,
        ),

      completeSession: (assessment) => {
        const state = get();
        if (!state.session) return;
        const completed: TriageSession = {
          ...state.session,
          assessment,
          completedAt: new Date().toISOString(),
        };
        set({
          session: completed,
          history: [completed, ...state.history.filter((s) => s.id !== completed.id)].slice(0, 25),
        });
      },

      markVoiceUsed: () =>
        set((state) => (state.session ? { session: { ...state.session, usedVoice: true } } : state)),

      markImageUsed: () =>
        set((state) => (state.session ? { session: { ...state.session, usedImage: true } } : state)),

      resetSession: () => set({ session: null }),
    }),
    {
      name: "campuscare-ai:v1",
      storage: createJSONStorage(),
      /** Attachments are large data URLs — keep them out of localStorage. */
      partialize: (state) => ({
        user: state.user,
        profile: state.profile,
        profileComplete: state.profileComplete,
        session: state.session
          ? {
              ...state.session,
              messages: state.session.messages.map((m) => ({ ...m, attachments: undefined })),
            }
          : null,
        history: state.history.map((s) => ({
          ...s,
          messages: s.messages.map((m) => ({ ...m, attachments: undefined })),
        })),
      }),
    },
  ),
);

/* ---- selectors ---- */

export const selectAssessment = (s: AppState) => s.session?.assessment ?? null;
export const selectIsEmergency = (s: AppState) => s.session?.assessment?.riskTier === "critical";
