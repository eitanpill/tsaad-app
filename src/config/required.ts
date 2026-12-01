import { parseEnvLenient } from "./env";

/**
 * בדיקת סביבה בעליית השרת (src/instrumentation.ts), בפרודקשן בלבד ולא בזמן build.
 * - ערכים לא תקינים: במשתני החובה זורק (שמות בלבד); במשתנה אופציונלי הוא נחשב "לא מוגדר" ונרשמת אזהרה.
 * - חובה: בלעדיהם אין כניסה, הפעלה או חיבור למסד, ולכן השרת מסרב לעלות עם הודעה ברורה.
 * - מומלץ: כל תכונה בודקת אותם בעצמה ונכשלת סגור (cron 401, webhook 503, סרטון "לא זמין"), ולכן רק אזהרה.
 */
export const REQUIRED_IN_PRODUCTION = ["DATABASE_URL", "APP_ORIGIN", "SESSION_SECRET", "ACTIVATION_LINK_TTL_MINUTES"] as const;

export const RECOMMENDED_IN_PRODUCTION = [
  "CRON_SECRET",
  "GHL_WEBHOOK_SECRET",
  "START_DATE",
  "BUNNY_LIBRARY_ID",
  "BUNNY_TOKEN_KEY",
  "BUNNY_VIDEO_IDS",
  "VAPID_PUBLIC_KEY",
  "VAPID_SUBJECT",
  "ACCESSIBILITY_CONTACT",
  "PRIVACY_CONTACT",
] as const;

type Source = Record<string, string | undefined>;
const missing = (src: Source, names: readonly string[]) => names.filter((n) => !src[n]?.trim());

export class EnvConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EnvConfigError";
  }
}

/** זורק EnvConfigError (שמות בלבד) כשחסר משתנה חובה או שערך לא תקין; מחזיר את רשימת האזהרות. */
export function checkProductionEnv(src: Source): string[] {
  const absent = missing(src, REQUIRED_IN_PRODUCTION);
  if (absent.length) throw new EnvConfigError(`Missing required environment variables: ${absent.join(", ")}`);
  let dropped: string[];
  try {
    dropped = parseEnvLenient(src).dropped;
  } catch (e) {
    throw new EnvConfigError((e as Error).message);
  }
  const warnings: string[] = [];
  // ערך לא תקין במשתנה אופציונלי לא מפיל את השרת: התכונה נשארת כבויה, ונרשמת אזהרה עם השם בלבד.
  if (dropped.length) warnings.push(`invalid value, treated as unset: ${dropped.join(", ")}`);
  const rec = missing(src, RECOMMENDED_IN_PRODUCTION);
  if (rec.length) warnings.push(`not set (the feature stays off or shows a placeholder): ${rec.join(", ")}`);
  if (src.REMINDERS_ENABLED === "true" && (!src.VAPID_PRIVATE_KEY || !src.VAPID_PUBLIC_KEY)) {
    warnings.push("REMINDERS_ENABLED=true without VAPID keys: reminders stay dry-run");
  }
  for (const m of ["GHL_REMINDER_MODE", "GHL_DELIVERY_MODE"] as const) {
    if (src[m] === "live" && (!src.GHL_API_TOKEN || !src.GHL_LOCATION_ID)) {
      warnings.push(`${m}=live without GHL_API_TOKEN and GHL_LOCATION_ID: it runs as off`);
    }
  }
  if ((src.VERCEL || src.VERCEL_ENV) && (src.TSAAD_E2E || src.TSAAD_TEST_NOW || src.TSAAD_TEST_CLOCK_KEY || src.TSAAD_E2E_PHOTOS)) {
    warnings.push("test clock variables are set on Vercel; they are ignored there, remove them");
  }
  return warnings;
}
