import { copy } from "@/content/copy.he";

/**
 * "למה ההרגל הזה?": ההסבר של אביטל להרגל של היום, מקופל כברירת מחדל כדי שהכותרת תישאר קצרה.
 * details/summary מובנה: מקלדת (Enter/Space), קורא מסך מודיע מורחב/מקופל, בלי JS.
 */
export function HabitWhy({ why }: { why: string }) {
  return (
    <details className="habit-why">
      <summary>{copy.today.habitWhy}</summary>
      <p>{why}</p>
    </details>
  );
}
