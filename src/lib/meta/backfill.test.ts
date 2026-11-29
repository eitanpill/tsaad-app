import { describe, expect, it } from "vitest";
import { PURCHASE_AUTO_SINCE, backfillEventId, purchaseBackfillEligible } from "./backfill";

const now = new Date("2026-11-29T07:00:00Z");
const at = (iso: string) => new Date(iso);

describe("purchase backfill eligibility", () => {
  it("only GHL signups before automatic sending went live, within Meta's 7-day window", () => {
    expect(purchaseBackfillEligible({ createdAt: at("2026-11-29T06:10:23Z"), hasGhlContact: true }, now)).toBe(true);
    expect(purchaseBackfillEligible({ createdAt: at("2026-11-29T06:10:23Z"), hasGhlContact: false }, now)).toBe(false);
    expect(purchaseBackfillEligible({ createdAt: PURCHASE_AUTO_SINCE, hasGhlContact: true }, now)).toBe(false);
    expect(purchaseBackfillEligible({ createdAt: at("2026-11-29T06:20:00Z"), hasGhlContact: true }, now)).toBe(false);
    expect(purchaseBackfillEligible({ createdAt: at("2026-11-29T06:10:23Z"), hasGhlContact: true }, at("2026-12-06T06:00:00Z"))).toBe(false);
  });
  it("uses a stable event id per user (a second click is deduplicated by Meta)", () => {
    expect(backfillEventId("abc")).toBe("ghl-backfill:abc");
  });
});
