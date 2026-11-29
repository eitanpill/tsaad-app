/**
 * שליחה ידנית (מ־/admin/participants) של Purchase למטא, לרכישה שקרתה לפני שהשליחה האוטומטית עלתה לאוויר.
 *
 * - רק חשבון שנוצר מ־GHL (כלומר אחרי תשלום), לפני PURCHASE_AUTO_SINCE: מאז, כל הרשמה חדשה שולחת Purchase לבד,
 *   ושליחה ידנית הייתה סופרת אותה פעמיים.
 * - רק בתוך חלון של מטא (7 ימים אחורה לאירועי שרת), עם מרווח ביטחון.
 * - מזהה האירוע קבוע לכל משתמש (ghl-backfill:<id>): לחיצה כפולה לא נספרת פעמיים אצל מטא.
 */
export const PURCHASE_AUTO_SINCE = new Date("2026-11-29T06:15:00Z");
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000 - 60 * 60 * 1000;

export function purchaseBackfillEligible(u: { createdAt: Date; hasGhlContact: boolean }, now: Date = new Date()): boolean {
  if (!u.hasGhlContact) return false;
  const t = u.createdAt.getTime();
  return t < PURCHASE_AUTO_SINCE.getTime() && now.getTime() - t < MAX_AGE_MS;
}

export const backfillEventId = (userId: string) => `ghl-backfill:${userId}`;
