import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { axe, clock, createUser, expectReflowAndTargets, open, pool, SHOTS, T, type Session } from "./helpers";

/**
 * שאלון המשוב (/feedback) ו־/admin/feedback, על שרת B (ADMIN_USERNAMES=e2eadmin, START_DATE 2026-12-01).
 * נפתח ביום 14 ונשאר פתוח אחרי הסוף. לפני כן: הודעה עדינה, בלי אריח במסך היום ובלי כתיבה.
 */
test.use({ baseURL: "http://localhost:3101" });
test.describe.configure({ mode: "serial" });

const T13 = "2026-12-13T12:00:00+02:00";
let user: Session;
let admin: Session;
const extra: string[] = [];

const shotTo = async (page: import("@playwright/test").Page, name: string, width: number) => {
  if (!SHOTS) return;
  const dir = `${SHOTS}/feedback-survey`;
  mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: `${dir}/${name}-${width}.png`, fullPage: true });
};

test.beforeAll(async ({ browser }) => {
  user = await createUser(browser, "fbk");
  // display name without "בדיקה" and a phone of its own: createUser's defaults would mark this account as a test account
  await pool.query("update users set display_name = 'נועה לוי', phone = '+972509990001' where id = $1", [user.userId]);
  await pool.query("update users set username = 'old-' || substr(id::text, 1, 8) where username = 'e2eadmin'");
  admin = await createUser(browser, "fbkadmin");
  await pool.query("update users set username = 'e2eadmin' where id = $1", [admin.userId]);
});

test.afterAll(async () => {
  await pool.query("delete from users where id = any($1::uuid[])", [[user.userId, ...extra]]);
  await pool.query("update users set username = 'done-' || substr(id::text, 1, 8) where id = $1", [admin.userId]);
});

test("before day 14: a gentle message, no tile on Today, nothing is written", async ({ browser }) => {
  const { ctx, page } = await open(browser, user, T13, "/feedback");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("השאלון ייפתח ביום 14");
  await expect(page.getByRole("button", { name: "שליחה" })).toHaveCount(0);
  await axe(page);
  await page.goto("/today");
  await expect(page.getByRole("heading", { name: "ספרו לי איך היה" })).toHaveCount(0);
  // a forged POST before the day is refused, nothing is stored
  const res = await ctx.request.post("/feedback", {
    headers: { "Next-Action": "00", "content-type": "text/plain;charset=UTF-8" },
    data: "[]",
  });
  expect(res.status()).not.toBe(200);
  const rows = await pool.query("select 1 from feedback_responses where user_id = $1", [user.userId]);
  expect(rows.rowCount).toBe(0);
  await ctx.close();
});

for (const width of [390, 320]) {
  test(`day 14 at ${width}px: tile, empty form, required error, thank-you, edit`, async ({ browser }) => {
    // each width has its own participant (the 320px one is deleted at the end, so the admin counts stay exact)
    const u = width === 390 ? user : await createUser(browser, "fbk320");
    const { ctx, page } = await open(browser, u, T.day14Noon, "/today", { width, feedbackPopup: true });
    // the congratulations popup opens first, as a modal dialog with focus on the CTA
    const dlg = page.getByRole("dialog", { name: "איזה כיף שהייתם איתי" });
    await expect(dlg).toBeVisible();
    await expect(dlg.getByRole("link", { name: "למלא את השאלון" })).toBeFocused();
    // the fade-in is mid-opacity for a moment; check contrast once it has settled
    await dlg.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    await axe(page);
    await shotTo(page, "popup", width);
    await dlg.getByRole("button", { name: "אחר כך" }).click();
    await expect(dlg).toBeHidden();
    // once closed it never opens again (even in a new visit)
    await page.reload();
    await expect(page.getByRole("dialog")).toBeHidden();
    const tile = page.locator("section.t-fb-entry");
    await expect(tile.getByRole("heading", { name: "ספרו לי איך היה" })).toBeVisible();
    await tile.scrollIntoViewIfNeeded();
    await shotTo(page, "today-tile", width);
    await expectReflowAndTargets(page);
    await tile.getByRole("link", { name: "לשאלון" }).click();
    await page.waitForURL("**/feedback");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("ספרו לי איך היה");
    await expect(page.getByText("סיימנו 14 ימים יחד.")).toBeVisible();
    await axe(page);
    await expectReflowAndTargets(page);
    await shotTo(page, "form-empty", width);

    // every question is a fieldset with a legend, or a real label
    await expect(page.getByRole("group")).toHaveCount(7);
    await expect(page.getByRole("textbox")).toHaveCount(3);

    // radios and checkboxes are at least 44px tall tap targets
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>(".fb-chip")]
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.height < 43.5 || r.width < 43.5).length,
    );
    expect(small).toBe(0);

    // required error, focus moves to the first radio of question 1
    await page.getByRole("button", { name: "שליחה" }).click();
    const err = page.locator("p.fb-error[role=alert]");
    await expect(err).toHaveText("כדי לשלוח צריך לענות על השאלה הראשונה.");
    await expect(page.getByRole("radio", { name: "הרבה פחות טוב" })).toBeFocused();
    await expect(page.getByRole("group", { name: /איך הגוף שלכם מרגיש/ })).toHaveAccessibleDescription("כדי לשלוח צריך לענות על השאלה הראשונה.");
    await axe(page);
    await shotTo(page, "form-error", width);

    // keyboard: arrow keys move through the radio group, Tab leaves it
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("radio", { name: "קצת פחות טוב" })).toBeChecked();

    {
      await page.getByRole("radio", { name: "קצת יותר טוב" }).check();
      await page.getByRole("checkbox", { name: "ההרגלים הקטנים" }).check();
      await page.getByRole("checkbox", { name: "קבוצת הוואטסאפ" }).check();
      await page.getByRole("radio", { name: "די קל" }).check();
      await page.getByLabel("מה היה קשה או חסר לכם?").fill("=HYPERLINK(\"http://x\")\nהבוקר היה מוקדם");
      await page.getByLabel("איזה הרגל או תרגול תיקחו איתכם הלאה?").fill("הנשימה");
      await page.getByRole("radio", { name: "9", exact: true }).check();
      await page.getByRole("radio", { name: "יסודות" }).check();
      await page.getByRole("radio", { name: "אולי, תלוי בפרטים" }).check();
      // consent without a testimonial is stored as false
      await page.getByRole("checkbox", { name: /מסכימים שנשתף/ }).check();
      await shotTo(page, "form-filled", width);
      await page.getByRole("button", { name: "שליחה" }).click();
      const thanks = page.getByRole("heading", { name: "תודה רבה" });
      await expect(thanks).toBeVisible();
      await expect(thanks).toBeFocused();
      await expect(page.getByRole("link", { name: "חזרה להיום" })).toHaveAttribute("href", "/today");
      await expect(page.getByText("אפשר לחזור ולערוך את התשובות בכל זמן.")).toBeVisible();
      await axe(page);
      await shotTo(page, "thank-you", width);
      let row = (await pool.query("select * from feedback_responses where user_id = $1", [u.userId])).rows[0];
      expect(row.body_feel).toBe(4);
      expect(row.helped).toEqual(["habits", "group"]);
      expect(row.app_ease).toBe(4);
      expect(row.recommend).toBe(9);
      expect(row.next_step).toBe("yesodot");
      expect(row.club_interest).toBe("maybe");
      expect(row.testimonial).toBeNull();
      expect(row.testimonial_consent).toBe(false);

      // edit in place: values are still there, resubmitting upserts the single row
      await page.getByRole("button", { name: "לעריכת התשובות" }).click();
      await expect(page.getByRole("radio", { name: "קצת יותר טוב" })).toBeChecked();
      await page.getByLabel("כמה מילים משלכם").fill("היה מדהים, תודה");
      await page.getByRole("checkbox", { name: /מסכימים שנשתף/ }).check();
      await page.getByRole("button", { name: "שליחה" }).click();
      await expect(page.getByRole("heading", { name: "תודה רבה" })).toBeVisible();
      const rows = (await pool.query("select * from feedback_responses where user_id = $1", [u.userId])).rows;
      expect(rows).toHaveLength(1);
      row = rows[0];
      expect(row.testimonial).toBe("היה מדהים, תודה");
      expect(row.testimonial_consent).toBe(true);
      expect(row.updated_at.getTime()).toBeGreaterThanOrEqual(row.created_at.getTime());

      // coming back later: prefilled for editing, and the Today tile says thanks
      await page.goto("/feedback");
      await expect(page.getByRole("radio", { name: "קצת יותר טוב" })).toBeChecked();
      await expect(page.getByLabel("מה היה קשה או חסר לכם?")).toHaveValue(/^=HYPERLINK/);
      await expect(page.getByText("התשובות שלכם שמורות.")).toBeVisible();
      // once sent, the popup is not rendered at all (even with the "closed" flag cleared)
      await page.evaluate(() => localStorage.clear());
      await page.goto("/today");
      await expect(page.locator("section.t-fb-entry").getByRole("heading", { name: "תודה שסיפרתם" })).toBeVisible();
      await expect(page.locator("dialog.fb-pop")).toHaveCount(0);
      await expect(page.locator("section.t-fb-entry").getByRole("link", { name: "לעריכת התשובות" })).toHaveAttribute("href", "/feedback");
      await page.locator("section.t-fb-entry").scrollIntoViewIfNeeded();
      await shotTo(page, "today-tile-done", width);
    }
    await ctx.close();
    if (u !== user) await pool.query("delete from users where id = $1", [u.userId]);
  });
}

test("after the end the survey stays open, and server-side validation rejects forged values", async ({ browser }) => {
  const { ctx, page } = await open(browser, user, T.afterEnd, "/feedback");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ספרו לי איך היה");
  // forged radio value is refused by the server and nothing changes
  await page.getByRole("radio", { name: "אותו דבר" }).check();
  await page.locator("form.fb-form").evaluate((f) => f.addEventListener("formdata", (e) => (e as FormDataEvent).formData.set("bodyFeel", "9")));
  await page.getByRole("button", { name: "שליחה" }).click();
  await expect(page.locator("p.fb-error[role=alert]")).toHaveText("משהו בתשובות לא תקין. אפשר לבדוק ולנסות שוב.");
  const row = (await pool.query("select body_feel from feedback_responses where user_id = $1", [user.userId])).rows[0];
  expect(row.body_feel).toBe(4);
  await ctx.close();
});

test("/admin/feedback: summary, list with consent, test accounts hidden, CSV with BOM and formula guard", async ({ browser }) => {
  // a second real respondent with a testimonial that did not consent, and one test account
  const mk = async (username: string, name: string) => {
    const r = await pool.query(`insert into users (username, display_name, email, phone) values ($1, $2, $3, '+972501234567') returning id`, [username, name, `${username}@example.test`]);
    extra.push(r.rows[0].id);
    return r.rows[0].id as string;
  };
  const other = await mk(`fbk-o-${Date.now().toString(36)}`, "דנה כהן");
  await pool.query(
    `insert into feedback_responses (user_id, body_feel, helped, app_ease, recommend, next_step, testimonial, testimonial_consent) values ($1, 5, '{meditation}', 5, 10, 'not_sure', 'לא לפרסום', false)`,
    [other],
  );
  const test = await mk(`fbk-test-${Date.now().toString(36)}`, "חשבון בדיקה");
  await pool.query(`insert into feedback_responses (user_id, body_feel, recommend) values ($1, 1, 0)`, [test]);

  const ctx = await browser.newContext({ storageState: admin.storageState, extraHTTPHeaders: clock(T.afterEnd), viewport: { width: 390, height: 900 }, locale: "he-IL" });
  const page = await ctx.newPage();
  await page.goto("/admin/feedback");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("משוב מהמשתתפים");
  await expect(page.getByRole("link", { name: "משוב", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(page.getByText("2 תשובות")).toBeVisible();
  await expect(page.locator("li.adm-item", { hasText: "חשבון בדיקה" })).toHaveCount(0);
  const item = page.locator("li.adm-item", { hasText: "דנה כהן" });
  await expect(item).toContainText("לא הסכימו לשיתוף");
  await expect(page.locator("li.adm-item", { hasText: "נועה לוי" })).toContainText("מסכימים לשיתוף עם שם פרטי");
  // NPS over the two real respondents: 9 and 10 are both promoters
  await expect(page.locator(".adm-card", { hasText: "NPS" })).toContainText("100");
  await axe(page);
  await expectReflowAndTargets(page);
  await page.goto("/admin/feedback?all=1");
  await expect(page.getByText("3 תשובות")).toBeVisible();

  const csv = await ctx.request.get("/admin/feedback/export");
  expect(csv.status()).toBe(200);
  expect(csv.headers()["content-type"]).toContain("text/csv");
  expect(csv.headers()["content-disposition"]).toContain("attachment");
  const buf = await csv.body();
  expect([...buf.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
  const text = buf.toString("utf8").slice(1);
  expect(text).toContain("נועה לוי");
  expect(text).toContain("דנה כהן");
  expect(text).not.toContain("חשבון בדיקה");
  expect(text).toContain("'=HYPERLINK");
  expect(text).not.toMatch(/(^|,)=HYPERLINK/m);
  await ctx.close();
});

test("/admin/feedback and its export are 404 for logged-out and non-admin users", async ({ browser, request }) => {
  for (const path of ["/admin/feedback", "/admin/feedback/export"]) {
    expect((await request.get(path)).status()).toBe(404);
    const ctx = await browser.newContext({ storageState: user.storageState });
    const res = await ctx.request.get(path);
    expect(res.status()).toBe(404);
    expect(await res.text()).not.toContain("נועה לוי");
    await ctx.close();
  }
});
