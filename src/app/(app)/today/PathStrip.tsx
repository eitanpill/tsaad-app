import Link from "next/link";
import { copy } from "@/content/copy.he";
import { fill, practiceDays } from "@/lib/format";
import type { Stone } from "@/lib/path/view";

/**
 * רצועת השביל במסך היום: 14 האבנים בשורה קטנה, היום מודגש. הרצועה כולה קישור ל־/path.
 * השם הנגיש מסכם את ההתקדמות ("יום 4 מתוך 14, 3 ימים נספרו"); האבנים עצמן דקורטיביות.
 * המצב לא נשען על הצבע: אבן שנספרה מלאה ועם סימון וי, אבן היום גדולה יותר עם טבעת, אבן של אתמול עם נקודה,
 * אבן שעוד לא נפתחה מקווקוות.
 */
export function PathStrip({ stones, counted, day }: { stones: Stone[]; counted: number; day: number | null }) {
  // השם הנגיש מתחיל במילה הנראית ("לשביל"), כדי ששליטה קולית ("ללחוץ על לשביל") תמצא את הקישור (WCAG 2.5.3), ואחריה הסיכום.
  const summary =
    day === null
      ? fill(copy.a11y.strip.noDay, { days: practiceDays(counted) })
      : counted === 1
        ? fill(copy.a11y.strip.oneCounted, { day })
        : fill(copy.a11y.strip.counted, { day, counted });
  const label = `${copy.today.strip.link}, ${summary}`;
  return (
    <section className="t t-strip" aria-label={copy.a11y.strip.region}>
      <Link href="/path" className="strip-link" aria-label={label} prefetch={false}>
        <span className="strip-stones" aria-hidden="true">
          {/* the thread of the stream the stones sit on */}
          <svg className="strip-thread" viewBox="0 0 360 20" preserveAspectRatio="none" focusable="false">
            <path d="M0 10 C30 3 60 17 90 10 S150 3 180 10 S240 17 270 10 S330 3 360 10" fill="none" strokeWidth="5" strokeLinecap="round" />
          </svg>
          {stones.map((s) => (
            <span key={s.day} className={`sstone sstone--${s.state}${s.live ? " sstone--live" : ""}`}>
              <i className="sstone-dot">
                {s.state === "counted" ? (
                  <svg width="10" height="10" viewBox="0 0 14 14" focusable="false">
                    <path d="M2.5 7.5 L5.8 10.5 L11.5 3.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : null}
                {s.state === "yesterday" ? <b className="sstone-clock" /> : null}
              </i>
              <span className="sstone-n">{s.day}</span>
            </span>
          ))}
        </span>
        <span className="strip-more" aria-hidden="true">
          <span>{copy.today.strip.link}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" focusable="false">
            <path d="M15 6 L9 12 L15 18" />
          </svg>
        </span>
      </Link>
    </section>
  );
}
