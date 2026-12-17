import { describe, expect, it } from "vitest";
import { makeSchedule } from "@/lib/days";
import { offerState, yesodotValidity } from "./model";
import { getOfferInputs } from "./config";

const ENV = { LIVE_TIME_DAY14: "20:00", LIVE_TIME_DAY14_20270111: "19:00", OFFER_WINDOW_HOURS: 48 } as never;

describe("offer inputs per cohort", () => {
  it("use the cohort's own day-14 live time (suffixed key), else the generic one; the window length is shared", () => {
    expect(getOfferInputs(ENV, "2027-01-11")).toEqual({ liveTime: "19:00", windowHours: 48 });
    expect(getOfferInputs(ENV, "2026-12-07")).toEqual({ liveTime: "20:00", windowHours: 48 });
    expect(getOfferInputs(ENV, undefined)).toEqual({ liveTime: "20:00", windowHours: 48 });
  });
  it("December's window opens at the end of its own day-14 live and is unaffected by the January cohort", () => {
    const dec = makeSchedule("2026-12-07");
    const jan = makeSchedule("2027-01-11");
    const decIn = getOfferInputs(ENV, "2026-12-07");
    const janIn = getOfferInputs(ENV, "2027-01-11");
    const t = new Date("2026-12-20T21:30:00+02:00"); // 20:00 live + 90 min
    expect(offerState(t, dec, decIn).state).toBe("open");
    expect(offerState(t, jan, janIn).state).toBe("notYet");
    expect(yesodotValidity(t, dec, decIn).kind).toBe("valid");
    // 48h after the end of the December live (20.12 21:30 + 48h): expired for December, January untouched
    const later = new Date("2026-12-22T22:00:00+02:00");
    expect(offerState(later, dec, decIn).state).toBe("expired");
    expect(offerState(later, jan, janIn).state).toBe("notYet");
  });
});
