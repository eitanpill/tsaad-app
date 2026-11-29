import { mkdirSync, writeFileSync } from "node:fs";
import { test, type Browser, type Page } from "@playwright/test";
import { clock, createUser, pool, type Session } from "./helpers";

// Local only (not committed): demo-data screenshots for the explainer/promo videos. VIDEO_SHOTS=<dir>.
const OUT = process.env.VIDEO_SHOTS!;
const IPHONE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const ANDROID_UA =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";

let s: Session;
async function seed(rows: Array<[number, string]>) {
  await pool.query("delete from action_completions where user_id = $1", [s.userId]);
  await pool.query("delete from habit_checks where user_id = $1", [s.userId]);
  for (const [day, action] of rows) await pool.query("insert into action_completions (user_id, day, action) values ($1, $2, $3)", [s.userId, day, action]);
}

async function page(browser: Browser, now: string, url: string, ua?: string) {
  const ctx = await browser.newContext({
    storageState: s.storageState,
    extraHTTPHeaders: clock(now),
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    reducedMotion: "reduce",
    locale: "he-IL",
    userAgent: ua,
    hasTouch: !!ua,
  });
  // Bunny player and thumbnails are not reachable here: show Avital's photo as the video poster.
  await ctx.route(/b-cdn\.net\/.*\.(jpg|webp|png)/, (r) => r.fulfill({ path: "public/avital/avital-hero-pose.jpg", contentType: "image/jpeg" }));
  await ctx.route(/iframe\.mediadelivery\.net/, (r) =>
    r.fulfill({ contentType: "text/html", body: "<body style='margin:0;background:#123021'></body>" }),
  );
  const p = await ctx.newPage();
  await p.goto(url);
  await p.waitForTimeout(1200);
  return { ctx, p };
}

async function snap(p: Page, name: string) {
  mkdirSync(OUT, { recursive: true });
  await p.waitForTimeout(500);
  const nav = p.locator(".bnav");
  if (await nav.count()) {
    await nav.screenshot({ path: `${OUT}/${name}--nav.png` });
    await p.evaluate(() => {
      const n = document.querySelector<HTMLElement>(".bnav");
      if (n) n.style.visibility = "hidden";
    });
  }
  await p.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
  const rects = await p.evaluate(() =>
    [...document.querySelectorAll("main h1, main h2, main h3, main button, main a, main label, main audio, main iframe, main img, main section, main fieldset, main li, main svg")].map((e) => {
      const r = e.getBoundingClientRect();
      return { tag: e.tagName.toLowerCase(), cls: (e.getAttribute("class") || "").slice(0, 40), text: (e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 50), x: Math.round(r.left), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) };
    }).filter((r) => r.w > 0 && r.h > 0),
  );
  writeFileSync(`${OUT}/${name}.json`, JSON.stringify(rects, null, 1));
}

test.beforeAll(async ({ browser }) => {
  s = await createUser(browser, "video");
  await pool.query("update users set display_name = 'נועה' where id = $1", [s.userId]);
});

test("video shots", async ({ browser }) => {
  test.setTimeout(240_000);
  const run = async (now: string, url: string, name: string, before?: (p: Page) => Promise<void>, ua?: string) => {
    const { ctx, p } = await page(browser, now, url, ua);
    if (before) await before(p);
    await snap(p, name);
    await ctx.close();
  };

  await seed([]);
  await run("2026-12-05T10:00:00+02:00", "/today", "before-start");
  await run("2026-12-06T10:00:00+02:00", "/today", "day0");
  await run("2026-12-10T14:00:00+02:00", "/install", "install-iphone", undefined, IPHONE_UA);
  await run("2026-12-10T14:00:00+02:00", "/install", "install-android", undefined, ANDROID_UA);
  await run("2026-12-10T14:00:00+02:00", "/reminders", "reminders");

  const day1 = "2026-12-07T08:00:00+02:00";
  await run(day1, "/today", "today-d1-0");
  await run(day1, "/today", "today-d1-why", async (p) => {
    await p.getByText("למה ההרגל הזה?").first().click();
    await p.waitForTimeout(600);
  });
  await run(day1, "/today", "today-d1-short", async (p) => {
    await p.getByRole("radio", { name: /התרגול הקצר/ }).check({ force: true });
  });
  await seed([[1, "habit"]]);
  await run(day1, "/today", "today-d1-1");
  await seed([[1, "habit"], [1, "move"]]);
  await run(day1, "/today", "today-d1-2");
  await seed([[1, "habit"], [1, "move"], [1, "meditate"]]);
  await run(day1, "/today", "today-d1-3");

  const full: Array<[number, string]> = [];
  for (let d = 1; d <= 8; d++) for (const a of d === 7 ? ["habit", "live"] : ["habit", "move", "meditate"]) if (!(d === 5 && a !== "habit") && !(d === 3 && a === "meditate")) full.push([d, a]);
  await seed(full);
  await run("2026-12-16T09:00:00+02:00", "/today", "today-d10-yesterday");
  await run("2026-12-16T09:00:00+02:00", "/path", "path-d10");

  await seed(full.filter(([d]) => d <= 6));
  await run("2026-12-13T10:00:00+02:00", "/today", "today-d7");
  await run("2026-12-13T20:30:00+02:00", "/live", "live-d7-open");

  const all: Array<[number, string]> = [];
  for (let d = 1; d <= 14; d++) for (const a of d === 7 || d === 14 ? ["habit", "live"] : ["habit", "move", "meditate"]) all.push([d, a]);
  await seed(all);
  await run("2026-12-20T21:30:00+02:00", "/today", "today-d14-done");
  await run("2026-12-22T10:00:00+02:00", "/today", "after-end");
});
