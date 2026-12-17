/**
 * מחזורים: לכל משתתף/ת תאריך תחילה משלו (users.start_date). ללא server-only: פונקציות טהורות שנבדקות ישירות.
 * START_DATE מהסביבה הוא "המחזור הפתוח להרשמה"; מי שאין לו תאריך משלו (null) נופל אליו.
 */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** "YYYY-MM-DD" של תאריך קלנדרי אמיתי (לא 2026-02-30). */
export function isIsoDate(s: unknown): s is string {
  if (typeof s !== "string" || !ISO_DATE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
}

/** התאריך הפעיל של משתתף/ת: שלו/ה, ואם אין (או שלא תקין), מחזור ההרשמה הפתוח. undefined = אין תאריך בכלל. */
export function effectiveStartDate(userStart: string | null | undefined, openStart: string | undefined): string | undefined {
  if (isIsoDate(userStart)) return userStart;
  return openStart;
}

/** מפתח המחזור לסיומת משתני סביבה: "2027-01-11" -> "20270111". */
export function cohortKey(startDate: string): string {
  return startDate.replaceAll("-", "");
}
