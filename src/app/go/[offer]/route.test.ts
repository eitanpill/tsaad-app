// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  clock: { now: new Date("2026-12-17T10:00:00Z"), schedule: null as unknown, previewDay: null, cohortStart: undefined as string | undefined },
  user: null as null | { userId: string },
  open: "2027-01-11",
}));

vi.mock("next/server", () => ({ after: (f: () => void) => f() }));
vi.mock("@/lib/preview/context", () => ({ getAppClock: async () => h.clock }));
vi.mock("@/lib/auth/dal", () => ({ verifySession: async () => h.user }));
vi.mock("@/lib/today/schedule", async () => {
  const { makeSchedule } = await import("@/lib/days");
  return { getSchedule: () => makeSchedule(h.open) };
});
vi.mock("@/db", () => ({ getDb: () => ({}) }));
vi.mock("@/lib/offer/clicks", async (orig) => ({ ...(await orig<typeof import("@/lib/offer/clicks")>()), recordOfferClick: async () => undefined }));
vi.mock("@/config", () => ({
  getConfig: () => ({
    timeZone: "Asia/Jerusalem",
    env: {
      MORNING_URL_CHALLENGE_79: "https://pay.example/challenge",
      MORNING_URL_YESODOT_1265: "https://pay.example/yesodot",
      LIVE_TIME_DAY14: "20:00",
      LIVE_TIME_DAY14_20261207: "19:00",
      OFFER_WINDOW_HOURS: 48,
    },
  }),
}));

import { makeSchedule } from "@/lib/days";
import { HEAD } from "./route";

const ctx = (offer: string) => ({ params: Promise.resolve({ offer }) });
const loc = async (offer: string) => (await HEAD(new Request(`https://x.test/go/${offer}`), ctx(offer))).headers.get("location");

describe("/go/[offer] with per-participant cohorts", () => {
  beforeEach(() => {
    h.user = null;
    h.open = "2027-01-11";
    h.clock.schedule = null;
    h.clock.cohortStart = undefined;
  });

  it("the challenge sign-up gate follows the open cohort (env START_DATE), even for a logged-in December participant", async () => {
    // open cohort = January, not started on 2026-12-17: registration is open, December's own schedule (day 11) must not close it
    h.user = { userId: "u1" };
    h.clock.schedule = makeSchedule("2026-12-07");
    h.clock.cohortStart = "2026-12-07";
    expect(await loc("challenge")).toBe("https://pay.example/challenge");
    // open cohort started long ago (registration closed at day 4): the landing page, for everyone
    h.open = "2026-12-07";
    expect(await loc("challenge")).toBe("/tsaad");
  });

  it("a participant's yesodot gate uses their own cohort's day-14 window", async () => {
    h.user = { userId: "u1" };
    h.clock.schedule = makeSchedule("2026-12-07");
    h.clock.cohortStart = "2026-12-07";
    // 2026-12-17: before the end of December's day 14: the price is valid
    expect(await loc("yesodot")).toMatch(/^https:\/\/pay\.example\/yesodot/);
    // 2026-12-23: December's window (20.12 19:00 + 90 min + 48h) is over
    h.clock.now = new Date("2026-12-23T10:00:00Z");
    expect(await loc("yesodot")).toBe("/yesodot");
    // a January participant on the same day has not reached day 14
    h.clock.schedule = makeSchedule("2027-01-11");
    h.clock.cohortStart = "2027-01-11";
    expect(await loc("yesodot")).toMatch(/^https:\/\/pay\.example\/yesodot/);
    h.clock.now = new Date("2026-12-17T10:00:00Z");
  });
});
