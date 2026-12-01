import "server-only";
import { redirect } from "next/navigation";
import { getConfig } from "@/config";
import { getDb } from "@/db";
import { requireUser, type CurrentUser } from "@/lib/auth/dal";
import { isAdminUsername } from "@/lib/stats/admin";
import { logger } from "@/lib/logger";
import { hasCurrentDeclaration } from "./declaration";

export const HEALTH_PATH = "/health";

/**
 * משתתף מחובר שאישר את הצהרת הבריאות הנוכחית. בלי הצהרה: הפניה ל־/health (שלב חובה אחרי ההרשמה).
 * מנהלים (ADMIN_USERNAMES) פטורים, כדי שתצוגה מקדימה וניהול לא ייחסמו.
 */
export async function requireParticipant(): Promise<CurrentUser> {
  const user = await requireUser();
  if (!(await hasParticipantAccess(user))) redirect(HEALTH_PATH);
  return user;
}

/**
 * בלי הפניה: האם המשתמש המחובר רשאי לקבל תוכן ולסמן (מנהל, או הצהרה נוכחית).
 * לנתיבי API ולפעולות שרת, שמחזירים 403 במקום להפנות. טבלה חסרה: מאפשר ורושם שגיאה, כמו requireParticipant.
 */
export async function hasParticipantAccess(user: CurrentUser): Promise<boolean> {
  if (isAdminUsername(user.username, getConfig().env.ADMIN_USERNAMES)) return true;
  try {
    return await hasCurrentDeclaration(getDb(), user.userId);
  } catch (e) {
    // טבלת ההצהרות חסרה (מיגרציה שלא הוחלה): לא מפילים את האפליקציה למשתתפים. נרשם כשגיאה כדי שיתוקן.
    if (!isMissingRelation(e)) throw e;
    logger.error("health gate: health_declarations table missing, letting user through; run migrations", { userId: user.userId });
    return true;
  }
}

/** שגיאת Postgres 42P01 (relation does not exist), גם כשהיא עטופה ב־cause של drizzle. */
export function isMissingRelation(e: unknown): boolean {
  for (let cur: unknown = e, i = 0; cur && i < 5; i++) {
    if (typeof cur === "object" && (cur as { code?: unknown }).code === "42P01") return true;
    cur = typeof cur === "object" ? (cur as { cause?: unknown }).cause : undefined;
  }
  return false;
}
