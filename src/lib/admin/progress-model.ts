import { CHALLENGE } from "@/config/constants";
import type { DayStatus } from "@/lib/days/schedule";
import { isIsoDate } from "@/lib/days/cohort";
import { actionsForDay, stepsFor, type Action } from "@/lib/days/cup";
import { parseAdminUsernames } from "@/lib/stats/admin";
import { firstNameOf } from "@/lib/today/first-name";

/**
 * מודל טהור (בלי מסד ובלי Next) של מסך ההתקדמות לבעלים (/admin/progress): מצב לכל משתתף/ת, סינון חשבונות בדיקה,
 * והודעה חמה מוכנה לשליחה מהטלפון של הבעלים (קישור וואטסאפ או מייל). האפליקציה לא שולחת כלום בעצמה.
 */

export type ProgressUser = {
  id: string;
  username: string;
  displayName: string;
  email: string | null;
  phone: string | null;
  activated: boolean;
  disabled: boolean;
  health: boolean;
  whatsappReminders: boolean;
  push: boolean;
  lastActivity: Date | null;
  /** תחילת המחזור של המשתתף/ת (users.start_date); null = המחזור הפתוח (START_DATE). */
  startDate: string | null;
};

export type Completion = { userId: string; day: number; action: Action; completedAt: Date };
export type HabitCheckCount = { userId: string; day: number; n: number };

export const PROGRESS_GROUPS = ["drifting", "not_started", "not_activated", "on_track", "waiting"] as const;
export type ProgressGroup = (typeof PROGRESS_GROUPS)[number];

export type DayCell = {
  day: number;
  /** false = היום עוד לא נפתח. */
  open: boolean;
  steps: number;
  actions: Action[];
  /** כמה הרגלים מימים קודמים סומנו ביום הזה ("ההרגלים שלי"). */
  olderHabits: number;
};

export type ProgressRow = ProgressUser & {
  group: ProgressGroup;
  isTest: boolean;
  firstName: string | null;
  days: DayCell[];
  /** ימים עם צעד אחד לפחות. */
  activeDays: number;
  totalSteps: number;
  practiceCount: number;
  meditationCount: number;
  habitCount: number;
  liveCount: number;
  olderHabitsTotal: number;
  lastMarkedDay: number | null;
  lastMarkAt: Date | null;
  /** כמה ימים פתוחים עברו מאז הסימון האחרון (null אם אין סימון). */
  daysSinceMark: number | null;
};

/** אימייל בלי תגית +, באותיות קטנות: "a+x@b.c" → "a@b.c". */
export function emailBase(email: string | null | undefined): string | null {
  const e = (email ?? "").trim().toLowerCase();
  const at = e.lastIndexOf("@");
  if (at < 1) return null;
  const local = e.slice(0, at).split("+")[0];
  return local ? `${local}${e.slice(at)}` : null;
}

const TEST_NAME = /(^|[^a-z])test|טסט|בדיקה/i;

/**
 * חשבון בעלים או בדיקה, שלא נכלל בתצוגה הרגילה: שם משתמש ב־ADMIN_USERNAMES, חשבון שחולק אימייל (גם עם תגית +) או טלפון
 * עם חשבון מנהל, או שם/שם משתמש שמכיל test או טסט. "הצגת כולם" מראה גם אותם.
 */
export function testAccountIds(users: readonly ProgressUser[], adminUsernamesRaw: string | undefined): Set<string> {
  const admins = parseAdminUsernames(adminUsernamesRaw);
  const adminEmails = new Set<string>();
  const adminPhones = new Set<string>();
  for (const u of users) {
    if (!admins.has(u.username.toLowerCase())) continue;
    const b = emailBase(u.email);
    if (b) adminEmails.add(b);
    if (u.phone) adminPhones.add(u.phone);
  }
  const out = new Set<string>();
  for (const u of users) {
    const b = emailBase(u.email);
    if (
      admins.has(u.username.toLowerCase()) ||
      (b && adminEmails.has(b)) ||
      (u.phone && adminPhones.has(u.phone)) ||
      TEST_NAME.test(u.username) ||
      TEST_NAME.test(u.displayName)
    ) {
      out.add(u.id);
    }
  }
  return out;
}

/** היום הפתוח מתוך מצב היום של לוח: 0 לפני ההתחלה, 1..14 במהלך האתגר, 15 אחרי הסוף. */
export function currentDayOf(status: DayStatus): number {
  return status.phase === "active" ? status.day : status.phase === "ended" ? CHALLENGE.totalDays + 1 : 0;
}

/** תאריך המחזור של משתתף/ת: שלו/ה, ואם אין, המחזור הפתוח (START_DATE). null = אין תאריך בכלל. */
export function cohortOf(u: Pick<ProgressUser, "startDate">, open: string | undefined): string | null {
  return isIsoDate(u.startDate) ? u.startDate : (open ?? null);
}

/** כל המחזורים להצגה (תאריכי התחלה ייחודיים, מהחדש לישן): של המשתתפים, ובנוסף המחזור הפתוח גם אם אין בו עדיין משתתפים. */
export function listCohorts(users: readonly Pick<ProgressUser, "startDate">[], open: string | undefined): string[] {
  const set = new Set<string>();
  for (const u of users) {
    const c = cohortOf(u, open);
    if (c) set.add(c);
  }
  if (open) set.add(open);
  return [...set].sort().reverse();
}

/**
 * המחזור המוצג. הבקשה (פרמטר מהכתובת) חייבת להיות אחד המחזורים הקיימים, אחרת ברירת המחדל: המחזור האחרון שכבר התחיל;
 * ואם אף אחד לא התחיל, המחזור הפתוח (או הקרוב ביותר אם אין START_DATE). null כשאין מחזורים בכלל.
 */
export function pickCohort(args: {
  requested: string | undefined;
  cohorts: readonly string[];
  open: string | undefined;
  hasStarted: (start: string) => boolean;
}): string | null {
  const { requested, cohorts, open, hasStarted } = args;
  if (requested && cohorts.includes(requested)) return requested;
  const started = cohorts.find(hasStarted); // cohorts: מהחדש לישן
  if (started) return started;
  if (open && cohorts.includes(open)) return open;
  return cohorts.length ? cohorts[cohorts.length - 1] : null;
}

/**
 * @param currentDay היום הפתוח עכשיו: 0 לפני ההתחלה, 1..14 במהלך האתגר, 15 אחרי הסוף. פונקציה: לפי המחזור של כל משתתף/ת.
 */
export function buildProgressRows(args: {
  users: readonly ProgressUser[];
  completions: readonly Completion[];
  habitChecks: readonly HabitCheckCount[];
  currentDay: number | ((u: ProgressUser) => number);
  adminUsernames: string | undefined;
}): ProgressRow[] {
  const total = CHALLENGE.totalDays;
  const clampDay = (n: number) => Math.max(0, Math.min(total + 1, Math.floor(n)));
  const tests = testAccountIds(args.users, args.adminUsernames);

  const byUser = new Map<string, Completion[]>();
  for (const c of args.completions) {
    const list = byUser.get(c.userId) ?? [];
    list.push(c);
    byUser.set(c.userId, list);
  }
  const older = new Map<string, number>();
  for (const h of args.habitChecks) older.set(`${h.userId}:${h.day}`, (older.get(`${h.userId}:${h.day}`) ?? 0) + h.n);

  return args.users.map((u) => {
    const cur = clampDay(typeof args.currentDay === "function" ? args.currentDay(u) : args.currentDay);
    const lastOpen = Math.min(cur, total);
    const comps = byUser.get(u.id) ?? [];
    const days: DayCell[] = [];
    let activeDays = 0;
    let totalSteps = 0;
    let lastMarkedDay: number | null = null;
    let lastMarkAt: Date | null = null;
    let olderHabitsTotal = 0;
    const count: Record<Action, number> = { habit: 0, move: 0, meditate: 0, live: 0 };
    // מבנה יום הלייב לפי המחזור (null = המחזור הפתוח, כלומר המבנה הנוכחי).
    const cohort = u.startDate;
    for (let day = 1; day <= total; day++) {
      const valid = actionsForDay(day, cohort);
      const actions = valid.filter((a) => comps.some((c) => c.day === day && c.action === a));
      const steps = stepsFor(day, actions, cohort);
      const oh = older.get(`${u.id}:${day}`) ?? 0;
      days.push({ day, open: day <= lastOpen, steps, actions, olderHabits: oh });
      olderHabitsTotal += oh;
      for (const a of actions) count[a]++;
      if (steps > 0) {
        activeDays++;
        totalSteps += steps;
        lastMarkedDay = day;
      }
    }
    for (const c of comps) if (!lastMarkAt || c.completedAt > lastMarkAt) lastMarkAt = c.completedAt;
    const daysSinceMark = lastMarkedDay === null ? null : Math.max(0, lastOpen - lastMarkedDay);

    let group: ProgressGroup;
    if (!u.activated) group = "not_activated";
    else if (cur === 0) group = "waiting";
    else if (lastMarkedDay === null) group = "not_started";
    // היום והאתמול עוד פתוחים לסימון; מי שלא סימן/ה בשניהם צריך/ה חיזוק
    else if (lastOpen - lastMarkedDay >= 2) group = "drifting";
    else group = "on_track";

    return {
      ...u,
      group,
      isTest: tests.has(u.id) || u.disabled,
      firstName: firstNameOf(u.displayName, u.username),
      days,
      activeDays,
      totalSteps,
      practiceCount: count.move,
      meditationCount: count.meditate,
      habitCount: count.habit,
      liveCount: count.live,
      olderHabitsTotal,
      lastMarkedDay,
      lastMarkAt,
      daysSinceMark,
    };
  });
}

const GROUP_ORDER: Record<ProgressGroup, number> = { drifting: 0, not_started: 1, not_activated: 2, on_track: 3, waiting: 4 };

/** מי שצריך/ה חיזוק קודם; בתוך קבוצה, מי שלא סימן/ה הכי הרבה זמן קודם. */
export function sortRows(rows: readonly ProgressRow[]): ProgressRow[] {
  return [...rows].sort((a, b) => {
    const g = GROUP_ORDER[a.group] - GROUP_ORDER[b.group];
    if (g !== 0) return g;
    const da = a.daysSinceMark ?? -1;
    const db = b.daysSinceMark ?? -1;
    if (da !== db) return db - da;
    return a.activeDays - b.activeDays || a.displayName.localeCompare(b.displayName, "he");
  });
}

/** ספרות בלבד, לקישור wa.me (E.164 בלי +). טלפון ישראלי מקומי 05X הופך ל־9725X. null אם אין מספר סביר. */
export function waDigits(phone: string | null | undefined): string | null {
  let d = (phone ?? "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = `972${d.slice(1)}`;
  return d.length >= 9 && d.length <= 15 ? d : null;
}

export function whatsappHref(phone: string | null | undefined, text: string): string | null {
  const d = waDigits(phone);
  return d ? `https://wa.me/${d}?text=${encodeURIComponent(text)}` : null;
}

export function mailtoHref(email: string | null | undefined, subject: string, body: string): string | null {
  const e = (email ?? "").trim();
  // כתובת שנשמרה בהרשמה כבר עברה נרמול; כאן רק מוודאים שאין בה תווים שישברו את הקישור
  if (!/^[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(e)) return null;
  return `mailto:${e}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function telHref(phone: string | null | undefined): string | null {
  const d = waDigits(phone);
  return d ? `tel:+${d}` : null;
}
