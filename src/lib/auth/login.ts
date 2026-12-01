import "server-only";
import { sql } from "drizzle-orm";
import type { Db } from "@/db";
import { logger, type Logger } from "@/lib/logger";
import { RATE_LIMITS } from "./config";
import { hmacHex } from "./crypto";
import { classifyIdentifier } from "./identifier";
import { PASSWORD_POLICY } from "./policy";
import { verifyAgainstDummy, verifyPassword } from "./password";
import { clearAttempts, rateLimitKeys, registerAttempt, type RateLimitKeys } from "./rate-limit";
import { rowsOf } from "./sql";

/** מגבלת החשבון: אותה מכסה כמו למזהה, בלי מגבלת IP (ה־IP כבר נספר במפתח המזהה). */
const USER_LIMIT = {
  windowSeconds: RATE_LIMITS.login.windowSeconds,
  perIdentifier: RATE_LIMITS.login.perIdentifier,
  perIdentifierAllIps: RATE_LIMITS.login.perIdentifierAllIps,
  perIp: Number.POSITIVE_INFINITY,
};

export type LoginResult =
  | { ok: true; userId: string }
  | { ok: false; reason: "invalid" | "rate_limited"; retryAfterSeconds?: number };

export const USERNAME_MAX_LENGTH = 254;

type Candidate = { id: string; username: string; password_hash: string | null; disabled_at: Date | string | null };

/**
 * אימות שם משתמש, טלפון או מייל, וסיסמה. כל הכשלים (לא קיים, לא מופעל, סיסמה שגויה, קלט לא תקין,
 * וגם התאמה דו־משמעית) מחזירים את אותה תשובה "invalid". בלי חשבון שמיש נבדקת סיסמת דמה.
 * רק חשבונות עם סיסמה ולא מושבתים נחשבים; הסיסמה נבדקת מול כל אחד מהם. כמה חשבונות שהסיסמה מתאימה לכולם:
 * שם משתמש מדויק קובע, ואחרת נדחה (נרשם ביומן, בלי הערך).
 * הגבלת הקצב נרשמת לפני האימות, פעמיים: לפי המזהה המנורמל (כל כתיב של אותו טלפון נספר יחד), ולפי החשבון
 * שנמצא (כדי שמייל, טלפון ושם משתמש של אותו חשבון לא יכפילו את המכסה). כשה־IP ידוע, המכסה הקטנה נספרת לכל IP
 * בנפרד ויש תקרה גבוהה לכל ה־IP יחד (RATE_LIMITS.login), כדי שזר לא ינעל משתתפת. הכל מתנקה בהצלחה.
 */
export async function authenticate(
  db: Db,
  args: { identifier: string; password: string; secret: string; ip?: string | null; log?: Logger },
): Promise<LoginResult> {
  const log = args.log ?? logger;
  const id = classifyIdentifier(args.identifier);
  const keys = rateLimitKeys(args.secret, id.normalized, args.ip);

  const limit = await registerAttempt(db, "login", keys);
  if (!limit.allowed) {
    return { ok: false, reason: "rate_limited", retryAfterSeconds: limit.retryAfterSeconds };
  }

  const tooLong =
    args.identifier.trim().length > USERNAME_MAX_LENGTH || [...args.password].length > PASSWORD_POLICY.maxLength;
  const nameKey = id.kind === "phone" ? id.raw : id.normalized;
  let candidates: Candidate[] = [];
  if (!tooLong && id.normalized) {
    const byEmail = id.kind === "email" ? sql` or lower(email) = ${id.normalized}` : sql``;
    const byPhone = id.kind === "phone" ? sql` or phone = ${id.normalized}` : sql``;
    // שם משתמש מורכב מספרות (למשל 0521234567) נתפס גם כטלפון: מחפשים לפי שניהם.
    const res = await db.execute(
      sql`select id, username, password_hash, disabled_at from users where username = ${nameKey}${byEmail}${byPhone}
          order by (username = ${nameKey}) desc limit 5`,
    );
    candidates = rowsOf<Candidate>(res);
  }
  // רק חשבונות שאפשר להיכנס אליהם (יש סיסמה ולא מושבתים) נחשבים: חשבון כפול שלא הופעל לא חוסם את הכניסה במייל או בטלפון.
  const usable = candidates.filter((c) => c.password_hash && !c.disabled_at);

  const userKeys: RateLimitKeys = {
    identifierHash: hmacHex(args.secret, "rl-user", usable.length === 1 ? usable[0].id : `none:${id.normalized}`),
    ipHash: keys.ipHash,
  };
  const userLimit = await registerAttempt(db, "login", userKeys, USER_LIMIT);
  if (!userLimit.allowed) {
    return { ok: false, reason: "rate_limited", retryAfterSeconds: userLimit.retryAfterSeconds };
  }

  // הסיסמה נבדקת מול כל חשבון שמתאים למזהה. כמה התאמות: שם משתמש מדויק קובע (הוא ייחודי);
  // אחרת המקרה דו־משמעי ונדחה. כך שם משתמש שזהה לטלפון של מישהו אחר לא חוסם את הכניסה שלו בטלפון.
  let matched: Candidate[] = [];
  if (tooLong || usable.length === 0) {
    await verifyAgainstDummy(args.password);
  } else {
    for (const c of usable) if (await verifyPassword(c.password_hash as string, args.password)) matched.push(c);
  }
  if (matched.length > 1) {
    const exact = matched.filter((c) => c.username === nameKey);
    if (exact.length !== 1) {
      log.warn("login: password matches more than one account for this identifier; refused", { kind: id.kind, matches: matched.length });
    }
    matched = exact.length === 1 ? exact : [];
  }
  const user = matched[0];
  const ok = Boolean(user);

  if (!ok || !user) return { ok: false, reason: "invalid" };
  await clearAttempts(db, "login", keys);
  await clearAttempts(db, "login", { identifierHash: hmacHex(args.secret, "rl-user", user.id), ipHash: null });
  return { ok: true, userId: user.id };
}

/**
 * אחרי שקישור חד־פעמי הוכיח בעלות: מנקה את מנעולי הכניסה של החשבון, לפי שם המשתמש, המייל והטלפון
 * שלו ולפי החשבון עצמו, כדי שהכניסה הבאה עם הסיסמה החדשה תעבוד בכל אחת מהדרכים.
 */
export async function clearLoginLimitsForUser(db: Db, userId: string, secret: string): Promise<void> {
  const row = rowsOf<{ username: string; email: string | null; phone: string | null }>(
    await db.execute(sql`select username, email, phone from users where id = ${userId}`),
  )[0];
  if (!row) return;
  const identifiers = [row.username, row.email, row.phone].filter((v): v is string => !!v);
  for (const raw of identifiers) {
    await clearAttempts(db, "login", rateLimitKeys(secret, classifyIdentifier(raw).normalized, null));
  }
  await clearAttempts(db, "login", { identifierHash: hmacHex(secret, "rl-user", userId), ipHash: null });
}
