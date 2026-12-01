"use client";

import { copy } from "@/content/copy.he";

/**
 * שגיאה בעברית לאזורים שאין להם מעטפת משתמש (כניסה, דף המכירה, ניהול) (ז10). מחליפה את תוכן הדף, ולכן הכותרת שלה היא h1.
 * role="alert": קורא המסך מכריז עליה מיד, והפוקוס לא נשאר על כפתור שכבר לא קיים.
 */
export function RouteError({
  reset,
  inMain = false,
}: {
  reset: () => void;
  /** הלייאאוט כבר נותן main (מסכי הכניסה). */ inMain?: boolean;
}) {
  const card = (
    <section className="nf-card" role="alert" aria-labelledby="route-err-h">
      <h1 id="route-err-h">{copy.states.genericError.heading}</h1>
      <p>{copy.states.genericError.body}</p>
      <button type="button" className="nf-action" onClick={reset}>
        {copy.common.retry}
      </button>
    </section>
  );
  return inMain ? (
    <div className="nf-page">{card}</div>
  ) : (
    <main className="nf-page" id="main">
      {card}
    </main>
  );
}
