import "server-only";
import { sql } from "drizzle-orm";
import type { Db } from "@/db";
import { LIVE, REMINDERS } from "@/config/constants";
import type { AppConfig } from "@/config";
import { rowsOf } from "@/lib/auth/sql";
import { dayDate, dayStatusAt, isDayUnlocked, makeSchedule } from "@/lib/days";
import { inCohort, listCohortStarts, mergeCohortRuns, openCohortStart, type CohortFilter } from "@/lib/cohort";
import { liveInputsFor } from "@/lib/live/config";
import { localDate, localMinutes } from "@/lib/time/zone";
import { logger, type Logger } from "@/lib/logger";
import { getGhlConfig, type GhlConfig } from "@/lib/ghl/config";
import { queueGhlReminders, type GhlReminderResult } from "@/lib/ghl/reminders";
import { buildReminderMessage } from "./message";
import type { PushSender } from "./sender";

export type ReminderSkip =
  | "no_start_date"
  | "no_active_day"
  | "day_not_opened_today"
  | "too_early"
  | "no_vapid"
  | "live_day";

export type ReminderRunResult = {
  /** dry: REMINDERS_ENABLED כבוי; live: שליחה אמיתית. */
  mode: "dry" | "live" | "skipped";
  skipped?: ReminderSkip;
  day?: number;
  claimed: number;
  sent: number;
  failed: number;
  removedSubscriptions: number;
  /** תזכורת ווטסאפ דרך GHL; מופיע רק כש־GHL_REMINDER_MODE אינו off. */
  ghl?: GhlReminderResult;
};

const idList = (ids: string[]) => sql.join(ids.map((i) => sql`${i}`), sql`, `);

/**
 * שולח את ה־payload לכל המנויים (עד maxSubscriptionsPerUser, החדשים ביותר) של המשתמשים שנתפסו, ומעדכן את שורת
 * ה־reminder_log שלהם (channel) מ־pending ל־sent/failed. משותף לתזכורת היומית ולתזכורת הלייב.
 */
export async function sendPushBatch(args: {
  db: Db;
  sender: PushSender;
  claimed: string[];
  payload: string;
  date: string;
  channel: "push" | "live_push" | "evening_push";
}): Promise<{ sent: number; failed: number; removedSubscriptions: number }> {
  const { db, sender, claimed, payload, date, channel } = args;
  const out = { sent: 0, failed: 0, removedSubscriptions: 0 };
  // המנויים החדשים ביותר בלבד, עד maxSubscriptionsPerUser לכל משתמש.
  const subs = rowsOf<{ user_id: string; endpoint: string; p256dh: string; auth: string }>(
    await db.execute(
      sql`select user_id, endpoint, p256dh, auth from (
            select user_id, endpoint, p256dh, auth,
                   row_number() over (partition by user_id order by created_at desc, id) as rn
              from push_subscriptions
             where user_id in (${idList(claimed)})
          ) s where rn <= ${REMINDERS.maxSubscriptionsPerUser}`,
    ),
  );
  const byUser = new Map<string, typeof subs>();
  for (const s of subs) byUser.set(s.user_id, [...(byUser.get(s.user_id) ?? []), s]);

  const sendForUser = async (userId: string) => {
    let anyOk = false;
    for (const sub of byUser.get(userId) ?? []) {
      const attempt = async () => {
        try {
          return await sender.send({ endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth }, payload);
        } catch {
          return { ok: false as const, gone: false };
        }
      };
      let r = await attempt();
      // כשל זמני (לא "המנוי בוטל"): ניסיון חוזר אחד מיד, באותה ריצה (ג7)
      if (!r.ok && !r.gone) r = await attempt();
      if (r.ok) anyOk = true;
      else if (r.gone) {
        await db.execute(sql`delete from push_subscriptions where endpoint = ${sub.endpoint} and user_id = ${userId}`);
        out.removedSubscriptions++;
      }
    }
    await db.execute(
      sql`update reminder_log set status = ${anyOk ? "sent" : "failed"}
          where user_id = ${userId} and date = ${date}::date and channel = ${channel} and status = 'pending'`,
    );
    if (anyOk) out.sent++;
    else out.failed++;
  };

  for (let i = 0; i < claimed.length; i += REMINDERS.sendConcurrency) {
    await Promise.all(claimed.slice(i, i + REMINDERS.sendConcurrency).map(sendForUser));
  }
  return out;
}

/**
 * תזכורת אחת למשתמש לתאריך מקומי, בריצה הראשונה בשעה שהוא בחר (users.reminder_time) או אחריה, ולפני ה־cutoff שלו
 * (שעת הבחירה + REMINDERS.retryWindowMinutes, עד 23:59). השעה אחת לשני הערוצים (התראה וווטסאפ).
 * ה־cron רץ כל 15 דקות; כל ריצה תופסת רק את מי שהשעה שלו הגיעה ועוד אין לו שורה ל־reminder_log של היום.
 * מי ששינה שעה אחרי שהתזכורת של היום כבר נרשמה לא מקבל עוד אחת באותו יום (השורה היא המנעול).
 *
 * הגנה מכפילות: קודם נכנסת שורה ל־reminder_log (ON CONFLICT DO NOTHING על (user, date, channel)),
 * ורק מי ש"זכה" בשורה שולח. ריצות מקבילות לא יכולות לשלוח פעמיים. אם התהליך קורס אחרי
 * הכניסה ולפני השליחה, השורה נשארת pending והמשתמש לא יקבל תזכורת באותו יום (עדיף על כפל).
 *
 * התפיסה בסבבים של REMINDERS.claimBatchSize, ואחרי REMINDERS.runBudgetMs לא נפתח סבב חדש:
 * כך ריצה שנחתכת (timeout של הפונקציה) משאירה pending רק סבב אחד, ולא את כל המשתמשים,
 * והשאר נתפסים בריצה הבאה. לכל משתמש נשלח לעד REMINDERS.maxSubscriptionsPerUser מנויים.
 *
 * dry (REMINDERS_ENABLED כבוי): נכתבות שורות dry_run ולא נקרא ה־sender בכלל.
 * שימו לב: שורת dry_run תופסת את היום, ולכן הדלקת הדגל באמצע יום לא תשלח עד מחר.
 */
/** לייב שמתחיל לפני השעה הזו נחשב "לייב של בוקר". */
const MORNING_LIVE_BEFORE = "12:00";

/** יום לייב (LIVE.sessionDays) שהוגדרה לו ב־LIVE_TIME_DAYn שעה לפני 12:00. */
export function hasMorningLive(day: number, config: Pick<AppConfig, "env">, cohortStart?: string): boolean {
  if (!(LIVE.sessionDays as readonly number[]).includes(day)) return false;
  // שעת הלייב של המחזור (LIVE_TIME_DAYn_YYYYMMDD, אחרת הכללית).
  const time = liveInputsFor(config.env, cohortStart)[day as 0 | 7 | 14].time;
  return !!time && time < MORNING_LIVE_BEFORE;
}

type RunRemindersArgs = {
  db: Db;
  config: AppConfig;
  sender: PushSender;
  now?: Date;
  log?: Logger;
  /** לבדיקות; ברירת מחדל REMINDERS.claimBatchSize / runBudgetMs. */
  claimBatchSize?: number;
  runBudgetMs?: number;
  /** ברירת מחדל: מהתצורה. */
  ghlConfig?: GhlConfig;
};

/**
 * מריץ את התזכורת היומית לכל מחזור בנפרד: לכל תאריך התחלה (המחזור הפתוח START_DATE ואלה שיש בהם משתתפים, ראו listCohortStarts)
 * נבנה לוח משלו, היום וה־date המקומי נגזרים ממנו, והתפיסה מוגבלת למשתתפיו (users.start_date, ואם אין: START_DATE).
 * משתתף שייך למחזור אחד בלבד, ומפתח ה־reminder_log (user, date, channel) כולל אותו, ולכן אין שליחה כפולה בין מחזורים.
 */
export async function runReminders(args: RunRemindersArgs): Promise<ReminderRunResult> {
  const open = openCohortStart(args.config.startDate);
  const starts = await listCohortStarts(args.db, open);
  if (starts.length === 0) {
    return { mode: "skipped", claimed: 0, sent: 0, failed: 0, removedSubscriptions: 0, skipped: "no_start_date" };
  }
  const runs: Array<{ start: string; result: ReminderRunResult }> = [];
  for (const start of starts) runs.push({ start, result: await runCohortReminders(args, { start, open }) });
  return mergeCohortRuns(runs);
}

async function runCohortReminders(args: RunRemindersArgs, cohort: CohortFilter): Promise<ReminderRunResult> {
  const { db, config, sender } = args;
  const log = args.log ?? logger;
  const now = args.now ?? new Date();
  const base: ReminderRunResult = {
    mode: "skipped",
    claimed: 0,
    sent: 0,
    failed: 0,
    removedSubscriptions: 0,
  };
  const skip = (reason: ReminderSkip, day?: number): ReminderRunResult => ({ ...base, skipped: reason, day });

  const schedule = makeSchedule(cohort.start, {
    timeZone: config.timeZone,
    unlockTime: config.unlockTime,
  });
  const status = dayStatusAt(now, schedule);
  if (status.phase !== "active") return skip("no_active_day");
  const day = status.day;
  if (!isDayUnlocked(day, now, schedule)) return skip("no_active_day", day);
  // ההודעה אומרת "יום N נפתח": רק אם היום הזה נפתח בתאריך המקומי של היום.
  if (dayDate(day, schedule) !== localDate(now, config.timeZone)) return skip("day_not_opened_today", day);
  // ביום שיש בו לייב בבוקר (7, 14) תזכורת הלייב יוצאת כשעה לפני המפגש ומחליפה את תזכורת הבוקר.
  // לייב בערב, או בלי שעה מוגדרת (אז אין תזכורת לייב): תזכורת הבוקר נשארת.
  if (hasMorningLive(day, config, cohort.start)) return skip("live_day", day);

  // לפני הבחירה המוקדמת ביותר (05:30) אף משתמש לא יכול להיות "בזמן": לא נוגעים ב־DB.
  const nowMinutes = localMinutes(now, config.timeZone);
  if (nowMinutes < REMINDERS.timeMinMinutes) return skip("too_early", day);
  const date = localDate(now, config.timeZone);

  // ערוץ ה־GHL (ווטסאפ) בלתי תלוי בהתראות הדפדפן (VAPID, מנויים): רץ קודם, ואחריו הלוגיקה הקיימת.
  const ghl = await queueGhlReminders({
    db,
    cfg: args.ghlConfig ?? getGhlConfig(config.env),
    day,
    date,
    nowMinutes,
    log,
    claimBatchSize: args.claimBatchSize,
    runBudgetMs: args.runBudgetMs,
    cohort,
  });
  const withGhl = <T extends ReminderRunResult>(r: T): T => (ghl ? { ...r, ghl } : r);

  const enabled = config.env.REMINDERS_ENABLED === true;
  if (enabled && sender.dryRun) {
    // הדגל דלוק אבל אין מפתחות VAPID: לא תופסים את היום, כדי שלא יאבדו תזכורות.
    log.warn("reminders enabled but push sender is not configured; nothing done");
    return withGhl(skip("no_vapid", day));
  }
  const live = enabled;
  const initial = live ? "pending" : "dry_run";

  const result: ReminderRunResult = { ...base, mode: live ? "live" : "dry", day };
  const message = buildReminderMessage(day);
  const payload = JSON.stringify(message);
  const batchSize = args.claimBatchSize ?? REMINDERS.claimBatchSize;
  const budgetMs = args.runBudgetMs ?? REMINDERS.runBudgetMs;
  const startedAt = Date.now();

  /**
   * תופס עד batchSize משתמשים שהגיעה שעתם ועוד אין להם שורה לתאריך הזה: reminder_time <= עכשיו
   * ועכשיו < min(reminder_time + חלון, 23:59) (אותו כלל כמו reminderDueForUser). not exists לפני ה־limit,
   * כדי שמשתמשים שכבר טופלו לא "יבזבזו" מקום בסבב; on conflict נשאר המנעול האמיתי מול
   * ריצה מקבילה.
   */
  const claimBatch = async () =>
    rowsOf<{ user_id: string }>(
      await db.execute(
        sql`insert into reminder_log (user_id, date, channel, status)
            select u.id, ${date}::date, 'push', ${initial}
              from users u
             where u.password_hash is not null and u.activated_at is not null and u.disabled_at is null
               and ${inCohort(sql`u.start_date`, cohort)}
               and u.reminder_time <= ${nowMinutes}::int
               and ${nowMinutes}::int < least(u.reminder_time + ${REMINDERS.retryWindowMinutes}::int, ${REMINDERS.latestCutoffMinutes}::int)
               and exists (select 1 from push_subscriptions p where p.user_id = u.id)
               and not exists (select 1 from reminder_log r where r.user_id = u.id and r.date = ${date}::date and r.channel = 'push')
             order by u.id
             limit ${batchSize}
            on conflict (user_id, date, channel) do nothing
            returning user_id`,
      ),
    ).map((r) => r.user_id);

  const sendBatch = async (claimed: string[]) => {
    const r = await sendPushBatch({ db, sender, claimed, payload, date, channel: "push" });
    result.sent += r.sent;
    result.failed += r.failed;
    result.removedSubscriptions += r.removedSubscriptions;
  };

  // סבבים עד שאין עוד משתמשים או שנגמר התקציב; השאר ייתפסו בריצה הבאה (לפני ה־cutoff).
  for (;;) {
    const claimed = await claimBatch();
    result.claimed += claimed.length;
    if (claimed.length === 0) break;
    if (live) await sendBatch(claimed);
    if (claimed.length < batchSize || Date.now() - startedAt >= budgetMs) break;
  }
  log.info("reminders run", { ...result });
  return withGhl(result);
}
