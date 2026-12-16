import { describe, expect, it, vi } from "vitest";
import { CHALLENGE_PRICE_ILS } from "@/content/copy.he";
import { capiConfig, checkoutPayload, sendCheckoutEvent, validEventId } from "./capi";

const EID = "1b4e28ba-2fa1-41d2-883f-0016d3cca427";
const base = {
  eventId: EID,
  sourceUrl: "https://14days.yogit-yoga.co.il/tsaad",
  ip: "203.0.113.7",
  userAgent: "Mozilla/5.0 test",
  cookieHeader: "a=1; _fbp=fb.1.1795926000000.123456789; _fbc=fb.1.1795926000000.AbCd-1_2; session=secret",
  value: CHALLENGE_PRICE_ILS,
  nowMs: 1_795_926_000_000,
};

describe("meta conversions api", () => {
  it("only sends with a valid pixel id and a token", () => {
    expect(capiConfig({ META_PIXEL_ID: "1102227115079573", META_CAPI_TOKEN: "tok" })).toEqual({ pixelId: "1102227115079573", token: "tok" });
    expect(capiConfig({ META_PIXEL_ID: "1102227115079573" })).toBeNull();
    expect(capiConfig({ META_PIXEL_ID: "bad", META_CAPI_TOKEN: "tok" })).toBeNull();
    expect(capiConfig({ META_PIXEL_ID: "1102227115079573", META_CAPI_TOKEN: "t", META_CAPI_TEST_CODE: "TEST123" })?.testCode).toBe("TEST123");
    expect(capiConfig({ META_PIXEL_ID: "1102227115079573", META_CAPI_TOKEN: "t", META_CAPI_TEST_CODE: "x y" })?.testCode).toBeUndefined();
  });

  it("accepts only a uuid event id", () => {
    expect(validEventId(EID)).toBe(EID);
    for (const bad of [null, "", "abc", `${EID}x`, "../../x", "1b4e28ba-2fa1-41d2-883f-0016d3cca42"]) expect(validEventId(bad)).toBeNull();
  });

  it("payload: InitiateCheckout with the shared id, IP, UA and Meta cookies only (no other cookies, no PII)", () => {
    const p = checkoutPayload(base);
    expect(p).toEqual({
      data: [
        {
          event_name: "InitiateCheckout",
          event_time: 1_795_926_000,
          event_id: EID,
          action_source: "website",
          event_source_url: "https://14days.yogit-yoga.co.il/tsaad",
          user_data: {
            client_ip_address: "203.0.113.7",
            client_user_agent: "Mozilla/5.0 test",
            fbp: "fb.1.1795926000000.123456789",
            fbc: "fb.1.1795926000000.AbCd-1_2",
          },
          custom_data: { value: CHALLENGE_PRICE_ILS, currency: "ILS" },
        },
      ],
    });
    expect(JSON.stringify(p)).not.toContain("secret");
  });

  it("drops malformed Meta cookies and missing fields", () => {
    const p = checkoutPayload({ ...base, ip: null, userAgent: null, cookieHeader: "_fbp=<script>; _fbc=fb.1.x.y" });
    expect(p.data[0].user_data).toEqual({});
  });

  it("posts to the pixel's events endpoint with the token in the body, and never throws", async () => {
    const f = vi.fn(async () => new Response("{}", { status: 200 }));
    const r = await sendCheckoutEvent({ pixelId: "1102227115079573", token: "tok", testCode: "TEST1" }, base, f as unknown as typeof fetch);
    expect(r).toEqual({ ok: true, status: 200 });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://graph.facebook.com/v24.0/1102227115079573/events");
    expect(url).not.toContain("tok");
    const body = JSON.parse(String(init.body));
    expect(body.access_token).toBe("tok");
    expect(body.test_event_code).toBe("TEST1");
    const boom = vi.fn(async () => {
      throw new Error("network");
    });
    expect(await sendCheckoutEvent({ pixelId: "1", token: "t" }, base, boom as unknown as typeof fetch)).toEqual({ ok: false });
  });
});
