import { createHash, randomBytes } from "node:crypto";
import { expect, test } from "@playwright/test";
import { axe, pool } from "./helpers";
import { HEALTH_DECLARATION_VERSION } from "../src/lib/health/model";

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

/** משתמש חדש בלי הצהרה: מקבלים קישור הפעלה, בוחרים סיסמה, ונוחתים בהצהרת הבריאות לפני כל מסך באפליקציה. */
async function freshUser() {
  const username = `hd-${randomBytes(3).toString("hex")}`;
  const r = await pool.query(
    `insert into users (username, display_name, email) values ($1, 'בדיקה', $2) returning id`,
    [username, `${username}@example.test`],
  );
  const userId = r.rows[0].id as string;
  const token = randomBytes(32).toString("base64url");
  await pool.query(
    `insert into activation_tokens (user_id, token_hash, purpose, expires_at) values ($1, $2, 'activate', now() + interval '30 minutes')`,
    [userId, sha(token)],
  );
  return { userId, token };
}

test("health declaration: required after activation, validated, stored minimally, then the app opens", async ({
  page,
}) => {
  const { userId, token } = await freshUser();
  await page.goto(`/activate?token=${token}`);
  await page.getByLabel("בחירת סיסמה", { exact: true }).fill("health-pass-12");
  await page.getByLabel("אימות הסיסמה", { exact: true }).fill("health-pass-12");
  await page.getByRole("button", { name: "שמירה וכניסה" }).click();
  await page.waitForURL("**/health");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "הצהרת בריאות",
  );
  await axe(page);
  if (process.env.SHOTS_DIR) {
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await page.screenshot({
        path: `${process.env.SHOTS_DIR}/health-${width}.png`,
        fullPage: true,
      });
    }
    await page.setViewportSize({ width: 390, height: 900 });
  }

  // every app screen sends you back here until you confirm
  for (const path of ["/today", "/path", "/live", "/account"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/health$/);
  }

  const submit = page.getByRole("button", { name: "אישור וכניסה לאתגר" });
  await submit.click();
  await expect(page.locator("p.error[role=alert]")).toHaveText(
    "כדי להמשיך יש לסמן את ההצהרה.",
  );
  const box = page.getByRole("checkbox", { name: /האחריות|באחריותי/ });
  await expect(box).toBeFocused();
  await expect(box).toHaveAttribute("aria-invalid", "true");
  await axe(page);

  await box.check();
  await submit.click();
  // first confirmation: the explainer video, with a skip link, no autoplay
  await page.waitForURL("**/intro");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("איך משתמשים באפליקציה");
  const video = page.locator("video.intro-player");
  await expect(video).toHaveAttribute("preload", "none");
  await expect(video).not.toHaveAttribute("autoplay", /.*/);
  expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  await expect(page.locator(".bnav")).toHaveCount(0);
  await axe(page);
  await page.getByText("התמליל המלא של הסרטון").click();
  await expect(page.getByText("זהו, אתם מוכנים.")).toBeVisible();
  await axe(page);
  if (process.env.SHOTS_DIR) {
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await page.screenshot({ path: `${process.env.SHOTS_DIR}/intro-${width}.png`, fullPage: true });
    }
    await page.setViewportSize({ width: 390, height: 900 });
  }
  // keyboard: skip-to-content, then (after the header) the skip link is reachable, and Enter leaves for the app
  const skip = page.getByRole("link", { name: "דילוג, ישר לאפליקציה" });
  await skip.focus();
  await page.keyboard.press("Enter");
  await page.waitForURL("**/today");
  // it does not come back by itself
  await page.goto("/health");
  await expect(page).toHaveURL(/\/today$/);

  const row = await pool.query(
    "select status, version from health_declarations where user_id = $1",
    [userId],
  );
  expect(row.rows).toHaveLength(1);
  expect(row.rows[0].status).toBe("no_known_condition");
  expect(row.rows[0].version).toBe(HEALTH_DECLARATION_VERSION);

  // a confirmation of an older wording asks again
  await pool.query(
    "update health_declarations set version = '2026-11-29' where user_id = $1",
    [userId],
  );
  await page.goto("/today");
  await expect(page).toHaveURL(/\/health$/);
  // re-confirming a new wording goes straight to the app (the video was already offered)
  await page.getByRole("checkbox", { name: /האחריות|באחריותי/ }).check();
  await page.getByRole("button", { name: "אישור וכניסה לאתגר" }).click();
  await page.waitForURL("**/today");

  // rewatch from the account page
  await page.goto("/account");
  await page.getByRole("link", { name: "לצפייה בסרטון ההסבר" }).click();
  await page.waitForURL("**/intro");
  if (process.env.SHOTS_DIR) {
    await page.goto("/account");
    await expect(page.getByRole("link", { name: "לצפייה בסרטון ההסבר" })).toBeVisible();
    await page.screenshot({ path: `${process.env.SHOTS_DIR}/account-390.png`, fullPage: true });
  }

  // already confirmed: /health forwards to the app
  await page.goto("/health");
  await expect(page).toHaveURL(/\/today$/);

  // deleting the user removes the declaration (cascade)
  await pool.query("delete from users where id = $1", [userId]);
  const gone = await pool.query(
    "select 1 from health_declarations where user_id = $1",
    [userId],
  );
  expect(gone.rows).toHaveLength(0);
});

test("health declaration: signed-out visitors go to login", async ({
  page,
}) => {
  await page.goto("/health");
  await expect(page).toHaveURL(/\/login/);
});
