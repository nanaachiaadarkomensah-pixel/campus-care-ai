# CampusCare AI — Intelligent Student Health Triage Assistant

An AI **nurse triage assistant** for students at Kwame Nkrumah University of Science and Technology (KNUST), Kumasi. It conducts a dynamic, adaptive symptom interview, assesses severity across four tiers, gives condition-specific first-aid guidance, and routes students to the right level of care at the **KNUST Students' Clinic**.

> **It is not a doctor and it does not diagnose.** Output is triage guidance only, and emergency routing always overrides appointment booking.

---

## Quick start

```bash
npm install
npm run dev     # http://localhost:3000
```

**No API keys are required.** With no `.env.local` at all, the app is fully functional:

| Subsystem | Zero-config behaviour |
|---|---|
| Clinical reasoning | Built-in deterministic rule engine — adaptive, category-aware interviewing |
| Vision assessment | Image is attached to the record with guidance to describe it in words |
| Auth | Demo mode with a simulated Google OAuth consent flow |
| Persistence | `localStorage` via Zustand `persist` |

Add `OPENAI_API_KEY` (or `GEMINI_API_KEY`) to `.env.local` to switch on real LLM reasoning and vision. See [`.env.example`](.env.example).

---

## Tech stack

- **Next.js 15** (App Router) · TypeScript · React 19
- **Tailwind CSS** with a custom brand theme · **Framer Motion** · **Lucide React**
- **Radix UI** primitives in a shadcn-style component layer (`src/components/ui/`)
- **Vercel AI SDK** (`ai` + `@ai-sdk/openai`) with **Zod**-validated structured output
- **Recharts** for the analytics dashboard
- **jsPDF** for client-side clinical summary export
- **Zustand** (persisted) for profile, session and history state

---

## Routes

| Route | What it does |
|---|---|
| `/` | Landing page — mesh-gradient hero, floating glass cards, interactive feature explorer, tier explainer, safety guardrails |
| `/profile` | Student health profile form + **live preview of which escalation rules your profile will trigger** |
| `/triage` | Dynamic AI consultation — one question at a time, voice input, image upload, live clinical-reasoning progress |
| `/results` | Four-tier risk badge, explainable-AI reasoning, first-aid steps, escalation signs, KNUST booking + PDF export |
| `/emergency` | Emergency Mode — blinking header, audio alert, condition-specific first aid, one-touch dialling, live location sharing |
| `/admin` | Anonymised campus health analytics for the UHS team |
| `/api/triage` | Turn-based triage endpoint (LLM structured output → deterministic safety net → response) |
| `/api/vision` | Vision assessment of an uploaded clinical photograph |

---

## Clinical safety architecture

This is the part that matters. The language model is **never** the last word on severity.

```
student answer
   │
   ├──► LLM interviewer (structured output, Zod-validated)
   │       returns { kind: "question" | "assessment", … }
   │
   └──► DETERMINISTIC RULE ENGINE  ── runs on every single turn
           • RED_FLAG_RULES        → critical
           • HIGH_RISK_RULES       → high
           • MODERATE_RISK_RULES   → moderate
           • PROFILE_RULES         → escalate on stored conditions
                    │
                    ▼
            applySafetyNet(assessment)
              tier = max(model tier, rule tier)
              appends the rule's reason to the explainable output
```

Consequences that are enforced in code, not just prompted:

1. **A red flag stops the interview immediately** — even if the model wanted to ask another question (`forceEscalation` in `src/app/api/triage/route.ts`).
2. **The tier can only ever be raised** by the safety net, never lowered.
3. **Critical suppresses booking.** `/results` renders no booking button at critical tier; `/emergency` states plainly that booking is disabled.
4. **The LLM failing degrades, never breaks.** Any error falls back to the rule engine with a visible notice; safety checks are unaffected.

Key files:

- [`src/lib/system-prompt.ts`](src/lib/system-prompt.ts) — the AI nurse persona, absolute safety rules (restated at both ends of the prompt), interview method, profile-injection block with worked escalation examples
- [`src/lib/clinical-rules.ts`](src/lib/clinical-rules.ts) — red-flag, high, moderate and profile-escalation rule sets
- [`src/lib/triage-engine.ts`](src/lib/triage-engine.ts) — slot detection, adaptive question bank per complaint category, assessment builder, `applySafetyNet`
- [`src/lib/first-aid.ts`](src/lib/first-aid.ts) — 20 condition-specific protocols, each with steps, contraindications and the right emergency contact

### Profile-driven escalation

The stored health profile is injected into the model context **and** evaluated by rules. Worked examples that fire automatically:

| Profile | Reported symptom | Result |
|---|---|---|
| Asthma | any breathlessness / wheeze / chest tightness | **Critical** — possible acute exacerbation |
| Severe allergy | rash, swelling, or breathing change after exposure | **Critical** — possible anaphylaxis |
| Anticoagulant | any bleeding or trauma | **Critical** — concealed haemorrhage risk |
| Sickle cell disease | pain or fever | **High** — possible vaso-occlusive crisis |
| Diabetes | vomiting, infection, non-healing wound | **High** |
| Hypertension | headache, visual change, chest symptoms | **High** |

`/profile` shows these live as you type, so a student can see exactly how their history changes their triage.

---

## Four-tier classification

| Tier | Action | Booking | Location shown |
|---|---|---|---|
| 🟢 **Low** | Self-care, monitor 24–48h | Optional | — |
| 🟡 **Moderate** | Medical evaluation in 24–48h | ✅ Direct booking | — |
| 🟠 **High** | Urgent — attend today | ✅ Direct booking | ✅ |
| 🔴 **Critical** | Emergency Mode immediately | ❌ **Suppressed** | ✅ |

Booking links go to `https://uhsdev.knust.edu.gh/book-appointment` in a new tab.

---

## Multi-modal intake

- **Voice** — Web Speech API (`src/hooks/use-speech-recognition.ts`), live interim transcription piped into the composer, graceful degradation with a specific message per error code. Needs Chrome, Edge or Safari.
- **Image** — up to 3 photos, ≤ 6 MB each, previewed before sending. Sent to `/api/vision`, which returns an objective description (site, colour, distribution, surface, discharge, visible red flags) and never a named diagnosis. Findings are threaded back into the interviewer's context and printed in the PDF.
- **Text** — Enter to send, Shift+Enter for a newline, tappable quick replies generated per question.

---

## Data visualisation

The `/admin` charts follow a documented method rather than taste:

- **Two selected palettes**, not a light palette flipped. Both were machine-validated (lightness band, chroma floor, adjacent-pair CVD ΔE, normal-vision floor, surface contrast) — see the recorded results in [`src/lib/chart-theme.ts`](src/lib/chart-theme.ts).
- **Categorical hues assigned in fixed order**, so filtering never repaints a series.
- **Single-series charts use one colour** — no value-ramp on nominal categories.
- **Severity uses reserved status colours**, always paired with a text label, and none of the five series hexes collides with a status hex.
- **Every chart has a table-view twin** (toggle, top-right of each card), so no value depends on colour or a hover tooltip alone.
- One filter row above everything it scopes; no dual-axis charts anywhere.

---

## Project structure

```
src/
├── app/
│   ├── layout.tsx            # fonts, metadata, theme provider, header/footer, auth modal
│   ├── page.tsx              # landing
│   ├── icon.tsx              # generated favicon
│   ├── triage|results|emergency|profile|admin/
│   └── api/triage|vision/
├── components/
│   ├── brand/                # CampusCareLogo + wordmark
│   ├── auth/                 # Google button, simulated OAuth modal
│   ├── layout/               # header, footer, theme toggle
│   ├── landing/              # hero, features, tiers, how-it-works, safety, CTA, stats
│   ├── triage/               # chat bubbles, composer, reasoning progress
│   ├── results/              # risk badge, results view
│   ├── emergency/            # emergency mode, audio alert hook
│   ├── profile/              # profile form + escalation preview
│   ├── admin/                # dashboard, chart primitives, stat tiles
│   ├── visuals/              # ambient background, pulse motifs
│   └── ui/                   # shadcn-style Radix primitives
├── hooks/                    # speech recognition, mounted guard
├── lib/                      # constants, types, clinical rules, triage engine,
│                             # first aid, system prompt, pdf, chart theme, analytics
└── store/                    # Zustand store (persisted)
```

---

## Design system

| Token | Value |
|---|---|
| Deep Emerald | `#059669` |
| Medical Blue | `#2563EB` |
| Accent Mint | `#34D399` |
| Clean White | `#FFFFFF` |
| Risk scale | `#059669` → `#D97706` → `#EA580C` → `#DC2626` |

Visual language: glassmorphism panels (`.glass`, `.glass-strong`), gradient borders (`.gradient-border`), mesh-gradient hero, floating health nodes with connecting filaments, animated ECG traces, heartbeat pulse rings. Typography is Sora for display and Inter for body. Full dark mode, mobile-first throughout, `prefers-reduced-motion` respected globally.

The **`CampusCareLogo`** component ([`src/components/brand/campus-care-logo.tsx`](src/components/brand/campus-care-logo.tsx)) composes a protective shield, a medical cross and a green digital pulse wave clipped to the shield, with `animated`, `monochrome`, `size` and `idSuffix` props (the last so multiple instances don't share gradient IDs).

---

## Production checklist

This is a working prototype. Before real clinical use:

- [ ] **Verify every phone number** in `src/lib/constants.ts` against the current KNUST UHS directory.
- [ ] **Have a clinician review** `clinical-rules.ts`, `first-aid.ts` and `system-prompt.ts`, and sign off the red-flag list.
- [ ] Move state off `localStorage` to an access-controlled backend; treat all of it as health data.
- [ ] Enable real Google OAuth and restrict sign-in to the `knust.edu.gh` domain.
- [ ] Put the `/admin` route behind role-based auth (it is `noindex` but not access-controlled).
- [ ] Add rate limiting and abuse protection on both API routes.
- [ ] Enforce k-anonymity (suppress cells with n < 5) on the analytics aggregation.
- [ ] Add audit logging for every critical-tier detection.
- [ ] Run an accessibility audit with a screen reader.
- [ ] Confirm the medical disclaimer with the university's legal team.

---

## Scripts

```bash
npm run dev         # dev server
npm run build       # production build
npm run start       # serve the production build
npm run typecheck   # tsc --noEmit
npm run lint        # next lint
```

---

## Disclaimer

CampusCare AI is an AI triage assistant, not a doctor. Its output is a preliminary triage assessment, not a medical diagnosis. Always confirm with a licensed clinician at the KNUST Students' Clinic. In a life-threatening emergency, seek immediate in-person care.
