import "server-only";
import { readEnv } from "@/config";
/**
 * הגדרות האימות: קבועי מדיניות (הצעות עיצוב, ניתנות לשינוי במקום אחד) וקריאת סודות
 * עם סירוב בפרודקשן ("fail closed"). קבועים אלה אינם סודות.
 */

export const SESSION_POLICY = Object.freeze({
  /** תוקף מוחלט מרגע ההתחברות. הצעה, ניתנת לשינוי. */
  absoluteDays: 30,
  /** חוסר פעילות שמבטל את ההתחברות. הצעה, ניתנת לשינוי. */
  idleDays: 14,
  /** עדכון last_seen_at רק אם עבר יותר מזה, כדי לא לכתוב בכל בקשה. */
  touchEverySeconds: 300,
});

export const RATE_LIMITS = Object.freeze({
  /**
   * ניסיונות התחברות כושלים. 5 לכל מזהה מאותו IP, ו־30 לכל מזהה מכל ה־IP יחד (כשה־IP ידוע),
   * כדי שזר לא יוכל לנעול משתתפת בחמישה ניסיונות על המייל או הטלפון שלה.
   */
  login: Object.freeze({ windowSeconds: 15 * 60, perIdentifier: 5, perIp: 30, perIdentifierAllIps: 30 }),
  /** בקשות "שכחתי סיסמה" (כל בקשה נספרת). */
  forgot: Object.freeze({ windowSeconds: 60 * 60, perIdentifier: 3, perIp: 10 }),
  /** קישורים שנשלחים לאותו חשבון, מכל המזהים יחד (נגד הצפת הודעות). */
  forgotPerAccount: Object.freeze({ windowSeconds: 60 * 60, max: 5 }),
  /** סימוני פעולות (כל קריאה נספרת), לפי משתמש. שימוש רגיל: כמה בודדים ביום. נגד הצפת כתיבות. */
  toggle: Object.freeze({ windowSeconds: 10 * 60, perIdentifier: 60, perIp: 1_000_000 }),
  /** רישום וביטול מנוי התראות (כל קריאה נספרת), לפי משתמש. שימוש רגיל: פעם־פעמיים בחיים של מכשיר. */
  push: Object.freeze({ windowSeconds: 10 * 60, perIdentifier: 20, perIp: 1_000_000 }),
  /** כשלי אימות ב־webhook של GHL, לפי IP (רק כשה־IP אמין; ראו clientIp). בדיקה מוקדמת לפני האימות. */
  webhook: Object.freeze({ windowSeconds: 15 * 60, perIdentifier: 20, perIp: 20 }),
  /** ניסיונות מחיקת חשבון (כל ניסיון נספר, גם מוצלח, לפי משתמש). שימוש רגיל: פעם אחת בחיים. נגד ניחוש סיסמה מתוך סשן גנוב. */
  account: Object.freeze({ windowSeconds: 15 * 60, perIdentifier: 5, perIp: 30 }),
  /** הרשמה חוזרת של חשבון שלא הופעל: הנפקה מחדש של קישור לכל איש קשר (הנפקה ראשונה אינה נספרת). */
  /** פעולות ניהול של הבעלים (/admin/participants), לפי מנהל; כל קריאה נספרת. שימוש רגיל: כמה בודדות. נגד לולאה או סשן גנוב. */
  adminActions: Object.freeze({ windowSeconds: 10 * 60, perIdentifier: 60, perIp: 1_000_000 }),
  webhookReissue: Object.freeze({ windowSeconds: 60 * 60, perIdentifier: 3, perIp: 1_000_000 }),
});

/** זמן מינימלי לתגובת "שכחתי סיסמה", כדי שהתזמון לא יגלה אם יש חשבון. */
export const FORGOT_MIN_RESPONSE_MS = 700;
/** הספירה לאחור בכפתור "שליחה מחדש" (הגבלת הקצב בצד שרת היא המחייבת). */
export const RESEND_COOLDOWN_SECONDS = 60;
export const POST_LOGIN_PATH = "/today";

export const MIN_SECRET_BYTES = 32;

type Env = Record<string, string | undefined>;

export class AuthConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthConfigError";
  }
}

export const isProduction = (env: Env = readEnv()) => env.NODE_ENV === "production";

/** סוד ההפעלה. בפרודקשן: חובה, ולפחות 32 בתים. בפיתוח/בדיקות: חובה גם כן (אין ערך ברירת מחדל). */
export function getSessionSecret(env: Env = readEnv()): string {
  const secret = env.SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < MIN_SECRET_BYTES) {
    throw new AuthConfigError(
      "SESSION_SECRET is missing or shorter than 32 bytes; authentication is disabled.",
    );
  }
  return secret;
}

/** תוקף קישור הפעלה/איפוס בדקות. אין ערך ברירת מחדל בפרודקשן. */
export function getActivationTtlMinutes(env: Env = readEnv()): number {
  const raw = env.ACTIVATION_LINK_TTL_MINUTES?.trim();
  if (!raw) {
    if (isProduction(env)) {
      throw new AuthConfigError("ACTIVATION_LINK_TTL_MINUTES is not set; refusing to issue links.");
    }
    // פיתוח ובדיקות בלבד.
    return 60;
  }
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) {
    throw new AuthConfigError("ACTIVATION_LINK_TTL_MINUTES must be a positive integer.");
  }
  return n;
}

/** ברירת המחדל לתוקף קישור איפוס סיסמה: שעתיים. */
export const DEFAULT_RESET_TTL_MINUTES = 120;

/**
 * תוקף קישור איפוס סיסמה בדקות (א11): קצר מקישור ההפעלה, כי הוא נשלח לפי בקשה ומי שביקש משתמש בו מיד.
 * RESET_LINK_TTL_MINUTES, או 120 דקות; בכל מקרה לא יותר מתוקף קישור ההפעלה.
 */
export function getResetTtlMinutes(env: Env = readEnv()): number {
  const activation = getActivationTtlMinutes(env);
  const raw = env.RESET_LINK_TTL_MINUTES?.trim();
  const n = raw ? Number(raw) : DEFAULT_RESET_TTL_MINUTES;
  const reset = Number.isInteger(n) && n > 0 ? n : DEFAULT_RESET_TTL_MINUTES;
  return Math.min(reset, activation);
}

/** ה־origin של האפליקציה. בפרודקשן חובה. בפיתוח, אם חסר, אין אכיפה מול מארח. */
export function getAppOrigin(env: Env = readEnv()): string | undefined {
  const raw = env.APP_ORIGIN?.trim();
  if (!raw) {
    if (isProduction(env)) throw new AuthConfigError("APP_ORIGIN is not set.");
    return undefined;
  }
  try {
    return new URL(raw).origin;
  } catch {
    throw new AuthConfigError("APP_ORIGIN is not a valid origin.");
  }
}

const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** עוגיית Secure בכל מקום חוץ מפיתוח מקומי (http://localhost). */
export function shouldUseSecureCookies(env: Env = readEnv()): boolean {
  if (isProduction(env)) return true;
  const origin = env.APP_ORIGIN?.trim();
  if (!origin) return false;
  try {
    const u = new URL(origin);
    return !(u.protocol === "http:" && LOOPBACK.has(u.hostname));
  } catch {
    return true;
  }
}

/** `__Host-` דורש Secure, ולכן בפיתוח מקומי על http משתמשים בשם בלי הקידומת. */
export function sessionCookieName(env: Env = readEnv()): string {
  return shouldUseSecureCookies(env) ? "__Host-tsaad_session" : "tsaad_session";
}
