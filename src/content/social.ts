/**
 * קבוצת הווטסאפ של האתגר: מקור אחד לכל המקומות שמקשרים אליה
 * (כפתור ההצטרפות במסך "היום" ובמסך שלפני ההתחלה, וקישור "קבוצת הקהילה" בדף המכירה /tsaad).
 * בדיוק הקישור שפיט שלח (29.11), כולל ‎?mode=gi_t.
 */
export const COMMUNITY_GROUP_URL = "https://chat.whatsapp.com/Ia9DGnLQGSAF4h4LcVwzTM?mode=gi_t";

/**
 * קבוצה לכל מחזור (מפתח = תאריך תחילת המחזור). משתתפי מחזור בלי קבוצה כאן ובלי COMMUNITY_GROUP_URL_YYYYMMDD בסביבה
 * לא רואים כפתור קבוצה בכלל (כדי שמשתתפי ינואר לא יגיעו לקבוצת דצמבר).
 */
export const COHORT_GROUP_URLS: Readonly<Record<string, string>> = Object.freeze({
  "2026-12-07": COMMUNITY_GROUP_URL,
  // מחזור 2 (ינואר): בדיוק הקישור שפיט שלח ב־30.12 (הקישור מ־23.12 אופס).
  "2027-01-11": "https://chat.whatsapp.com/Ggyhas32Dib2YrnyJ4jqJy?s=cl&p=a&iam=2",
});
