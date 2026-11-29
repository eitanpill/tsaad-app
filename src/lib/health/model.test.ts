import { describe, expect, it } from "vitest";
import { parseHealthForm } from "./model";

const all = { listen: "on", notMedical: "on", truthful: "on" };

describe("parseHealthForm", () => {
  it("accepts one of the two statuses with all three confirmations", () => {
    expect(parseHealthForm({ status: "no_known_condition", confirms: all })).toEqual({ ok: true, status: "no_known_condition" });
    expect(parseHealthForm({ status: "doctor_cleared", confirms: all })).toEqual({ ok: true, status: "doctor_cleared" });
  });
  it("rejects a missing or unknown status", () => {
    expect(parseHealthForm({ status: null, confirms: all })).toEqual({ ok: false, error: "statusRequired" });
    expect(parseHealthForm({ status: "fine", confirms: all })).toEqual({ ok: false, error: "statusRequired" });
  });
  it("rejects when any confirmation is missing", () => {
    expect(parseHealthForm({ status: "doctor_cleared", confirms: { listen: "on", notMedical: "on" } })).toEqual({ ok: false, error: "confirmRequired" });
    expect(parseHealthForm({ status: "doctor_cleared", confirms: { ...all, truthful: "yes" } })).toEqual({ ok: false, error: "confirmRequired" });
  });
});
