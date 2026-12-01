import { getConfig } from "@/config";
import { getDb } from "@/db";
import { isCronAuthorized, jsonNoStore, unauthorized } from "@/lib/cron/auth";
import { logger } from "@/lib/logger";
import { drainGhlOutbox, getGhl } from "@/lib/ghl/link-delivery";
import { getPushSender, runEveningReminders, runLiveReminders, runReminders } from "@/lib/push";
import { serverNow } from "@/lib/today/clock";
import { isMessagingPaused } from "@/lib/settings/runtime";

/** ריצה ארוכה מותרת: ריקון תור ה־GHL מוגבל ב־GHL.runBudgetMs (180 שניות). */
export const maxDuration = 300;

/** Vercel Cron: GET עם Authorization: Bearer CRON_SECRET. מחזיר ספירות בלבד. */
export async function GET(request: Request) {
  if (!isCronAuthorized(request)) return unauthorized();
  try {
    const config = getConfig();
    const sender = getPushSender(config.env.REMINDERS_ENABLED, config.env);
    // serverNow: the real time, except under the test-clock guard (never on Vercel), so e2e can run a dry-run day.
    const now = await serverNow();
    const ghl = getGhl();
    // מתג העצירה ממסך הניהול (ג16): בלי תזכורות בכלל בריצה הזאת. ריקון התור (קישורי הפעלה) ממשיך.
    const paused = await isMessagingPaused(getDb());
    // כל שלב עטוף לחוד (ג4): תקלה בתזכורת הבוקר לא מדלגת על תזכורת הלייב, הערב וריקון התור.
    let failed = false;
    let result;
    let live;
    let evening;
    if (!paused) {
      try {
        result = await runReminders({ db: getDb(), config, sender, now, ghlConfig: ghl.cfg });
      } catch (e) {
        failed = true;
        logger.error("morning reminders failed", { error: e });
      }
      // תזכורת הלייב (נפרדת מהיומית, ביום לייב בלבד, כשעה לפני המפגש)
      try {
        live = await runLiveReminders({ db: getDb(), config, sender, now, ghlConfig: ghl.cfg });
      } catch (e) {
        failed = true;
        logger.error("live reminders failed", { error: e });
      }
      // תזכורת הערב (מיום 0 עד 14, ברירת מחדל כבויה)
      try {
        evening = await runEveningReminders({ db: getDb(), config, sender, now, ghlConfig: ghl.cfg });
      } catch (e) {
        failed = true;
        logger.error("evening reminders failed", { error: e });
      }
    }
    // תזכורות ה־GHL שנכנסו ל־outbox נשלחות מיד (בלי לחכות לריצת ה־sync); כשלים זמניים ינוסו שוב שם.
    const drain =
      ghl.cfg.reminderMode === "live" || ghl.cfg.eveningMode === "live"
        ? await drainGhlOutbox(getDb(), now, { linksOnly: paused })
        : undefined;
    const body = {
      ...(result ?? {}),
      ...(paused ? { paused: true } : {}),
      ...(live ? { live } : {}),
      ...(evening ? { evening } : {}),
      ...(drain ? { ghlSend: drain } : {}),
    };
    // שלב שנכשל: 500 אחרי שכל השאר רץ, כדי שהתקלה תיראה ביומן ה־cron
    return failed ? jsonNoStore({ ...body, error: "partial" }, 500) : jsonNoStore(body);
  } catch (e) {
    logger.error("cron reminders failed", { error: e });
    return jsonNoStore({ error: "failed" }, 500);
  }
}
