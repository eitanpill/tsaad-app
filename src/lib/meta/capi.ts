import "server-only";
import { createHash } from "node:crypto";
import { readEnv } from "@/config";
import type { Logger } from "@/lib/logger";
import { metaPixelId } from "./pixel";

/**
 * Conversions API של מטא: שליחת InitiateCheckout מהשרת, בנוסף לפיקסל בדפדפן (מה שחוסמי פרסומות ו־Safari מפילים).
 *
 * - נשלח רק כשהלחיצה הגיעה מדף המכירה עם הפיקסל פעיל: רכיב MetaPixel מוסיף לקישור ?eid=<uuid> רק כשהמבקר לא סירב
 *   (ובמצב optin רק אחרי "אישור"). בלי eid תקין לא נשלח כלום, כך שההסכמה נשמרת גם כאן, ובלי עוגייה נוספת.
 * - אותו event_id נשלח גם מהפיקסל, ומטא מאחדת את שניהם לאירוע אחד.
 * - user_data: רק IP, User-Agent ועוגיות מטא (_fbp, _fbc) שהפיקסל עצמו כבר שם. בלי שם, אימייל או טלפון.
 * - הטוקן לא נרשם ביומן אף פעם; כשל לא עוצר את ההפניה (נקרא מתוך after()).
 */
export const META_GRAPH_VERSION = "v24.0";

const EID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** פורמט העוגיות של מטא: fb.<subdomain index>.<timestamp>.<value>. כל דבר אחר לא נשלח. */
const FB_COOKIE_RE = /^fb\.\d\.\d{10,16}\.[A-Za-z0-9_.-]{1,200}$/;

export function validEventId(raw: string | null | undefined): string | null {
  return raw && EID_RE.test(raw) ? raw.toLowerCase() : null;
}

function cookie(header: string | null, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) {
      let v = part.slice(i + 1).trim();
      try {
        v = decodeURIComponent(v);
      } catch {
        return null;
      }
      return FB_COOKIE_RE.test(v) ? v : null;
    }
  }
  return null;
}

export type CapiConfig = { pixelId: string; token: string; testCode?: string };

/** הגדרות תקינות, או null (אין מזהה פיקסל תקין או אין טוקן = לא שולחים). */
export function capiConfig(env: { META_PIXEL_ID?: string; META_CAPI_TOKEN?: string; META_CAPI_TEST_CODE?: string }): CapiConfig | null {
  const pixelId = metaPixelId(env.META_PIXEL_ID);
  const token = env.META_CAPI_TOKEN?.trim();
  if (!pixelId || !token) return null;
  const testCode = env.META_CAPI_TEST_CODE?.trim();
  return { pixelId, token, ...(testCode && /^[A-Za-z0-9]{1,32}$/.test(testCode) ? { testCode } : {}) };
}

export type CheckoutEvent = {
  eventId: string;
  sourceUrl: string;
  ip: string | null;
  userAgent: string | null;
  cookieHeader: string | null;
  value: number;
  nowMs?: number;
};

/** גוף הבקשה ל־/events (בלי הטוקן). */
export function checkoutPayload(e: CheckoutEvent, testCode?: string) {
  const user_data: Record<string, string> = {};
  if (e.ip) user_data.client_ip_address = e.ip;
  if (e.userAgent) user_data.client_user_agent = e.userAgent.slice(0, 512);
  const fbp = cookie(e.cookieHeader, "_fbp");
  const fbc = cookie(e.cookieHeader, "_fbc");
  if (fbp) user_data.fbp = fbp;
  if (fbc) user_data.fbc = fbc;
  return {
    data: [
      {
        event_name: "InitiateCheckout",
        event_time: Math.floor((e.nowMs ?? Date.now()) / 1000),
        event_id: e.eventId,
        action_source: "website",
        event_source_url: e.sourceUrl,
        user_data,
        custom_data: { value: e.value, currency: "ILS" },
      },
    ],
    ...(testCode ? { test_event_code: testCode } : {}),
  };
}

/** שולח את האירוע. מחזיר true בהצלחה. לא זורק; הטוקן נשלח בגוף (לא בכתובת) ולא מופיע בשום שגיאה שמוחזרת. */
export async function sendCheckoutEvent(
  cfg: CapiConfig,
  e: CheckoutEvent,
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: boolean; status?: number }> {
  try {
    const res = await fetchImpl(`https://graph.facebook.com/${META_GRAPH_VERSION}/${cfg.pixelId}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...checkoutPayload(e, cfg.testCode), access_token: cfg.token }),
      signal: AbortSignal.timeout(4000),
    });
    return { ok: res.ok, status: res.status };
  } catch {
    return { ok: false };
  }
}

/**
 * Meta Conversions API (צד שרת): אירוע Purchase אחד לכל משתתף/ת חדש/ה באתגר.
 *
 * למה בשרת: התשלום קורה בדף של Morning, מחוץ לאתר, ולכן הפיקסל בדפדפן לא רואה את הרכישה. אחרי תשלום, Morning מתייגת את איש
 * הקשר ב־GHL, ו־GHL קורא ל־/api/webhooks/ghl/signup. כשנוצר שם חשבון חדש ("created"), נשלח מכאן Purchase אחד.
 *
 * פרטיות: נשלחים רק אימייל וטלפון אחרי גיבוב SHA-256 (כפי שמטא דורשת), מזהה איש הקשר מגובב, מדינה ומחיר. בלי שם, בלי IP,
 * בלי פרטי תשלום. הטוקן נשלח בגוף הבקשה (לא בכתובת) ולא נרשם ביומן.
 *
 * הפעלה (משתני סביבה ב־Vercel):
 *  - META_PIXEL_ID (כבר קיים), META_CAPI_TOKEN (טוקן גישה מ־Events Manager > Settings > Conversions API).
 *  - META_CAPI_MODE: off (ברירת מחדל, וגם לכל ערך לא מוכר) | test (נשלח עם META_CAPI_TEST_CODE, מופיע רק ב־Test events) | live.
 */

export const META_GRAPH_URL = `https://graph.facebook.com/${META_GRAPH_VERSION}`;
const TIMEOUT_MS = 8_000;
const TOKEN_RE = /^[A-Za-z0-9_-]{20,512}$/;
const TEST_CODE_RE = /^[A-Za-z0-9]{3,32}$/;

export type CapiMode = "off" | "test" | "live";

export type PurchaseConfig = { pixelId: string; token: string; mode: "test" | "live"; testCode?: string };

/** ההגדרה או null (כבוי). מצב test בלי קוד בדיקה תקין = כבוי, כדי שאירועי בדיקה לא ייספרו כאמיתיים. */
export function purchaseConfig(env: Record<string, string | undefined> = readEnv()): PurchaseConfig | null {
  const mode = env.META_CAPI_MODE?.trim();
  if (mode !== "test" && mode !== "live") return null;
  const pixelId = metaPixelId(env.META_PIXEL_ID);
  const token = env.META_CAPI_TOKEN?.trim();
  if (!pixelId || !token || !TOKEN_RE.test(token)) return null;
  if (mode === "test") {
    const testCode = env.META_CAPI_TEST_CODE?.trim();
    if (!testCode || !TEST_CODE_RE.test(testCode)) return null;
    return { pixelId, token, mode, testCode };
  }
  return { pixelId, token, mode };
}

const sha256 = (v: string) => createHash("sha256").update(v, "utf8").digest("hex");

/** אימייל: אותיות קטנות, בלי רווחים. טלפון: ספרות בלבד עם קידומת מדינה (972...), בלי +. לפי דרישות מטא. */
export function hashedUserData(u: { email: string | null; phoneE164: string | null; externalId: string }) {
  const out: Record<string, string[]> = { external_id: [sha256(u.externalId)], country: [sha256("il")] };
  const email = u.email?.trim().toLowerCase();
  if (email) out.em = [sha256(email)];
  const phone = u.phoneE164?.replace(/\D/g, "");
  if (phone) out.ph = [sha256(phone)];
  return out;
}

export type PurchaseEvent = {
  /** מזהה אירוע יציב (מזהה ההרשמה): ניסיון חוזר עם אותו מזהה לא ייספר פעמיים אצל מטא. */
  eventId: string;
  email: string | null;
  phoneE164: string | null;
  ghlContactId: string;
  value: number;
  currency: "ILS";
  eventTime: Date;
  /** כתובת דף המכירה (event_source_url). */
  sourceUrl?: string;
};

export function buildPurchaseBody(cfg: PurchaseConfig, ev: PurchaseEvent) {
  const event: Record<string, unknown> = {
    event_name: "Purchase",
    event_time: Math.floor(ev.eventTime.getTime() / 1000),
    event_id: ev.eventId,
    // התשלום קורה בדף חיצוני, ואין לנו את פרטי הדפדפן של הקונה (חובה באירוע "website"). לכן: אירוע מהמערכת (CRM).
    action_source: "system_generated",
    user_data: hashedUserData({ email: ev.email, phoneE164: ev.phoneE164, externalId: `ghl:${ev.ghlContactId}` }),
    custom_data: { value: ev.value, currency: ev.currency, content_name: "tsaad-challenge", content_type: "product" },
  };
  if (ev.sourceUrl) event.event_source_url = ev.sourceUrl;
  const body: Record<string, unknown> = { data: [event], access_token: cfg.token };
  if (cfg.mode === "test" && cfg.testCode) body.test_event_code = cfg.testCode;
  return body;
}

/** בבדיקות וב־e2e אין קריאה אמיתית למטא: רק fetchImpl מוזרק. */
const inTestEnv = (env: Record<string, string | undefined>) =>
  env.NODE_ENV === "test" || env.TSAAD_E2E === "1" || !!env.TSAAD_TEST_NOW || !!env.VITEST;

/** מתשובת שגיאה של מטא: רק הקודים המספריים (למשל 190 = טוקן לא תקין), בלי הטקסט. */
async function metaErrorCodes(res: Response): Promise<{ code?: number; subcode?: number }> {
  try {
    const json = JSON.parse((await res.text()).slice(0, 4096)) as { error?: { code?: unknown; error_subcode?: unknown } };
    const code = json?.error?.code;
    const subcode = json?.error?.error_subcode;
    return {
      ...(typeof code === "number" ? { code } : {}),
      ...(typeof subcode === "number" ? { subcode } : {}),
    };
  } catch {
    return {};
  }
}

/**
 * שולח Purchase. לא זורק אף פעם: כשל נרשם ביומן (קוד סטטוס בלבד, בלי טוקן ובלי פרטים אישיים) ולא משפיע על ההרשמה.
 * כבוי (או בסביבת בדיקה בלי fetchImpl) = לא עושה כלום.
 */
export async function sendPurchase(
  ev: PurchaseEvent,
  deps: { log: Logger; env?: Record<string, string | undefined>; fetchImpl?: typeof fetch },
): Promise<"sent" | "off" | "failed"> {
  const env = deps.env ?? readEnv();
  const cfg = purchaseConfig(env);
  if (!cfg) return "off";
  if (!deps.fetchImpl && inTestEnv(env)) return "off";
  const doFetch = deps.fetchImpl ?? fetch;
  try {
    const res = await doFetch(`${META_GRAPH_URL}/${cfg.pixelId}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(buildPurchaseBody(cfg, ev)),
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.ok) {
      await res.body?.cancel().catch(() => undefined);
      deps.log.info("meta capi: purchase sent", { mode: cfg.mode });
      return "sent";
    }
    deps.log.error("meta capi: purchase rejected", { status: res.status, mode: cfg.mode, ...(await metaErrorCodes(res)) });
    return "failed";
  } catch (e) {
    const timedOut = e instanceof Error && (e.name === "TimeoutError" || e.name === "AbortError");
    deps.log.error("meta capi: purchase not sent", { reason: timedOut ? "timeout" : "network" });
    return "failed";
  }
}
