// @vitest-environment node
import { sql } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildConfig } from "@/config";
import { createDb, isLocalDatabaseUrl, schema, type Db } from "@/db";
import { createParticipant, listParticipants } from "@/lib/admin/participants";
import { createSession, validateSession } from "@/lib/auth/session";
import { rowsOf } from "@/lib/auth/sql";
import { listCohortStarts } from "@/lib/cohort";
import { runEveningReminders, runLiveReminders, runReminders, buildReminderMessage, type PushSender } from "@/lib/push";

const url = process.env.DATABASE_URL;
const runIntegration = !!url && process.env.TSAAD_TEST_DB === "1" && isLocalDatabaseUrl(url);
const d = (iso: string) => new Date(iso);

const DEC = "2026-12-07"; // יום 11 ב־2026-12-17, מפגש יום 14 ב־2026-12-20
const DEC14 = "2026-12-14"; // יום 4 ב־2026-12-17
const JAN = "2027-01-11"; // מפגש הפתיחה (יום 0) ב־2027-01-10

describe.skipIf(!runIntegration)("per-participant cohorts (integration)", () => {
  let db: Db;
  let n = 0;
  const count = async (table: string, where = sql`true`) =>
    rowsOf<{ n: number }>(await db.execute(sql`select count(*)::int as n from ${sql.raw(table)} where ${where}`))[0].n;

  /** משתתף מופעל עם מנוי push (ו־GHL), במחזור נתון (null = בלי תאריך משלו). */
  const mkUser = async (startDate: string | null) => {
    const i = ++n;
    const [u] = await db
      .insert(schema.users)
      .values({
        username: `co${i}`, displayName: "x", email: `co${i}@example.test`, phone: "+972521234567",
        ghlContactId: `cohortcontact${i}abc`, passwordHash: "h", activatedAt: new Date(), startDate,
      })
      .returning();
    await db.insert(schema.pushSubscriptions).values({ userId: u.id, endpoint: `https://fcm.googleapis.com/fcm/send/co${i}`, p256dh: "p", auth: "a" });
    return u;
  };
  const capture = () => {
    const sent: { endpoint: string; payload: string }[] = [];
    const sender: PushSender = { dryRun: false, async send(sub, payload) { sent.push({ endpoint: sub.endpoint, payload }); return { ok: true }; } };
    return { sender, sent };
  };
  const logRows = async (userId: string) =>
    rowsOf<{ channel: string; date: string; status: string }>(
      await db.execute(sql`select channel, date::text as date, status from reminder_log where user_id = ${userId} order by channel, date`),
    );
  const bodyOf = (payload: string) => (JSON.parse(payload) as { body: string; tag: string }).tag;

  beforeAll(() => { db = createDb(url!); });
  beforeEach(async () => {
    await db.delete(schema.users);
    await db.execute(sql`delete from sync_outbox`);
  });
  afterAll(async () => { await db.delete(schema.users); });

  describe("daily reminders: one run, two cohorts", () => {
    // 2026-12-17 07:45 Israel: past the default 07:30 reminder time for everyone
    const NOW = d("2026-12-17T07:45:00+02:00");

    it("two cohorts that are both active get exactly their own day, once, on both channels", async () => {
      const a = await mkUser(DEC);
      const b = await mkUser(DEC14);
      const { sender, sent } = capture();
      const config = buildConfig({ START_DATE: DEC14, REMINDERS_ENABLED: "true", GHL_REMINDER_MODE: "dry" });
      const r = await runReminders({ db, config, sender, now: NOW });
      expect(r).toMatchObject({ mode: "live", claimed: 2, sent: 2, failed: 0 });
      expect(r.ghl).toEqual({ mode: "dry", claimed: 2 });
      expect(r).toHaveProperty("byCohort");
      expect(Object.keys((r as unknown as { byCohort: object }).byCohort).sort()).toEqual([DEC, DEC14]);
      const tagByEndpoint = Object.fromEntries(sent.map((s) => [s.endpoint, bodyOf(s.payload)]));
      expect(tagByEndpoint[`https://fcm.googleapis.com/fcm/send/co${n - 1}`]).toBe(buildReminderMessage(11).tag);
      expect(tagByEndpoint[`https://fcm.googleapis.com/fcm/send/co${n}`]).toBe(buildReminderMessage(4).tag);
      expect((await logRows(a.id)).map((x) => x.channel)).toEqual(["ghl", "push"]);
      expect((await logRows(b.id)).map((x) => x.channel)).toEqual(["ghl", "push"]);

      // the next cron run: nothing is claimed or sent again
      const again = capture();
      const r2 = await runReminders({ db, config, sender: again.sender, now: new Date(NOW.getTime() + 15 * 60_000) });
      expect(r2.claimed).toBe(0);
      expect(r2.ghl?.claimed).toBe(0);
      expect(again.sent).toHaveLength(0);
      expect(await count("reminder_log", sql`channel = 'push'`)).toBe(2);
    });

    it("after the owner moves START_DATE to January, a December participant keeps getting their own day and January waits", async () => {
      const dec = await mkUser(DEC);
      const jan = await mkUser(JAN);
      const legacy = await mkUser(null); // no own date = the open cohort (January): not started yet
      const { sender, sent } = capture();
      const config = buildConfig({ START_DATE: JAN, REMINDERS_ENABLED: "true" });
      const r = await runReminders({ db, config, sender, now: NOW });
      expect(r).toMatchObject({ mode: "live", day: 11, claimed: 1, sent: 1 });
      expect(r).not.toHaveProperty("byCohort");
      expect(sent).toHaveLength(1);
      expect((await logRows(dec.id)).map((x) => x.channel)).toEqual(["push"]);
      expect(await logRows(jan.id)).toEqual([]);
      expect(await logRows(legacy.id)).toEqual([]);
    });

    it("a user without their own date follows the open cohort", async () => {
      const legacy = await mkUser(null);
      const { sender } = capture();
      const r = await runReminders({ db, config: buildConfig({ START_DATE: DEC, REMINDERS_ENABLED: "true" }), sender, now: NOW });
      expect(r).toMatchObject({ day: 11, claimed: 1 });
      expect((await logRows(legacy.id)).map((x) => x.channel)).toEqual(["push"]);
    });

    it("with no START_DATE the cohorts of existing users still run; with neither it is skipped", async () => {
      const { sender } = capture();
      const none = await runReminders({ db, config: buildConfig({ REMINDERS_ENABLED: "true" }), sender, now: NOW });
      expect(none).toMatchObject({ mode: "skipped", skipped: "no_start_date" });
      await mkUser(DEC);
      const r = await runReminders({ db, config: buildConfig({ REMINDERS_ENABLED: "true" }), sender, now: NOW });
      expect(r).toMatchObject({ mode: "live", day: 11, claimed: 1 });
    });

    it("a cohort whose live is in the morning replaces only its own morning reminder (cohort-specific LIVE_TIME_DAY7)", async () => {
      // 2026-12-13 is day 7 for the December cohort; its live is at 07:30 (override), the generic one is in the evening
      const dec = await mkUser(DEC);
      const other = await mkUser("2026-12-10"); // day 4 on the same date, not a live day
      const { sender } = capture();
      const config = buildConfig({ START_DATE: JAN, REMINDERS_ENABLED: "true", LIVE_TIME_DAY7: "20:00", [`LIVE_TIME_DAY7_${DEC.replaceAll("-", "")}`]: "07:30" });
      const r = await runReminders({ db, config, sender, now: d("2026-12-13T07:45:00+02:00") });
      expect(r).toMatchObject({ mode: "live", day: 4, claimed: 1 });
      expect(await logRows(dec.id)).toEqual([]); // morning live day: the live reminder replaces the daily one
      expect((await logRows(other.id)).map((x) => x.channel)).toEqual(["push"]);
    });
    it("day 14 is recorded since 19.12.2026: a morning LIVE_TIME_DAY14 no longer replaces its morning reminder", async () => {
      const dec = await mkUser(DEC);
      const { sender } = capture();
      const config = buildConfig({ START_DATE: JAN, REMINDERS_ENABLED: "true", LIVE_TIME_DAY14: "07:30" });
      const r = await runReminders({ db, config, sender, now: d("2026-12-20T07:45:00+02:00") });
      expect(r).toMatchObject({ mode: "live", day: 14, claimed: 1 });
      expect((await logRows(dec.id)).map((x) => x.channel)).toEqual(["push"]);
    });
  });

  describe("live reminders: each cohort has its own live times", () => {
    const ENV = { START_DATE: JAN, REMINDERS_ENABLED: "true", LIVE_TIME_DAY7: "20:00", LIVE_TIME_DAY0_20270111: "19:00" };

    it("December day 7 and January day 0 are reminded on their own dates, never each other", async () => {
      const dec = await mkUser(DEC);
      const jan = await mkUser(JAN);
      const config = buildConfig(ENV);

      const a = capture();
      const decRun = await runLiveReminders({ db, config, sender: a.sender, now: d("2026-12-13T19:20:00+02:00") });
      expect(decRun).toMatchObject({ mode: "live", day: 7, claimed: 1, sent: 1 });
      expect(await logRows(jan.id)).toEqual([]);
      expect(await logRows(dec.id)).toEqual([{ channel: "live_push", date: "2026-12-13", status: "sent" }]);

      const b = capture();
      const janRun = await runLiveReminders({ db, config, sender: b.sender, now: d("2027-01-10T18:20:00+02:00") });
      expect(janRun).toMatchObject({ mode: "live", day: 0, claimed: 1, sent: 1 });
      expect(await logRows(jan.id)).toEqual([{ channel: "live_push", date: "2027-01-10", status: "sent" }]);
      expect((await logRows(dec.id)).map((x) => x.date)).toEqual(["2026-12-13"]);

      // no double send on the next cron run
      const c = capture();
      expect((await runLiveReminders({ db, config, sender: c.sender, now: d("2027-01-10T18:35:00+02:00") })).claimed).toBe(0);
      expect(c.sent).toHaveLength(0);
    });

    it("the cohort override decides the time: with the generic 20:00 the window is not open at 19:20, with the December override 19:30 it is", async () => {
      const dec = await mkUser(DEC);
      const generic = await runLiveReminders({ db, config: buildConfig({ ...ENV, LIVE_TIME_DAY7: "21:00" }), sender: capture().sender, now: d("2026-12-13T19:20:00+02:00") });
      expect(generic).toMatchObject({ mode: "skipped", skipped: "no_live_in_window" });
      const over = await runLiveReminders({
        db,
        config: buildConfig({ ...ENV, LIVE_TIME_DAY7: "21:00", LIVE_TIME_DAY7_20261207: "20:00" }),
        sender: capture().sender,
        now: d("2026-12-13T19:20:00+02:00"),
      });
      expect(over).toMatchObject({ mode: "live", day: 7, claimed: 1 });
      expect((await logRows(dec.id)).map((x) => x.channel)).toEqual(["live_push"]);
    });
  });

  describe("evening reminders", () => {
    it("claim only the users of the cohort whose evening it is", async () => {
      const dec = await mkUser(DEC);
      const jan = await mkUser(JAN);
      const config = buildConfig({ START_DATE: JAN, EVENING_REMINDERS_MODE: "dry" });
      const r = await runEveningReminders({ db, config, sender: capture().sender, now: d("2026-12-17T20:45:00+02:00") });
      expect(r).toMatchObject({ mode: "dry", day: 11, claimed: 1 });
      expect(await logRows(dec.id)).toEqual([{ channel: "evening_push", date: "2026-12-17", status: "dry_run" }]);
      expect(await logRows(jan.id)).toEqual([]);

      const r2 = await runEveningReminders({ db, config, sender: capture().sender, now: d("2027-01-10T20:45:00+02:00") });
      expect(r2).toMatchObject({ mode: "dry", day: 0, claimed: 1 });
      expect((await logRows(jan.id)).map((x) => x.date)).toEqual(["2027-01-10"]);
      expect((await logRows(dec.id)).map((x) => x.date)).toEqual(["2026-12-17"]);
    });

    it("is off when EVENING_REMINDERS_MODE is off, whatever the cohorts", async () => {
      await mkUser(DEC);
      const r = await runEveningReminders({ db, config: buildConfig({ START_DATE: DEC }), sender: capture().sender, now: d("2026-12-17T20:45:00+02:00") });
      expect(r).toMatchObject({ mode: "skipped", skipped: "off" });
    });
  });

  describe("accounts and sessions", () => {
    it("listCohortStarts: the open cohort first, then the other dates in order, no duplicates", async () => {
      await mkUser(DEC);
      await mkUser(DEC);
      await mkUser(JAN);
      await mkUser(null);
      expect(await listCohortStarts(db, JAN)).toEqual([JAN, DEC]);
      expect(await listCohortStarts(db, "2027-02-01")).toEqual(["2027-02-01", DEC, JAN]);
      expect(await listCohortStarts(db, undefined)).toEqual([DEC, JAN]);
    });

    it("admin add-participant stamps the given cohort (or none); the list returns it", async () => {
      const a = await createParticipant(db, { displayName: "דנה", email: "co-admin1@example.test", ttlMinutes: 30, startDate: JAN });
      const b = await createParticipant(db, { displayName: "נועה", email: "co-admin2@example.test", ttlMinutes: 30 });
      expect(a.ok && b.ok).toBe(true);
      const { rows } = await listParticipants(db, {});
      expect(rows.find((r) => r.email === "co-admin1@example.test")?.startDate).toBe(JAN);
      expect(rows.find((r) => r.email === "co-admin2@example.test")?.startDate).toBeNull();
    });

    it("validateSession returns the user's cohort date as YYYY-MM-DD (null when none)", async () => {
      const a = await mkUser(DEC);
      const b = await mkUser(null);
      const sa = await createSession(db, a.id);
      const sb = await createSession(db, b.id);
      expect((await validateSession(db, sa.token))?.startDate).toBe(DEC);
      expect((await validateSession(db, sb.token))?.startDate).toBeNull();
    });
  });
});
