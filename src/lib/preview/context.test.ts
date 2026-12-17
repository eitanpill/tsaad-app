// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const jar = vi.hoisted(() => ({ value: undefined as string | undefined }));
const session = vi.hoisted(() => ({ user: null as { userId: string; username: string; displayName: string; startDate?: string | null } | null }));
const cfg = vi.hoisted(() => ({ startDate: undefined as string | undefined }));

vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => (jar.value ? { value: jar.value } : undefined) }) }));
vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), cache: <T,>(f: T) => f }));
vi.mock("@/lib/auth/dal", () => ({ verifySession: async () => session.user }));
vi.mock("@/lib/today/clock", () => ({ serverNow: async () => new Date("2026-11-11T10:00:00Z") }));
vi.mock("@/config", () => ({
  getConfig: () => ({ env: { ADMIN_USERNAMES: "pit, avital" }, timeZone: "Asia/Jerusalem", unlockTime: "05:00", startDate: cfg.startDate }),
  readEnv: () => process.env,
}));

import { dayStatusAt } from "@/lib/days";
import { signPreviewCookie } from "./cookie";
import { activePreviewDay, getAppClock } from "./context";

const SECRET = "p".repeat(32);

describe("preview context: admin gate and cookie are re-verified on every request", () => {
  beforeEach(() => {
    vi.stubEnv("SESSION_SECRET", SECRET);
    vi.stubEnv("APP_ORIGIN", "http://localhost:3000");
    jar.value = undefined;
    session.user = null;
    cfg.startDate = undefined;
  });
  const cookieFor = (userId: string, day: number) => signPreviewCookie(SECRET, userId, day, Date.now()).value;

  it("is off without a cookie (virtual schedule is not used)", async () => {
    session.user = { userId: "u1", username: "pit", displayName: "פיט" };
    const c = await getAppClock();
    expect(c.previewDay).toBeNull();
    expect(c.schedule).toBeNull(); // START_DATE unset: the real, unstarted state
  });
  it("an admin with a valid cookie sees day N even with START_DATE unset", async () => {
    session.user = { userId: "u1", username: "Pit", displayName: "פיט" };
    jar.value = cookieFor("u1", 6);
    const c = await getAppClock();
    expect(c.previewDay).toBe(6);
    expect(dayStatusAt(c.now, c.schedule!)).toEqual({ phase: "active", day: 6 });
  });
  it("a non-admin is never affected, even with a correctly signed cookie", async () => {
    session.user = { userId: "u2", username: "dana", displayName: "דנה" };
    jar.value = cookieFor("u2", 6);
    expect(await activePreviewDay()).toBeNull();
    expect((await getAppClock()).schedule).toBeNull();
  });
  it("a logged-out request, a forged cookie and another admin's cookie are ignored", async () => {
    jar.value = cookieFor("u1", 6);
    expect(await activePreviewDay()).toBeNull(); // no session
    session.user = { userId: "u3", username: "avital", displayName: "אביטל" };
    expect(await activePreviewDay()).toBeNull(); // signed for u1
    jar.value = "v1.6.99999999999.deadbeef";
    expect(await activePreviewDay()).toBeNull();
  });
  it("fails closed without a valid SESSION_SECRET", async () => {
    session.user = { userId: "u1", username: "pit", displayName: "פיט" };
    jar.value = cookieFor("u1", 6);
    vi.stubEnv("SESSION_SECRET", "short");
    expect(await activePreviewDay()).toBeNull();
  });

  it("the logged-in participant gets their own cohort's schedule, not the env START_DATE (now = 2026-11-11)", async () => {
    cfg.startDate = "2026-11-02"; // המחזור הפתוח: יום 10
    session.user = { userId: "u9", username: "dana", displayName: "דנה", startDate: "2026-11-09" }; // המחזור שלה: יום 3
    const c = await getAppClock();
    expect(c.cohortStart).toBe("2026-11-09");
    expect(c.schedule?.startDate).toBe("2026-11-09");
    expect(dayStatusAt(c.now, c.schedule!)).toEqual({ phase: "active", day: 3 });
  });
  it("a participant without their own date falls back to the env START_DATE; logged-out requests use it too", async () => {
    cfg.startDate = "2026-11-02";
    session.user = { userId: "u9", username: "dana", displayName: "דנה", startDate: null };
    expect((await getAppClock()).schedule?.startDate).toBe("2026-11-02");
    session.user = null;
    expect((await getAppClock()).schedule?.startDate).toBe("2026-11-02");
  });
  it("admin day preview still wins and does not depend on any cohort, but cohortStart stays the real one", async () => {
    cfg.startDate = "2026-11-02";
    session.user = { userId: "u1", username: "pit", displayName: "פיט", startDate: "2027-01-11" };
    jar.value = cookieFor("u1", 6);
    const c = await getAppClock();
    expect(c.previewDay).toBe(6);
    expect(dayStatusAt(c.now, c.schedule!)).toEqual({ phase: "active", day: 6 });
    expect(c.cohortStart).toBe("2027-01-11");
  });
});
