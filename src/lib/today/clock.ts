import "server-only";
import { headers } from "next/headers";
import { connection } from "next/server";
import { readEnv } from "@/config";
import { TEST_CLOCK_HEADER, TEST_CLOCK_KEY_HEADER, resolveNow } from "./test-clock";

/**
 * השעון של השרת. כל החלטה על יום, נעילה וסימון נעשית לפיו, ולא לפי שעון הלקוח.
 * (שעון הבדיקות פעיל רק לפי ההגנה ב־test-clock.ts.)
 * חייב להיקרא בזמן בקשה (קורא כותרות), לכן הוא גם מוציא את הרכיב מהרינדור הסטטי.
 */
export async function serverNow(): Promise<Date> {
  // זמן בקשה בלבד (new Date ושאילתות אחריו), ראו verifySession
  await connection();
  const h = await headers();
  return resolveNow(readEnv(), { now: h.get(TEST_CLOCK_HEADER), key: h.get(TEST_CLOCK_KEY_HEADER) }, new Date());
}
