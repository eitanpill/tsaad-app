"use server";

import { headers } from "next/headers";
import { getDb } from "@/db";
import { getSessionSecret } from "@/lib/auth/config";
import { requireUser } from "@/lib/auth/dal";
import { OriginError, assertSameOrigin } from "@/lib/auth/origin";
import { feedbackOpen, parseFeedbackForm, FEEDBACK_FIELDS as F, type FeedbackFormError } from "@/lib/feedback/model";
import { saveFeedback } from "@/lib/feedback/store";
import { hasParticipantAccess } from "@/lib/health/gate";
import { logger } from "@/lib/logger";
import { getAppClock } from "@/lib/preview/context";
import { toggleRateAllowed } from "@/lib/today/toggle";
import { todayModel } from "@/lib/today/view";

export type FeedbackState = { error?: FeedbackFormError | "generic"; done?: boolean };

/**
 * שליחת (או עריכת) שאלון המשוב: Origin, סשן, שער הצהרת הבריאות, פתיחת השאלון לפי היום של המשתמש (יום 14 ואילך),
 * ולידציה בשרת (zod), מגבלת קצב לפי משתמש. userId תמיד מהסשן. שורה אחת למשתמש (upsert).
 * ביומן רק מזהה המשתמש, בלי תוכן התשובות.
 */
export async function saveFeedbackAction(_prev: FeedbackState, formData: FormData): Promise<FeedbackState> {
  try {
    assertSameOrigin(await headers());
  } catch (e) {
    if (e instanceof OriginError) return { error: "generic" };
    throw e;
  }
  const user = await requireUser();
  const parsed = parseFeedbackForm({
    bodyFeel: formData.get(F.bodyFeel),
    helped: formData.getAll(F.helped),
    appEase: formData.get(F.appEase),
    hard: formData.get(F.hard),
    takeaway: formData.get(F.takeaway),
    recommend: formData.get(F.recommend),
    nextStep: formData.get(F.nextStep),
    clubInterest: formData.get(F.clubInterest),
    testimonial: formData.get(F.testimonial),
    testimonialConsent: formData.get(F.consent),
  });
  if (!parsed.ok) return { error: parsed.error };
  try {
    if (!(await hasParticipantAccess(user))) return { error: "generic" };
    const { now, schedule } = await getAppClock();
    if (!feedbackOpen(todayModel(now, schedule))) return { error: "generic" };
    const db = getDb();
    if (!(await toggleRateAllowed(db, getSessionSecret(), user.userId))) return { error: "generic" };
    await saveFeedback(db, user.userId, parsed.answers);
    logger.info("feedback saved", { userId: user.userId });
  } catch (e) {
    // DrizzleQueryError's message carries the query params (the free-text answers): log only the driver error under it.
    const error = e instanceof Error && "params" in e ? (e.cause ?? { name: e.name }) : e;
    logger.error("saveFeedbackAction failed", { error });
    return { error: "generic" };
  }
  return { done: true };
}
