/**
 * הצהרת הבריאות: גרסת הנוסח. בלי server-only, כדי שהטופס והבדיקות יוכלו לייבא.
 * כל שינוי בנוסח ההצהרה (copy.health.declaration) מחייב גרסה חדשה כאן: מי שאישר גרסה קודמת יתבקש לאשר שוב.
 * 2026-11-29b: לפי אביטל, תיבת סימון אחת עם הצהרה (במקום בחירה בין שתי אפשרויות ושלושה אישורים).
 */
export const HEALTH_DECLARATION_VERSION = "2026-11-29b";

/** הערכים שהטבלה מקבלת (CHECK במסד). ההצהרה הנוכחית שומרת תמיד את הראשון: "אין מגבלה רפואית, באחריותי". */
export const HEALTH_STATUSES = [
  "no_known_condition",
  "doctor_cleared",
] as const;
export type HealthStatus = (typeof HEALTH_STATUSES)[number];

/** שם תיבת הסימון בטופס. */
export const HEALTH_AGREE_FIELD = "agree";

export type HealthFormError = "confirmRequired";

/** ולידציה בשרת, בלי אמון בלקוח: התיבה חייבת להיות מסומנת. */
export function parseHealthForm(input: {
  agree: unknown;
}): { ok: true; status: HealthStatus } | { ok: false; error: HealthFormError } {
  if (input.agree !== "on") return { ok: false, error: "confirmRequired" };
  return { ok: true, status: "no_known_condition" };
}
