import "server-only";
import { sql } from "drizzle-orm";
import type { Db } from "@/db";
import { rowsOf } from "@/lib/auth/sql";
import { testAccountIds, type ProgressUser } from "./progress-model";

/**
 * קריאה בלבד, למסך /admin/feedback ולייצוא ה־CSV: כל תשובות המשוב עם פרטי המשתתף/ת, מהחדש לישן.
 * חשבונות בדיקה ומושבתים מזוהים באותו עזר כמו ב־/admin/progress (testAccountIds), מול כל המשתמשים, ומוסתרים כברירת מחדל.
 */
export type FeedbackEntry = {
  userId: string;
  username: string;
  displayName: string;
  email: string | null;
  phone: string | null;
  isTest: boolean;
  bodyFeel: number;
  helped: string[];
  appEase: number | null;
  hard: string | null;
  takeaway: string | null;
  recommend: number | null;
  nextStep: string | null;
  clubInterest: string | null;
  testimonial: string | null;
  testimonialConsent: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export async function loadFeedbackEntries(
  db: Pick<Db, "execute">,
  adminUsernames: string | undefined,
  includeTests: boolean,
): Promise<FeedbackEntry[]> {
  const [u, f] = await Promise.all([
    db.execute(sql`select id, username, display_name, email, phone, (disabled_at is not null) as disabled from users`),
    db.execute(
      sql`select user_id, body_feel::int as body_feel, helped, app_ease::int as app_ease, hard, takeaway,
                 recommend::int as recommend, next_step, club_interest, testimonial, testimonial_consent, created_at, updated_at
            from feedback_responses
           order by updated_at desc, user_id`,
    ),
  ]);
  const users = rowsOf<{
    id: string;
    username: string;
    display_name: string;
    email: string | null;
    phone: string | null;
    disabled: boolean;
  }>(u);
  const byId = new Map(users.map((r) => [r.id, r]));
  const tests = testAccountIds(
    users.map(
      (r): ProgressUser => ({
        id: r.id,
        username: r.username,
        displayName: r.display_name,
        email: r.email,
        phone: r.phone,
        activated: true,
        disabled: r.disabled === true,
        health: true,
        whatsappReminders: false,
        push: false,
        lastActivity: null,
        startDate: null,
      }),
    ),
    adminUsernames,
  );
  const out: FeedbackEntry[] = [];
  for (const r of rowsOf<{
    user_id: string;
    body_feel: number;
    helped: string[] | null;
    app_ease: number | null;
    hard: string | null;
    takeaway: string | null;
    recommend: number | null;
    next_step: string | null;
    club_interest: string | null;
    testimonial: string | null;
    testimonial_consent: boolean;
    created_at: unknown;
    updated_at: unknown;
  }>(f)) {
    const user = byId.get(r.user_id);
    if (!user) continue;
    const isTest = tests.has(r.user_id) || user.disabled === true;
    if (isTest && !includeTests) continue;
    out.push({
      userId: r.user_id,
      username: user.username,
      displayName: user.display_name,
      email: user.email,
      phone: user.phone,
      isTest,
      bodyFeel: Number(r.body_feel),
      helped: r.helped ?? [],
      appEase: r.app_ease === null ? null : Number(r.app_ease),
      hard: r.hard,
      takeaway: r.takeaway,
      recommend: r.recommend === null ? null : Number(r.recommend),
      nextStep: r.next_step,
      clubInterest: r.club_interest,
      testimonial: r.testimonial,
      testimonialConsent: r.testimonial_consent === true,
      createdAt: new Date(r.created_at as string),
      updatedAt: new Date(r.updated_at as string),
    });
  }
  return out;
}
