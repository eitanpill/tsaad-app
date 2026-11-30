import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { isMissingRelation } from "./gate";

describe("isMissingRelation", () => {
  it("finds 42P01 nested in drizzle's cause", () => {
    const pg = Object.assign(new Error('relation "health_declarations" does not exist'), { code: "42P01" });
    expect(isMissingRelation(Object.assign(new Error("Failed query"), { cause: pg }))).toBe(true);
  });
  it("ignores other errors", () => {
    expect(isMissingRelation(Object.assign(new Error("x"), { code: "23505" }))).toBe(false);
    expect(isMissingRelation(null)).toBe(false);
  });
});
