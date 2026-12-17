import { describe, expect, it } from "vitest";
import { liveInputsFor } from "./config";

const ENV = {
  LIVE_TIME_DAY0: "19:00",
  LIVE_URL_DAY0: "https://z.example/0",
  LIVE_TIME_DAY7: "20:00",
  LIVE_TIME_DAY14: "20:30",
  LIVE_URL_DAY14: "https://z.example/14",
  LIVE_TIME_DAY0_20270111: "18:00",
  LIVE_URL_DAY14_20270111: "https://z.example/jan14",
  LIVE_TIME_DAY14_20270111: "21:15",
};

describe("liveInputsFor (per-cohort live settings)", () => {
  it("without a cohort, or for a cohort with no override, only the generic keys apply", () => {
    for (const start of [undefined, "2026-12-07"]) {
      expect(liveInputsFor(ENV, start)).toEqual({
        0: { time: "19:00", url: "https://z.example/0" },
        7: { time: "20:00", url: undefined },
        14: { time: "20:30", url: "https://z.example/14" },
      });
    }
  });
  it("a suffixed key wins over the generic one, key by key (time and url separately)", () => {
    expect(liveInputsFor(ENV, "2027-01-11")).toEqual({
      0: { time: "18:00", url: "https://z.example/0" }, // time overridden, url generic
      7: { time: "20:00", url: undefined },
      14: { time: "21:15", url: "https://z.example/jan14" },
    });
  });
  it("an override for another cohort or a malformed suffix is ignored", () => {
    expect(liveInputsFor({ LIVE_TIME_DAY7_20270118: "10:00", LIVE_TIME_DAY7: "20:00" }, "2027-01-11")[7].time).toBe("20:00");
    expect(liveInputsFor({ LIVE_TIME_DAY7_2027011: "10:00" }, "2027-01-11")[7].time).toBeUndefined();
  });
  it("non-string values are never used", () => {
    expect(liveInputsFor({ LIVE_TIME_DAY7: 5, LIVE_TIME_DAY7_20270111: undefined }, "2027-01-11")[7].time).toBeUndefined();
  });
});
