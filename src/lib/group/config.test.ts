import { describe, expect, it } from "vitest";
import { groupUrlFor } from "./config";
import { COMMUNITY_GROUP_URL } from "@/content/social";
import { parseEnv } from "@/config/env";

describe("groupUrlFor", () => {
  it("December cohort keeps its own group", () => {
    expect(groupUrlFor({}, "2026-12-07")).toBe(COMMUNITY_GROUP_URL);
  });
  it("January cohort gets its own group, not December's", () => {
    expect(groupUrlFor({}, "2027-01-11")).toBe("https://chat.whatsapp.com/JZ6dRVHlNfY6I7IpxBdhcp?s=cl&p=a&iam=2");
    expect(groupUrlFor({}, "2027-01-11")).not.toBe(COMMUNITY_GROUP_URL);
  });
  it("a cohort with no group gets none", () => {
    expect(groupUrlFor({}, "2027-02-15")).toBeNull();
    expect(groupUrlFor({}, undefined)).toBeNull();
  });
  it("env override per cohort wins", () => {
    const env = { COMMUNITY_GROUP_URL_20270111: "https://chat.whatsapp.com/JanGroup123" };
    expect(groupUrlFor(env, "2027-01-11")).toBe("https://chat.whatsapp.com/JanGroup123");
    expect(groupUrlFor({}, "2027-01-11")).not.toBe("https://chat.whatsapp.com/JanGroup123");
    expect(groupUrlFor(env, "2026-12-07")).toBe(COMMUNITY_GROUP_URL);
  });
  it("env accepts only WhatsApp invite links", () => {
    expect(parseEnv({ COMMUNITY_GROUP_URL_20270111: "https://chat.whatsapp.com/AbC123?mode=gi_t" }).COMMUNITY_GROUP_URL_20270111).toBe(
      "https://chat.whatsapp.com/AbC123?mode=gi_t",
    );
    expect(() => parseEnv({ COMMUNITY_GROUP_URL_20270111: "https://evil.example/x" })).toThrow(/COMMUNITY_GROUP_URL_20270111/);
    expect(() => parseEnv({ COMMUNITY_GROUP_URL_20270111: "javascript:alert(1)" })).toThrow();
  });
});
