import "server-only";
import { sql } from "drizzle-orm";
import type { Db } from "@/db";
import { newToken, sha256Hex } from "./crypto";
import { rowsOf } from "./sql";

export type TokenPurpose = "activate" | "reset";

export type IssuedToken = { token: string; expiresAt: Date };

/**
 * מנפיק אסימון חד־פעמי למשתמש. רק ה־hash נשמר.
 * קישורים קודמים שלא נוצלו נשארים תקפים עד שפג תוקפם: מי שביקש קישור כמה פעמים (או קיבל גם מייל וגם קישור מהבעלים)
 * יכול ללחוץ על כל אחד מהם. ברגע שאחד מהם מנוצל, completePasswordSetup מוחק את כל השאר.
 * רק אסימונים שפג תוקפם נמחקים כאן (ניקיון).
 * התוקף מחושב בשעון המסד (now() + ttl), כדי שבדיקת התפוגה תשתמש באותו שעון.
 */
export async function issueToken(
  db: Db,
  args: { userId: string; purpose: TokenPurpose; ttlMinutes: number },
): Promise<IssuedToken> {
  return db.transaction((tx) => issueTokenIn(tx, args));
}

/**
 * אותה הנפקה, בתוך טרנזקציה קיימת של הקורא (למשל יצירת משתמש והנפקת קישור באותה טרנזקציה).
 * הנעילה על שורת המשתמש נמשכת עד סוף הטרנזקציה של הקורא.
 */
export async function issueTokenIn(
  tx: Pick<Db, "execute">,
  args: { userId: string; purpose: TokenPurpose; ttlMinutes: number },
): Promise<IssuedToken> {
  if (!Number.isInteger(args.ttlMinutes) || args.ttlMinutes <= 0) {
    throw new Error("ttlMinutes must be a positive integer");
  }
  const token = newToken();
  const tokenHash = sha256Hex(token);
  // נעילת שורת המשתמש: שתי הנפקות במקביל מתבצעות בזו אחר זו.
  await tx.execute(sql`select 1 from users where id = ${args.userId} for update`);
  await tx.execute(
    sql`delete from activation_tokens
        where user_id = ${args.userId} and used_at is null and expires_at <= now()`,
  );
  const res = await tx.execute(
    sql`insert into activation_tokens (user_id, token_hash, purpose, expires_at)
        values (${args.userId}, ${tokenHash}, ${args.purpose},
                now() + make_interval(mins => ${args.ttlMinutes}))
        returning expires_at`,
  );
  const expiresAt = rowsOf<{ expires_at: Date | string }>(res)[0].expires_at;
  return { token, expiresAt: new Date(expiresAt) };
}

export type ConsumedToken = { tokenId: string; userId: string; purpose: TokenPurpose };

/**
 * מנצל אסימון בפקודת SQL אחת: used_at IS NULL AND expires_at > now().
 * בשתי קריאות במקביל בדיוק אחת מצליחה. אפשר להעביר tx בתוך טרנזקציה.
 */
export async function consumeToken(
  db: Pick<Db, "execute">,
  token: string,
  purposes: readonly TokenPurpose[] = ["activate", "reset"],
): Promise<ConsumedToken | null> {
  if (!token || token.length > 200) return null;
  const res = await db.execute(
    sql`update activation_tokens
        set used_at = now()
        where token_hash = ${sha256Hex(token)}
          and used_at is null
          and expires_at > now()
          and purpose = any(${purposesArray(purposes)})
        returning id as "tokenId", user_id as "userId", purpose`,
  );
  return rowsOf<ConsumedToken>(res)[0] ?? null;
}

function purposesArray(purposes: readonly TokenPurpose[]) {
  return sql`array[${sql.join(
    purposes.map((p) => sql`${p}`),
    sql`, `,
  )}]::text[]`;
}

export type PeekedToken = {
  userId: string;
  username: string;
  displayName: string;
  purpose: TokenPurpose;
};

/**
 * קישור שכבר נוצל (הסיסמה נבחרה דרכו): מחזיר את שם המשתמש, כדי שהדף יציע להתחבר במקום "הקישור לא תקף".
 * אנשים שומרים את קישור ההפעלה ולוחצים עליו שוב כדי להיכנס לאפליקציה. האסימון אקראי (256 ביט), ולכן הצגת שם המשתמש
 * למי שמחזיק בו לא חושפת יותר ממה שהמייל עצמו כבר חשף.
 */
export async function usedTokenUsername(db: Pick<Db, "execute">, token: string): Promise<string | null> {
  if (!token || token.length > 200) return null;
  const res = await db.execute(
    sql`select u.username
        from activation_tokens t join users u on u.id = t.user_id
        where t.token_hash = ${sha256Hex(token)}
          and t.used_at is not null and u.disabled_at is null and u.password_hash is not null`,
  );
  return rowsOf<{ username: string }>(res)[0]?.username ?? null;
}

/** בדיקה בלי ניצול (להצגת הטופס). כניסה לדף לא שורפת את הקישור. */
export async function peekToken(db: Pick<Db, "execute">, token: string): Promise<PeekedToken | null> {
  if (!token || token.length > 200) return null;
  const res = await db.execute(
    sql`select t.user_id as "userId", u.username, u.display_name as "displayName", t.purpose
        from activation_tokens t join users u on u.id = t.user_id
        where t.token_hash = ${sha256Hex(token)}
          and t.used_at is null and t.expires_at > now() and u.disabled_at is null`,
  );
  return rowsOf<PeekedToken>(res)[0] ?? null;
}
