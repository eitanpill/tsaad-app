import { CHALLENGE } from "@/config/constants";
import { isLiveDay } from "./schedule";

export const ACTIONS = ["habit", "move", "meditate", "live"] as const;
export type Action = (typeof ACTIONS)[number];

export const MAX_STEPS = 3;

/**
 * מבנה יום הלייב לפי המחזור (cohortStart = users.start_date של המשתתף/ת, "YYYY-MM-DD").
 *  - מחזור שמתחיל לפני CHALLENGE.recordedMovementOnLiveDayFrom (דצמבר 2026): ביום הלייב הרגל + לייב, והלייב נספר כשני צעדים.
 *  - ממנו ואילך (ינואר 2027, החלטת פית 23.12.2026): התנועה מוקלטת, והלייב (שאלות ומדיטציה) במקום המדיטציה.
 *    שלוש פעולות כמו בכל יום: הרגל, תנועה ולייב, כל אחת צעד אחד.
 * בלי תאריך ידוע: המבנה הנוכחי.
 */
export function recordedMovementOnLiveDay(cohortStart: string | null | undefined): boolean {
  return !cohortStart || cohortStart >= CHALLENGE.recordedMovementOnLiveDayFrom;
}

/** הפעולות הקיימות ביום. ביום לייב: הרגל + תנועה + לייב (מינואר 2027) או הרגל + לייב (דצמבר 2026); אחרת הרגל, תנועה ומדיטציה. */
export function actionsForDay(day: number, cohortStart: string | null | undefined): readonly Action[] {
  if (!isLiveDay(day)) return ["habit", "move", "meditate"];
  return recordedMovementOnLiveDay(cohortStart) ? ["habit", "move", "live"] : ["habit", "live"];
}

export function isActionValidForDay(day: number, action: Action, cohortStart: string | null | undefined): boolean {
  return actionsForDay(day, cohortStart).includes(action);
}

/** ערך הפעולה בצעדים. בדצמבר 2026 הלייב נספר כשני צעדים; מינואר 2027 כל פעולה צעד אחד. */
export function stepsForAction(action: Action, cohortStart: string | null | undefined): number {
  return action === "live" && !recordedMovementOnLiveDay(cohortStart) ? 2 : 1;
}

/** צעדים 0..3 מתוך הפעולות שסומנו (פעולות לא תקפות ליום מתעלמים מהן, כפילויות נספרות פעם אחת). */
export function stepsFor(day: number, done: Iterable<Action>, cohortStart: string | null | undefined): number {
  const valid = new Set(actionsForDay(day, cohortStart));
  let steps = 0;
  for (const a of new Set(done)) {
    if (valid.has(a)) steps += stepsForAction(a, cohortStart);
  }
  return Math.min(MAX_STEPS, steps);
}

export type CupLevel = "empty" | "half" | "three_quarters" | "full";

export function cupLevel(steps: number): CupLevel {
  const s = Math.max(0, Math.min(MAX_STEPS, Math.floor(steps)));
  return (["empty", "half", "three_quarters", "full"] as const)[s];
}

/** יום נספר מצעד אחד ומעלה. */
export function dayCounts(steps: number): boolean {
  return steps >= 1;
}
