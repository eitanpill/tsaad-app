import "server-only";
import { getConfig } from "@/config";
import { effectiveStartDate, makeSchedule, type Schedule } from "@/lib/days";

/** לוח לתאריך תחילה נתון, עם אזור הזמן ושעת הפתיחה מהתצורה. */
export function scheduleForStart(startDate: string): Schedule {
  const cfg = getConfig();
  return makeSchedule(startDate, { timeZone: cfg.timeZone, unlockTime: cfg.unlockTime });
}

/**
 * לוח המחזור הפתוח להרשמה (START_DATE מהסביבה). לדפים בלי משתמש מחובר (דף הנחיתה, שער ההרשמה) ולמשתמש בלי תאריך משלו.
 * START_DATE עוד לא נקבע (אין תאריך מומצא), ולכן null פירושו "עוד לא התחיל".
 */
export function getSchedule(): Schedule | null {
  const cfg = getConfig();
  if (!cfg.startDate) return null;
  return scheduleForStart(cfg.startDate);
}

/** תאריך התחילה הפעיל של משתמש: users.start_date, ואם אין, START_DATE מהסביבה. */
export function userStartDate(user: { startDate?: string | null } | null | undefined): string | undefined {
  return effectiveStartDate(user?.startDate, getConfig().startDate);
}

/** לוח המחזור של המשתמש (users.start_date ?? START_DATE). null = אין תאריך בכלל. */
export function getUserSchedule(user: { startDate?: string | null } | null | undefined): Schedule | null {
  const start = userStartDate(user);
  return start ? scheduleForStart(start) : null;
}
