import "server-only";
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
export const META_GRAPH_VERSION = "v23.0";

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
