import "server-only";
import { sql, type SQL } from "drizzle-orm";
import type { Db } from "@/db";
import { rowsOf } from "@/lib/auth/sql";
import { isIsoDate } from "@/lib/days/cohort";

/**
 * מחזור לצורך תנאי SQL: start = תאריך התחלה של המחזור; open = START_DATE מהסביבה (למי שאין לו תאריך משלו, null).
 * "משתמש במחזור" = coalesce(users.start_date, open) = start.
 */
export type CohortFilter = { start: string; open: string | undefined };

/** התנאי של משתמש במחזור. col הוא העמודה (למשל sql`u.start_date`). */
export function inCohort(col: SQL, f: CohortFilter): SQL {
  return sql`coalesce(${col}, ${f.open ?? null}::date) = ${f.start}::date`;
}

/** START_DATE מהסביבה כשהוא תקין, אחרת undefined (ערך שבור לא מפיל את ה־cron). */
export function openCohortStart(raw: string | undefined): string | undefined {
  return isIsoDate(raw) ? raw : undefined;
}

/**
 * כל המחזורים שה־cron צריך לטפל בהם: המחזור הפתוח (START_DATE, אם יש) ראשון, ואחריו תאריכי התחלה אחרים שיש בהם משתתפים, מהישן לחדש.
 * בלי START_DATE ובלי משתמשים עם תאריך: רשימה ריקה.
 */
export async function listCohortStarts(db: Pick<Db, "execute">, openStart: string | undefined): Promise<string[]> {
  const rows = rowsOf<{ start_date: string }>(
    await db.execute(sql`select distinct to_char(start_date, 'YYYY-MM-DD') as start_date from users where start_date is not null order by 1`),
  );
  const out: string[] = openStart ? [openStart] : [];
  for (const r of rows) if (!out.includes(r.start_date)) out.push(r.start_date);
  return out;
}

/**
 * מריץ את fn לכל מחזור ברצף ומאחד (mergeCohortRuns). תקלה במחזור אחד לא מדלגת על המחזורים שאחריו (המחזור הפתוח רץ ראשון,
 * ותקלה בו לא תעצור את התזכורות של מחזור פעיל); אחרי שכולם רצו, התקלה הראשונה נזרקת, כדי שה־cron ידווח עליה כמו קודם.
 */
export async function runPerCohort<R extends RunLike>(
  starts: readonly string[],
  open: string | undefined,
  fn: (cohort: CohortFilter) => Promise<R>,
): Promise<R> {
  const runs: Array<{ start: string; result: R }> = [];
  let failure: { error: unknown } | null = null;
  for (const start of starts) {
    try {
      runs.push({ start, result: await fn({ start, open }) });
    } catch (error) {
      failure ??= { error };
    }
  }
  if (failure) throw failure.error;
  return mergeCohortRuns(runs);
}

type RunLike = {
  mode: "dry" | "live" | "skipped";
  skipped?: string;
  day?: number;
  claimed: number;
  sent: number;
  failed: number;
  removedSubscriptions: number;
  ghl?: { mode: "dry" | "live"; claimed: number };
};

/**
 * מאחד תוצאות של ריצות לפי מחזור לתוצאה אחת. כולן דולגו: תוצאת הראשונה (המחזור הפתוח). אחרת: סכום הספירות של מי שרץ (ותור ה־GHL של כולם),
 * והיום/המצב של הראשון שרץ. byCohort (ספירות בלבד, בלי פרטים אישיים) מופיע רק כשיותר ממחזור אחד רץ בפועל,
 * כך שבמחזור יחיד הפלט זהה למה שהיה לפני כן.
 */
export function mergeCohortRuns<R extends RunLike>(runs: Array<{ start: string; result: R }>): R {
  const ran = runs.filter((r) => r.result.mode !== "skipped");
  if (ran.length === 0) return (runs.find((r) => r.result.ghl) ?? runs[0]).result;
  const first = ran[0].result;
  const out: R = { ...first, claimed: 0, sent: 0, failed: 0, removedSubscriptions: 0 };
  let ghlClaimed = 0;
  let ghlMode: "dry" | "live" | undefined;
  for (const { result: r } of ran) {
    out.claimed += r.claimed;
    out.sent += r.sent;
    out.failed += r.failed;
    out.removedSubscriptions += r.removedSubscriptions;
  }
  // תור ה־GHL נספר גם למחזור שדולג אחר כך (למשל no_vapid): הוא כבר נכתב.
  for (const { result: r } of runs) {
    if (r.ghl) {
      ghlClaimed += r.ghl.claimed;
      ghlMode ??= r.ghl.mode;
    }
  }
  if (ghlMode) out.ghl = { mode: ghlMode, claimed: ghlClaimed };
  if (ran.length > 1) {
    (out as R & { byCohort?: unknown }).byCohort = Object.fromEntries(
      ran.map(({ start, result: r }) => [start, { day: r.day, claimed: r.claimed, sent: r.sent, failed: r.failed }]),
    );
  }
  return out;
}
