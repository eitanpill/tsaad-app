import { expect, test } from "@playwright/test";
import { axe, clock, createUser, pool, expectReflowAndTargets, open, overflowingElements, shot, type Session } from "./helpers";

/**
 * Stage 10 on server B (LIVE_TIME_DAY14 20:00 as the offer anchor, window 48h, session and Yesodot links set, bundle link unset, contacts set).
 * Day 14 = 2026-12-14, a recorded day since 19.12.2026: the offer opens when day 14 opens (05:00) and closes 48 hours after
 * the anchor (20:00 + 60 minutes), on 2026-12-16 21:00.
 * Yesodot shares the same window: valid until 2026-12-16 21:00, open to everyone before day 14 too.
 */
test.use({ baseURL: "http://localhost:3101" });

const TT = {
  beforeDay14: "2026-12-14T04:30:00+02:00",
  open: "2026-12-14T21:30:00+02:00",
  lastMinute: "2026-12-16T20:59:00+02:00",
  expired: "2026-12-16T21:01:00+02:00",
  yesodotBeforeDay14: "2026-12-05T10:00:00+02:00",
  yesodotExpired: "2026-12-16T21:01:00+02:00",
};

let s: Session;
test.beforeAll(async ({ browser }) => {
  s = await createUser(browser, "ofb");
});

test("offer is not yet open before day 14 opens (05:00), and no price or link is in the page", async ({ browser }) => {
  const { ctx, page } = await open(browser, s, TT.beforeDay14, "/offer");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ההצעה תופיע כאן ביום 14");
  const html = await page.content();
  for (const x of ["271 ₪", "139 ₪", "pay.example.test"]) expect(html).not.toContain(x);
  await axe(page);
  await ctx.close();
});

test("open: window text with the server deadline, session and bundle cards, Yesodot separate; UTM links; bundle disabled", async ({ browser }) => {
  const { ctx, page } = await open(browser, s, TT.open, "/offer");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ההמשך אחרי 14 הימים");
  await expect(page.getByText(/ההצעה פתוחה עד .*21:00\./)).toBeVisible();
  // no countdown: the page has no live-updating time element
  // (the hidden announcer of an automatic refresh is the only live region, and it holds no time)
  expect(await page.locator("main [aria-live]:not([data-refresh-announcer]), main time").count()).toBe(0);

  const session = page.getByRole("link", { name: "לקביעת פגישת הזום האישית" });
  // the button points at the counting redirect, which sends on to the configured URL (checked in the /go test below)
  await expect(session).toHaveAttribute("href", "/go/session");
  await expect(session).toHaveAttribute("rel", "noopener noreferrer");

  await expect(page.getByRole("heading", { level: 2, name: "פגישת זום אישית" })).toBeVisible();
  await expect(page.getByText("271 ₪")).toBeVisible();
  await expect(page.getByText("45 דקות עם אביטל. שיחה אישית והכוונה להמשך.")).toBeVisible();
  await expect(page.getByText("5 מקומות.")).toBeVisible(); // SESSION_SPOTS is set on this server only
  await expect(page.getByText("139 ₪")).toBeVisible();
  const bundle = page.getByRole("button", { name: "לפרטים ולהזמנה של הבאנדל" });
  await expect(bundle).toHaveAttribute("aria-disabled", "true");
  await expect(page.locator("#ofr-bundle-note")).toHaveText("הכפתור יהיה פעיל כשהקישור יהיה מוכן.");

  const yes = page.getByRole("heading", { level: 2, name: "יסודות היוגה" });
  await expect(yes).toBeVisible();
  await expect(page.getByText("1,265 ₪")).toBeVisible();
  expect(await page.locator("main").innerText()).not.toMatch(/\[[A-Z_*0-9]+\]/);
  await expectReflowAndTargets(page);
  await shot(page, "offer-open");
  await axe(page);
  await ctx.close();
});

test("open offer at 200% browser zoom on a 390px phone (CSS viewport 195px): no horizontal scroll, CTAs fit", async ({ browser }) => {
  const ctx = await browser.newContext({ storageState: s.storageState, viewport: { width: 195, height: 422 }, deviceScaleFactor: 2, extraHTTPHeaders: clock(TT.open) });
  const page = await ctx.newPage();
  await page.goto("/offer");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ההמשך אחרי 14 הימים");
  expect(await overflowingElements(page)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  for (const el of await page.locator(".ofr-cta").all()) {
    const b = (await el.boundingBox())!;
    expect(b.x).toBeGreaterThanOrEqual(0);
    expect(b.x + b.width).toBeLessThanOrEqual(195.5);
  }
  if (process.env.SHOTS_DIR) await page.screenshot({ path: `${process.env.SHOTS_DIR}/offer-open-zoom200-390.png`, fullPage: true });
  await ctx.close();
});

test("open until the last minute, then expired (server clock), Yesodot card hidden too", async ({ browser }) => {
  let o = await open(browser, s, TT.lastMinute, "/offer");
  await expect(o.page.getByRole("link", { name: "לקביעת פגישת הזום האישית" })).toBeVisible();
  await o.ctx.close();
  o = await open(browser, s, TT.expired, "/offer");
  await expect(o.page.getByText("ההצעה הסתיימה.")).toBeVisible();
  const html = await o.page.content();
  for (const x of ["271 ₪", "139 ₪", "session271"]) expect(html).not.toContain(x);
  // the Yesodot price is part of the same 48h window: once it closes, the card (and its price) is gone
  await expect(o.page.getByRole("heading", { level: 2, name: "יסודות היוגה" })).toHaveCount(0);
  expect(html).not.toContain("1,265");
  await shot(o.page, "offer-expired");
  await axe(o.page);
  await o.ctx.close();
});

test("a client cannot move the clock: the real server clock decides (no test header, no test key)", async ({ browser }) => {
  const ctx = await browser.newContext({ storageState: s.storageState, extraHTTPHeaders: { "x-tsaad-test-now": TT.open } });
  const page = await ctx.newPage();
  await page.goto("/offer");
  // without the run key the header is ignored; the env clock (2026-12-04) applies: not yet
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ההצעה תופיע כאן ביום 14");
  await ctx.close();
});

test("yesodot: valid until the offer window end (also before day 14), CTA link with UTM; after the window no button", async ({ browser }) => {
  let o = await open(browser, s, TT.lastMinute, "/yesodot");
  await expect(o.page.getByText(/המחיר הזה תקף עד .*21:00\./)).toBeVisible();
  await o.ctx.close();
  o = await open(browser, s, TT.yesodotBeforeDay14, "/yesodot");
  await expect(o.page.getByText(/המחיר הזה תקף עד .*21:00\./)).toBeVisible();
  const a = o.page.getByRole("link", { name: "להרשמה ליסודות היוגה" });
  await expect(a).toHaveAttribute("href", "/go/yesodot");
  await shot(o.page, "yesodot-valid");
  await axe(o.page);
  await o.ctx.close();

  o = await open(browser, s, TT.yesodotExpired, "/yesodot");
  await expect(o.page.getByText("המחיר הזה כבר לא תקף.")).toBeVisible();
  await expect(o.page.getByRole("link", { name: "להרשמה ליסודות היוגה" })).toHaveCount(0);
  await expect(o.page.getByRole("button", { name: "להרשמה ליסודות היוגה" })).toHaveCount(0);
  await axe(o.page);
  await o.ctx.close();
});

test("Today tile follows the offer state and the landing CTA is a real link when configured", async ({ browser, page }) => {
  const o = await open(browser, s, TT.open, "/today");
  await expect(o.page.locator(".t-entry h2")).toHaveText("ההמשך אחרי 14 הימים");
  await expect(o.page.locator(".t-entry")).not.toContainText("271");
  await o.ctx.close();

  await page.setExtraHTTPHeaders(clock("2026-12-02T12:00:00+02:00")); // registration is still open on day 2
  await page.goto("/tsaad");
  await expect(page.getByRole("link", { name: "אני בפנים, להרשמה לאתגר" }).first()).toHaveAttribute("href", "/go/challenge");
  await axe(page);
});

test("legal pages show the configured contacts as links", async ({ page }) => {
  await page.goto("/legal/accessibility");
  await expect(page.getByRole("link", { name: "access@example.test" })).toHaveAttribute("href", "mailto:access@example.test");
  await page.goto("/legal/privacy");
  await expect(page.getByRole("link", { name: "privacy@example.test" }).first()).toBeVisible();
  await page.goto("/legal/terms");
  await expect(page.getByRole("link", { name: "050-123-4567" })).toHaveAttribute("href", "tel:0501234567");
  await axe(page);
});

test("/go/[offer] counts a click and redirects only to the configured https URL (never to user input)", async ({ browser, playwright }) => {
  const count = async (offer: string) =>
    Number((await pool.query("select coalesce(sum(clicks), 0)::int as n from offer_clicks where offer = $1", [offer])).rows[0].n);
  // a signed-in participant inside the day-14 window
  const ctx = await browser.newContext({ storageState: s.storageState, extraHTTPHeaders: clock(TT.open) });
  const request = ctx.request;
  const before = await count("session");
  const r = await request.get("/go/session?to=https://evil.example.test&next=//evil.example.test", { maxRedirects: 0 });
  expect(r.status()).toBe(302);
  const loc = new URL(r.headers()["location"]);
  expect(loc.origin + loc.pathname).toBe("https://pay.example.test/session271");
  expect(loc.searchParams.get("ref")).toBe("app");
  expect(loc.searchParams.get("utm_source")).toBe("tsaad_app");
  expect(loc.searchParams.get("utm_medium")).toBe("app");
  expect(loc.searchParams.get("utm_campaign")).toBe("session271");
  expect(loc.searchParams.has("to")).toBe(false);
  expect(await count("session")).toBe(before + 1);

  // a HEAD, a browser prefetch and a link-preview bot get the same redirect but are not counted
  const head = await request.head("/go/session", { maxRedirects: 0 });
  expect(head.status()).toBe(302);
  const pre = await request.get("/go/session", { maxRedirects: 0, headers: { "sec-purpose": "prefetch" } });
  expect(pre.status()).toBe(302);
  const bot = await request.get("/go/session", { maxRedirects: 0, headers: { "user-agent": "WhatsApp/2.23.20" } });
  expect(bot.status()).toBe(302);
  expect(await count("session")).toBe(before + 1);

  // the participant price is not a public link: outside the window or signed out, back to the app (not counted)
  const early = await request.get("/go/session", { maxRedirects: 0, headers: clock(TT.beforeDay14) });
  expect(early.headers()["location"]).toBe("/offer");
  const late = await request.get("/go/yesodot", { maxRedirects: 0, headers: clock(TT.yesodotExpired) });
  expect(late.headers()["location"]).toBe("/yesodot");
  const anon = await playwright.request.newContext({ baseURL: "http://localhost:3101", extraHTTPHeaders: clock(TT.open) });
  expect((await anon.get("/go/session", { maxRedirects: 0 })).headers()["location"]).toBe("/login");
  expect(await count("session")).toBe(before + 1);

  // registration for the challenge closes at the start of day 3: the sign-up link then goes to the sales page
  const c = await anon.get("/go/challenge", { maxRedirects: 0, headers: clock("2026-12-02T10:00:00+02:00") });
  expect(c.status()).toBe(302);
  expect(c.headers()["location"]).toBe("https://pay.example.test/challenge79");
  const closed = await anon.get("/go/challenge", { maxRedirects: 0, headers: clock("2026-12-03T06:00:00+02:00") });
  expect(closed.headers()["location"]).toBe("/tsaad");

  // the bundle link is unset on this server; unknown keys and anything that looks like a URL are plain 404s and count nothing
  const total = async () => Number((await pool.query("select coalesce(sum(clicks), 0)::int as n from offer_clicks")).rows[0].n);
  const t0 = await total();
  for (const path of ["/go/bundle", "/go/nope", "/go/https:%2F%2Fevil.example.test", "/go/%2F%2Fevil.example.test", "/go/SESSION"]) {
    const x = await request.get(path, { maxRedirects: 0 });
    expect(x.status(), path).toBe(404);
    expect(x.headers()["location"], path).toBeUndefined();
  }
  expect(await total()).toBe(t0);
  await anon.dispose();
  await ctx.close();
});
