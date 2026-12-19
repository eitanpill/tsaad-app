import { notFound } from "next/navigation";
import { getConfig } from "@/config";
import { copy } from "@/content/copy.he";
import { getDb } from "@/db";
import { verifySession } from "@/lib/auth/dal";
import { loadFeedbackEntries } from "@/lib/admin/feedback";
import { feedbackCsv } from "@/lib/feedback/model";
import { isAdminUsername } from "@/lib/stats/admin";

/**
 * /admin/feedback/export: CSV של תשובות המשוב, לבעלים בלבד (ADMIN_USERNAMES, נבדק כאן ולא רק ב־layout; כל השאר מקבלים 404).
 * UTF-8 עם BOM כדי שאקסל יציג עברית; תאים שמתחילים ב־= + - @ מקבלים גרש (הגנה מהזרקת נוסחאות). בלי מטמון.
 * ?all=1 כולל גם חשבונות בדיקה ומושבתים (כמו במסך).
 */
export async function GET(req: Request) {
  const cfg = getConfig();
  const user = await verifySession();
  if (!user || !isAdminUsername(user.username, cfg.env.ADMIN_USERNAMES)) notFound();
  const all = new URL(req.url).searchParams.get("all") === "1";
  const entries = await loadFeedbackEntries(getDb(), cfg.env.ADMIN_USERNAMES, all);
  const G = copy.admin.feedback;
  const body = feedbackCsv(entries, {
    headers: [
      G.csv.name,
      G.csv.username,
      G.csv.email,
      G.csv.phone,
      G.cols.date,
      G.cols.bodyFeel,
      G.cols.helped,
      G.cols.appEase,
      G.cols.hard,
      G.cols.takeaway,
      G.cols.recommend,
      G.cols.nextStep,
      G.cols.clubInterest,
      G.cols.testimonial,
      G.cols.consent,
    ],
    helped: copy.feedback.q.helped.options,
    nextStep: copy.feedback.q.nextStep.options,
    clubInterest: copy.feedback.q.clubInterest.options,
    yes: G.csv.yes,
    no: G.csv.no,
  });
  return new Response("\uFEFF" + body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="feedback.csv"',
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
