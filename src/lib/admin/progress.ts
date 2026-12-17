import "server-only";
import { sql } from "drizzle-orm";
import type { Db } from "@/db";
import { COMPLETION_ACTIONS } from "@/db/schema";
import { rowsOf } from "@/lib/auth/sql";
import type { Completion, HabitCheckCount, ProgressUser } from "./progress-model";

/**
 * קריאה בלבד, לדף /admin/progress: כל המשתמשים, כל הסימונים וספירת "ההרגלים שלי" לפי יום. אין כתיבה ואין שינוי במסד.
 * הכמויות קטנות (עשרות משתמשים, 14 ימים), ולכן שלוש שאילתות פשוטות בלי עימוד.
 */

const toDate = (v: unknown): Date | null => (v === null || v === undefined ? null : new Date(v as string));

export async function loadProgressData(
  db: Pick<Db, "execute">,
): Promise<{ users: ProgressUser[]; completions: Completion[]; habitChecks: HabitCheckCount[] }> {
  const [u, c, h] = await Promise.all([
    db.execute(
      sql`select u.id, u.username, u.display_name, u.email, u.phone,
                 (u.password_hash is not null or u.activated_at is not null) as activated,
                 (u.disabled_at is not null) as disabled,
                 u.whatsapp_reminders,
                 to_char(u.start_date, 'YYYY-MM-DD') as start_date,
                 exists (select 1 from health_declarations d where d.user_id = u.id) as health,
                 exists (select 1 from push_subscriptions p where p.user_id = u.id) as push,
                 greatest(
                   (select max(c.completed_at) from action_completions c where c.user_id = u.id),
                   (select max(s.last_seen_at) from sessions s where s.user_id = u.id)
                 ) as last_activity
            from users u
           order by u.created_at, u.id`,
    ),
    db.execute(sql`select user_id, day::int as day, action, completed_at from action_completions`),
    db.execute(sql`select user_id, day::int as day, count(*)::int as n from habit_checks group by user_id, day`),
  ]);

  const users = rowsOf<{
    id: string;
    username: string;
    display_name: string;
    email: string | null;
    phone: string | null;
    activated: boolean;
    disabled: boolean;
    whatsapp_reminders: boolean;
    start_date: string | null;
    health: boolean;
    push: boolean;
    last_activity: unknown;
  }>(u).map((r) => ({
    id: r.id,
    username: r.username,
    displayName: r.display_name,
    email: r.email,
    phone: r.phone,
    activated: r.activated === true,
    disabled: r.disabled === true,
    whatsappReminders: r.whatsapp_reminders === true,
    startDate: r.start_date,
    health: r.health === true,
    push: r.push === true,
    lastActivity: toDate(r.last_activity),
  }));

  const actions = COMPLETION_ACTIONS as readonly string[];
  const completions = rowsOf<{ user_id: string; day: number; action: string; completed_at: unknown }>(c)
    .filter((r) => actions.includes(r.action))
    .map((r) => ({
      userId: r.user_id,
      day: Number(r.day),
      action: r.action as Completion["action"],
      completedAt: new Date(r.completed_at as string),
    }));

  const habitChecks = rowsOf<{ user_id: string; day: number; n: number }>(h).map((r) => ({
    userId: r.user_id,
    day: Number(r.day),
    n: Number(r.n),
  }));

  return { users, completions, habitChecks };
}
