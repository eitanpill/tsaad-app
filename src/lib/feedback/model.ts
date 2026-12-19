import { z } from "zod";

/**
 * שאלון המשוב בסוף האתגר: מפתחות, ולידציה בשרת וסיכום. בלי server-only, כדי שהטופס והבדיקות יוכלו לייבא.
 * הערכים המותרים כאן הם אותם ערכים ב־CHECK של הטבלה (drizzle/0021).
 */

/** מה הכי עזר (בחירה מרובה). הסדר הוא סדר ההצגה. */
export const FEEDBACK_HELPED = [
  "long_practice",
  "short_practice",
  "meditation",
  "habits",
  "reminders",
  "lives",
  "group",
] as const;
export type FeedbackHelped = (typeof FEEDBACK_HELPED)[number];

export const FEEDBACK_NEXT_STEPS = ["yesodot", "another_challenge", "not_sure"] as const;
export type FeedbackNextStep = (typeof FEEDBACK_NEXT_STEPS)[number];

export const FEEDBACK_CLUB_INTEREST = ["yes", "maybe", "no"] as const;
export type FeedbackClubInterest = (typeof FEEDBACK_CLUB_INTEREST)[number];

export const FEEDBACK_LIMITS = { hard: 2000, takeaway: 2000, testimonial: 1000 } as const;

/** שמות השדות בטופס. */
export const FEEDBACK_FIELDS = {
  bodyFeel: "bodyFeel",
  helped: "helped",
  appEase: "appEase",
  hard: "hard",
  takeaway: "takeaway",
  recommend: "recommend",
  nextStep: "nextStep",
  clubInterest: "clubInterest",
  testimonial: "testimonial",
  consent: "testimonialConsent",
} as const;

export type FeedbackFormError = "bodyFeelRequired" | "invalid";

export type FeedbackAnswers = {
  bodyFeel: number;
  helped: FeedbackHelped[];
  appEase: number | null;
  hard: string | null;
  takeaway: string | null;
  recommend: number | null;
  nextStep: FeedbackNextStep | null;
  clubInterest: FeedbackClubInterest | null;
  testimonial: string | null;
  testimonialConsent: boolean;
};

export type FeedbackInput = {
  bodyFeel: unknown;
  helped: unknown[];
  appEase: unknown;
  hard: unknown;
  takeaway: unknown;
  recommend: unknown;
  nextStep: unknown;
  clubInterest: unknown;
  testimonial: unknown;
  testimonialConsent: unknown;
};

/** ריק או חסר = null (לא נענה). */
const blank = (v: unknown) => v === null || v === undefined || (typeof v === "string" && v.trim() === "");

const intIn = (min: number, max: number) =>
  z.preprocess(
    (v) => (blank(v) ? null : typeof v === "string" && /^\d{1,2}$/.test(v) ? Number(v) : v),
    z.number().int().min(min).max(max).nullable(),
  );

const text = (max: number) =>
  z.preprocess(
    // NUL is dropped: Postgres text rejects it, and the whole save would fail.
    (v) => {
      const s = typeof v === "string" ? v.replace(/\r\n/g, "\n").replace(/\u0000/g, "").trim() : v;
      return blank(s) ? null : s;
    },
    z.string().max(max).nullable(),
  );

const schema = z.object({
  bodyFeel: intIn(1, 5),
  helped: z.array(z.enum(FEEDBACK_HELPED)),
  appEase: intIn(1, 5),
  hard: text(FEEDBACK_LIMITS.hard),
  takeaway: text(FEEDBACK_LIMITS.takeaway),
  recommend: intIn(0, 10),
  nextStep: z.preprocess((v) => (blank(v) ? null : v), z.enum(FEEDBACK_NEXT_STEPS).nullable()),
  clubInterest: z.preprocess((v) => (blank(v) ? null : v), z.enum(FEEDBACK_CLUB_INTEREST).nullable()),
  testimonial: text(FEEDBACK_LIMITS.testimonial),
  testimonialConsent: z.preprocess((v) => v === "on", z.boolean()),
});

/**
 * ולידציה בשרת, בלי אמון בלקוח. רק השאלה הראשונה חובה. כל השאר אופציונלי (ריק = null).
 * ערך מחוץ לטווח או מפתח לא מוכר = "invalid". הסכמה לשיתוף נשמרת רק כשיש ציטוט.
 */
export function parseFeedbackForm(
  input: FeedbackInput,
): { ok: true; answers: FeedbackAnswers } | { ok: false; error: FeedbackFormError } {
  if (blank(input.bodyFeel)) return { ok: false, error: "bodyFeelRequired" };
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const d = parsed.data;
  if (d.bodyFeel === null) return { ok: false, error: "bodyFeelRequired" };
  const helped = FEEDBACK_HELPED.filter((k) => d.helped.includes(k));
  return {
    ok: true,
    answers: {
      bodyFeel: d.bodyFeel,
      helped,
      appEase: d.appEase,
      hard: d.hard,
      takeaway: d.takeaway,
      recommend: d.recommend,
      nextStep: d.nextStep,
      clubInterest: d.clubInterest,
      testimonial: d.testimonial,
      testimonialConsent: d.testimonial !== null && d.testimonialConsent,
    },
  };
}

/** השאלון נפתח ביום 14 ונשאר פתוח אחרי הסוף. day: היום הפתוח (null מחוץ לימי האתגר), phase לפי todayModel. */
export function feedbackOpen(m: { phase: "before_start" | "active" | "ended"; day: number | null }): boolean {
  return m.phase === "ended" || (m.phase === "active" && m.day === 14);
}

// ---- סיכום לבעלים ----

export type FeedbackRow = {
  bodyFeel: number;
  helped: readonly string[];
  appEase: number | null;
  recommend: number | null;
  nextStep: string | null;
  clubInterest: string | null;
};

export type FeedbackSummary = {
  count: number;
  avgBodyFeel: number | null;
  avgAppEase: number | null;
  /** NPS: ממליצים (9–10) פחות מבקרים (0–6), באחוזים מבין מי שענו על השאלה. null אם אף אחד לא ענה. */
  nps: { score: number; promoters: number; passives: number; detractors: number; answered: number } | null;
  helped: Record<FeedbackHelped, number>;
  nextStep: Record<FeedbackNextStep, number>;
  clubInterest: Record<FeedbackClubInterest, number>;
};

const avg = (xs: number[]): number | null => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export function summarize(rows: readonly FeedbackRow[]): FeedbackSummary {
  const helped = Object.fromEntries(FEEDBACK_HELPED.map((k) => [k, 0])) as Record<FeedbackHelped, number>;
  const nextStep = Object.fromEntries(FEEDBACK_NEXT_STEPS.map((k) => [k, 0])) as Record<FeedbackNextStep, number>;
  const clubInterest = Object.fromEntries(FEEDBACK_CLUB_INTEREST.map((k) => [k, 0])) as Record<FeedbackClubInterest, number>;
  const recs: number[] = [];
  for (const r of rows) {
    for (const k of new Set(r.helped)) if (k in helped) helped[k as FeedbackHelped]++;
    if (r.nextStep && r.nextStep in nextStep) nextStep[r.nextStep as FeedbackNextStep]++;
    if (r.clubInterest && r.clubInterest in clubInterest) clubInterest[r.clubInterest as FeedbackClubInterest]++;
    if (r.recommend !== null) recs.push(r.recommend);
  }
  const promoters = recs.filter((n) => n >= 9).length;
  const detractors = recs.filter((n) => n <= 6).length;
  return {
    count: rows.length,
    avgBodyFeel: avg(rows.map((r) => r.bodyFeel)),
    avgAppEase: avg(rows.flatMap((r) => (r.appEase === null ? [] : [r.appEase]))),
    nps: recs.length
      ? {
          score: Math.round(((promoters - detractors) / recs.length) * 100),
          promoters,
          passives: recs.length - promoters - detractors,
          detractors,
          answered: recs.length,
        }
      : null,
    helped,
    nextStep,
    clubInterest,
  };
}

// ---- CSV ----

/** תא CSV: הגנה מהזרקת נוסחאות באקסל (תא שמתחיל ב־= + - @ או tab/CR מקבל גרש בהתחלה), ומירכאות לפי RFC 4180. */
export function csvCell(v: string | number | boolean | null | undefined): string {
  let s = v === null || v === undefined ? "" : String(v);
  if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function csvLine(cells: ReadonlyArray<string | number | boolean | null | undefined>): string {
  return cells.map(csvCell).join(",");
}

/** שורות ה־CSV (בלי BOM): כותרות ואז שורה לכל תשובה. labels: תוויות העמודות והערכים, מהקופי. */
export function feedbackCsv(
  entries: ReadonlyArray<{
    displayName: string;
    username: string;
    email: string | null;
    phone: string | null;
    updatedAt: Date;
    bodyFeel: number;
    helped: readonly string[];
    appEase: number | null;
    hard: string | null;
    takeaway: string | null;
    recommend: number | null;
    nextStep: string | null;
    clubInterest: string | null;
    testimonial: string | null;
    testimonialConsent: boolean;
  }>,
  labels: {
    headers: readonly string[];
    helped: Record<string, string>;
    nextStep: Record<string, string>;
    clubInterest: Record<string, string>;
    yes: string;
    no: string;
  },
): string {
  const lines = [csvLine(labels.headers)];
  for (const e of entries) {
    lines.push(
      csvLine([
        e.displayName,
        e.username,
        e.email,
        e.phone,
        e.updatedAt.toISOString().slice(0, 10),
        e.bodyFeel,
        e.helped.map((k) => labels.helped[k] ?? k).join("; "),
        e.appEase,
        e.hard,
        e.takeaway,
        e.recommend,
        e.nextStep ? (labels.nextStep[e.nextStep] ?? e.nextStep) : null,
        e.clubInterest ? (labels.clubInterest[e.clubInterest] ?? e.clubInterest) : null,
        e.testimonial,
        e.testimonial ? (e.testimonialConsent ? labels.yes : labels.no) : null,
      ]),
    );
  }
  return lines.join("\r\n") + "\r\n";
}
