import { OFFER } from "@/config/constants";
import { dayDate, unlockInstant, type Schedule } from "@/lib/days";
import { zonedTimeToInstant } from "@/lib/time/zone";

/** ללא server-only: מודל טהור שנבדק עם שעון מדומה. כל החלטה לפי שעון השרת; אין ספירה לאחור ואין ערכים מומצאים. */

export type OfferInputs = {
  /**
   * "HH:MM" ביום 14 (LIVE_TIME_DAY14). מאז 19.12.2026 יום 14 מוקלט ואין בו לייב; השעה נשארת רק כעוגן לסוף ההצעה,
   * כדי שהמועד שכבר פורסם (48 שעות מ־08:30 של יום 14) לא ישתנה.
   */
  liveTime: string | undefined;
  /** OFFER_WINDOW_HOURS. */
  windowHours: number | undefined;
};

/**
 * notYet: עוד לפני שיום 14 נפתח, או שחסר נתון בתצורה (לא ממציאים מועד).
 * open: מפתיחת יום 14 ועד העוגן (LIVE_TIME_DAY14 + משך) + windowHours.
 * expired: חלון ההצעה הסתיים.
 */
export type OfferState =
  | { state: "notYet"; nextChange: Date | null }
  | { state: "open"; opensAt: Date; deadline: Date; hours: number; nextChange: Date }
  | { state: "expired"; deadline: Date; nextChange: null };

const MIN = 60_000;
const HOUR = 60 * MIN;
const LAST_DAY = 14;

/** העוגן של סוף ההצעה: יום 14 בשעה LIVE_TIME_DAY14 + משך (כמו סוף הלייב שהיה), או null אם אי אפשר לדעת. */
export function liveEndsAt(schedule: Schedule | null, liveTime: string | undefined): Date | null {
  if (!schedule || !liveTime) return null;
  const start = zonedTimeToInstant(dayDate(LAST_DAY, schedule), liveTime, schedule.timeZone);
  return new Date(start.getTime() + OFFER.liveEndsAfterStartMinutes * MIN);
}

/**
 * חלון ההצעה של יום 14: נפתח כשיום 14 נפתח (יום מוקלט, הסרטון המסכם זמין מהבוקר) ונסגר OFFER_WINDOW_HOURS אחרי העוגן,
 * או null אם חסר נתון (לא ממציאים מועד). מקור יחיד גם ל־offerState וגם ל־"יסודות היוגה".
 */
export function offerWindow(schedule: Schedule | null, inputs: OfferInputs): { opensAt: Date; deadline: Date; hours: number } | null {
  const anchor = liveEndsAt(schedule, inputs.liveTime);
  const hours = inputs.windowHours;
  if (!schedule || !anchor || !hours || !Number.isInteger(hours) || hours <= 0) return null;
  const deadline = new Date(anchor.getTime() + hours * HOUR);
  const unlock = unlockInstant(LAST_DAY, schedule);
  const opensAt = unlock.getTime() < anchor.getTime() ? unlock : anchor;
  return { opensAt, deadline, hours };
}

export function offerState(now: Date, schedule: Schedule | null, inputs: OfferInputs): OfferState {
  const w = offerWindow(schedule, inputs);
  if (!w) return { state: "notYet", nextChange: null };
  const { opensAt, deadline, hours } = w;
  const t = now.getTime();
  if (t < opensAt.getTime()) return { state: "notYet", nextChange: opensAt };
  if (t < deadline.getTime()) return { state: "open", opensAt, deadline, hours, nextChange: deadline };
  return { state: "expired", deadline, nextChange: null };
}

/**
 * תוקף "יסודות היוגה": אותו חלון של יום 14 (48 שעות מסוף האתגר, החלטת פית 2026-11-11).
 * unset: אי אפשר לחשב עדיין (חסר START_DATE, LIVE_TIME_DAY14 או OFFER_WINDOW_HOURS); valid: עד until (גם לפני יום 14); expired: עבר.
 * until הוא הרגע הראשון שבו המחיר כבר לא תקף.
 */
export type Validity = { kind: "unset" } | { kind: "valid"; until: Date } | { kind: "expired"; until: Date };

export function yesodotValidity(now: Date, schedule: Schedule | null, inputs: OfferInputs): Validity {
  const w = offerWindow(schedule, inputs);
  if (!w) return { kind: "unset" };
  return now.getTime() < w.deadline.getTime() ? { kind: "valid", until: w.deadline } : { kind: "expired", until: w.deadline };
}

const FMT = new Map<string, Intl.DateTimeFormat>();
/** "יום שני, 7 בדצמבר, 20:00" בשעון ישראל. */
export function formatDeadline(at: Date, tz: string): string {
  let f = FMT.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("he-IL", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tz });
    FMT.set(tz, f);
  }
  return f.format(at);
}

/**
 * מי רשאי לעבור עכשיו מ־/go/[offer] לדף התשלום. null = מותר; אחרת נתיב פנימי להפניה במקומו.
 * challenge: רק כשההרשמה פתוחה (אחרת לדף המכירה). session/bundle: הוסרו (19.12.2026), תמיד חזרה ל־/offer.
 * yesodot: משתתף מחובר, עד סוף אותו חלון. כך המחיר המוזל לא זמין למי שאינו משתתף, ולא אחרי שההצעה פגה.
 */
export function offerGate(
  offer: "challenge" | "session" | "bundle" | "yesodot",
  ctx: { now: Date; schedule: Schedule | null; inputs: OfferInputs; loggedIn: boolean; registrationClosed: boolean },
): string | null {
  if (offer === "challenge") return ctx.registrationClosed ? "/tsaad" : null;
  if (!ctx.loggedIn) return "/login";
  if (offer === "yesodot") return yesodotValidity(ctx.now, ctx.schedule, ctx.inputs).kind === "expired" ? "/yesodot" : null;
  // 19.12.2026 (פית): הפגישה האישית והבאנדל כבר לא מוצעים. הקישורים שלהם תמיד חוזרים ל־/offer.
  return "/offer";
}
