import "server-only";
import { sql } from "drizzle-orm";
import type { Db } from "@/db";
import { rowsOf } from "@/lib/auth/sql";
import { logger } from "@/lib/logger";

/**
 * מתג עצירה מיידי (ג16): נקרא מהמסד בכל ריצת cron, ולכן נכנס לתוקף בריצה הבאה (עד 15 דקות) בלי פריסה מחדש.
 * עוצר תזכורות בוקר, לייב וערב (התראות ו־GHL). קישורי הפעלה ואיפוס ממשיכים לצאת, כי בלעדיהם אי אפשר להיכנס.
 */
export const MESSAGING_PAUSED_KEY = "messaging_paused";

export async function isMessagingPaused(db: Db): Promise<boolean> {
  try {
    const res = await db.execute(sql`select value from app_settings where key = ${MESSAGING_PAUSED_KEY}`);
    return rowsOf<{ value: string }>(res)[0]?.value === "true";
  } catch (e) {
    // טבלה חסרה (מיגרציה שלא הוחלה) או תקלה: לא עוצרים את התזכורות בגלל זה, רק רושמים.
    logger.error("settings: could not read messaging_paused; treating as not paused", { error: e });
    return false;
  }
}

export async function setMessagingPaused(db: Db, paused: boolean): Promise<void> {
  await db.execute(
    sql`insert into app_settings (key, value, updated_at) values (${MESSAGING_PAUSED_KEY}, ${paused ? "true" : "false"}, now())
        on conflict (key) do update set value = excluded.value, updated_at = now()`,
  );
}
