import { UTM } from "@/config/constants";

/** ללא server-only. כתובת https תקינה, או null. כל ערך אחר (כולל מציין מקום בסוגריים מרובעים) = אין קישור. */
export function safeHttpsUrl(raw: string | undefined | null): URL | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    return u.protocol === "https:" ? u : null;
  } catch {
    return null;
  }
}

/**
 * קישור יציאה להצעה עם פרמטרי UTM. מוסיף utm_source ו־utm_medium (UTM), ו־utm_campaign כשהוגדר.
 * לא דורס פרמטר utm שכבר קיים בכתובת שהוגדרה, ושומר את שאר הפרמטרים. מחזיר null כשאין כתובת https תקינה:
 * הכפתור יוצג כלא פעיל.
 */
export function offerLink(raw: string | undefined, campaign: string | undefined): string | null {
  const u = safeHttpsUrl(raw);
  if (!u) return null;
  const set = (k: string, v: string | undefined) => {
    if (v && !u.searchParams.has(k)) u.searchParams.set(k, v);
  };
  set("utm_source", UTM.source);
  set("utm_medium", UTM.medium);
  set("utm_campaign", campaign);
  return u.toString();
}

/**
 * הקישור שמוצג בכפתור הצעה: נתיב ה־/go/[offer] הפנימי (סופר לחיצה ומפנה לכתובת המוגדרת), רק כשהוגדרה כתובת https תקינה.
 * בלי כתובת: null, והכפתור מוצג כלא פעיל.
 */
export function goHref(offer: "challenge" | "session" | "bundle" | "yesodot", target: string | null): string | null {
  return target ? `/go/${offer}` : null;
}

/**
 * קישור התשלום להרשמה לאתגר. MORNING_URL_CHALLENGE קודם; השם הישן MORNING_URL_CHALLENGE_79 נשאר
 * רק כגיבוי, כדי שפריסה שכבר הגדירה אותו תמשיך לעבוד עד שמחליפים את הקישור.
 */
export function challengeMorningUrl(env: {
  MORNING_URL_CHALLENGE?: string | null;
  MORNING_URL_CHALLENGE_79?: string | null;
}): string | null {
  return safeHttpsUrl(env.MORNING_URL_CHALLENGE)?.toString() ?? safeHttpsUrl(env.MORNING_URL_CHALLENGE_79)?.toString() ?? null;
}
