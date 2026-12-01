import { describe, expect, it, vi } from "vitest";
import { directUrl, main } from "./vercel-migrate.mjs";

describe("vercel-migrate (build-time migrations)", () => {
  it("turns a Neon pooler host into the direct host and leaves other hosts alone", () => {
    expect(directUrl("postgresql://u:p@ep-abc-123-pooler.eu-central-1.aws.neon.tech/db?sslmode=require")).toBe(
      "postgresql://u:p@ep-abc-123.eu-central-1.aws.neon.tech/db?sslmode=require",
    );
    expect(directUrl("postgresql://u:p@ep-abc-123.eu-central-1.aws.neon.tech/db")).toBe("postgresql://u:p@ep-abc-123.eu-central-1.aws.neon.tech/db");
  });
  it("does nothing outside a Vercel production build", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    expect(await main({ VERCEL_ENV: "preview", DATABASE_URL: "postgresql://u:p@127.0.0.1:1/db" } as never)).toBe(0);
    expect(await main({} as never)).toBe(0);
    log.mockRestore();
  });
  it("fails a production build with no database url, and never prints a url", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(await main({ VERCEL_ENV: "production" } as never)).toBe(1);
    expect(await main({ VERCEL_ENV: "production", DATABASE_URL: "not a url" } as never)).toBe(1);
    expect(err.mock.calls.flat().join(" ")).not.toContain("postgres");
    err.mockRestore();
  });
});
