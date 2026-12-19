// @vitest-environment node
import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createDb, isLocalDatabaseUrl, schema, type Db } from "@/db";
import { loadFeedbackEntries } from "@/lib/admin/feedback";
import { parseFeedbackForm, type FeedbackAnswers } from "./model";
import { getFeedback, hasFeedback, saveFeedback } from "./store";

const url = process.env.DATABASE_URL;
const runIntegration = !!url && process.env.TSAAD_TEST_DB === "1" && isLocalDatabaseUrl(url);

const answers = (over: Partial<FeedbackAnswers> = {}): FeedbackAnswers => ({
  bodyFeel: 4,
  helped: ["habits", "group"],
  appEase: 5,
  hard: "קשה",
  takeaway: "הנשימה",
  recommend: 9,
  nextStep: "yesodot",
  clubInterest: "maybe",
  testimonial: "תודה",
  testimonialConsent: true,
  ...over,
});

describe.skipIf(!runIntegration)("feedback responses (integration)", () => {
  let db: Db;
  let n = 0;
  const mkUser = async (username?: string) => {
    const i = ++n;
    const [u] = await db
      .insert(schema.users)
      .values({ username: username ?? `fb${i}`, displayName: `fb ${i}`, email: `fb${i}@example.test`, ghlContactId: `ghl-fb-${i}` })
      .returning();
    return u.id;
  };

  beforeAll(() => {
    db = createDb(url!);
  });
  afterAll(async () => {
    await db.execute(sql`delete from users where username like 'fb%' or username like 'real-fb%'`);
  });

  it("saves, reads back, and upserts a single row per user (created_at kept, updated_at moves)", async () => {
    const id = await mkUser();
    expect(await hasFeedback(db, id)).toBe(false);
    await saveFeedback(db, id, answers());
    expect(await getFeedback(db, id)).toEqual(answers());
    const [first] = await db.select().from(schema.feedbackResponses).where(eq(schema.feedbackResponses.userId, id));
    await saveFeedback(db, id, answers({ bodyFeel: 2, helped: [], appEase: null, testimonial: null, testimonialConsent: false }));
    const rows = await db.select().from(schema.feedbackResponses).where(eq(schema.feedbackResponses.userId, id));
    expect(rows).toHaveLength(1);
    expect(rows[0].bodyFeel).toBe(2);
    expect(rows[0].testimonialConsent).toBe(false);
    expect(rows[0].createdAt.getTime()).toBe(first.createdAt.getTime());
    expect(rows[0].updatedAt.getTime()).toBeGreaterThanOrEqual(first.updatedAt.getTime());
    expect(await hasFeedback(db, id)).toBe(true);
  });

  it("enforces the CHECK constraints in the database", async () => {
    const id = await mkUser();
    const bad = (over: Record<string, unknown>) =>
      db.insert(schema.feedbackResponses).values({ userId: id, bodyFeel: 3, ...over } as never);
    await expect(bad({ bodyFeel: 0 })).rejects.toThrow();
    await expect(bad({ bodyFeel: 6 })).rejects.toThrow();
    await expect(bad({ appEase: 6 })).rejects.toThrow();
    await expect(bad({ recommend: 11 })).rejects.toThrow();
    await expect(bad({ nextStep: "x" })).rejects.toThrow();
    await expect(bad({ clubInterest: "x" })).rejects.toThrow();
    await expect(bad({ hard: "א".repeat(2001) })).rejects.toThrow();
    await expect(bad({ testimonial: "א".repeat(1001) })).rejects.toThrow();
    await expect(bad({ recommend: 0 })).resolves.toBeDefined();
  });

  it("is deleted with the account (cascade)", async () => {
    const id = await mkUser();
    await saveFeedback(db, id, answers());
    await db.execute(sql`delete from users where id = ${id}`);
    const rows = await db.select().from(schema.feedbackResponses).where(eq(schema.feedbackResponses.userId, id));
    expect(rows).toHaveLength(0);
  });

  it("the form parser output round-trips through the table", async () => {
    const id = await mkUser();
    const p = parseFeedbackForm({
      bodyFeel: "5", helped: ["lives"], appEase: "", hard: "", takeaway: "x", recommend: "0",
      nextStep: "not_sure", clubInterest: "no", testimonial: "", testimonialConsent: "on",
    });
    if (!p.ok) throw new Error("parse");
    await saveFeedback(db, id, p.answers);
    expect(await getFeedback(db, id)).toEqual(p.answers);
  });

  it("admin loader hides test accounts by default and shows them with includeTests", async () => {
    const real = await mkUser("real-fb-person");
    const test = await mkUser("fb-tester");
    await saveFeedback(db, real, answers());
    await saveFeedback(db, test, answers());
    const names = (rows: { username: string }[]) => rows.map((r) => r.username);
    const hidden = await loadFeedbackEntries(db, "boss", false);
    expect(names(hidden)).toContain("real-fb-person");
    expect(names(hidden)).not.toContain("fb-tester");
    const all = await loadFeedbackEntries(db, "boss", true);
    expect(names(all)).toContain("fb-tester");
  });
});
