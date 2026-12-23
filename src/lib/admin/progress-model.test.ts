import { describe, expect, it } from "vitest";
import { copy } from "@/content/copy.he";
import { dayStatusAt, makeSchedule } from "@/lib/days";
import {
  buildProgressRows,
  cohortOf,
  currentDayOf,
  listCohorts,
  pickCohort,
  emailBase,
  mailtoHref,
  sortRows,
  testAccountIds,
  waDigits,
  whatsappHref,
  type Completion,
  type ProgressUser,
} from "./progress-model";

const u = (id: string, over: Partial<ProgressUser> = {}): ProgressUser => ({
  id,
  username: id,
  displayName: `שם ${id}`,
  email: null,
  phone: null,
  activated: true,
  disabled: false,
  health: true,
  whatsappReminders: true,
  push: false,
  lastActivity: null,
  startDate: null,
  ...over,
});
const c = (userId: string, day: number, action: Completion["action"]): Completion => ({ userId, day, action, completedAt: new Date(`2026-12-0${Math.min(day, 9)}T08:00:00Z`) });

describe("progress groups", () => {
  const users = [u("a"), u("b"), u("c"), u("d", { activated: false }), u("e")];
  const completions = [c("a", 1, "habit"), c("a", 4, "move"), c("b", 1, "habit"), c("b", 1, "move"), c("b", 1, "meditate"), c("e", 3, "habit")];
  const rows = buildProgressRows({ users, completions, habitChecks: [{ userId: "a", day: 4, n: 2 }], currentDay: 4, adminUsernames: undefined });
  const by = Object.fromEntries(rows.map((r) => [r.id, r]));

  it("on track when marked today or yesterday, drifting after two open days without a mark", () => {
    expect(by.a.group).toBe("on_track");
    expect(by.e.group).toBe("on_track"); // marked day 3, today is 4
    expect(by.b.group).toBe("drifting");
    expect(by.b.daysSinceMark).toBe(3);
    expect(by.c.group).toBe("not_started");
    expect(by.d.group).toBe("not_activated");
  });

  it("counts steps, actions and older habits per day; future days are locked", () => {
    expect(by.b.days[0].steps).toBe(3);
    expect(by.b.activeDays).toBe(1);
    expect(by.a.activeDays).toBe(2);
    expect(by.a.practiceCount).toBe(1);
    expect(by.a.olderHabitsTotal).toBe(2);
    expect(by.a.days[3].open).toBe(true);
    expect(by.a.days[4].open).toBe(false);
  });

  it("December 2026 live day counts two steps", () => {
    const [r] = buildProgressRows({ users: [u("x", { startDate: "2026-12-07" })], completions: [c("x", 7, "live")], habitChecks: [], currentDay: 7, adminUsernames: undefined });
    expect(r.days[6].steps).toBe(2);
    expect(r.days[6].actions).toEqual(["live"]);
    expect(r.liveCount).toBe(1);
  });

  it("from January 2027 the live day has recorded movement and the live counts one step", () => {
    const [r] = buildProgressRows({
      users: [u("x", { startDate: "2027-01-11" })],
      completions: [c("x", 7, "live"), c("x", 7, "move")],
      habitChecks: [],
      currentDay: 7,
      adminUsernames: undefined,
    });
    expect(r.days[6].steps).toBe(2);
    expect(r.days[6].actions).toEqual(["move", "live"]);
    expect(r.liveCount).toBe(1);
  });

  it("before the start everyone activated is waiting", () => {
    const r = buildProgressRows({ users: [u("x"), u("y", { activated: false })], completions: [], habitChecks: [], currentDay: 0, adminUsernames: undefined });
    expect(r.map((x) => x.group)).toEqual(["waiting", "not_activated"]);
  });

  it("sorts the ones who need a word first", () => {
    expect(sortRows(rows).map((r) => r.group)).toEqual(["drifting", "not_started", "not_activated", "on_track", "on_track"]);
  });
});

describe("test accounts", () => {
  it("admins, accounts sharing an admin email (also +tag) or phone, and test names", () => {
    const users = [
      u("pit", { email: "Owner@Example.com" }),
      u("avital", { phone: "+972500000001" }),
      u("owner2", { email: "owner+tsaad3@example.com" }),
      u("avphone", { phone: "+972500000001" }),
      u("x", { displayName: "יפעת טסט" }),
      u("real", { email: "someone@example.com", phone: "+972500000009" }),
    ];
    const ids = testAccountIds(users, "pit,avital");
    expect([...ids].sort()).toEqual(["avital", "avphone", "owner2", "pit", "x"]);
  });
  it("emailBase strips the +tag", () => {
    expect(emailBase("A+b@X.co")).toBe("a@x.co");
    expect(emailBase("nope")).toBeNull();
  });
});

describe("contact links", () => {
  it("wa.me digits from E.164 or local numbers", () => {
    expect(waDigits("+972 50-123-4567")).toBe("972501234567");
    expect(waDigits("050-1234567")).toBe("972501234567");
    expect(waDigits("12")).toBeNull();
    expect(whatsappHref("+972501234567", "היי שם")).toBe(`https://wa.me/972501234567?text=${encodeURIComponent("היי שם")}`);
  });
  it("mailto only for a plain address", () => {
    expect(mailtoHref("a@b.co", "s", "b")).toBe("mailto:a@b.co?subject=s&body=b");
    expect(mailtoHref("a@b.co?cc=x@y.z", "s", "b")).toBeNull();
    expect(mailtoHref("a%0Abcc=x@b.c", "s", "b")).toBeNull();
    expect(mailtoHref("a,x@y.z", "s", "b")).toBeNull();
  });
});

describe("nudge messages", () => {
  it("are warm and carry no counting or comparison words (Avital's rule)", () => {
    for (const m of Object.values(copy.admin.progress.messages)) {
      expect(m).not.toMatch(/\d|נספר|מתוך|השלמת|פספס|הפסד|רק \d|ציון|מקום/);
    }
  });
});

describe("cohorts on the progress screen", () => {
  const OPEN = "2027-01-11";
  it("cohortOf: the participant's own date, else the open cohort, else none", () => {
    expect(cohortOf(u("a", { startDate: "2026-12-07" }), OPEN)).toBe("2026-12-07");
    expect(cohortOf(u("a"), OPEN)).toBe(OPEN);
    expect(cohortOf(u("a"), undefined)).toBeNull();
  });
  it("listCohorts: distinct dates, newest first, always including the open cohort", () => {
    const users = [u("a", { startDate: "2026-12-07" }), u("b", { startDate: "2026-12-07" }), u("c")];
    expect(listCohorts(users, OPEN)).toEqual([OPEN, "2026-12-07"]);
    expect(listCohorts(users, "2027-02-01")).toEqual(["2027-02-01", "2026-12-07"]);
    expect(listCohorts([], undefined)).toEqual([]);
  });
  it("pickCohort: a requested cohort must exist; the default is the newest cohort that has started, else the open one", () => {
    const cohorts = ["2027-01-11", "2026-12-07"];
    const started = (s: string) => s <= "2026-12-17";
    expect(pickCohort({ requested: "2026-12-07", cohorts, open: OPEN, hasStarted: started })).toBe("2026-12-07");
    expect(pickCohort({ requested: undefined, cohorts, open: OPEN, hasStarted: started })).toBe("2026-12-07");
    // not an existing cohort (also anything that is not a date): default
    for (const bad of ["2026-12-08", "'; drop table users;--", "", "2027-01-11x"]) {
      expect(pickCohort({ requested: bad, cohorts, open: OPEN, hasStarted: started })).toBe("2026-12-07");
    }
    // both started: the newest; none started: the open cohort
    expect(pickCohort({ requested: undefined, cohorts, open: OPEN, hasStarted: () => true })).toBe(OPEN);
    expect(pickCohort({ requested: undefined, cohorts, open: OPEN, hasStarted: () => false })).toBe(OPEN);
    expect(pickCohort({ requested: undefined, cohorts: [], open: undefined, hasStarted: () => false })).toBeNull();
  });
  it("each participant's day comes from their own cohort (the same instant is day 11 for December and before start for January)", () => {
    const now = new Date("2026-12-17T10:00:00Z");
    const dayOf = (start: string | null) => (start ? currentDayOf(dayStatusAt(now, makeSchedule(start))) : 0);
    expect(dayOf("2026-12-07")).toBe(11);
    expect(dayOf("2027-01-11")).toBe(0);
    expect(dayOf("2026-11-01")).toBe(15);
    const users = [u("dec", { startDate: "2026-12-07" }), u("jan", { startDate: "2027-01-11" })];
    const rows = buildProgressRows({
      users,
      completions: [c("dec", 10, "habit")],
      habitChecks: [],
      currentDay: (x) => dayOf(x.startDate),
      adminUsernames: undefined,
    });
    const dec = rows.find((r) => r.id === "dec")!;
    const jan = rows.find((r) => r.id === "jan")!;
    expect(dec.days.filter((d) => d.open)).toHaveLength(11);
    expect(dec.group).toBe("on_track"); // last mark on day 10, day 11 is open
    expect(jan.group).toBe("waiting");
    expect(jan.days.some((d) => d.open)).toBe(false);
  });
});
