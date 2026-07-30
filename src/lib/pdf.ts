import { DISCLAIMER, KNUST, RISK_TIERS } from "./constants";
import type { StudentProfile, TriageAssessment, TriageSession } from "./types";
import { formatTimestamp, wrapText } from "./utils";

/* ============================================================
   Clinical triage summary PDF.
   Generated entirely client-side with jsPDF — no PHI leaves
   the device during export.
   ============================================================ */

const PAGE = { width: 210, height: 297 }; // A4 portrait, mm
const M = { left: 16, right: 16, top: 16, bottom: 18 };
const CONTENT_WIDTH = PAGE.width - M.left - M.right;

const EMERALD: [number, number, number] = [5, 150, 105];
const MINT: [number, number, number] = [52, 211, 153];
const BLUE: [number, number, number] = [37, 99, 235];
const SLATE: [number, number, number] = [71, 85, 105];
const INK: [number, number, number] = [15, 34, 28];
const LIGHT: [number, number, number] = [236, 253, 245];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export interface PdfInput {
  assessment: TriageAssessment;
  profile: StudentProfile | null;
  session?: TriageSession | null;
}

export async function generateTriagePdf({ assessment, profile, session }: PdfInput) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });

  const tier = RISK_TIERS[assessment.riskTier];
  const tierRgb = hexToRgb(tier.hex);
  const generatedAt = new Date();
  const reference = `CC-${generatedAt.getTime().toString(36).toUpperCase().slice(-8)}`;

  let y = 0;

  /* ============================================================
     Header band
     ============================================================ */
  doc.setFillColor(...EMERALD);
  doc.rect(0, 0, PAGE.width, 34, "F");

  // subtle accent bar
  doc.setFillColor(...MINT);
  doc.rect(0, 34, PAGE.width, 1.2, "F");
  doc.setFillColor(...BLUE);
  doc.rect(0, 35.2, PAGE.width, 0.8, "F");

  drawLogoMark(doc, M.left, 8.5, 17);

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.text("CampusCare AI", M.left + 21, 15.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.4);
  doc.text("AI Clinical Triage Summary", M.left + 21, 20.8);
  doc.text(KNUST.clinicName, M.left + 21, 25.4);

  // right-hand meta
  doc.setFontSize(7.8);
  doc.text(`Ref: ${reference}`, PAGE.width - M.right, 14.5, { align: "right" });
  doc.text(formatTimestamp(generatedAt), PAGE.width - M.right, 19.2, { align: "right" });
  doc.text("Triage assessment — not a diagnosis", PAGE.width - M.right, 23.9, { align: "right" });

  y = 44;

  /* ============================================================
     Risk tier banner
     ============================================================ */
  doc.setFillColor(...tierRgb);
  doc.roundedRect(M.left, y, CONTENT_WIDTH, 22, 2.5, 2.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.6);
  doc.text("TRIAGE CLASSIFICATION", M.left + 5, y + 6.8);

  doc.setFontSize(15);
  doc.text(tier.label.toUpperCase(), M.left + 5, y + 14.2);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.6);
  doc.text(tier.targetWait, M.left + 5, y + 19);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text(
    `Triage confidence: ${assessment.confidence}%`,
    PAGE.width - M.right - 5,
    y + 8,
    { align: "right" },
  );
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.4);
  const routeLines = wrapText(`Route to: ${assessment.suggestedDepartment}`, 42);
  routeLines.slice(0, 2).forEach((line, i) => {
    doc.text(line, PAGE.width - M.right - 5, y + 13.6 + i * 4, { align: "right" });
  });

  y += 28;

  /* ============================================================
     Clinical impression
     ============================================================ */
  y = sectionTitle(doc, "Clinical Impression", y);
  y = bodyText(doc, assessment.headline, y, { bold: true, size: 11 });
  y += 1;

  /* ============================================================
     Patient demographics
     ============================================================ */
  y = sectionTitle(doc, "Patient & Demographics", y);
  y = keyValueGrid(doc, y, [
    ["Full name", profile?.fullName || "Not provided"],
    ["Age", profile?.age ? `${profile.age} years` : "Not provided"],
    ["Sex", formatSex(profile?.sex)],
    ["Student ID", profile?.studentId || "Not provided"],
    ["Hall of residence", profile?.hall || "Not provided"],
    ["Blood group", profile?.bloodGroup || "Not recorded"],
    ["Known allergies", profile?.allergies || "None recorded"],
    ["Existing conditions", profile?.existingConditions || "None recorded"],
    ["Current medications", profile?.currentMedications || "None recorded"],
    [
      "Emergency contact",
      profile?.emergencyContact
        ? `${profile.emergencyContact}${profile.emergencyContactName ? ` (${profile.emergencyContactName})` : ""}`
        : "Not provided",
    ],
  ]);

  /* ============================================================
     Presenting complaint
     ============================================================ */
  y = sectionTitle(doc, "Reported Symptoms & Duration", y);
  y = keyValueGrid(doc, y, [
    ["Chief complaint", assessment.chiefComplaint || "Not stated"],
    ["Duration", assessment.duration || "Not stated"],
  ]);
  y = bulletList(doc, assessment.reportedSymptoms, y);

  if (assessment.imageFindings) {
    y = sectionTitle(doc, "Image Assessment (Vision AI)", y);
    y = bodyText(doc, assessment.imageFindings, y, { italic: true });
  }

  /* ============================================================
     AI clinical reasoning
     ============================================================ */
  y = sectionTitle(doc, "AI Clinical Reasoning", y);
  y = bulletList(doc, assessment.reasoning, y);

  if (assessment.profileEscalation) {
    y = calloutBox(
      doc,
      "Profile-driven escalation",
      `This student's stored health profile raised the triage level: ${assessment.profileEscalation}.`,
      y,
      [180, 83, 9],
    );
  }

  /* ============================================================
     Recommended action
     ============================================================ */
  y = sectionTitle(doc, "Recommended Action", y);
  y = bodyText(doc, assessment.recommendedAction, y, { bold: true });

  if (tier.emergency) {
    y = calloutBox(
      doc,
      "Emergency routing active",
      `Routine appointment booking is intentionally suppressed for this tier. Attend the Emergency & Accident Unit immediately. KNUST emergency line ${KNUST.emergencyPhoneDisplay} · National Ambulance Service ${KNUST.ambulancePhone}.`,
      y,
      [220, 38, 38],
    );
  } else if (tier.showBooking) {
    y = calloutBox(
      doc,
      "Appointment booking",
      `Book at the ${KNUST.clinicName}: ${KNUST.bookingUrl}. ${KNUST.openingHours}. Location: ${KNUST.location}.`,
      y,
      EMERALD,
    );
  }

  /* ============================================================
     First aid & escalation
     ============================================================ */
  y = sectionTitle(doc, "First-Aid & Self-Care Guidance", y);
  y = numberedList(doc, assessment.firstAid, y);

  y = sectionTitle(doc, "Return Immediately If You Develop", y);
  y = bulletList(doc, assessment.escalationSigns, y, [220, 38, 38]);

  /* ============================================================
     Consultation metadata
     ============================================================ */
  if (session) {
    y = sectionTitle(doc, "Consultation Record", y);
    y = keyValueGrid(doc, y, [
      ["Session reference", session.id],
      ["Started", formatTimestamp(session.startedAt)],
      ["Completed", session.completedAt ? formatTimestamp(session.completedAt) : "In progress"],
      ["Exchanges", String(session.messages.filter((m) => m.role === "user").length)],
      [
        "Input modalities",
        [
          "Text",
          session.usedVoice ? "Voice (speech-to-text)" : null,
          session.usedImage ? "Image (vision AI)" : null,
        ]
          .filter(Boolean)
          .join(", "),
      ],
      ["Reasoning engine", session.engine === "llm" ? "LLM clinical reasoning" : "Built-in rule engine"],
    ]);
  }

  /* ============================================================
     Footer on every page
     ============================================================ */
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    drawFooter(doc, p, pageCount, reference);
  }

  const nameSlug = (profile?.fullName || "student").replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  const stamp = generatedAt.toISOString().slice(0, 10);
  doc.save(`CampusCare-Triage-${nameSlug}-${stamp}.pdf`);
}

/* ============================================================
   Drawing primitives
   ============================================================ */

function ensureSpace(doc: any, y: number, needed: number) {
  if (y + needed > PAGE.height - M.bottom - 12) {
    doc.addPage();
    return M.top + 6;
  }
  return y;
}

function sectionTitle(doc: any, title: string, y: number) {
  y = ensureSpace(doc, y, 16);
  doc.setFillColor(...EMERALD);
  doc.rect(M.left, y, 2.4, 5.2, "F");

  doc.setTextColor(...INK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.4);
  doc.text(title.toUpperCase(), M.left + 5, y + 4.2);

  doc.setDrawColor(215, 228, 222);
  doc.setLineWidth(0.3);
  doc.line(M.left, y + 7.4, PAGE.width - M.right, y + 7.4);

  return y + 12;
}

function bodyText(
  doc: any,
  text: string,
  y: number,
  opts: { bold?: boolean; italic?: boolean; size?: number } = {},
) {
  const size = opts.size ?? 9.4;
  doc.setFont("helvetica", opts.bold ? "bold" : opts.italic ? "italic" : "normal");
  doc.setFontSize(size);
  doc.setTextColor(...INK);

  const lines = doc.splitTextToSize(text, CONTENT_WIDTH);
  for (const line of lines) {
    y = ensureSpace(doc, y, 6);
    doc.text(line, M.left, y);
    y += size * 0.52;
  }
  return y + 3.5;
}

function bulletList(doc: any, items: string[], y: number, color: [number, number, number] = EMERALD) {
  doc.setFontSize(9.2);
  for (const item of items) {
    const lines: string[] = doc.splitTextToSize(item, CONTENT_WIDTH - 6);
    y = ensureSpace(doc, y, lines.length * 5 + 3);

    doc.setFillColor(...color);
    doc.circle(M.left + 1.5, y - 1.4, 0.85, "F");

    doc.setFont("helvetica", "normal");
    doc.setTextColor(...INK);
    lines.forEach((line, i) => {
      doc.text(line, M.left + 6, y + i * 4.6);
    });
    y += lines.length * 4.6 + 1.6;
  }
  return y + 2.5;
}

function numberedList(doc: any, items: string[], y: number) {
  doc.setFontSize(9.2);
  items.forEach((item, index) => {
    const lines: string[] = doc.splitTextToSize(item, CONTENT_WIDTH - 9);
    y = ensureSpace(doc, y, lines.length * 5 + 4);

    doc.setFillColor(...LIGHT);
    doc.circle(M.left + 2.6, y - 1.4, 2.6, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.4);
    doc.setTextColor(...EMERALD);
    doc.text(String(index + 1), M.left + 2.6, y - 0.1, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.2);
    doc.setTextColor(...INK);
    lines.forEach((line, i) => {
      doc.text(line, M.left + 9, y + i * 4.6);
    });
    y += lines.length * 4.6 + 2.4;
  });
  return y + 2.5;
}

function keyValueGrid(doc: any, y: number, rows: [string, string][]) {
  const labelWidth = 44;
  for (const [label, value] of rows) {
    const lines: string[] = doc.splitTextToSize(value || "—", CONTENT_WIDTH - labelWidth - 2);
    y = ensureSpace(doc, y, lines.length * 4.8 + 2);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.4);
    doc.setTextColor(...SLATE);
    doc.text(label, M.left, y);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...INK);
    lines.forEach((line, i) => {
      doc.text(line, M.left + labelWidth, y + i * 4.4);
    });

    y += Math.max(lines.length * 4.4, 4.8) + 1.4;
  }
  return y + 3;
}

function calloutBox(
  doc: any,
  title: string,
  body: string,
  y: number,
  color: [number, number, number],
) {
  doc.setFontSize(8.8);
  const lines: string[] = doc.splitTextToSize(body, CONTENT_WIDTH - 12);
  const height = 11 + lines.length * 4.4;

  y = ensureSpace(doc, y, height + 6);

  doc.setFillColor(color[0], color[1], color[2]);
  doc.setGState(new (doc as any).GState({ opacity: 0.07 }));
  doc.roundedRect(M.left, y, CONTENT_WIDTH, height, 2, 2, "F");
  doc.setGState(new (doc as any).GState({ opacity: 1 }));

  doc.setFillColor(...color);
  doc.rect(M.left, y, 2.2, height, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.6);
  doc.setTextColor(...color);
  doc.text(title.toUpperCase(), M.left + 6, y + 6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.6);
  doc.setTextColor(...INK);
  lines.forEach((line, i) => {
    doc.text(line, M.left + 6, y + 11 + i * 4.4);
  });

  return y + height + 5;
}

function drawFooter(doc: any, page: number, total: number, reference: string) {
  const footerTop = PAGE.height - M.bottom - 4;

  doc.setDrawColor(215, 228, 222);
  doc.setLineWidth(0.3);
  doc.line(M.left, footerTop, PAGE.width - M.right, footerTop);

  doc.setFont("helvetica", "italic");
  doc.setFontSize(6.6);
  doc.setTextColor(120, 133, 128);
  const disclaimerLines: string[] = doc.splitTextToSize(DISCLAIMER, CONTENT_WIDTH - 26);
  disclaimerLines.slice(0, 3).forEach((line, i) => {
    doc.text(line, M.left, footerTop + 4 + i * 2.9);
  });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.8);
  doc.text(`${page} / ${total}`, PAGE.width - M.right, footerTop + 4, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.text(reference, PAGE.width - M.right, footerTop + 7.5, { align: "right" });
}

/** Miniature vector version of the CampusCare shield mark. */
function drawLogoMark(doc: any, x: number, y: number, size: number) {
  const s = size / 48;

  // shield
  doc.setFillColor(255, 255, 255);
  doc.setGState(new (doc as any).GState({ opacity: 0.16 }));
  doc.roundedRect(x, y, size, size * 0.95, size * 0.22, size * 0.22, "F");
  doc.setGState(new (doc as any).GState({ opacity: 1 }));

  // cross
  doc.setFillColor(255, 255, 255);
  const cw = 4.2 * s * 2.4;
  const ch = 13 * s;
  doc.rect(x + size / 2 - cw / 2, y + size * 0.18, cw, ch, "F");
  doc.rect(x + size * 0.16, y + size * 0.18 + ch / 2 - cw / 2, size * 0.68, cw, "F");

  // pulse
  doc.setDrawColor(167, 243, 208);
  doc.setLineWidth(0.5);
  const baseY = y + size * 0.82;
  doc.lines(
    [
      [size * 0.12, 0],
      [size * 0.06, -size * 0.12],
      [size * 0.07, size * 0.2],
      [size * 0.08, -size * 0.26],
      [size * 0.07, size * 0.2],
      [size * 0.06, -size * 0.1],
      [size * 0.14, 0],
    ],
    x + size * 0.06,
    baseY,
  );
}

function formatSex(sex?: string) {
  if (!sex || sex === "prefer-not-to-say") return "Not disclosed";
  return sex.charAt(0).toUpperCase() + sex.slice(1);
}
