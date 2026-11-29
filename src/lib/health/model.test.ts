import { describe, expect, it } from "vitest";
import { parseHealthForm } from "./model";

describe("parseHealthForm", () => {
  it("accepts the checked declaration and stores the single status", () => {
    expect(parseHealthForm({ agree: "on" })).toEqual({
      ok: true,
      status: "no_known_condition",
    });
  });
  it("rejects when the box is not checked or the value is forged", () => {
    expect(parseHealthForm({ agree: null })).toEqual({
      ok: false,
      error: "confirmRequired",
    });
    expect(parseHealthForm({ agree: "yes" })).toEqual({
      ok: false,
      error: "confirmRequired",
    });
  });
});
