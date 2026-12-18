# Launch checklist: צעד קטן ביום

Written at stage 11 (QA), before launch. Parts of it are history; read this box first.

> **Current state (1.12.2026).** The app is live at `https://14days.yogit-yoga.co.il` (Vercel, connected to GitHub). Merging into `feat/tsaad-challenge` deploys production automatically.
> - **Migrations run by themselves** on every Vercel production build (`scripts/vercel-migrate.mjs`, part of `npm run build`); a failed migration fails the build and the previous version stays live. The manual "run migration 00NN before the deploy" steps below are history. Migrations now go up to `0020` (`users_start_date`: each participant's own cohort start date, see "Cohorts" below). `0019` is `app_settings`, the reminders pause switch on `/admin/participants`.
> - **Links:** `ACTIVATION_LINK_TTL_MINUTES=4320` (72 hours, owner decision). Password-reset links have their own lifetime, `RESET_LINK_TTL_MINUTES` (default 120, never longer than the activation link). A new link no longer cancels earlier unused ones: any unused link works until it expires, and using one deletes the rest.
> - **Dates:** challenge day 1 is Monday 7.12.2026 (`START_DATE=2026-12-07`); lives on day 0 (Sun 6.12), day 7 (Sun 13.12) and day 14 (Sun 20.12). Registration closes when day 3 opens (Wed 9.12, 05:00). Dates in the examples below are from the old plan.
> - **Pausing reminders:** `/admin/participants` → "עצירת תזכורות" stops morning, live and evening reminders (push and GHL) from the next cron run, without a redeploy. Activation and reset links still go out.

## 0. Before connecting Vercel
- [ ] Merge `feat/tsaad-challenge` only when the owner approves the deploy gate. Connecting Vercel to the repo turns every branch push into a preview deployment (see `docs/FILE_PLAN.md`).
- [ ] Vercel plan: the crons in `vercel.json` run every 15 minutes (`*/15`). Hobby allows at most one run a day, and a deploy with these schedules is rejected there. Use Pro, or change the schedules first. **The reminders cron now runs every 15 minutes all day** (`*/15 * * * *`, it was `*/15 4-10 * * *`): each participant chooses their own reminder time (05:30 to 21:00 Israel time), and a run only claims the people whose time has come. The days still unlock at 05:00. **The same cron also sends the separate live reminder** (no new cron entry): on the three live days only (day 0, the opening session on the calendar day before `START_DATE`, then days 7 and 14), once per participant, at the first run at or after 60 minutes before the live start (when the link opens in the app) and never at or after the start, so with the 15-minute granularity it arrives 45 to 60 minutes before. Nothing is sent for a live whose `LIVE_TIME_DAY0` / `LIVE_TIME_DAY7` / `LIVE_TIME_DAY14` is unset. The daily reminder still starts at day 1 (nothing daily goes out on day 0). No migration is needed for day 0: `reminder_log` is keyed by user, date and channel, and day 0 uses its own date.
- [ ] **Migration `0016` (`habit_checks`) must run before the deploy** (`DATABASE_URL=<unpooled url> npx drizzle-kit migrate`). It only creates the new table `habit_checks` (cumulative habit checklist "ההרגלים שלי": user, day, habit_day; unique per user/day/habit; CHECK day 1..14 and 1 <= habit_day < day; cascade on user delete). No existing table is touched. The new code reads and writes it on /today, /day/N and /path, so deploying first makes those pages fail; the old code never uses it, so running the migration first is safe. Sending flags and defaults are unchanged.
- [ ] **Migration `0015` (`reminder_log_live_channels`) must run before the deploy** (`DATABASE_URL=<unpooled url> npx drizzle-kit migrate`). It only replaces the CHECK on `reminder_log.channel` to also allow `live_push` and `live_ghl` (no data change, no rewrite of rows). The new code writes those two values, so deploying it first makes the live reminder insert fail (the daily reminder is unaffected, nothing is sent). The old code never writes them, so running the migration first is safe.
- [ ] **Migration `0014` (`users_reminder_time`) must run before the deploy** (`DATABASE_URL=<unpooled url> npx drizzle-kit migrate`). It adds `users.reminder_time` (smallint, not null, default 450 = 07:30, CHECK 330..1260 in steps of 30). The default is a constant, so no table rewrite; every existing participant gets 07:30. The new code selects on that column, so deploying it first makes the reminders cron fail (nothing is sent, no data lost). The old code does not read the column, so running the migration first is safe.
- [ ] Region: `vercel.json` pins functions to `fra1` (Frankfurt), next to Neon in `aws-eu-central-1`. Keep the project's function region on fra1 in the dashboard too.
- [ ] Domain: decide the production domain first. `APP_ORIGIN` must equal it exactly, because every form and API call checks `Origin` against it. Preview deployments need their own `APP_ORIGIN`, or their forms are refused.

## 1. Environment variables on Vercel
Set them under Project → Settings → Environment Variables, for Production (and Preview if previews are used). Mark every "secret" as Sensitive. Nothing here is `NEXT_PUBLIC_`.

The server refuses to start in production when a **required** variable is missing or any value is invalid, and logs the variable names only (`src/config/required.ts`, run from `src/instrumentation.ts`). Missing **recommended** ones are logged as a warning, and that feature stays off or shows a neutral placeholder.

### Required
| Variable | Secret | Value |
|---|---|---|
| `DATABASE_URL` | yes | Neon **pooled** connection string (host has `-pooler`). |
| `APP_ORIGIN` | no | `https://<production domain>`, no path, no trailing slash. |
| `SESSION_SECRET` | yes | At least 32 random characters: `openssl rand -hex 32`. Changing it signs everyone out. |
| `ACTIVATION_LINK_TTL_MINUTES` | no | Owner decision, whole minutes. Production: `4320` (72 hours). |
| `RESET_LINK_TTL_MINUTES` | yes | Password-reset link lifetime, whole minutes. Empty = 120; never longer than the activation link. |

### Secrets for features (recommended)
| Variable | Secret | Value |
|---|---|---|
| `CRON_SECRET` | yes | `openssl rand -hex 24` (16+ characters). Vercel Cron sends it as `Authorization: Bearer`. Without it every cron answers 401. |
| `GHL_WEBHOOK_SECRET` | yes | `openssl rand -hex 32` (32+). Without it the signup webhook answers 503. Same value goes into the GHL workflow header (`docs/GHL_SETUP.md`). |
| `BUNNY_TOKEN_KEY` | yes | Bunny Stream library → Security → token authentication key. |
| `VAPID_PRIVATE_KEY` | yes | From `npx web-push generate-vapid-keys` (together with the public key). Only needed when reminders are switched on. |

### Placeholders the owner must fill
| Variable | Value |
|---|---|
| `START_DATE` | `YYYY-MM-DD`, day 1 of the cohort **currently on sale** (Israel time). It is the landing page's cohort, the start date stamped on new accounts, the registration-closed gate and the refund date in the terms. Participants who already have an account keep their own start date (see "Cohorts"). Unset = the landing shows no dates; accounts without a date of their own show "before start". |
| `BUNNY_CDN_HOST` | Optional. Library CDN hostname (`vz-….b-cdn.net`, Bunny Stream → Library → CDN Hostname). With it the Today and day screens show the video thumbnail as the poster (`https://HOST/VIDEO_ID/thumbnail.jpg`); the host is added to the CSP `img-src` and nothing else. Without it a warm illustration is shown. If CDN token authentication is on for that zone, thumbnails will not load and the illustration stays. |
| `BUNNY_LIBRARY_ID` | Bunny Stream library id. |
| `BUNNY_VIDEO_IDS` | 14 video ids, comma-separated in day order; an empty slot means "no video yet" for that day. |
| `BUNNY_SHORT_VIDEO_IDS` | Optional. Ids of the short (about 5 minutes) practice, same format. When a day has only one of the two versions, participants see no choice and get the one that exists; when neither is uploaded yet both options show as "coming soon". Admin day preview always shows the choice. |
| `BUNNY_MEDITATION_VIDEO_IDS` | Optional. Ids of the meditation videos for days 1..14 in the same Bunny Stream library, same format. A day with a meditation video gets a third video player (under the practice) with the transcript; without one it falls back to the audio recording, and with neither it shows "coming soon". |
| `BUNNY_AUDIO_HOST` | Optional. Meditation recordings: hostname of a Bunny **Storage** zone's Pull Zone (`*.b-cdn.net`). Added to CSP `media-src` only. Without it no audio player appears (meditation days show "ההקלטה תעלה לכאן בקרוב."). |
| `BUNNY_AUDIO_FILES` | Optional. File paths inside that Pull Zone for days 1..14, comma-separated in order (e.g. `meditation/day01.mp3,,meditation/day03.mp3`). Empty slot = no recording that day. MP3 or M4A (AAC) for iPhone. |
| `BUNNY_AUDIO_TOKEN_KEY` | Optional. Pull Zone → Security → Token Authentication key. When set, `/api/audio/N` redirects to a link signed for 2 hours; turn on Token Authentication in Bunny only after setting it. |
| `LIVE_TIME_DAY0`, `LIVE_TIME_DAY7`, `LIVE_TIME_DAY14` | `HH:MM` Israel time. Day 0 is the opening live on the calendar day before `START_DATE` (`START_DATE=2026-12-01` means 2026-11-30); day 0 is not a challenge day, adds nothing to the cup and is not part of 12 of 14. Unset = "השעה תפורסם בקרוב." and no calendar file. `LIVE_TIME_DAY14` also starts the offer window (day 0 does not). |
| `LIVE_URL_DAY0`, `LIVE_URL_DAY7`, `LIVE_URL_DAY14` | https link of each live session (day 0 is shown on the before-start screen and on `/live`). Unset = a disabled button, never a placeholder. Shown only from 60 minutes before the start until 120 minutes after. |
| `MORNING_URL_CHALLENGE_79` | Payment page for the landing CTA (https). Unset = a disabled button. |
| `MORNING_URL_SESSION_271`, `MORNING_URL_BUNDLE_139`, `MORNING_URL_YESODOT_1265` | Day-14 offer payment pages (https). Unset = disabled button. |
| `OFFER_WINDOW_HOURS` | How long the day-14 offer stays open after the day-14 live ends. Unset = the offer never opens. Owner value: `48`. |
| `NEXT_COHORT_URL` | Optional https link for "לעדכון על המחזור הבא". The landing page replaces the registration button with "ההרשמה למחזור הזה נסגרה" from the opening of day 3 (05:00 Israel time); the link is shown next to it only when this is set. The signup webhook keeps creating accounts for people who already paid (it logs a warning). **This landing button is the only thing that closes**: the payment link appears only in this button, so replacing it on day 3 at 05:00 is enough. Nothing else to close in the app, Morning or GHL. |
| `OFFER_UTM_SESSION`, `OFFER_UTM_BUNDLE`, `OFFER_UTM_YESODOT` | Optional `utm_campaign` values (letters, digits, `_ . -`). |
| `SESSION_SPOTS` | Only if a real, current number of places exists. It never counts down; clear it when it stops being true. |
| `ACCESSIBILITY_CONTACT` | **Blocker before launch** (accessibility regulations, regulation 35): the accessibility coordinator's name and phone or email. Owner value: `support@yogit-yoga.co.il`. |
| `PRIVACY_CONTACT` | **Blocker before launch**: contact for privacy access and correction requests. |
| `SUPPORT_CONTACT` | General contact shown in the terms. Owner value: `support@yogit-yoga.co.il`. |
| `ADMIN_USERNAMES` | Comma-separated usernames allowed to open `/admin/stats`, `/admin/participants` (manage participants, one-time links) and the day preview (see section 6). `/admin/stats` shows aggregate numbers: signed up, activated, active per day, days counted, completed 12 of 14, reminders opted in, offer button clicks). Empty = nobody. Everyone else, and anyone logged out, gets the normal 404. Use the owner's own usernames (accounts made with `npm run admin:create-user`, section 6, or through the signup webhook). |
| `VAPID_PUBLIC_KEY`, `VAPID_SUBJECT` | Public half of the VAPID pair, and `mailto:<address>` or an https URL. Without the public key the reminders screen says reminders are not supported. |

### Cohorts (each participant has their own start date)
Since migration `0020` every participant has their own cohort start date (`users.start_date`). Their day, the 05:00 unlocks, the live days, the offer window, reminders and push all follow it. Existing accounts were stamped `2026-12-07` by the migration (the December cohort). New accounts (GHL signup webhook, "add participant" in the admin) get the `START_DATE` of that moment; a repeated signup never changes it. An account with no date of its own (for example an admin account created by the script) follows `START_DATE`.

**Opening the January cohort (start 2027-01-11, opening live 2027-01-10):**
1. Merge/deploy this change first and wait for the production build (it runs the migration). Accounts created between the migration and the new code going live have no date and will follow `START_DATE`; check `/admin/participants` ("מחזור") for any that should be December before changing it.
2. Set `START_DATE=2027-01-11` in Vercel and redeploy. From then on the landing page, new signups and the registration gate are January; December participants keep their own days, lives, offer window and access.
3. Set the January live settings (the generic `LIVE_*` keys keep serving December until you override them):

| Variable | Value |
|---|---|
| `LIVE_TIME_DAY0_20270111`, `LIVE_TIME_DAY7_20270111`, `LIVE_TIME_DAY14_20270111` | Optional. `HH:MM` Israel time for that cohort's lives. Suffix = the cohort's `START_DATE` as `YYYYMMDD`. A cohort uses the suffixed key if set, otherwise the generic `LIVE_TIME_DAYn`. Validated like the generic keys (a bad value is ignored and named in the log, never printed). `LIVE_TIME_DAY14_<cohort>` also sets that cohort's offer window / "יסודות היוגה" validity. |
| `LIVE_URL_DAY0_20270111`, `LIVE_URL_DAY7_20270111`, `LIVE_URL_DAY14_20270111` | Optional. https link per live for that cohort, same suffix and fallback rule. |
| `BUNNY_VIDEO_IDS_20270111`, `BUNNY_SHORT_VIDEO_IDS_20270111`, `BUNNY_MEDITATION_VIDEO_IDS_20270111` | Optional. Per-cohort video ids, same 14-slot comma-separated list format and same suffix (`START_DATE` as `YYYYMMDD`) as the `LIVE_*` overrides. Resolved per day for a participant's own cohort: a non-empty suffixed entry wins; an empty entry or an absent list falls back to the generic `BUNNY_*_VIDEO_IDS` entry (then `days.ts`); the literal `none` means "no video for this day" for that cohort (shown like a not-yet-uploaded slot, no fallback). Use `none` on days 7 and 14 (and any other day whose generic video is the December live recording) so January does not see December's lives, e.g. `BUNNY_VIDEO_IDS_20270111=,,,,,,none,,,,,,,none` and the same for the short list; replace `none` with the January recording id when it exists. Validated like the generic lists (a bad value is ignored and named in the log, never printed). |

   Set these **before** changing `START_DATE`, or keep the December values in the suffixed keys (`LIVE_TIME_DAY14_20261207`, ...) if you want the generic ones to hold January's. The December offer window (20.12 live + 48 hours) uses December's own `LIVE_TIME_DAY14`: do not overwrite the generic `LIVE_TIME_DAY14` with January's time before the December window closes (Tue 22.12 evening), or add `LIVE_TIME_DAY14_20261207` first.
4. The crons (morning, live, evening reminders) run once per cohort in the same run: each cohort gets its own day number and its own live times, and each participant is claimed only for their own cohort. `reminder_log` stays unique per participant, date and channel, so nothing is sent twice.
5. `/admin/progress` has a cohort selector (default: the newest cohort that has started, else the one on sale); `/admin/participants` shows each participant's cohort ("מחזור 11.1").

### Switches that stay off until the owner approves (gate G3)
| Variable | Value at launch | What it does |
|---|---|---|
| `REMINDERS_ENABLED` | `false` | With `false` the reminders job (every 15 minutes, each participant at their chosen time, default 07:30) writes `dry_run` rows and sends nothing. The same flag gates the live reminder (channel `live_push`, one hour before the live on days 7 and 14); the daily reminder never mentions the live. Turn on only with the VAPID keys set, after the owner approves. A `dry_run` row holds the day, so switching on mid-morning sends from the next day. |
| `TRACKER_SYNC_ENABLED` | `false` | There is no tracker adapter yet, so even `true` processes nothing. Keep `false`. |
| `GHL_REMINDER_MODE` | `off` | `off` = push only, as before. `dry` = logs and writes `reminder_log` rows (channel `ghl`), calls nothing. `live` = at the first run at or after each participant's chosen time (default 07:30), sets the contact field and adds the day tag in GHL, and a GHL workflow sends the WhatsApp. Needs `GHL_API_TOKEN` and `GHL_LOCATION_ID`; ignored (runs as off, with an error in the log) without them, and never active in tests/e2e. |
| `GHL_REMINDER_MODE` and the live reminder | (same flag) | The same `off\|dry\|live` flag also gates the separate live WhatsApp reminder: `dry` writes `live_ghl` rows and logs, `live` sets the field `tsaad_live_time` (the live time, e.g. `20:00`) and adds the tag `tsaad_live_reminder` about an hour before the live. Needs workflow 4 and template 4 in `docs/GHL_SETUP.md`. |
| `EVENING_REMINDERS_MODE` | `off` | The evening reminder ("תזכורת ערב", one message each evening from day 0, the evening before `START_DATE`, to day 14; variant decided at send time: `open` / `done` / `last`, see `docs/GHL_SETUP.md`). `off` = nothing. `dry` = writes `dry_run` rows (channels `evening_push`, `evening_ghl`), calls nothing. `live` = GHL is live only if `GHL_REMINDER_MODE=live` too (dry if either is dry, off if either is off); the push is real only with `REMINDERS_ENABLED=true`. Templates are drafts, not approved by Meta yet. Needs migration 0017. |
| `EVENING_REMINDER_TIME` | `20:30` | `HH:MM` Israel time. First 15-minute run at or after it, until 23:00 (then nothing is queued and stale outbox rows are dropped). On a live day (0, 7, 14) with `LIVE_TIME_DAYn` set, if this time falls from 60 minutes before the live start until its end (start plus 60 minutes), it moves to the end of the live. |
| `GHL_FIELD_TOMORROW_HABIT`, `GHL_FIELD_TOMORROW_PRACTICE` (+ optional `_ID`), `GHL_TAG_EVENING_OPEN`, `GHL_TAG_EVENING_DONE`, `GHL_TAG_EVENING_LAST` | `tsaad_tomorrow_habit`, `tsaad_tomorrow_practice` (no id), `tsaad_evening_open`, `tsaad_evening_done`, `tsaad_evening_last` | Names (keys) of what Pit creates in GHL for the evening reminder. Allow re-entry ON in the workflows, no Wait. |
| `GHL_DELIVERY_MODE` | `off` | `off` = today's dry-run. `dry` = logs what would be written. `live` = writes the one-time activation or reset link to the contact field and adds the tag, and a GHL workflow sends it **by email only** (Meta does not approve a WhatsApp template with a password link; WhatsApp carries only the morning reminder, template 3). A contact with a phone but no email gets an account and a log warning, no link; `/admin/participants` shows "אין מייל: שלחו קישור ידנית" and the owner uses "new link" and sends it by hand. Same token rules. |
| `META_CAPI_MODE` (+ `META_CAPI_TOKEN`, `META_CAPI_TEST_CODE`) | `off` | Meta Conversions API: one server-side `Purchase` (79 ILS, hashed email/phone/contact id) when the GHL signup webhook creates a new account. Needs `META_PIXEL_ID`. `test` = sent with the test code, visible only in Events Manager > Test events (no code = off). `live` = real. The token is a secret (Vercel only). Contacts tagged `tsaad_no_meta` in GHL are skipped (privacy opt-out). See `src/lib/meta/capi.ts`. |
| `GHL_API_TOKEN` (secret), `GHL_LOCATION_ID` | empty | Only for `live`. Private Integration token with the contacts scopes (view and edit), see `docs/GHL_SETUP.md`. |
| `GHL_FIELD_TODAY_URL`, `GHL_FIELD_ACTIVATION_URL`, `GHL_TAG_REMINDER_PREFIX`, `GHL_TAG_ACCOUNT_READY`, `GHL_TAG_RESET_READY`, `GHL_FIELD_LIVE_TIME`, `GHL_FIELD_LIVE_TIME_ID`, `GHL_TAG_LIVE_REMINDER` | defaults `tsaad_today_url`, `tsaad_activation_url`, `tsaad_reminder_day`, `tsaad_account_ready`, `tsaad_reset_ready`, `tsaad_live_time`, (no id), `tsaad_live_reminder` | Names (keys) of what Pit creates in GHL. Change only if the names in GHL differ. |
| `GHL_FIELD_TODAY_URL_ID`, `GHL_FIELD_ACTIVATION_URL_ID` | empty (set for live) | Recommended: the GHL ids of the two custom fields (Settings, Custom Fields). Set = the update sends `{id, fieldValue}` (GHL's schema marks `id` required); empty = `{key, fieldValue}`. |
| GHL activation delivery | dry-run (`GHL_DELIVERY_MODE=off`) | The signup webhook creates the account and logs that a message *would* go out. The app itself never sends WhatsApp or email: with `GHL_DELIVERY_MODE=live` it writes the link to a GHL field and a GHL workflow sends the email. GHL cannot empty a field, so after sending the workflow sets `tsaad_activation_url` to a single space; the app never reads that field (it only overwrites it), and any future read must treat a whitespace-only value as empty. Do not connect real participants before the live check above. |

Order for turning on GHL sending (each step with Pit's approval): finish the GHL steps in `docs/GHL_SETUP.md`, then `dry` for a day and read the logs, then `live` for one test contact (Pit's own) before real participants. **The first live call must be verified by hand** (the request shapes are written from the GHL API v2 documentation, not from a live call): check that the field and the tag appear on the contact and that the workflow fires. Run migrations `0011` (adds `reminder_log.channel`), `0012` (adds `users.whatsapp_reminders`, default on) and `0014` (adds `users.reminder_time`, default 07:30) first. The WhatsApp tag now arrives at each participant's chosen time (same time as the push); no change is needed in GHL, but the template greeting should not say "good morning" (`docs/GHL_SETUP.md`). With `GHL_REMINDER_MODE` not `off`, /reminders shows a "תזכורת בוואטסאפ" switch to participants who have a GHL contact; switched off, they get no WhatsApp reminder. The daily WhatsApp reminder never mentions the live; the live has its own tag `tsaad_live_reminder` (workflow 4, template 4, no Wait: the tag fires about an hour before the live). On a live day whose `LIVE_TIME_DAYn` is before 12:00 (days 7 and 14), the daily reminder (push and WhatsApp) is skipped, because the live reminder an hour earlier replaces it; an evening live, or no live time, keeps the daily reminder. Templates 3 (morning reminder) and 4 (live reminder) are the WhatsApp reminder templates and must carry the opt-out line (`docs/GHL_SETUP.md`). Run migration `0015` first. Signup: Pit's Morning payment workflow adds the tag `tsaad_registered`, and Workflow 0 posts to the final URL `https://14days.yogit-yoga.co.il/api/webhooks/ghl/signup` with the header `x-tsaad-webhook-secret` (so `APP_ORIGIN=https://14days.yogit-yoga.co.il`).

### Keep at their defaults
`UNLOCK_HOUR=05:00`, `REMINDER_TIME=07:30` (only the default time shown in the texts; each participant's real time is `users.reminder_time`, default 07:30, so keep it equal to 07:30), `TZ_NAME=Asia/Jerusalem`. Leave `TRUST_PROXY_IP_HEADERS` and `GHL_WEBHOOK_URL` empty (Vercel sets trusted IP headers itself; the URL is for G3).

### Never set on Vercel
`TSAAD_E2E`, `TSAAD_TEST_NOW`, `TSAAD_TEST_CLOCK_KEY`, `TSAAD_WEBHOOK_CAPTURE_FILE`. The test clock is ignored on Vercel anyway (`lib/today/test-clock.ts`), and the server logs a warning if they are there.

## 2. Database (Neon, aws-eu-central-1)
- [ ] Use the **unpooled** connection string (host without `-pooler`) for migrations only; the app uses the pooled one.
- [ ] From a checkout of the deployed commit: `DATABASE_URL='<unpooled url>' npx drizzle-kit migrate`. It applies `drizzle/0000` to `0016` in order (verified on an empty Postgres 16 by `scripts/test-db.sh`). `0008` drops the unused `login_attempts.user_id`; `0009` adds the `offer_clicks` counter table; `0013` (`users_disabled_at`) adds the nullable `users.disabled_at` column (no default, no rewrite; participants disabled from `/admin/participants`); `0014` (`users_reminder_time`) adds `users.reminder_time` (default 450 = 07:30, CHECK 330..1260 step 30), see section 0; `0015` (`reminder_log_live_channels`) widens the `reminder_log.channel` CHECK for the live reminder; `0016` (`habit_checks`) adds the older-habits table of the habit checklist. Run it before the first deploy, and again before any deploy that adds a migration.
- [ ] Do not run `scripts/create-dev-user.ts` against Neon (it refuses anything but localhost). The production script is `npm run admin:create-user` (section 6).
- [ ] Turn on Neon point-in-time restore / backups for the branch.

## 3. Deploy
- [ ] Build locally first: `npx next build` must pass (stage 11: passes; every page is dynamic, `ƒ`).
- [ ] Deploy to production. Check the function logs for `env:` warnings and for `EnvConfigError` (a missing required variable stops the start).

## 4. Smoke test after deploy (about 15 minutes)
1. `GET https://<domain>/api/health` → `200 {"ok":true,"db":true}`.
2. `curl -sI https://<domain>/login` shows `Content-Security-Policy` with a nonce and `report-uri /api/csp-report`, `Reporting-Endpoints`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`. No `X-Powered-By`.
3. `GET /api/cron/reminders` without a header → 401. In the Vercel dashboard, run the reminders cron once by hand → 200, and the response says `"mode":"dry"` or a `skipped` reason (`too_early` before 05:30 local). `"claimed":0` is normal outside someone's chosen time. Nothing is sent. On days 7 and 14, from an hour before the live, the response also has a `live` part (`"mode":"dry"`, rows `live_push`); on other days or without a configured live time it is absent or `skipped`. In `/reminders`, change the time, press save and reload: the choice stays.
4. `/tsaad` loads, the CTA is a link only if `MORNING_URL_CHALLENGE_79` is set, `/legal/accessibility` shows the coordinator contact (not "פרטי הקשר ייוספו כאן בקרוב").
5. Create one staff test account: send one test signup to the webhook (see `docs/GHL_SETUP.md`, with the test contact's own details). Because delivery is dry-run, get the link with "שכחתי סיסמה" → it is also dry-run, so for this one test create the link with a one-off SQL insert, or wait for G3. Then: log in, mark today's habit, undo, open `/path`, a past day, `/live`, `/reminders` (turn on and off on a real phone), `/install`, `/account`.
6. Delete the staff test account from `/account` and check that login then fails.
7. On an iPhone and an Android phone: install to the home screen, open offline once (the offline page appears), and check the video plays (Bunny token, `frame-src`).
8. Offer clicks: with a payment URL set, open `/go/session` (or the matching key) once: it answers 302 to that URL. With `ADMIN_USERNAMES` set, log in as that user and check `/admin/stats` shows the click; a logged-out request to it must be a 404.
9. Watch the logs for a day for `csp violation` lines. A few from browser extensions are normal; repeated ones on our own pages mean a real problem.

## 5. Before inviting participants
- [ ] Lawyer review of the legal texts (`docs/LEGAL_REVIEW.md`); the pages are marked DRAFT until then.
- [ ] Accessibility statement: contact filled, check date still accurate.
- [ ] Owner decisions still open: listed in `/mnt/project-files/app/stage11/review.md` ("Needs the owner").
- [ ] Photos of Avital (optional, the screens work without them): put `avital-about-portrait.jpg` (4:5, 1200 x 1500) and `avital-live.jpg` (1:1, 800 x 800) in `public/avital/`, 200 to 400 KB each, and set `present: true` in `src/content/photos.ts`. Details in `docs/PHOTOS.md`.

## 6. Owner and reviewer access before GHL is connected (Pit and Avital log in and review the app)
Production runs with `GHL_DELIVERY_MODE=off`: the app sends nothing, so the owner creates the accounts and sends each link by hand. `START_DATE` may stay unset: the day preview lets reviewers see any day.

Run everything below from `~/tsaad-app` on the Mac, with `.env.local` holding the production `DATABASE_URL` (pooled), `DATABASE_URL_UNPOOLED`, `APP_ORIGIN` (the production origin, `https://...`) and, optionally, `ACTIVATION_LINK_TTL_MINUTES` (the script defaults to 4320 = 3 days). Nothing here is sent anywhere.

1. **Migrations up to 0014** (once, before the deploy that contains this code; the unpooled URL is for migrations only):
   ```bash
   set -a; source .env.local; set +a
   DATABASE_URL="$DATABASE_URL_UNPOOLED" npx drizzle-kit migrate
   ```
   It applies `drizzle/0013_users_disabled_at.sql` and `drizzle/0014_users_reminder_time.sql` (and any earlier migration that is missing).
2. **Deploy** this commit to production (Vercel) with `npm run deploy:prod`. It first runs `npm run db:check`, which reads `drizzle.__drizzle_migrations` and stops (nothing deployed) if any migration in `drizzle/` is not applied yet. Never deploy with a bare `vercel deploy --prod`: on 2026-11-16 code with `0016_habit_checks` reached production without the migration, and `/path` showed only "משהו לא עבד".
3. **Create the first two accounts.** The command prints the activation link once, on its own line (stdout); the rest goes to stderr. Open it, or send it to the person, to set a password:
   ```bash
   npm run admin:create-user -- --confirm-production --username pit --name "פיט" --email <Pit's email> --phone <Pit's phone>
   npm run admin:create-user -- --confirm-production --username avital --name "אביטל" --email <Avital's email> --phone <Avital's phone>
   ```
   Email or phone may be left out if the other is given. `--confirm-production` and `APP_ORIGIN` are required, and the script prints the database host (not the password) and asks you to type that host before it writes anything (check it is the production Neon host); outside a terminal pass `--db-host <host>` instead. A wrong or missing host stops the script with nothing written. If the username already exists: `npm run admin:create-user -- --confirm-production --username pit --new-link` prints a fresh activation link (account not yet activated) or a password-reset link (account already activated); the old unused link stops working. A disabled account gets no link.
4. **Make them admins.** Vercel → Project → Settings → Environment Variables → Production: `ADMIN_USERNAMES=pit,avital`, then **redeploy** (a variable change applies only to new deployments). Until then, `/admin/*` answers 404 for everyone.
5. **Log in** at `/login` with the username and the password chosen from the link, then open `/admin/participants`.

### Using /admin/participants
- **List and search**: name, username, phone, email, created, activated, disabled, last activity (latest mark or sign-in). Search by name, username, email or phone; 25 per page. `/admin/stats` and this page link to each other at the top.
- **Add participant manually**: name plus phone and/or email; the username is generated like the signup webhook (email local part, else phone digits, else `yogi12345`, with a numeric suffix on conflict). The activation link is shown once, with a copy button. It is not stored anywhere: reload and it is gone. Send it yourself by WhatsApp or email (manual sending is the owner's choice; the automatic links go by email only). A not-yet-activated participant with no email shows the badge "אין מייל: שלחו קישור ידנית": use **New link** and send it yourself.
- **New link**: an activation link for someone who has not activated, a password-reset link for someone who has (it also signs them out everywhere once used). Shown once, same as above; the previous unused link of that kind stops working.
- **Disable / enable**: a disabled participant cannot sign in (same "wrong details" message), is signed out immediately, gets no reminders, push, GHL reminder tags, tracker sync or new links. A GHL signup webhook for that contact never re-enables them. Enable brings them back (they sign in with their old password).
- **Delete**: permanent, same cascade as self-deletion from `/account`. First click opens a confirmation panel; type the username to confirm. Nothing is deleted in GHL (do that by hand, `docs/LEGAL_REVIEW.md`).
- You cannot disable or delete your own account. Every action checks admin status and `Origin` on the server, is rate limited (60 per 10 minutes per admin) and writes one audit log line with ids only, no names, contact details or links.

### Day preview (reviewers)
On `/admin/participants`, "תצוגה מקדימה של יום": pick day 1 to 14 and start. `/today`, `/day/N`, `/path`, `/live`, `/offer`, `/yesodot` and the video links then behave as if today were that day, only for that admin's own browser (a signed, httpOnly cookie bound to the admin account, valid 12 hours; re-checked against `ADMIN_USERNAMES` on every request, so a forged or copied cookie does nothing for anyone else). A banner "מצב תצוגה מקדימה: יום N" with a stop button shows on every app page; the same stop button is on the participants page. Marks made during a preview are saved on the admin's own account like normal marks. The e2e test clock (`TSAAD_TEST_NOW`) is separate and stays off on Vercel.
