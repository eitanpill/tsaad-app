import { describe, expect, it } from "vitest";
import { cohortKey, effectiveStartDate, isIsoDate } from "./cohort";
import { dayStatusAt, makeSchedule } from "./schedule";

describe("cohort dates", () => {
  it("accepts only real calendar dates", () => {
    expect(isIsoDate("2027-01-11")).toBe(true);
    for (const bad of ["2027-02-30", "11/01/2027", "2027-1-1", "", null, undefined, 20270111]) expect(isIsoDate(bad)).toBe(false);
  });
  it("the participant's own date wins; without it (or an invalid one) the open cohort applies", () => {
    expect(effectiveStartDate("2026-12-07", "2027-01-11")).toBe("2026-12-07");
    expect(effectiveStartDate(null, "2027-01-11")).toBe("2027-01-11");
    expect(effectiveStartDate(undefined, undefined)).toBeUndefined();
    expect(effectiveStartDate("garbage", "2027-01-11")).toBe("2027-01-11");
  });
  it("builds the env suffix", () => {
    expect(cohortKey("2027-01-11")).toBe("20270111");
  });
  it("the same instant is day 11 for the December cohort and before start for the January one", () => {
    const now = new Date("2026-12-17T10:00:00Z");
    expect(dayStatusAt(now, makeSchedule("2026-12-07"))).toEqual({ phase: "active", day: 11 });
    expect(dayStatusAt(now, makeSchedule("2027-01-11"))).toEqual({ phase: "before_start" });
  });
});
