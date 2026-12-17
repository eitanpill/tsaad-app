import { after } from "next/server";
import { getConfig } from "@/config";
import { copy } from "@/content/copy.he";
import { getAppOrigin } from "@/lib/auth/config";
import { getDb } from "@/db";
import { clientIp } from "@/lib/auth/request";
import { logger } from "@/lib/logger";
import { ClickLimiter, isPrefetchOrBot } from "@/lib/offer/click-limit";
import { isOfferKey, recordOfferClick, type OfferKey } from "@/lib/offer/clicks";
import { getOfferInputs, getOfferLinks } from "@/lib/offer/config";
import { offerGate } from "@/lib/offer/model";
import { verifySession } from "@/lib/auth/dal";
import { registrationClosed } from "@/lib/days/registration";
import { getAppClock } from "@/lib/preview/context";
import { getSchedule } from "@/lib/today/schedule";
import { capiConfig, sendCheckoutEvent, validEventId } from "@/lib/meta/capi";

const NO_STORE = { "Cache-Control": "no-store" };
const limiter = new ClickLimiter();

/** היעד: רק מרשימה סגורה של ארבע הצעות ומהמשתנים MORNING_URL_*; שום חלק מהבקשה לא משפיע עליו (אין open redirect). */
async function target(ctx: { params: Promise<{ offer: string }> }): Promise<{ offer: OfferKey; url: string } | null> {
  const { offer } = await ctx.params;
  if (!isOfferKey(offer)) return null;
  const url = getOfferLinks(getConfig().env)[offer];
  return url ? { offer, url } : null;
}

async function gate(offer: OfferKey): Promise<string | null> {
  const clock = await getAppClock();
  return offerGate(offer, {
    now: clock.now,
    schedule: clock.schedule,
    // הצעות של משתתף: לוח ושעת הלייב של המחזור שלו. ההרשמה לאתגר: תמיד המחזור הפתוח (START_DATE), גם למשתמש מחובר.
    inputs: getOfferInputs(undefined, clock.cohortStart),
    loggedIn: offer === "challenge" ? false : Boolean(await verifySession()),
    registrationClosed: registrationClosed(clock.now, getSchedule()),
  });
}

const notFound = () => new Response("Not found", { status: 404, headers: NO_STORE });
const redirectTo = (url: string) => new Response(null, { status: 302, headers: { Location: url, ...NO_STORE, "Referrer-Policy": "no-referrer" } });

/**
 * GET /go/[offer]: מפנה (302) לכתובת ה־https שהוגדרה, וסופר לחיצה (מונה מצטבר, בלי מידע אישי).
 * לא נספרות: בקשות prefetch/prerender, בוטים, ומעבר למגבלה הקלה לכל גיבוב IP (lib/offer/click-limit.ts). ההפניה קורית בכל מקרה.
 * הצעה לא מוכרת או בלי כתובת = 404. כשל בספירה לא עוצר את ההפניה.
 */
export async function GET(req: Request, ctx: { params: Promise<{ offer: string }> }) {
  const t = await target(ctx);
  if (!t) return notFound();
  const blocked = await gate(t.offer);
  if (blocked) return redirectTo(blocked);
  if (!isPrefetchOrBot(req.headers) && limiter.allow(t.offer, clientIp(req.headers))) {
    try {
      await recordOfferClick(getDb(), t.offer, getConfig().timeZone);
    } catch (e) {
      logger.error("offer click count failed", { offer: t.offer, error: e });
    }
    sendMetaCheckout(req, t.offer);
  }
  return redirectTo(t.url);
}

/**
 * Conversions API (src/lib/meta/capi.ts): רק להרשמה לאתגר, רק עם eid תקין מדף המכירה (= הפיקסל פעיל והמבקר לא סירב),
 * ורק כשהוגדרו META_PIXEL_ID ו־META_CAPI_TOKEN. נשלח אחרי שההפניה כבר יצאה (after), וכשל רק נרשם.
 */
function sendMetaCheckout(req: Request, offer: OfferKey) {
  if (offer !== "challenge") return;
  const cfg = capiConfig(getConfig().env);
  const eventId = validEventId(new URL(req.url).searchParams.get("eid"));
  if (!cfg || !eventId) return;
  let origin: string;
  try {
    origin = getAppOrigin() || new URL(req.url).origin;
  } catch {
    origin = new URL(req.url).origin;
  }
  const event = {
    eventId,
    sourceUrl: `${origin}/tsaad`,
    ip: clientIp(req.headers),
    userAgent: req.headers.get("user-agent"),
    cookieHeader: req.headers.get("cookie"),
    value: Number(copy.landing.price.amount),
  };
  after(async () => {
    const r = await sendCheckoutEvent(cfg, event);
    if (!r.ok) logger.error("meta capi send failed", { status: r.status ?? null });
  });
}

/** HEAD: אותה תשובה, בלי ספירה (בודקי קישורים ותצוגות מקדימות). */
export async function HEAD(req: Request, ctx: { params: Promise<{ offer: string }> }) {
  const t = await target(ctx);
  if (!t) return notFound();
  const blocked = await gate(t.offer);
  return redirectTo(blocked ?? t.url);
}
