import Link from "next/link";
import { copy } from "@/content/copy.he";

/**
 * יום לייב (7).
 *  - "morning" (מחזור דצמבר 2026, אין סרטון): במקום אריח סרטון ריק עם "הסרטון יעלה לכאן בקרוב" (שלא יגיע אף פעם),
 *    הודעה קצרה וקישור למסך הלייב. אם הוגדר ליום כזה סרטון, מוצג אריח הסרטון הרגיל.
 *  - "evening" (מינואר 2027): התנועה בסרטון, והאריח הזה במקום אריח המדיטציה: לייב בערב של שאלות ומדיטציה.
 */
export function LiveDayTile({ variant = "morning" }: { variant?: "morning" | "evening" }) {
  const L = variant === "evening" ? copy.today.liveDay.evening : copy.today.liveDay;
  return (
    <section className="t t-live-open" data-testid="live-day-tile" data-variant={variant}>
      <h2>{L.title}</h2>
      <p style={{ margin: 0 }}>{L.body}</p>
      <Link className="lv-join lv-join--on" href="/live">
        {L.action}
      </Link>
    </section>
  );
}
