import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/config", () => ({ getConfig: () => ({ env: { ADMIN_USERNAMES: "pit,avital" } }) }));
vi.mock("@/db", () => ({ getDb: () => ({}) }));
vi.mock("@/lib/auth/dal", () => ({ requireUser: vi.fn() }));
const hasCurrentDeclaration = vi.fn();
vi.mock("./declaration", () => ({ hasCurrentDeclaration: (...a: unknown[]) => hasCurrentDeclaration(...a) }));
import { hasParticipantAccess, isMissingRelation } from "./gate";

const user = (username: string) => ({ userId: "u1", username, displayName: username });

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

describe("hasParticipantAccess", () => {
  beforeEach(() => hasCurrentDeclaration.mockReset());
  it("admins pass without a declaration lookup", async () => {
    expect(await hasParticipantAccess(user("pit"))).toBe(true);
    expect(hasCurrentDeclaration).not.toHaveBeenCalled();
  });
  it("participant without a current declaration is refused", async () => {
    hasCurrentDeclaration.mockResolvedValue(false);
    expect(await hasParticipantAccess(user("dana"))).toBe(false);
  });
  it("participant with a current declaration passes", async () => {
    hasCurrentDeclaration.mockResolvedValue(true);
    expect(await hasParticipantAccess(user("dana"))).toBe(true);
  });
  it("missing table lets the user through, other errors throw", async () => {
    hasCurrentDeclaration.mockRejectedValueOnce(Object.assign(new Error("x"), { code: "42P01" }));
    expect(await hasParticipantAccess(user("dana"))).toBe(true);
    hasCurrentDeclaration.mockRejectedValueOnce(new Error("boom"));
    await expect(hasParticipantAccess(user("dana"))).rejects.toThrow("boom");
  });
});
