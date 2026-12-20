"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { copy } from "@/content/copy.he";

/**
 * חלון ברכה על סיום 14 הימים, שמזמין למלא את שאלון המשוב. נפתח בכל כניסה למסך היום (יום 14 ואחריו) עד שהשאלון נשלח.
 * <dialog> מקורי עם showModal: מלכודת מיקוד, Esc סוגר, הרקע אינרטי, והמיקוד חוזר למסך בסגירה.
 * בלי תוכן אישי; ההחלטה אם להציג נעשית בשרת (רק כשעוד לא נשלח שאלון).
 */
export const FEEDBACK_POPUP_LATER_KEY = "fb-pop-later";

function laterThisVisit(): boolean {
  try {
    return sessionStorage.getItem(FEEDBACK_POPUP_LATER_KEY) === "1";
  } catch {
    return false;
  }
}

export function FeedbackPopup() {
  const ref = useRef<HTMLDialogElement>(null);
  const P = copy.feedback.popup;

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open && typeof d.showModal === "function" && !laterThisVisit()) d.showModal();
  }, []);

  return (
    <dialog ref={ref} className="fb-pop" aria-labelledby="fb-pop-h" aria-describedby="fb-pop-p">
      <p className="fb-pop-eyebrow">{P.eyebrow}</p>
      <h2 id="fb-pop-h">{P.heading}</h2>
      <p id="fb-pop-p">{P.body}</p>
      <Link href="/feedback" className="btn-p fb-pop-cta" autoFocus>
        {P.cta}
      </Link>
      <button type="button" className="fb-pop-later" onClick={() => {
          try {
            sessionStorage.setItem(FEEDBACK_POPUP_LATER_KEY, "1");
          } catch {
            /* פרטי/חסום: פשוט נסגר */
          }
          ref.current?.close();
        }}>
        {P.later}
      </button>
    </dialog>
  );
}
