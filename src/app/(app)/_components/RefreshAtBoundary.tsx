"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { copy } from "@/content/copy.he";

/**
 * מרענן את המסך מהשרת ברגע שמשהו בו משתנה (יום נפתח, או חלון הסימון של אתמול נסגר), בלי לשנות את מה שהמשתמש עושה.
 * השעה נקבעת בשרת (nextBoundary); כאן רק ממתינים אליה.
 * אחרי הרענון (ז14): הכרזה שקטה שהמסך התעדכן, והפוקוס עובר לכותרת הדף רק אם הוא אבד (נשאר על body), כדי לא להפריע למי שבאמצע פעולה.
 */
export function RefreshAtBoundary({ atIso }: { atIso: string | null }) {
  const router = useRouter();
  const [announce, setAnnounce] = useState(false);
  useEffect(() => {
    if (!atIso) return;
    const ms = new Date(atIso).getTime() - Date.now();
    if (ms <= 0 || ms > 2 ** 31 - 1) return;
    let after: ReturnType<typeof setTimeout> | undefined;
    const t = setTimeout(() => {
      router.refresh();
      after = setTimeout(() => {
        setAnnounce(true);
        const active = document.activeElement;
        if (!active || active === document.body) {
          const h = document.querySelector<HTMLElement>("main h1, h1");
          if (h) {
            if (!h.hasAttribute("tabindex")) h.tabIndex = -1;
            h.focus();
          }
        }
      }, 1500);
    }, ms + 1000);
    return () => {
      clearTimeout(t);
      if (after) clearTimeout(after);
    };
  }, [atIso, router]);
  return (
    <span className="visually-hidden" role="status" aria-live="polite" data-refresh-announcer="">
      {announce ? copy.a11y.refreshed : ""}
    </span>
  );
}
