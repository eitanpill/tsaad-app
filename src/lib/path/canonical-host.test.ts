import { describe, expect, it } from "vitest";
import { canonicalRedirect } from "./canonical-host";

const base = { appOrigin: "https://14days.example.co.il", vercelEnv: "production", pathAndQuery: "/login?next=%2Ftoday" };

describe("canonicalRedirect", () => {
  it("sends a production *.vercel.app request to the main origin, same path and query", () => {
    expect(canonicalRedirect({ ...base, host: "tsaad-app.vercel.app" })).toBe("https://14days.example.co.il/login?next=%2Ftoday");
    expect(canonicalRedirect({ ...base, host: "TSAAD-APP-abc123.vercel.app" })).toBe("https://14days.example.co.il/login?next=%2Ftoday");
  });
  it("leaves the main host, previews, other hosts and missing config alone", () => {
    expect(canonicalRedirect({ ...base, host: "14days.example.co.il" })).toBeNull();
    expect(canonicalRedirect({ ...base, host: "tsaad-app-git-x.vercel.app", vercelEnv: "preview" })).toBeNull();
    expect(canonicalRedirect({ ...base, host: "localhost:3000" })).toBeNull();
    expect(canonicalRedirect({ ...base, host: "tsaad-app.vercel.app", appOrigin: undefined })).toBeNull();
    expect(canonicalRedirect({ ...base, host: null })).toBeNull();
  });
});
