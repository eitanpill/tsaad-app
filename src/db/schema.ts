import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * סכימת מסד הנתונים. כל טבלה עם מידע אישי מצביעה ל־users עם ON DELETE CASCADE,
 * כך שמחיקת חשבון מוחקת את כל המידע האישי עליו.
 * אסימונים (הפעלה, התחברות) נשמרים כ־hash בלבד.
 */
const id = () => uuid("id").primaryKey().default(sql`gen_random_uuid()`);
const ts = (name: string) => timestamp(name, { withTimezone: true });
const userRef = (name = "user_id") =>
  uuid(name)
    .notNull()
    .references(() => users.id, { onDelete: "cascade" });

export const users = pgTable(
  "users",
  {
    id: id(),
    /** תמיד באותיות קטנות (נאכף ב־CHECK); ייחודי. */
    username: text("username").notNull().unique(),
    displayName: text("display_name").notNull(),
    /** יכול להיות ריק: נרשמים דרך GHL עם טלפון בלבד. לפחות אחד מהאימייל והטלפון נשמר בהרשמה. */
    email: text("email"),
    phone: text("phone"),
    ghlContactId: text("ghl_contact_id").unique(),
    /** null עד שהמשתתף/ת מפעיל/ה את החשבון דרך קישור חד־פעמי. */
    passwordHash: text("password_hash"),
    createdAt: ts("created_at").notNull().defaultNow(),
    activatedAt: ts("activated_at"),
    /** תזכורת הבוקר בוואטסאפ (דרך GHL). ברירת מחדל: פעילה; המשתתף/ת מכבה במסך התזכורות. */
    whatsappReminders: boolean("whatsapp_reminders").notNull().default(true),
    /** שעת התזכורת היומית (דקות מחצות, שעון ישראל), בצעדים של 30 בין 05:30 ל־21:00. אחת לשני הערוצים (התראה ווטסאפ). ברירת מחדל 07:30. */
    reminderTime: smallint("reminder_time").notNull().default(450),
    /**
     * null = פעיל. מוגדר על ידי בעל האתר (/admin/participants): משתמש מושבת לא נכנס, ההתחברויות שלו נמחקות, ואין לו
     * תזכורות, התראות, סנכרון או קישורים חדשים. הרשמה חוזרת דרך GHL אף פעם לא מנקה אותו.
     */
    disabledAt: ts("disabled_at"),
    /**
     * תאריך תחילת המחזור של המשתתף/ת (יום 1, "YYYY-MM-DD"). נקבע בהרשמה לפי START_DATE של אותו רגע ולא משתנה בהרשמה חוזרת.
     * null (חשבון ללא תאריך) נופל ל־START_DATE מהסביבה. חשבונות שקדמו לעמודה קיבלו 2026-12-07 במיגרציה.
     */
    startDate: date("start_date", { mode: "string" }),
  },
  (t) => [
    check("users_username_lower", sql`${t.username} = lower(${t.username})`),
    check(
      "users_reminder_time_range",
      sql`${t.reminderTime} between 330 and 1260 and ${t.reminderTime} % 30 = 0`,
    ),
    index("users_email_idx").on(sql`lower(${t.email})`),
    /** כניסה לפי טלפון (E.164). לא ייחודי בכוונה: אנשי קשר שונים ב־GHL יכולים לחלוק טלפון או מייל, והרשמה ששולמה לא נחסמת. */
    index("users_phone_idx").on(t.phone),
  ],
);

export const ACTIVATION_PURPOSES = ["activate", "reset"] as const;

export const activationTokens = pgTable(
  "activation_tokens",
  {
    id: id(),
    userId: userRef(),
    tokenHash: text("token_hash").notNull().unique(),
    purpose: text("purpose", { enum: ACTIVATION_PURPOSES }).notNull(),
    expiresAt: ts("expires_at").notNull(),
    usedAt: ts("used_at"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [
    check("activation_tokens_purpose", sql`${t.purpose} in ('activate','reset')`),
    index("activation_tokens_user_idx").on(t.userId),
    index("activation_tokens_expires_idx").on(t.expiresAt),
  ],
);

export const sessions = pgTable(
  "sessions",
  {
    id: id(),
    userId: userRef(),
    tokenHash: text("token_hash").notNull().unique(),
    createdAt: ts("created_at").notNull().defaultNow(),
    expiresAt: ts("expires_at").notNull(),
    lastSeenAt: ts("last_seen_at").notNull().defaultNow(),
  },
  (t) => [
    index("sessions_user_idx").on(t.userId),
    index("sessions_expires_idx").on(t.expiresAt),
  ],
);

export const ATTEMPT_KINDS = ["login", "forgot", "toggle", "push", "webhook", "account"] as const;

/**
 * ניסיונות להגבלת קצב: התחברות כושלת, בקשת "שכחתי סיסמה", סימון פעולה (toggle, לפי משתמש), כשל אימות / חידוש קישור ב־webhook של GHL, או ניסיון מחיקת חשבון (account, לפי משתמש).
 * המזהים הם HMAC (במפתח SESSION_SECRET), לא שם משתמש או IP גולמיים.
 */
export const loginAttempts = pgTable(
  "login_attempts",
  {
    id: id(),
    kind: text("kind", { enum: ATTEMPT_KINDS }).notNull().default("login"),
    identifierHash: text("identifier_hash").notNull(),
    ipHash: text("ip_hash"),
    attemptedAt: ts("attempted_at").notNull().defaultNow(),
  },
  (t) => [
    check("login_attempts_kind", sql`${t.kind} in ('login','forgot','toggle','push','webhook','account')`),
    index("login_attempts_identifier_idx").on(t.kind, t.identifierHash, t.attemptedAt),
    index("login_attempts_ip_idx").on(t.kind, t.ipHash, t.attemptedAt),
  ],
);

/**
 * ספירות מצטברות של לחיצות על כפתורי ההצעות (/go/[offer]): לפי הצעה ולפי יום מקומי. אין כאן אדם, IP, דפדפן או מזהה כלשהו,
 * ולכן אין קישור ל־users והשורות לא נמחקות עם חשבון.
 */
export const OFFER_KEYS = ["challenge", "session", "bundle", "yesodot"] as const;

export const offerClicks = pgTable(
  "offer_clicks",
  {
    offer: text("offer", { enum: OFFER_KEYS }).notNull(),
    /** התאריך המקומי (Asia/Jerusalem). */
    day: date("day", { mode: "string" }).notNull(),
    clicks: integer("clicks").notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.offer, t.day] }),
    check("offer_clicks_offer", sql`${t.offer} in ('challenge','session','bundle','yesodot')`),
    check("offer_clicks_clicks", sql`${t.clicks} >= 0`),
  ],
);

/** מזהי אירועי webhook שכבר טופלו (אידמפוטנטיות). אין כאן מידע אישי. */
export const webhookEvents = pgTable(
  "webhook_events",
  {
    id: id(),
    eventId: text("event_id").notNull().unique(),
    source: text("source").notNull().default("ghl"),
    receivedAt: ts("received_at").notNull().defaultNow(),
  },
  (t) => [index("webhook_events_received_idx").on(t.receivedAt)],
);

export const COMPLETION_ACTIONS = ["habit", "move", "meditate", "live"] as const;

export const actionCompletions = pgTable(
  "action_completions",
  {
    id: id(),
    userId: userRef(),
    day: smallint("day").notNull(),
    action: text("action", { enum: COMPLETION_ACTIONS }).notNull(),
    completedAt: ts("completed_at").notNull().defaultNow(),
  },
  (t) => [
    unique("action_completions_user_day_action").on(t.userId, t.day, t.action),
    check("action_completions_day", sql`${t.day} between 1 and 14`),
    check(
      "action_completions_action",
      sql`${t.action} in ('habit','move','meditate','live')`,
    ),
    // הגנה בשכבת המסד: לייב רק ביום הלייב (7), מדיטציה רק בימים אחרים. תנועה בכל יום: מינואר 2027 התנועה של יום 7 מוקלטת
    // (מחזור דצמבר 2026 לא סימן תנועה ביום 7; הקוד אוכף את המבנה לפי המחזור, ראו lib/days/cup.ts).
    check(
      "action_completions_action_day",
      sql`${t.action} in ('habit','move') or (${t.action} = 'live') = (${t.day} = 7)`,
    ),
    index("action_completions_user_day_idx").on(t.userId, t.day),
  ],
);

/**
 * "ההרגלים שלי": רשימת ההרגלים המצטברת (ביום N מופיעים הרגלים 1..N, מ־days[].habit.title). לכל יום רשימה חדשה, ולכן הסימון הוא
 * לפי (משתמש, יום אתגר, הרגל). כאן נשמרים רק ההרגלים הישנים (habit_day < day): ההרגל החדש של היום הוא שלב "הרגל" הקיים
 * ב־action_completions (מקור אמת יחיד לכוס, ל־12 מתוך 14 ולסנכרון), ולכן אין לו שורה כאן. סימון = insert, ביטול = delete.
 */
export const habitChecks = pgTable(
  "habit_checks",
  {
    id: id(),
    userId: userRef(),
    /** יום האתגר שבו סומן (1..14). */
    day: smallint("day").notNull(),
    /** מספר ההרגל ברשימה (1..day-1): ההרגל שנוסף ביום הזה. */
    habitDay: smallint("habit_day").notNull(),
    checkedAt: ts("checked_at").notNull().defaultNow(),
  },
  (t) => [
    unique("habit_checks_user_day_habit").on(t.userId, t.day, t.habitDay),
    check("habit_checks_day", sql`${t.day} between 1 and 14`),
    check("habit_checks_habit_day", sql`${t.habitDay} >= 1 and ${t.habitDay} < ${t.day}`),
    index("habit_checks_user_day_idx").on(t.userId, t.day),
  ],
);

/**
 * הצהרת בריאות: שלב חובה אחרי ההרשמה, לפני הכניסה לאפליקציה. שורה אחת לכל משתמש (נדרס כשמאשרים גרסה חדשה).
 * נשמר רק המינימום: איזו גרסה של הנוסח אושרה, מתי, ואיזו משתי האפשרויות סומנה. בלי אבחנות, תרופות או טקסט חופשי.
 * נמחק יחד עם החשבון (cascade).
 */
export const healthDeclarations = pgTable(
  "health_declarations",
  {
    userId: uuid("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    /** גרסת הנוסח (HEALTH_DECLARATION_VERSION). שינוי בנוסח = גרסה חדשה = מבקשים לאשר שוב. */
    version: text("version").notNull(),
    /** no_known_condition: לא ידוע על מגבלה. doctor_cleared: יש מצב רפואי, הריון או פציעה, ויש אישור רופא. */
    status: text("status").notNull(),
    acceptedAt: ts("accepted_at").notNull().defaultNow(),
  },
  (t) => [
    check("health_declarations_status", sql`${t.status} in ('no_known_condition', 'doctor_cleared')`),
    check("health_declarations_version", sql`char_length(${t.version}) between 1 and 32`),
  ],
);

/**
 * שאלון המשוב בסוף האתגר (/feedback): שורה אחת למשתתף/ת, ושליחה חוזרת דורסת (אפשר לערוך).
 * helped: מפתחות מתוך FEEDBACK_HELPED (נאכף בשרת, zod). testimonial_consent נשמר false כשאין ציטוט.
 * מכיל טקסט חופשי, ולכן נמחק יחד עם החשבון (cascade).
 */
export const feedbackResponses = pgTable(
  "feedback_responses",
  {
    userId: uuid("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    bodyFeel: smallint("body_feel").notNull(),
    helped: text("helped").array(),
    appEase: smallint("app_ease"),
    hard: text("hard"),
    takeaway: text("takeaway"),
    recommend: smallint("recommend"),
    nextStep: text("next_step"),
    clubInterest: text("club_interest"),
    testimonial: text("testimonial"),
    testimonialConsent: boolean("testimonial_consent").notNull().default(false),
    createdAt: ts("created_at").notNull().defaultNow(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [
    check("feedback_responses_body_feel", sql`${t.bodyFeel} between 1 and 5`),
    check("feedback_responses_app_ease", sql`${t.appEase} is null or ${t.appEase} between 1 and 5`),
    check("feedback_responses_recommend", sql`${t.recommend} is null or ${t.recommend} between 0 and 10`),
    check("feedback_responses_hard", sql`${t.hard} is null or char_length(${t.hard}) <= 2000`),
    check("feedback_responses_takeaway", sql`${t.takeaway} is null or char_length(${t.takeaway}) <= 2000`),
    check("feedback_responses_testimonial", sql`${t.testimonial} is null or char_length(${t.testimonial}) <= 1000`),
    check(
      "feedback_responses_next_step",
      sql`${t.nextStep} is null or ${t.nextStep} in ('yesodot', 'another_challenge', 'not_sure')`,
    ),
    check("feedback_responses_club_interest", sql`${t.clubInterest} is null or ${t.clubInterest} in ('yes', 'maybe', 'no')`),
  ],
);

export const pushSubscriptions = pgTable(
  "push_subscriptions",
  {
    id: id(),
    userId: userRef(),
    endpoint: text("endpoint").notNull().unique(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("push_subscriptions_user_idx").on(t.userId)],
);

/** pending: נקבע לפני השליחה (מונע כפל); נשאר כך אם התהליך קרס באמצע. */
export const REMINDER_STATUSES = ["pending", "dry_run", "sent", "failed"] as const;

/** push: התראת דפדפן. ghl: תזכורת ווטסאפ דרך GHL (שדה מותאם ותג). שורה אחת לכל (משתמש, תאריך, ערוץ). */
/** push/ghl: התזכורת היומית; live_push/live_ghl: תזכורת הלייב (נפרדת, שורה אחת למשתתף לתאריך של יום הלייב). */
export const REMINDER_CHANNELS = ["push", "ghl", "live_push", "live_ghl", "evening_push", "evening_ghl"] as const;

export const reminderLog = pgTable(
  "reminder_log",
  {
    id: id(),
    userId: userRef(),
    channel: text("channel", { enum: REMINDER_CHANNELS }).notNull().default("push"),
    /** התאריך המקומי (Asia/Jerusalem) שאליו שייכת התזכורת. */
    date: date("date", { mode: "string" }).notNull(),
    status: text("status", { enum: REMINDER_STATUSES }).notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [
    unique("reminder_log_user_date_channel").on(t.userId, t.date, t.channel),
    check("reminder_log_channel", sql`${t.channel} in ('push','ghl','live_push','live_ghl','evening_push','evening_ghl')`),
    check("reminder_log_status", sql`${t.status} in ('pending','dry_run','sent','failed')`),
  ],
);

/**
 * pending: ממתין (או שמור לעובד). failed: הניסיון האחרון נכשל, ינוסה שוב.
 * sent: נשלח. dead: חרג ממספר הניסיונות, דורש בדיקה ידנית.
 */
export const SYNC_STATUSES = ["pending", "sent", "failed", "dead"] as const;

export const syncOutbox = pgTable(
  "sync_outbox",
  {
    id: id(),
    userId: userRef(),
    kind: text("kind").notNull(),
    /** מפתח ייחודי למניעת כפילויות; null מותר. */
    dedupeKey: text("dedupe_key"),
    payload: jsonb("payload").notNull().default(sql`'{}'::jsonb`),
    status: text("status", { enum: SYNC_STATUSES }).notNull().default("pending"),
    attempts: integer("attempts").notNull().default(0),
    nextAttemptAt: ts("next_attempt_at").notNull().defaultNow(),
    lastError: text("last_error"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [
    check("sync_outbox_status", sql`${t.status} in ('pending','sent','failed','dead')`),
    uniqueIndex("sync_outbox_dedupe_idx").on(t.dedupeKey),
    index("sync_outbox_due_idx").on(t.status, t.nextAttemptAt),
    index("sync_outbox_user_idx").on(t.userId),
  ],
);

/**
 * הגדרות זמן ריצה שהבעלים משנה ממסך הניהול, בלי פריסה מחדש (ג16). כרגע: messaging_paused = "true" עוצר את כל התזכורות
 * (בוקר, לייב, ערב; התראות ו־GHL). קישורי הפעלה ממשיכים לצאת.
 */
export const appSettings = pgTable("app_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
});
