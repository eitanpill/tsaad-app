import Link from "next/link";
import { notFound } from "next/navigation";
import { getConfig } from "@/config";
import { copy } from "@/content/copy.he";
import { getDb } from "@/db";
import { verifySession } from "@/lib/auth/dal";
import { loadFeedbackEntries, type FeedbackEntry } from "@/lib/admin/feedback";
import { mailtoHref, telHref, whatsappHref } from "@/lib/admin/progress-model";
import { FEEDBACK_CLUB_INTEREST, FEEDBACK_HELPED, FEEDBACK_NEXT_STEPS, summarize } from "@/lib/feedback/model";
import { fill } from "@/lib/format";
import { isAdminUsername } from "@/lib/stats/admin";
import "../stats/stats.css";
import "../progress/progress.css";
import "./feedback.css";

const G = copy.admin.feedback;
const Q = copy.feedback.q;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const num = (n: number | null, digits = 1) => (n === null ? "–" : n.toFixed(digits));

/**
 * /admin/feedback: סיכום תשובות שאלון הסיום, רשימת כל התשובות (עם ציטוטים והסכמה לשיתוף) וייצוא CSV.
 * קריאה בלבד. רק מנהל (ADMIN_USERNAMES, נבדק גם ב־layout); כל השאר מקבלים את ה־404 הרגיל. פרטים אישיים: דף דינמי, noindex.
 * חשבונות בדיקה ומושבתים מוסתרים כברירת מחדל (אותו עזר כמו ב־/admin/progress).
 */
export default async function AdminFeedbackPage({ searchParams }: Props) {
  const cfg = getConfig();
  const user = await verifySession();
  if (!user || !isAdminUsername(user.username, cfg.env.ADMIN_USERNAMES)) notFound();
  const showTests = one((await searchParams).all) === "1";
  const entries = await loadFeedbackEntries(getDb(), cfg.env.ADMIN_USERNAMES, showTests);
  const sum = summarize(entries);
  const fmt = new Intl.DateTimeFormat("he-IL", { weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", timeZone: cfg.timeZone });
  const toggleHref = showTests ? "/admin/feedback" : "/admin/feedback?all=1";
  const exportHref = showTests ? "/admin/feedback/export?all=1" : "/admin/feedback/export";

  return (
    <main className="adm" id="main">
      <title>{`${G.title} | ${copy.brand.name}`}</title>
      <h1>{G.title}</h1>
      <p className="adm-lead">{G.lead}</p>

      <section aria-labelledby="fbk-sum-h">
        <h2 id="fbk-sum-h">{G.summary.heading}</h2>
        <dl className="adm-cards fbk-cards">
          <div className="adm-card">
            <dt>{G.summary.responses}</dt>
            <dd>{sum.count}</dd>
          </div>
          <div className="adm-card">
            <dt>{G.summary.avgBodyFeel}</dt>
            <dd>{num(sum.avgBodyFeel)}</dd>
          </div>
          <div className="adm-card">
            <dt>{G.summary.avgAppEase}</dt>
            <dd>{num(sum.avgAppEase)}</dd>
          </div>
          <div className="adm-card">
            <dt>{G.summary.nps}</dt>
            <dd>{sum.nps ? sum.nps.score : "–"}</dd>
          </div>
        </dl>
        <p className="fbk-sub">{sum.nps
            ? [
                fill(G.summary.npsPromoters, { n: sum.nps.promoters }),
                fill(G.summary.npsPassives, { n: sum.nps.passives }),
                fill(G.summary.npsDetractors, { n: sum.nps.detractors }),
                fill(G.summary.npsAnswered, { n: sum.nps.answered }),
              ].join(" | ")
            : G.summary.npsNone}</p>
        <p className="fbk-toggle">
          <Link href={toggleHref}>{showTests ? G.hideTests : G.showTests}</Link>
          <a href={exportHref} download>
            {G.export}
          </a>
        </p>
        <p className="adm-lead">{G.exportNote}</p>
      </section>

      <section aria-labelledby="fbk-helped-h">
        <h2 id="fbk-helped-h">{G.helped.heading}</h2>
        <table>
          <caption>{G.helped.caption}</caption>
          <thead>
            <tr>
              <th scope="col">{G.item.col}</th>
              <th scope="col">{G.item.n}</th>
            </tr>
          </thead>
          <tbody>
            {FEEDBACK_HELPED.map((k) => (
              <tr key={k}>
                <th scope="row">{Q.helped.options[k]}</th>
                <td>{sum.helped[k]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="fbk-next-h">
        <h2 id="fbk-next-h">{G.nextStep.heading}</h2>
        <table>
          <thead>
            <tr>
              <th scope="col">{G.item.col}</th>
              <th scope="col">{G.item.n}</th>
            </tr>
          </thead>
          <tbody>
            {FEEDBACK_NEXT_STEPS.map((k) => (
              <tr key={k}>
                <th scope="row">{Q.nextStep.options[k]}</th>
                <td>{sum.nextStep[k]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="fbk-club-h">
        <h2 id="fbk-club-h">{G.clubInterest.heading}</h2>
        <table>
          <thead>
            <tr>
              <th scope="col">{G.item.col}</th>
              <th scope="col">{G.item.n}</th>
            </tr>
          </thead>
          <tbody>
            {FEEDBACK_CLUB_INTEREST.map((k) => (
              <tr key={k}>
                <th scope="row">{Q.clubInterest.options[k]}</th>
                <td>{sum.clubInterest[k]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="fbk-list-h">
        <h2 id="fbk-list-h">{G.list.heading}</h2>
        <p className="adm-lead" role="status">
          {fill(G.count, { n: entries.length })}
        </p>
        {entries.length === 0 ? (
          <p>{G.none}</p>
        ) : (
          <ul className="adm-list">
            {entries.map((e) => (
              <Response key={e.userId} e={e} fmt={fmt} />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

function Response({ e, fmt }: { e: FeedbackEntry; fmt: Intl.DateTimeFormat }) {
  const name = e.displayName;
  const wa = whatsappHref(e.phone, "");
  const mail = mailtoHref(e.email, copy.admin.progress.contact.subject, "");
  const tel = telHref(e.phone);
  const none = G.noAnswer;
  return (
    <li className="adm-item fbk-item" data-username={e.username}>
      <h3>
        {name}
        {e.isTest ? <span className="adm-tag">{copy.admin.progress.tags.test}</span> : null}
      </h3>
      <p className="fbk-sub">{fmt.format(e.updatedAt)}</p>
      <dl>
        <dt>{G.cols.bodyFeel}</dt>
        <dd>{`${e.bodyFeel} · ${Q.bodyFeel.options[e.bodyFeel as 1 | 2 | 3 | 4 | 5] ?? ""}`}</dd>
        <dt>{G.cols.helped}</dt>
        <dd>{e.helped.length ? e.helped.map((k) => Q.helped.options[k as keyof typeof Q.helped.options] ?? k).join(", ") : none}</dd>
        <dt>{G.cols.appEase}</dt>
        <dd>{e.appEase === null ? none : `${e.appEase} · ${Q.appEase.options[e.appEase as 1 | 2 | 3 | 4 | 5] ?? ""}`}</dd>
        <dt>{G.cols.recommend}</dt>
        <dd>{e.recommend === null ? none : e.recommend}</dd>
        <dt>{G.cols.nextStep}</dt>
        <dd>{e.nextStep ? (Q.nextStep.options[e.nextStep as keyof typeof Q.nextStep.options] ?? e.nextStep) : none}</dd>
        <dt>{G.cols.clubInterest}</dt>
        <dd>{e.clubInterest ? (Q.clubInterest.options[e.clubInterest as keyof typeof Q.clubInterest.options] ?? e.clubInterest) : none}</dd>
        <dt>{G.cols.hard}</dt>
        <dd className="fbk-q">{e.hard ?? none}</dd>
        <dt>{G.cols.takeaway}</dt>
        <dd className="fbk-q">{e.takeaway ?? none}</dd>
      </dl>
      {e.testimonial ? (
        <>
          <p className="fbk-quote">{e.testimonial}</p>
          <p className={e.testimonialConsent ? "fbk-yes" : "fbk-no"}>{e.testimonialConsent ? G.consent.yes : G.consent.no}</p>
        </>
      ) : null}
      <div className="adm-actions">
        {wa ? (
          <a className="adm-btn" href={wa} target="_blank" rel="noopener noreferrer" aria-label={fill(G.contact.whatsappFor, { name })}>
            {G.contact.whatsapp}
          </a>
        ) : null}
        {mail ? (
          <a className="adm-btn" href={mail} aria-label={fill(G.contact.emailFor, { name })}>
            {G.contact.email}
          </a>
        ) : null}
        {tel ? (
          <a className="adm-btn" href={tel} aria-label={fill(G.contact.callFor, { name })}>
            {G.contact.call}
          </a>
        ) : null}
      </div>
    </li>
  );
}
