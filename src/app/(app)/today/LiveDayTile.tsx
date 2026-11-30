import Link from "next/link";
import { copy } from "@/content/copy.he";

/**
 * יום לייב (7, 14) שאין לו סרטון: במקום אריח סרטון ריק עם "הסרטון יעלה לכאן בקרוב" (שלא יגיע אף פעם),
 * הודעה קצרה וקישור למסך הלייב. אם הוגדר ליום כזה סרטון, מוצג אריח הסרטון הרגיל.
 */
export function LiveDayTile() {
  const L = copy.today.liveDay;
  return (
    <section className="t t-live-open" data-testid="live-day-tile">
      <h2>{L.title}</h2>
      <p style={{ margin: 0 }}>{L.body}</p>
      <Link className="lv-join lv-join--on" href="/live">
        {L.action}
      </Link>
    </section>
  );
}
