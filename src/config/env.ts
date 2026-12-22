import "server-only";
import { z } from "zod";
import {
  DEFAULT_REMINDER_TIME,
  EVENING,
  DEFAULT_TZ_NAME,
  DEFAULT_UNLOCK_TIME,
} from "./constants";

/** מחרוזת ריקה נחשבת כלא הוגדר. */
const emptyToUndefined = (v: unknown) =>
  typeof v === "string" && v.trim() === "" ? undefined : v;

const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(emptyToUndefined, schema.optional());

const withDefault = (schema: z.ZodString, value: string) =>
  z.preprocess(emptyToUndefined, schema.default(value));

/** רק המחרוזת "true" (בדיוק) היא אמת. כל ערך אחר, כולל "1" ו־"TRUE", הוא שקר. */
const literalBoolean = z.preprocess(
  (v) => v === "true",
  z.boolean(),
);

const hhmm = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "expected HH:MM (24h)");

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "expected YYYY-MM-DD")
  .refine((s) => {
    const d = new Date(`${s}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
  }, "not a real calendar date");

const timeZone = z.string().refine((tz) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}, "unknown IANA time zone");

/** https בלבד: כתובות webhook ולייב לא נשלחות בטקסט גלוי. */
const httpsUrl = z
  .url()
  .refine((u) => /^https:\/\//i.test(u), "expected https URL");

const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** https, או http רק ל־localhost (פיתוח מקומי). */
const origin = z
  .url()
  .refine((u) => {
    const p = new URL(u);
    return p.protocol === "https:" || (p.protocol === "http:" && LOOPBACK.has(p.hostname));
  }, "expected https origin (http allowed only for localhost)")
  .refine((u) => new URL(u).origin === u, {
    message: "expected an origin without path or trailing slash",
  });

const utmValue = z.string().regex(/^[A-Za-z0-9_.-]{1,64}$/, "letters, digits, _ . - only (max 64)");

/** פרט קשר להצגה (מייל, טלפון או טקסט קצר). */
const contactText = z.string().trim().min(3).max(200);

/** שם שדה מותאם או תג ב־GHL: אותיות לטיניות, ספרות ו־_ . - בלבד. */
const ghlName = z.string().regex(/^[A-Za-z0-9_.-]{1,64}$/, "letters, digits, _ . - only (max 64)");

const ghlMode = z.preprocess(emptyToUndefined, z.enum(["off", "dry", "live"]).default("off"));

const posInt = z.coerce.number().int().positive();

export const envSchema = z.object({
  NODE_ENV: optional(z.enum(["development", "test", "production"])),
  DATABASE_URL: optional(z.string().min(1)),
  APP_ORIGIN: optional(origin),

  SESSION_SECRET: optional(z.string().min(32, "at least 32 characters")),
  GHL_WEBHOOK_SECRET: optional(z.string().min(32, "at least 32 characters")),
  CRON_SECRET: optional(z.string().min(16)),
  GHL_WEBHOOK_URL: optional(httpsUrl),

  /**
   * שליחה דרך GHL (שדה מותאם ותג שמפעילים Workflow). off (ברירת מחדל) = כמו לפני כן; dry = רושם מה היה נשלח ולא קורא ל־GHL;
   * live = קורא ל־GHL (דורש GHL_API_TOKEN ו־GHL_LOCATION_ID, ואף פעם לא בבדיקות). ראו docs/GHL_SETUP.md.
   */
  GHL_REMINDER_MODE: ghlMode,
  GHL_DELIVERY_MODE: ghlMode,
  /** טוקן Private Integration של GHL (סוד, שרת בלבד). */
  GHL_API_TOKEN: optional(z.string().min(20)),
  GHL_LOCATION_ID: optional(z.string().regex(/^[A-Za-z0-9_-]{6,64}$/, "a GHL location id")),
  /** שמות (מפתחות) של שדות מותאמים ותגים ב־GHL. אלה שמות, לא מזהים: יוצרים אותם ב־GHL לפי docs/GHL_SETUP.md. */
  GHL_FIELD_TODAY_URL: withDefault(ghlName, "tsaad_today_url"),
  GHL_FIELD_ACTIVATION_URL: withDefault(ghlName, "tsaad_activation_url"),
  /** תזכורת הלייב: שדה עם שעת המפגש ("HH:MM"), נכתב לפני התג. */
  GHL_FIELD_LIVE_TIME: withDefault(ghlName, "tsaad_live_time"),
  /**
   * אופציונלי, מומלץ: מזהי השדות המותאמים ב־GHL (Settings, Custom Fields). כשמוגדר, הקריאה שולחת {id, fieldValue}
   * (הצורה שהסכמה של GHL מסמנת כחובה); בלעדיו {key, fieldValue}.
   */
  GHL_FIELD_TODAY_URL_ID: optional(z.string().regex(/^[A-Za-z0-9_-]{6,64}$/, "a GHL custom field id")),
  GHL_FIELD_ACTIVATION_URL_ID: optional(z.string().regex(/^[A-Za-z0-9_-]{6,64}$/, "a GHL custom field id")),
  GHL_FIELD_LIVE_TIME_ID: optional(z.string().regex(/^[A-Za-z0-9_-]{6,64}$/, "a GHL custom field id")),
  GHL_TAG_REMINDER_PREFIX: withDefault(ghlName, "tsaad_reminder_day"),
  GHL_TAG_ACCOUNT_READY: withDefault(ghlName, "tsaad_account_ready"),
  GHL_TAG_RESET_READY: withDefault(ghlName, "tsaad_reset_ready"),
  /** תג תזכורת הלייב (נפרד מתגי התזכורת היומית), נוסף כשעה לפני המפגש. */
  GHL_TAG_LIVE_REMINDER: withDefault(ghlName, "tsaad_live_reminder"),

  /** שמות השדות המותאמים של תזכורת הערב (ההרגל והתרגול של מחר), נכתבים לפני התג. מזהים אופציונליים כמו ב־GHL_FIELD_LIVE_TIME_ID. */
  GHL_FIELD_TOMORROW_HABIT: withDefault(ghlName, "tsaad_tomorrow_habit"),
  GHL_FIELD_TOMORROW_PRACTICE: withDefault(ghlName, "tsaad_tomorrow_practice"),
  GHL_FIELD_TOMORROW_HABIT_ID: optional(z.string().regex(/^[A-Za-z0-9_-]{6,64}$/, "a GHL custom field id")),
  GHL_FIELD_TOMORROW_PRACTICE_ID: optional(z.string().regex(/^[A-Za-z0-9_-]{6,64}$/, "a GHL custom field id")),
  /** תגי תזכורת הערב לפי הגרסה (פתוח / הושלם / יום אחרון). אותו תג נשתמש בו שוב בכל ערב (rearm). */
  GHL_TAG_EVENING_OPEN: withDefault(ghlName, "tsaad_evening_open"),
  GHL_TAG_EVENING_DONE: withDefault(ghlName, "tsaad_evening_done"),
  GHL_TAG_EVENING_LAST: withDefault(ghlName, "tsaad_evening_last"),
  /**
   * תזכורת הערב: off (ברירת מחדל) | dry | live. גם ההתראה וגם ה־GHL; ב־GHL היא live רק אם גם GHL_REMINDER_MODE הוא live
   * (dry אם אחד מהם dry, off אם אחד מהם off). ההתראה בטלפון רצה כשהמצב אינו off ופועלת לפי REMINDERS_ENABLED.
   */
  EVENING_REMINDERS_MODE: ghlMode,
  /** שעת תזכורת הערב (שעון מקומי). */
  EVENING_REMINDER_TIME: withDefault(hhmm, EVENING.defaultTime),

  TRACKER_SYNC_ENABLED: literalBoolean.default(false),
  REMINDERS_ENABLED: literalBoolean.default(false),
  /** לסמוך על x-real-ip / x-forwarded-for מחוץ ל־Vercel (רק מאחורי proxy שדורס אותן). */
  TRUST_PROXY_IP_HEADERS: literalBoolean.default(false),

  BUNNY_LIBRARY_ID: optional(z.string().min(1)),
  BUNNY_TOKEN_KEY: optional(z.string().min(1)),
  /** מארח ה־CDN של הספרייה (Bunny Stream → Library → "CDN Hostname", למשל vz-xxxx-xxx.b-cdn.net): רק לתמונות הממוזערות של הסרטונים. */
  BUNNY_CDN_HOST: optional(z.string().regex(/^[a-z0-9][a-z0-9-]*(\.[a-z0-9-]+)*\.b-cdn\.net$/, "a *.b-cdn.net hostname")),
  /** מזהי הסרטונים של ימים 1..14, מופרדים בפסיקים לפי הסדר; מקום ריק = אין עדיין סרטון ליום. */
  BUNNY_VIDEO_IDS: optional(
    z
      .string()
      .regex(/^([A-Za-z0-9_-]*,){0,13}[A-Za-z0-9_-]*$/, "up to 14 comma-separated ids"),
  ),

  /** מזהי גרסאות התרגול הקצרות של ימים 1..14: אותו פורמט ואותו כלל דריסה כמו BUNNY_VIDEO_IDS. */
  BUNNY_SHORT_VIDEO_IDS: optional(
    z
      .string()
      .regex(/^([A-Za-z0-9_-]*,){0,13}[A-Za-z0-9_-]*$/, "up to 14 comma-separated ids"),
  ),

  /**
   * סרטוני המדיטציה של ימים 1..14 (באותה ספריית Bunny Stream): אותו פורמט כמו BUNNY_VIDEO_IDS. ליום שיש לו סרטון מדיטציה
   * מוצג נגן וידאו במקום נגן השמע.
   */
  BUNNY_MEDITATION_VIDEO_IDS: optional(
    z
      .string()
      .regex(/^([A-Za-z0-9_-]*,){0,13}[A-Za-z0-9_-]*$/, "up to 14 comma-separated ids"),
  ),

  /**
   * הקלטות המדיטציה (שמע): מארח ה־Pull Zone של Bunny Storage (למשל tsaad-audio.b-cdn.net). בלעדיו אין נגן שמע.
   */
  BUNNY_AUDIO_HOST: optional(z.string().regex(/^[a-z0-9][a-z0-9-]*(\.[a-z0-9-]+)*\.b-cdn\.net$/, "a *.b-cdn.net hostname")),
  /** נתיבי קובצי השמע של ימים 1..14 בתוך ה־Pull Zone, מופרדים בפסיקים לפי הסדר; מקום ריק = אין עדיין הקלטה ליום. */
  BUNNY_AUDIO_FILES: optional(
    z
      .string()
      .regex(/^([A-Za-z0-9_./-]*,){0,13}[A-Za-z0-9_./-]*$/, "up to 14 comma-separated file paths")
      .refine((v) => !v.split(",").some((p) => p.includes("..") || p.startsWith("/") || p.includes("//")), "no '..', leading '/' or '//'"),
  ),
  /** מפתח Token Authentication של ה־Pull Zone (Security → Token Authentication). אופציונלי; כשמוגדר, כל קישור לשמע נחתם לשעתיים. */
  BUNNY_AUDIO_TOKEN_KEY: optional(z.string().min(1)),

  VAPID_PUBLIC_KEY: optional(z.string().min(1)),
  VAPID_PRIVATE_KEY: optional(z.string().min(1)),
  VAPID_SUBJECT: optional(
    z.string().regex(/^(mailto:.+@.+|https:\/\/.+)$/, "mailto: or https: URL"),
  ),

  START_DATE: optional(isoDate),
  UNLOCK_HOUR: withDefault(hhmm, DEFAULT_UNLOCK_TIME),
  REMINDER_TIME: withDefault(hhmm, DEFAULT_REMINDER_TIME),
  TZ_NAME: withDefault(timeZone, DEFAULT_TZ_NAME),

  /** מפגש הפתיחה: היום הקלנדרי שלפני START_DATE ("יום 0"). אותו פורמט ואותה בדיקה כמו ימים 7 ו־14. */
  LIVE_URL_DAY0: optional(httpsUrl),
  LIVE_TIME_DAY0: optional(hhmm),
  LIVE_URL_DAY7: optional(httpsUrl),
  LIVE_URL_DAY14: optional(httpsUrl),
  LIVE_TIME_DAY7: optional(hhmm),
  LIVE_TIME_DAY14: optional(hhmm),

  ACTIVATION_LINK_TTL_MINUTES: optional(posInt),
  /** תוקף קישור "שכחתי סיסמה" בדקות (א11). בלי ערך: 120, ולא יותר מתוקף קישור ההפעלה. */
  RESET_LINK_TTL_MINUTES: optional(posInt),
  /** מגבלת מקומות אמיתית בלבד. אם לא הוגדרה, אין מגבלה. */
  SESSION_SPOTS: optional(posInt),
  /** כמה שעות ההצעה פתוחה מסוף הלייב של יום 14. בלעדיו (או בלי LIVE_TIME_DAY14) ההצעה לא נפתחת. */
  OFFER_WINDOW_HOURS: optional(posInt),

  /** קישורי תשלום (Morning). לא הוגדר = הכפתור מוצג כלא פעיל. https בלבד. השמות הם מצייני המקום מהקופי. */
  MORNING_URL_CHALLENGE_79: optional(httpsUrl),
  MORNING_URL_SESSION_271: optional(httpsUrl),
  MORNING_URL_BUNDLE_139: optional(httpsUrl),
  MORNING_URL_YESODOT_1265: optional(httpsUrl),
  /** אופציונלי: קישור (https) לעדכון על המחזור הבא, מוצג בדף הנחיתה רק אחרי שההרשמה נסגרה. לא הוגדר = לא מוצג כלום. */
  NEXT_COHORT_URL: optional(httpsUrl),
  /**
   * פיקסל מטא בדף המכירה (/tsaad) בלבד: מזהה הפיקסל (ספרות). לא הוגדר, או ערך לא תקין = הפיקסל לא נטען (בלי להפיל את האפליקציה;
   * הבדיקה ב־metaPixelId, src/lib/meta/pixel.ts, שמשמשת גם את ה־CSP).
   */
  META_PIXEL_ID: optional(z.string().max(64)),
  /** "notice" (ברירת מחדל, וגם לכל ערך אחר): נטען עם באנר שמאפשר לסרב. "optin": נטען רק אחרי "אישור". */
  META_PIXEL_CONSENT: optional(z.string().max(16)),
  /**
   * Conversions API של מטא (סוד: רק ב־Vercel, לעולם לא בקוד; src/lib/meta/capi.ts). שני שימושים:
   * 1. InitiateCheckout מהשרת בלחיצה על "להרשמה" בדף המכירה (/go/challenge), עם אותו event_id של הפיקסל. פועל כשיש טוקן ו־META_PIXEL_ID.
   * 2. Purchase מהשרת על הרשמה חדשה מ־GHL. נשלט ב־META_CAPI_MODE: off (ברירת מחדל) | test (עם META_CAPI_TEST_CODE) | live. ערך לא תקין = כבוי.
   */
  META_CAPI_TOKEN: optional(z.string().max(600)),
  META_CAPI_MODE: optional(z.string().max(16)),
  /** אופציונלי: קוד מלשונית Test events ב־Events Manager, לבדיקה בלבד. להסיר אחרי הבדיקה. */
  META_CAPI_TEST_CODE: optional(z.string().max(64)),
  /** Microsoft Clarity בדף המכירה בלבד (מזהה הפרויקט, למשל zl35x0m4al). לא הוגדר או לא תקין = לא נטען. אותו באנר הסכמה של הפיקסל. */
  CLARITY_PROJECT_ID: optional(z.string().max(32)),
  /** ערך utm_campaign לכל הצעה (מצייני המקום [UTM_SESSION] ו־[UTM_YESODOT]). */
  OFFER_UTM_SESSION: optional(utmValue),
  OFFER_UTM_BUNDLE: optional(utmValue),
  OFFER_UTM_YESODOT: optional(utmValue),

  /** פרטי קשר בדפים המשפטיים ([ACCESSIBILITY_CONTACT], [PRIVACY_CONTACT]). לא הוגדר = שורה ניטרלית. */
  ACCESSIBILITY_CONTACT: optional(contactText),
  PRIVACY_CONTACT: optional(contactText),
  /** שמות משתמש (מופרדים בפסיקים) שרשאים לראות את /admin/stats. לא הוגדר = אף אחד; לכל השאר 404. */
  ADMIN_USERNAMES: optional(z.string().max(500)),
  /** [SUPPORT_CONTACT]: פרט הקשר הכללי בתנאי השימוש. */
  SUPPORT_CONTACT: optional(contactText),
});

/**
 * דריסות לייב לפי מחזור: LIVE_TIME_DAY0_20270111, LIVE_URL_DAY14_20270111 וכן הלאה (הסיומת = תאריך התחלת המחזור YYYYMMDD).
 * המפתחות דינמיים, ולכן הם נסרקים מהסביבה ומאומתים באותו אופן כמו המפתחות הכלליים (hhmm / httpsUrl): ערך לא תקין זורק ב־parseEnv
 * ונחשב "לא מוגדר" ב־parseEnvLenient, ושם המשתנה (בלי הערך) מדווח.
 */
export const COHORT_LIVE_KEY = /^LIVE_(TIME|URL)_DAY(0|7|14)_\d{8}$/;

export type CohortLiveKey = `LIVE_${"TIME" | "URL"}_DAY${0 | 7 | 14}_${string}`;

/**
 * דריסות סרטונים לפי מחזור: BUNNY_VIDEO_IDS_20270111, BUNNY_SHORT_VIDEO_IDS_20270111, BUNNY_MEDITATION_VIDEO_IDS_20270111.
 * אותו פורמט כמו הרשימות הכלליות (עד 14 מזהים מופרדים בפסיקים); המילה none במקום מזהה = "אין סרטון ביום הזה" למחזור (בלי חזרה לכללי).
 * נסרקים מהסביבה ומאומתים כמו המפתחות הכלליים: ערך לא תקין זורק ב־parseEnv ונחשב "לא מוגדר" ב־parseEnvLenient.
 */
export const COHORT_VIDEO_KEY = /^BUNNY_(VIDEO|SHORT_VIDEO|MEDITATION_VIDEO)_IDS_\d{8}$/;

export type CohortVideoKey = `BUNNY_${"VIDEO" | "SHORT_VIDEO" | "MEDITATION_VIDEO"}_IDS_${string}`;

const cohortVideoList = z.string().regex(/^([A-Za-z0-9_-]*,){0,13}[A-Za-z0-9_-]*$/, "up to 14 comma-separated ids (or none)");

/**
 * קישור קבוצת הווטסאפ לפי מחזור: COMMUNITY_GROUP_URL_20270111 (הסיומת = תאריך התחלת המחזור YYYYMMDD).
 * רק https://chat.whatsapp.com/... ; ערך אחר זורק ב־parseEnv ונחשב "לא מוגדר" ב־parseEnvLenient (ואז הכפתור מוסתר).
 */
export const COHORT_GROUP_KEY = /^COMMUNITY_GROUP_URL_\d{8}$/;

export type CohortGroupKey = `COMMUNITY_GROUP_URL_${string}`;

const whatsappGroupUrl = z
  .url()
  .refine((u) => /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+(\?[A-Za-z0-9=_&-]*)?$/.test(u), "expected https://chat.whatsapp.com/ invite URL");

export type Env = z.infer<typeof envSchema> & { [K in CohortLiveKey | CohortVideoKey | CohortGroupKey]?: string };

/** הסכמה הבסיסית, מורחבת במפתחות הלייב של מחזורים שנמצאו במקור הסביבה. */
function schemaFor(source: Record<string, string | undefined>) {
  const extra: Record<string, z.ZodType> = {};
  for (const key of Object.keys(source)) {
    const m = COHORT_LIVE_KEY.exec(key);
    if (m) extra[key] = optional(m[1] === "TIME" ? hhmm : httpsUrl);
    else if (COHORT_VIDEO_KEY.test(key)) extra[key] = optional(cohortVideoList);
    else if (COHORT_GROUP_KEY.test(key)) extra[key] = optional(whatsappGroupUrl);
  }
  return Object.keys(extra).length ? envSchema.extend(extra) : envSchema;
}

/** מנתח מקור סביבה. זורק שגיאה שמפרטת שמות שדות בלבד, לא ערכים. */
export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = schemaFor(source).safeParse(source);
  if (!result.success) {
    const problems = result.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new Error(`Invalid environment: ${problems}`);
  }
  return result.data as Env;
}

/** בלעדיהם אין כניסה, הפעלה או מסד: ערך לא תקין בהם עוצר, ולא מוחלף ב"לא מוגדר". */
export const STRICT_ENV_KEYS: readonly string[] = ["DATABASE_URL", "APP_ORIGIN", "SESSION_SECRET", "ACTIVATION_LINK_TTL_MINUTES"];

/**
 * כמו parseEnv, אבל משתנה אופציונלי עם ערך לא תקין נחשב "לא מוגדר" (התכונה שלו נשארת כבויה או מציגה "לא זמין"),
 * במקום להפיל את כל האתר. מחזיר את שמות המשתנים שהושמטו (בלי ערכים), כדי שיירשמו ביומן. משתנה ב־STRICT_ENV_KEYS עדיין זורק.
 */
export function parseEnvLenient(source: Record<string, string | undefined>): { env: Env; dropped: string[] } {
  const first = schemaFor(source).safeParse(source);
  if (first.success) return { env: first.data as Env, dropped: [] };
  const bad = [...new Set(first.error.issues.map((i) => String(i.path[0] ?? "")))].filter(Boolean);
  if (bad.length === 0 || bad.some((k) => STRICT_ENV_KEYS.includes(k))) return { env: parseEnv(source), dropped: [] };
  const cleaned = { ...source };
  for (const k of bad) delete cleaned[k];
  return { env: parseEnv(cleaned), dropped: bad };
}
