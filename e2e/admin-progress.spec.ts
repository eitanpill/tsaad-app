import { expect, test, type Browser } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { axe, clock, createUser, expectReflowAndTargets, overflowingElements, pool, SHOTS, T, type Session } from "./helpers";

/**
 * /admin/progress on server B (ADMIN_USERNAMES=e2eadmin, START_DATE 2026-12-01, test clock day 4). Read only:
 * who marked what, the pace, and click-to-chat links that open on the owner's phone (nothing is sent by the app).
 */
test.use({ baseURL: "http://localhost:3101" });
test.describe.configure({ mode: "serial" });

let admin: Session;
const seeded: string[] = [];
const unameOf = new Map<string, string>();

async function seed(name: string, phone: string | null, email: string | null, activated: boolean, marks: [number, string][]) {
  const uname = `prg-${seeded.length}-${Date.now().toString(36)}`;
  const r = await pool.query(
    `insert into users (username, display_name, email, phone, password_hash, activated_at)
     values ($1, $2, $3, $4, $5, $6) returning id`,
    [uname, name, email, phone, activated ? "x" : null, activated ? new Date() : null],
  );
  const id = r.rows[0].id as string;
  seeded.push(id);
  unameOf.set(name, uname);
  if (activated) await pool.query(`insert into health_declarations (user_id, version, status) values ($1, 'e2e', 'no_known_condition')`, [id]);
  for (const [day, action] of marks) {
    await pool.query(`insert into action_completions (user_id, day, action, completed_at) values ($1, $2, $3, $4)`, [
      id,
      day,
      action,
      `2026-12-0${day}T08:30:00+02:00`,
    ]);
  }
  return { id, uname };
}

async function adminPage(browser: Browser, width: number) {
  const ctx = await browser.newContext({
    storageState: admin.storageState,
    extraHTTPHeaders: clock(T.day4Noon),
    viewport: { width, height: 900 },
    deviceScaleFactor: SHOTS ? 2 : 1,
    locale: "he-IL",
  });
  return { ctx, page: await ctx.newPage() };
}

test.beforeAll(async ({ browser }) => {
  await pool.query("update users set username = 'old-' || substr(id::text, 1, 8) where username = 'e2eadmin'");
  admin = await createUser(browser, "pgadmin");
  await pool.query("update users set username = 'e2eadmin' where id = $1", [admin.userId]);
  await seed("נועה לוי", "+972501234567", "noa@example.test", true, [[1, "habit"], [1, "move"], [2, "habit"], [3, "meditate"], [4, "habit"], [4, "move"], [4, "meditate"]]);
  await seed("דנה כהן", "+972501234568", null, true, [[1, "habit"], [1, "move"]]);
  await seed("רותם אבני", null, "rotem@example.test", true, []);
  await seed("מיכל שגיא", "+972501234569", "michal@example.test", false, []);
  await seed("יעל ברק", "+972501234570", "yael@example.test", true, [[2, "habit"], [3, "habit"], [3, "move"]]);
  // shares the admin's email with a +tag: a test account, hidden by default
  await pool.query(`update users set email = 'owner@example.test' where id = $1`, [admin.userId]);
  await seed("חשבון נוסף", null, "owner+tsaad2@example.test", true, []);
});

test.afterAll(async () => {
  await pool.query("delete from users where id = any($1::uuid[])", [seeded]);
  await pool.query("update users set username = 'done-' || substr(id::text, 1, 8) where id = $1", [admin.userId]);
});

test("logged out and non-admin users get the normal 404, with no participant data", async ({ browser, request }) => {
  const anon = await request.get("/admin/progress");
  expect(anon.status()).toBe(404);
  expect(await anon.text()).not.toContain("נועה");
  const s = await createUser(browser, "notadm");
  const ctx = await browser.newContext({ storageState: s.storageState });
  const res = await ctx.request.get("/admin/progress?all=1");
  expect(res.status()).toBe(404);
  const body = await res.text();
  expect(body).not.toContain("נועה");
  expect(body).not.toContain("wa.me");
  await ctx.close();
});

test("admin sees groups, per-day marks and warm click-to-chat links; test accounts hidden by default", async ({ browser }) => {
  const { ctx, page } = await adminPage(browser, 390);
  const res = await page.goto("/admin/progress");
  expect(res?.status()).toBe(200);
  expect(res?.headers()["cache-control"] ?? "").toMatch(/no-store|private|no-cache/);
  await expect(page.getByRole("heading", { level: 1, name: "התקדמות המשתתפים" })).toBeVisible();
  await expect(page.getByText("היום יום 4 מתוך 14.")).toBeVisible();

  const item = (name: string) => page.locator(`li.prg-item[data-username="${unameOf.get(name)}"]`);
  await expect(item("נועה לוי")).toHaveAttribute("data-group", "on_track");
  await expect(item("דנה כהן")).toHaveAttribute("data-group", "drifting");
  await expect(item("רותם אבני")).toHaveAttribute("data-group", "not_started");
  await expect(item("מיכל שגיא")).toHaveAttribute("data-group", "not_activated");
  await expect(item("יעל ברק")).toHaveAttribute("data-group", "on_track");
  await expect(page.getByText("חשבון נוסף")).toHaveCount(0);
  // the ones who need a word come first
  const firstGroup = await page.locator("li.prg-item").first().getAttribute("data-group");
  expect(firstGroup).toBe("drifting");

  const wa = item("דנה כהן").getByRole("link", { name: "וואטסאפ לדנה כהן (נפתח בחלון חדש)" });
  const href = (await wa.getAttribute("href")) ?? "";
  expect(href.startsWith("https://wa.me/972501234568?text=")).toBe(true);
  const text = decodeURIComponent(href.split("?text=")[1]);
  expect(text.startsWith("היי דנה")).toBe(true);
  expect(text).not.toMatch(/\d/);
  expect(await wa.getAttribute("rel")).toContain("noopener");
  await expect(item("רותם אבני").getByRole("link", { name: "מייל לרותם אבני" })).toHaveAttribute("href", /^mailto:rotem@example\.test\?subject=/);

  await item("נועה לוי").getByText("פירוט לפי יום").click();
  const table = item("נועה לוי").getByRole("table");
  await expect(table.getByRole("row")).toHaveCount(5); // header + days 1..4
  await expect(table.getByRole("row", { name: /^4 / })).toContainText("סומן");

  await axe(page);
  await expectReflowAndTargets(page);
  if (SHOTS) {
    mkdirSync(SHOTS, { recursive: true });
    await page.screenshot({ path: `${SHOTS}/progress-390.png`, fullPage: true });
  }

  await page.getByRole("link", { name: /לא סימנו יומיים ומעלה/ }).click();
  await expect(page).toHaveURL(/g=drifting/);
  await expect(page.locator("li.prg-item")).toHaveCount(await page.locator("li.prg-item[data-group=drifting]").count());
  await page.getByRole("link", { name: "להציג גם חשבונות בדיקה ומושבתים" }).click();
  await expect(page).toHaveURL(/all=1/);
  await ctx.close();
});

test("320px: no horizontal scroll, targets 44px, axe clean", async ({ browser }) => {
  const { ctx, page } = await adminPage(browser, 320);
  await page.goto("/admin/progress?all=1");
  await page.locator("li.prg-item").first().getByText("פירוט לפי יום").click();
  expect(await overflowingElements(page)).toEqual([]);
  await axe(page);
  await expectReflowAndTargets(page);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/progress-320.png`, fullPage: true });
  await ctx.close();
});
