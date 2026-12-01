/**
 * מריץ את המיגרציות של המסד כחלק מה־build של פרודקשן ב־Vercel, לפני `next build`.
 *
 * למה: מיזוג ל־feat/tsaad-challenge פורס לפרודקשן אוטומטית. בלי הצעד הזה קוד חדש עלה מול מסד ישן, ומסך שקורא טבלה חדשה נפל
 * ל"משהו לא עבד" (כך קרה עם 0016 ועם 0018). עכשיו המיגרציה רצה לפני שהקוד החדש עולה, ואם היא נכשלת ה־build נכשל
 * והגרסה הקודמת נשארת באוויר.
 *
 * רץ רק כש־VERCEL_ENV=production. ב־preview, בפיתוח מקומי וב־CI לא נוגע בשום מסד.
 * משתמש ב־DATABASE_URL_UNPOOLED אם קיים, אחרת ב־DATABASE_URL (בכתובת pooler של Neon עובר לחיבור הישיר).
 * אותה טבלת מעקב כמו `drizzle-kit migrate` (drizzle.__drizzle_migrations), כך שהרצה ידנית והרצה כאן לא מתנגשות.
 * מדפיס את שם המארח בלבד, אף פעם לא את הכתובת או הסיסמה.
 */
import { readFileSync } from "node:fs";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

/** כתובת pooler של Neon (‎-pooler‎ בשם המארח) מוחלפת בחיבור הישיר: מיגרציות לא אמורות לעבור דרך pgbouncer. */
export function directUrl(url) {
  const u = new URL(url);
  u.hostname = u.hostname.replace(/-pooler(?=\.)/, "");
  return u.toString();
}

export async function main(env = process.env) {
  if (env.VERCEL_ENV !== "production") {
    console.log("migrate: skipped (not a Vercel production build).");
    return 0;
  }
  const raw = env.DATABASE_URL_UNPOOLED || env.DATABASE_URL;
  if (!raw) {
    console.error("migrate: STOP. DATABASE_URL is not set for the production build.");
    return 1;
  }
  let url;
  let host = "?";
  try {
    url = env.DATABASE_URL_UNPOOLED ? raw : directUrl(raw);
    host = new URL(url).hostname;
  } catch {
    console.error("migrate: STOP. DATABASE_URL is not a valid URL.");
    return 1;
  }
  const total = JSON.parse(readFileSync("drizzle/meta/_journal.json", "utf8")).entries.length;
  const pool = new pg.Pool({ connectionString: url, max: 1, connectionTimeoutMillis: 20_000 });
  // חיבור שנסגר באמצע לא יפיל את התהליך עם הדפסת הכתובת.
  pool.on("error", () => undefined);
  try {
    await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
    console.log(`migrate: OK. All ${total} migrations are applied on ${host}.`);
    return 0;
  } catch (e) {
    // רק קוד השגיאה והודעה קצרה: הודעת חיבור מלאה עלולה לכלול את הכתובת.
    const code = e && typeof e === "object" && "code" in e ? String(e.code) : "";
    const msg = e instanceof Error ? e.message.replace(/postgres(ql)?:\/\/\S+/gi, "[url]").slice(0, 300) : "unknown error";
    console.error(`migrate: STOP. Migration failed on ${host}${code ? ` (${code})` : ""}: ${msg}`);
    console.error("migrate: the previous production version stays live. Fix the migration and deploy again.");
    return 1;
  } finally {
    await pool.end().catch(() => undefined);
  }
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  main().then((code) => process.exit(code));
}
