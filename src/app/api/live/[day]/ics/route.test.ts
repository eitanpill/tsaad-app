// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ user: null as null | { userId: string; startDate: string | null }, open: "2027-01-11" }));

vi.mock("@/lib/auth/dal", () => ({ verifySession: async () => h.user }));
vi.mock("@/lib/today/clock", () => ({ serverNow: async () => new Date("2026-12-17T10:00:00Z") }));
vi.mock("@/lib/today/schedule", async () => {
  const { makeSchedule, effectiveStartDate } = await import("@/lib/days");
  const start = (u: { startDate?: string | null } | null) => effectiveStartDate(u?.startDate, h.open);
  return { userStartDate: start, getUserSchedule: (u: { startDate?: string | null } | null) => (start(u) ? makeSchedule(start(u)!) : null) };
});
vi.mock("@/config", () => ({
  getConfig: () => ({
    env: {
      APP_ORIGIN: "https://app.example.test",
      LIVE_TIME_DAY14: "20:00",
      LIVE_TIME_DAY7: "07:30",
      LIVE_TIME_DAY0: "19:00",
      LIVE_TIME_DAY0_20270111: "18:00",
    },
  }),
}));

import { GET } from "./route";

const get = (day: string) => GET(new Request("https://x.test"), { params: Promise.resolve({ day }) });

describe("GET /api/live/[day]/ics with per-participant cohorts", () => {
  beforeEach(() => {
    h.user = null;
  });
  it("requires a session", async () => {
    expect((await get("14")).status).toBe(401);
  });
  it("a December participant gets December's day-7 date even though START_DATE is January", async () => {
    h.user = { userId: "u1", startDate: "2026-12-07" };
    const r = await get("7");
    expect(r.status).toBe(200);
    expect(await r.text()).toContain("DTSTART:20261213T053000Z"); // 07:30 Israel (UTC+2) on 13.12.2026
  });
  it("day 14 has no live since 19.12.2026: 404 even when LIVE_TIME_DAY14 is set", async () => {
    h.user = { userId: "u1", startDate: "2026-12-07" };
    expect((await get("14")).status).toBe(404);
  });
  it("a January participant gets January's day 0 with the cohort's own time (18:00 override)", async () => {
    h.user = { userId: "u2", startDate: "2027-01-11" };
    const r = await get("0");
    expect(await r.text()).toContain("DTSTART:20270110T160000Z");
  });
  it("a participant without their own date follows the open cohort", async () => {
    h.user = { userId: "u3", startDate: null };
    const r = await get("0");
    expect(await r.text()).toContain("DTSTART:20270110T160000Z");
  });
});
