"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { POST_LOGIN_PATH, getSessionSecret } from "@/lib/auth/config";
import { requireUser } from "@/lib/auth/dal";
import { OriginError, assertSameOrigin } from "@/lib/auth/origin";
import { saveDeclaration } from "@/lib/health/declaration";
import { HEALTH_CONFIRMS, parseHealthForm, type HealthFormError } from "@/lib/health/model";
import { logger } from "@/lib/logger";
import { toggleRateAllowed } from "@/lib/today/toggle";

export type HealthState = { error?: HealthFormError | "generic" };

/**
 * אישור הצהרת הבריאות: Origin, סשן, ולידציה בשרת (אפשרות אחת מהשתיים וכל שלושת האישורים), מגבלת קצב לפי משתמש.
 * userId תמיד מהסשן. נשמרים רק הגרסה, האפשרות ומועד האישור. אחרי שמירה: כניסה לאפליקציה.
 */
export async function saveHealthAction(_prev: HealthState, formData: FormData): Promise<HealthState> {
  try {
    assertSameOrigin(await headers());
  } catch (e) {
    if (e instanceof OriginError) return { error: "generic" };
    throw e;
  }
  const user = await requireUser();
  const confirms: Record<string, unknown> = {};
  for (const c of HEALTH_CONFIRMS) confirms[c] = formData.get(c);
  const parsed = parseHealthForm({ status: formData.get("status"), confirms });
  if (!parsed.ok) return { error: parsed.error };
  try {
    const db = getDb();
    if (!(await toggleRateAllowed(db, getSessionSecret(), user.userId))) return { error: "generic" };
    await saveDeclaration(db, user.userId, parsed.status);
    // בלי האפשרות שנבחרה ביומן: זה מידע רגיש.
    logger.info("health declaration saved", { userId: user.userId });
  } catch (e) {
    logger.error("saveHealthAction failed", { error: e });
    return { error: "generic" };
  }
  redirect(POST_LOGIN_PATH);
}
