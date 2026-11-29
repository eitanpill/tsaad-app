"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { POST_LOGIN_PATH, getSessionSecret } from "@/lib/auth/config";
import { requireUser } from "@/lib/auth/dal";
import { OriginError, assertSameOrigin } from "@/lib/auth/origin";
import { hasAnyDeclaration, saveDeclaration } from "@/lib/health/declaration";
import { INTRO_PATH } from "@/content/intro";
import {
  HEALTH_AGREE_FIELD,
  parseHealthForm,
  type HealthFormError,
} from "@/lib/health/model";
import { logger } from "@/lib/logger";
import { toggleRateAllowed } from "@/lib/today/toggle";

export type HealthState = { error?: HealthFormError | "generic" };

/**
 * אישור הצהרת הבריאות: Origin, סשן, ולידציה בשרת (התיבה מסומנת), מגבלת קצב לפי משתמש.
 * userId תמיד מהסשן. נשמרים רק הגרסה ומועד האישור (והערך הקבוע של העמודה status).
 * אחרי שמירה: באישור הראשון (לא הייתה שורה) לסרטון ההסבר (/intro, עם דילוג), ובאישור חוזר (גרסה חדשה) ישר לאפליקציה.
 */
export async function saveHealthAction(
  _prev: HealthState,
  formData: FormData,
): Promise<HealthState> {
  try {
    assertSameOrigin(await headers());
  } catch (e) {
    if (e instanceof OriginError) return { error: "generic" };
    throw e;
  }
  const user = await requireUser();
  const parsed = parseHealthForm({ agree: formData.get(HEALTH_AGREE_FIELD) });
  if (!parsed.ok) return { error: parsed.error };
  let firstTime = false;
  try {
    const db = getDb();
    if (!(await toggleRateAllowed(db, getSessionSecret(), user.userId)))
      return { error: "generic" };
    firstTime = !(await hasAnyDeclaration(db, user.userId));
    await saveDeclaration(db, user.userId, parsed.status);
    logger.info("health declaration saved", { userId: user.userId });
  } catch (e) {
    logger.error("saveHealthAction failed", { error: e });
    return { error: "generic" };
  }
  redirect(firstTime ? INTRO_PATH : POST_LOGIN_PATH);
}
