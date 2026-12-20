import Link from "next/link";
import { copy } from "@/content/copy.he";
import "../feedback/feedback.css";

/** אריח קטן במסך היום, ביום 14 ואחרי: מוביל לשאלון המשוב. אחרי שליחה: תודה וקישור לעריכה. בלי תוכן התשובות. */
export function FeedbackEntry({ done }: { done: boolean }) {
  const T = copy.feedback.tile;
  return (
    <section className={`t t-entry t-fb-entry${done ? " t-fb-entry--done" : ""}`} aria-labelledby="fb-entry-h">
      <h2 id="fb-entry-h">{done ? T.doneHeading : T.heading}</h2>
      <p>{done ? T.doneBody : T.body}</p>
      <Link href="/feedback" className={done ? "btn-s" : "btn-p"}>
        {done ? T.doneCta : T.cta}
      </Link>
    </section>
  );
}
