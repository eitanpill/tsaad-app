import "server-only";
import { redirect } from "next/navigation";
import { getConfig } from "@/config";
import { getDb } from "@/db";
import { requireUser, type CurrentUser } from "@/lib/auth/dal";
import { isAdminUsername } from "@/lib/stats/admin";
import { hasCurrentDeclaration } from "./declaration";

export const HEALTH_PATH = "/health";

/**
 * משתתף מחובר שאישר את הצהרת הבריאות הנוכחית. בלי הצהרה: הפניה ל־/health (שלב חובה אחרי ההרשמה).
 * מנהלים (ADMIN_USERNAMES) פטורים, כדי שתצוגה מקדימה וניהול לא ייחסמו.
 */
export async function requireParticipant(): Promise<CurrentUser> {
  const user = await requireUser();
  if (isAdminUsername(user.username, getConfig().env.ADMIN_USERNAMES))
    return user;
  if (!(await hasCurrentDeclaration(getDb(), user.userId)))
    redirect(HEALTH_PATH);
  return user;
}
