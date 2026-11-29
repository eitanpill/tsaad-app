import "server-only";
import { eq } from "drizzle-orm";
import { healthDeclarations } from "@/db/schema";
import type { Db } from "@/db";
import { HEALTH_DECLARATION_VERSION, type HealthStatus } from "./model";

/** האם המשתמש אישר את הגרסה הנוכחית של הצהרת הבריאות. */
export async function hasCurrentDeclaration(
  db: Pick<Db, "select">,
  userId: string,
): Promise<boolean> {
  const rows = await db
    .select({ version: healthDeclarations.version })
    .from(healthDeclarations)
    .where(eq(healthDeclarations.userId, userId))
    .limit(1);
  return rows.length > 0 && rows[0].version === HEALTH_DECLARATION_VERSION;
}

/** האם יש למשתמש הצהרה כלשהי (גם של גרסה קודמת). בלי שורה = זו הכניסה הראשונה לאפליקציה. */
export async function hasAnyDeclaration(
  db: Pick<Db, "select">,
  userId: string,
): Promise<boolean> {
  const rows = await db
    .select({ version: healthDeclarations.version })
    .from(healthDeclarations)
    .where(eq(healthDeclarations.userId, userId))
    .limit(1);
  return rows.length > 0;
}

/** שמירת ההצהרה (גרסה נוכחית, עכשיו). שורה אחת למשתמש: אישור חוזר דורס. userId תמיד מהסשן. */
export async function saveDeclaration(
  db: Pick<Db, "insert">,
  userId: string,
  status: HealthStatus,
): Promise<void> {
  const acceptedAt = new Date();
  await db
    .insert(healthDeclarations)
    .values({ userId, version: HEALTH_DECLARATION_VERSION, status, acceptedAt })
    .onConflictDoUpdate({
      target: healthDeclarations.userId,
      set: { version: HEALTH_DECLARATION_VERSION, status, acceptedAt },
    });
}
