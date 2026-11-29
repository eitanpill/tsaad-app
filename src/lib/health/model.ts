/**
 * הצהרת הבריאות: גרסת הנוסח והאפשרויות. בלי server-only, כדי שהטופס והבדיקות יוכלו לייבא.
 * כל שינוי בנוסח ההצהרה (copy.health) מחייב גרסה חדשה כאן: מי שאישר גרסה קודמת יתבקש לאשר שוב.
 */
export const HEALTH_DECLARATION_VERSION = "2026-11-29";

export const HEALTH_STATUSES = ["no_known_condition", "doctor_cleared"] as const;
export type HealthStatus = (typeof HEALTH_STATUSES)[number];

/** שלוש ההתחייבויות שחייבים לסמן (שמות השדות בטופס). */
export const HEALTH_CONFIRMS = ["listen", "notMedical", "truthful"] as const;

export type HealthFormInput = { status: unknown; confirms: Record<string, unknown> };
export type HealthFormError = "statusRequired" | "confirmRequired";

/** ולידציה של הטופס, בלי אמון בלקוח: אפשרות אחת מהשתיים, וכל שלוש ההתחייבויות מסומנות. */
export function parseHealthForm(input: HealthFormInput): { ok: true; status: HealthStatus } | { ok: false; error: HealthFormError } {
  const status = input.status;
  if (typeof status !== "string" || !(HEALTH_STATUSES as readonly string[]).includes(status)) {
    return { ok: false, error: "statusRequired" };
  }
  for (const c of HEALTH_CONFIRMS) {
    if (input.confirms[c] !== "on") return { ok: false, error: "confirmRequired" };
  }
  return { ok: true, status: status as HealthStatus };
}
