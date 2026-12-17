import { describe, expect, it } from "vitest";
import { mergeCohortRuns, runPerCohort } from "./index";

const skipped = (reason: string) => ({ mode: "skipped" as "skipped" | "live", day: undefined as number | undefined, skipped: reason, claimed: 0, sent: 0, failed: 0, removedSubscriptions: 0 });
const ran = (day: number, claimed: number, ghl?: number) => ({
  mode: "live" as "skipped" | "live", day: day as number | undefined, claimed, sent: claimed, failed: 0, removedSubscriptions: 0, ...(ghl === undefined ? {} : { ghl: { mode: "dry" as const, claimed: ghl } }),
});

describe("mergeCohortRuns", () => {
  it("one cohort that ran: identical to its own result (no extra fields)", () => {
    const r = ran(11, 3, 2);
    expect(mergeCohortRuns([{ start: "2026-12-07", result: r }, { start: "2027-01-11", result: skipped("no_active_day") }])).toEqual(r);
  });
  it("all skipped: the first result (the open cohort)", () => {
    const a = skipped("no_active_day");
    expect(mergeCohortRuns([{ start: "2027-01-11", result: a }, { start: "2026-12-07", result: skipped("day_not_opened_today") }])).toBe(a);
  });
  it("two cohorts that ran: sums, the first one's day, and counts-only byCohort", () => {
    const m = mergeCohortRuns([
      { start: "2026-12-14", result: ran(4, 2, 1) },
      { start: "2026-12-07", result: ran(11, 3, 2) },
    ]) as ReturnType<typeof ran> & { byCohort: Record<string, unknown> };
    expect(m).toMatchObject({ mode: "live", day: 4, claimed: 5, sent: 5, ghl: { mode: "dry", claimed: 3 } });
    expect(m.byCohort).toEqual({
      "2026-12-14": { day: 4, claimed: 2, sent: 2, failed: 0 },
      "2026-12-07": { day: 11, claimed: 3, sent: 3, failed: 0 },
    });
  });
});

describe("runPerCohort", () => {
  it("a failure in one cohort does not skip the cohorts after it, and is rethrown after they ran", async () => {
    const seen: string[] = [];
    const boom = new Error("boom");
    await expect(
      runPerCohort(["2027-01-11", "2026-12-07"], "2027-01-11", async (c) => {
        seen.push(c.start);
        expect(c.open).toBe("2027-01-11");
        if (c.start === "2027-01-11") throw boom;
        return ran(14, 2);
      }),
    ).rejects.toBe(boom);
    expect(seen).toEqual(["2027-01-11", "2026-12-07"]);
  });
  it("no failure: the merged result", async () => {
    const r = ran(11, 3);
    await expect(runPerCohort(["2026-12-07"], "2026-12-07", async () => r)).resolves.toEqual(r);
  });
});
