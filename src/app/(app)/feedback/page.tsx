import type { Metadata } from "next";
import Link from "next/link";
import { copy } from "@/content/copy.he";
import { getDb } from "@/db";
import { requireUser } from "@/lib/auth/dal";
import { feedbackOpen } from "@/lib/feedback/model";
import { getFeedback } from "@/lib/feedback/store";
import { unlockInstant } from "@/lib/days";
import { getAppClock } from "@/lib/preview/context";
import { todayModel } from "@/lib/today/view";
import { RefreshAtBoundary } from "../_components/RefreshAtBoundary";
import { FeedbackForm } from "./FeedbackForm";
import "./feedback.css";

export const metadata: Metadata = { title: `${copy.feedback.title} | ${copy.brand.name}` };

/**
 * שאלון המשוב בסוף האתגר. נפתח ביום 14 של המשתתף/ת (לפי המחזור שלו/ה) ונשאר פתוח אחרי הסוף.
 * לפני כן: הודעה עדינה (לא 404), שמתרעננת לבד כשהיום נפתח. שער הצהרת הבריאות ב־AppShell. תשובות קיימות נטענות לעריכה.
 */
export default async function FeedbackPage() {
  const user = await requireUser();
  const { now, schedule } = await getAppClock();
  const model = todayModel(now, schedule);
  const F = copy.feedback;

  if (!schedule || !feedbackOpen(model)) {
    const opensAt = schedule ? unlockInstant(14, schedule) : null;
    return (
      <>
        <RefreshAtBoundary atIso={opensAt && opensAt.getTime() > now.getTime() ? opensAt.toISOString() : null} />
        <section className="t t-fb-hero" aria-labelledby="fb-h">
          <h1 id="fb-h">{F.notYet.heading}</h1>
          <p>{F.notYet.body}</p>
          <Link href="/today" className="btn-s">
            {F.notYet.back}
          </Link>
        </section>
      </>
    );
  }

  const existing = await getFeedback(getDb(), user.userId);
  return (
    <>
      <section className="t t-fb-hero" aria-labelledby="fb-h">
        <h1 id="fb-h">{F.title}</h1>
        <p>{F.lead}</p>
      </section>
      <FeedbackForm initial={existing} />
    </>
  );
}
