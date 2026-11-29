import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { proxy } from "./proxy";

const csp = async (path: string) =>
  (await proxy(new NextRequest(`https://app.example.test${path}`))).headers.get("Content-Security-Policy") ?? "";

afterEach(() => vi.unstubAllEnvs());

describe("proxy CSP and the Meta pixel", () => {
  it("no pixel id: no Meta host anywhere, also on the sales page", async () => {
    vi.stubEnv("META_PIXEL_ID", "");
    expect(await csp("/tsaad")).not.toContain("facebook");
  });
  it("with a valid id: Meta hosts on /tsaad only", async () => {
    vi.stubEnv("META_PIXEL_ID", "123456789012");
    expect(await csp("/tsaad")).toContain("https://connect.facebook.net");
    for (const p of ["/today", "/login", "/legal/privacy", "/"]) expect(await csp(p)).not.toContain("facebook");
  });
  it("an invalid id never opens the CSP", async () => {
    vi.stubEnv("META_PIXEL_ID", "abc https://evil.test");
    expect(await csp("/tsaad")).not.toContain("facebook");
    expect(await csp("/tsaad")).not.toContain("evil");
  });
  it("Clarity: hosts on /tsaad only, and only with a valid project id", async () => {
    vi.stubEnv("META_PIXEL_ID", "");
    vi.stubEnv("CLARITY_PROJECT_ID", "zl35x0m4al");
    expect(await csp("/tsaad")).toContain("https://*.clarity.ms");
    expect(await csp("/tsaad")).not.toContain("facebook");
    for (const p of ["/today", "/login", "/legal/privacy"]) expect(await csp(p)).not.toContain("clarity");
    vi.stubEnv("CLARITY_PROJECT_ID", "bad id");
    expect(await csp("/tsaad")).not.toContain("clarity");
  });
});
