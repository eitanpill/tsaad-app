import "server-only";
import { eq } from "drizzle-orm";
import { feedbackResponses } from "@/db/schema";
import type { Db } from "@/db";
import {
  FEEDBACK_CLUB_INTEREST,
  FEEDBACK_HELPED,
  FEEDBACK_NEXT_STEPS,
  type FeedbackAnswers,
  type FeedbackClubInterest,
  type FeedbackHelped,
  type FeedbackNextStep,
} from "./model";

/** התשובות השמורות של המשתמש (לטעינה מראש בעריכה), או null. userId תמיד מהסשן. */
export async function getFeedback(db: Pick<Db, "select">, userId: string): Promise<FeedbackAnswers | null> {
  const rows = await db.select().from(feedbackResponses).where(eq(feedbackResponses.userId, userId)).limit(1);
  const r = rows[0];
  if (!r) return null;
  return {
    bodyFeel: r.bodyFeel,
    helped: (r.helped ?? []).filter((k): k is FeedbackHelped => (FEEDBACK_HELPED as readonly string[]).includes(k)),
    appEase: r.appEase,
    hard: r.hard,
    takeaway: r.takeaway,
    recommend: r.recommend,
    nextStep: (FEEDBACK_NEXT_STEPS as readonly string[]).includes(r.nextStep ?? "") ? (r.nextStep as FeedbackNextStep) : null,
    clubInterest: (FEEDBACK_CLUB_INTEREST as readonly string[]).includes(r.clubInterest ?? "")
      ? (r.clubInterest as FeedbackClubInterest)
      : null,
    testimonial: r.testimonial,
    testimonialConsent: r.testimonialConsent,
  };
}

export async function hasFeedback(db: Pick<Db, "select">, userId: string): Promise<boolean> {
  const rows = await db
    .select({ userId: feedbackResponses.userId })
    .from(feedbackResponses)
    .where(eq(feedbackResponses.userId, userId))
    .limit(1);
  return rows.length > 0;
}

/** שורה אחת למשתמש: שליחה חוזרת דורסת את התשובות ומעדכנת updated_at (created_at נשאר). */
export async function saveFeedback(db: Pick<Db, "insert">, userId: string, a: FeedbackAnswers): Promise<void> {
  const values = {
    bodyFeel: a.bodyFeel,
    helped: a.helped,
    appEase: a.appEase,
    hard: a.hard,
    takeaway: a.takeaway,
    recommend: a.recommend,
    nextStep: a.nextStep,
    clubInterest: a.clubInterest,
    testimonial: a.testimonial,
    testimonialConsent: a.testimonialConsent,
  };
  await db
    .insert(feedbackResponses)
    .values({ userId, ...values })
    .onConflictDoUpdate({ target: feedbackResponses.userId, set: { ...values, updatedAt: new Date() } });
}
