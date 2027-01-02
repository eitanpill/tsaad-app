import Link from "next/link";
import { notFound } from "next/navigation";
import { getConfig } from "@/config";
import { CHALLENGE } from "@/config/constants";
import { copy } from "@/content/copy.he";
import { getDb } from "@/db";
import { verifySession } from "@/lib/auth/dal";
import { dayStatusAt } from "@/lib/days";
import { openCohortStart } from "@/lib/cohort";
import { actionsForDay, type Action } from "@/lib/days/cup";
import { fill, formatHeDate } from "@/lib/format";
import { loadProgressData } from "@/lib/admin/progress";
import {
  PROGRESS_GROUPS,
  buildProgressRows,
  cohortOf,
  currentDayOf,
  listCohorts,
  pickCohort,
  mailtoHref,
  sortRows,
  telHref,
  whatsappHref,
  type ProgressGroup,
  type ProgressRow,
} from "@/lib/admin/progress-model";
import { isAdminUsername } from "@/lib/stats/admin";
import { serverNow } from "@/lib/today/clock";
import { scheduleForStart } from "@/lib/today/schedule";
import "../stats/stats.css";
import "./progress.css";

const G = copy.admin.progress;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/**
 * /admin/progress: מה כל משתתף/ת סימנו, הקצב לאורך 14 הימים, וקישור לכתוב להם (וואטסאפ/מייל/שיחה) מהטלפון של הבעלים.
 * קריאה בלבד. רק מנהל (ADMIN_USERNAMES, נבדק גם ב־layout); כל השאר מקבלים את ה־404 הרגיל. פרטים אישיים: דף דינמי, noindex.
 */
export default async function ProgressPage({ searchParams }: Props) {
  const cfg = getConfig();
  const user = await verifySession();
  if (!user || !isAdminUsername(user.username, cfg.env.ADMIN_USERNAMES)) notFound();
  const sp = await searchParams;
  const showTests = one(sp.all) === "1";
  const gParam = one(sp.g);
  const groupFilter = (PROGRESS_GROUPS as readonly string[]).includes(gParam) ? (gParam as ProgressGroup) : null;

  const now = await serverNow();
  const data = await loadProgressData(getDb());
  // כל משתתף/ת לפי המחזור שלו/ה (users.start_date, ואם אין: START_DATE). המסך מציג מחזור אחד בכל פעם.
  const open = openCohortStart(cfg.startDate);
  const cohorts = listCohorts(data.users, open);
  const dayOfCohort = (start: string | null) => (start ? currentDayOf(dayStatusAt(now, scheduleForStart(start))) : 0);
  // הפרמטר c חייב להיות אחד המחזורים הקיימים (אחרת ברירת המחדל)
  const cohort = pickCohort({
    requested: one(sp.c),
    cohorts,
    open,
    hasStarted: (s) => dayOfCohort(s) > 0,
  });
  const currentDay = dayOfCohort(cohort);
  // היום של כל משתתף/ת לפי המחזור שלו/ה; חשבונות הבדיקה מזוהים מול כל המשתמשים, ואז מסננים למחזור שנבחר
  const all = sortRows(
    buildProgressRows({ ...data, currentDay: (u) => dayOfCohort(cohortOf(u, open)), adminUsernames: cfg.env.ADMIN_USERNAMES }).filter(
      (r) => cohortOf(r, open) === cohort,
    ),
  );
  const pool = showTests ? all : all.filter((r) => !r.isTest);
  const counts = Object.fromEntries(PROGRESS_GROUPS.map((g) => [g, pool.filter((r) => r.group === g).length])) as Record<ProgressGroup, number>;
  const rows = groupFilter ? pool.filter((r) => r.group === groupFilter) : pool;
  const groupsShown = PROGRESS_GROUPS.filter((g) => g !== "waiting" || currentDay === 0);

  const href = (g: ProgressGroup | null, tests = showTests) => {
    const p = new URLSearchParams();
    if (cohort) p.set("c", cohort);
    if (g) p.set("g", g);
    if (tests) p.set("all", "1");
    const s = p.toString();
    return `/admin/progress${s ? `?${s}` : ""}`;
  };
  const fmt = new Intl.DateTimeFormat("he-IL", { weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", timeZone: cfg.timeZone });
  const openDays = Math.min(currentDay, CHALLENGE.totalDays);

  return (
    <main className="adm" id="main">
      <title>{`${G.title} | ${copy.brand.name}`}</title>
      <h1>{G.title}</h1>
      <p className="adm-lead">{G.lead}</p>
      {cohorts.length > 0 ? (
        <form className="adm-search prg-cohort" method="get" action="/admin/progress">
          <label>
            {G.cohort.label}
            <select name="c" defaultValue={cohort ?? undefined}>
              {cohorts.map((c) => (
                <option key={c} value={c}>
                  {fill(G.cohort.option, { date: formatHeDate(c) + " " + c.slice(0, 4) })}
                </option>
              ))}
            </select>
          </label>
          {groupFilter ? <input type="hidden" name="g" value={groupFilter} /> : null}
          {showTests ? <input type="hidden" name="all" value="1" /> : null}
          <button className="adm-btn">{G.cohort.apply}</button>
        </form>
      ) : null}
      {cohort ? <p className="adm-lead">{fill(G.cohort.line, { date: `${formatHeDate(cohort)} ${cohort.slice(0, 4)}` })}</p> : null}
      <p className="prg-today">
        {currentDay === 0 ? G.today.before : currentDay > CHALLENGE.totalDays ? G.today.ended : fill(G.today.active, { n: currentDay })}
      </p>

      <section aria-labelledby="prg-sum-h">
        <h2 id="prg-sum-h">{G.groups.heading}</h2>
        <nav aria-label={G.filter.label}>
          <ul className="prg-chips">
            <li>
              <Link href={href(null)} aria-current={groupFilter === null ? "page" : undefined}>
                {G.filter.all} <span className="prg-n">{pool.length}</span>
              </Link>
            </li>
            {groupsShown.map((g) => (
              <li key={g}>
                <Link href={href(g)} aria-current={groupFilter === g ? "page" : undefined} data-group={g}>
                  {G.groups[g]} <span className="prg-n">{counts[g]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="prg-toggle">
          <Link href={href(groupFilter, !showTests)}>{showTests ? G.filter.hideTests : G.filter.showTests}</Link>
        </p>
      </section>

      <section aria-labelledby="prg-list-h">
        <h2 id="prg-list-h">{groupFilter ? G.groups[groupFilter] : G.filter.all}</h2>
        <p className="adm-lead" role="status">{fill(G.count, { n: rows.length })}</p>
        {rows.length === 0 ? (
          <p>{G.none}</p>
        ) : (
          <ul className="adm-list">
            {rows.map((r) => (
              <Participant key={r.id} r={r} openDays={openDays} fmt={fmt} />
            ))}
          </ul>
        )}
      </section>
      <p className="adm-note">{G.notes}</p>
    </main>
  );
}

function Participant({ r, openDays, fmt }: { r: ProgressRow; openDays: number; fmt: Intl.DateTimeFormat }) {
  const S = G.summary;
  const hi = r.firstName ? fill(G.messages.hiName, { name: r.firstName }) : G.messages.hi;
  const message = fill(G.messages[r.group], { hi });
  const wa = whatsappHref(r.phone, message);
  const mail = mailtoHref(r.email, G.contact.subject, message);
  const tel = telHref(r.phone);
  const name = r.displayName;
  const reminders = [r.whatsappReminders ? S.whatsappOn : null, r.push ? S.pushOn : null].filter(Boolean).join(" + ") || S.remindersOff;

  return (
    <li className="adm-item prg-item" data-group={r.group} data-username={r.username}>
      <h3>
        {name}
        <span className={`prg-badge prg-badge--${r.group}`}>{G.groups[r.group]}</span>
        {r.isTest && !r.disabled ? <span className="adm-tag">{G.tags.test}</span> : null}
        {r.disabled ? <span className="adm-tag">{G.tags.disabled}</span> : null}
        {r.activated && !r.health ? <span className="adm-tag">{G.tags.noHealth}</span> : null}
      </h3>

      {openDays > 0 ? (
        <ol className="prg-strip" aria-hidden="true" title={G.strip}>
          {r.days.map((d) => (
            <li key={d.day} className={!d.open ? "prg-d prg-d--locked" : `prg-d prg-d--s${d.steps}`}>
              {d.open && d.steps > 0 ? d.steps : ""}
            </li>
          ))}
        </ol>
      ) : null}

      <ul className="prg-facts">
        {openDays > 0 ? <li>{fill(S.activeDays, { n: r.activeDays, open: openDays })}</li> : null}
        {r.totalSteps > 0 ? <li>{fill(S.steps, { n: r.totalSteps })}</li> : null}
        <li>
          {r.lastMarkedDay !== null && r.lastMarkAt
            ? fill(S.lastMark, { day: r.lastMarkedDay, at: fmt.format(r.lastMarkAt) })
            : S.noMark}
        </li>
        {r.daysSinceMark !== null && r.daysSinceMark >= 2 ? <li className="prg-warn">{fill(S.sinceMark, { n: r.daysSinceMark })}</li> : null}
        <li>{r.lastActivity ? fill(S.lastActivity, { at: fmt.format(r.lastActivity) }) : S.never}</li>
        {r.totalSteps > 0 ? (
          <li>
            {`${S.habit} ${r.habitCount} · ${S.practice} ${r.practiceCount} · ${S.meditation} ${r.meditationCount}`}
            {r.liveCount > 0 ? ` · ${S.live} ${r.liveCount}` : ""}
          </li>
        ) : null}
        <li>{`${S.reminders}: ${reminders}`}</li>
      </ul>

      {openDays > 0 ? (
        <details className="prg-details">
          <summary>{G.details.open}</summary>
          <DayTable r={r} openDays={openDays} />
        </details>
      ) : null}

      <div className="adm-actions prg-contact">
        {wa ? (
          <a className="adm-btn prg-wa" href={wa} target="_blank" rel="noopener noreferrer" aria-label={fill(G.contact.whatsappFor, { name })}>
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
        {!wa && !mail && !tel ? <span className="adm-lead">{G.contact.noContact}</span> : null}
      </div>
      {wa || mail ? (
        <details className="prg-details">
          <summary>{G.contact.preview}</summary>
          <p className="prg-msg">{message}</p>
        </details>
      ) : null}
    </li>
  );
}

const COLS: { action: Action; label: string }[] = [
  { action: "habit", label: G.details.habit },
  { action: "move", label: G.details.practice },
  { action: "meditate", label: G.details.meditation },
  { action: "live", label: G.details.live },
];

function DayTable({ r, openDays }: { r: ProgressRow; openDays: number }) {
  const D = G.details;
  const days = r.days.filter((d) => d.day <= openDays);
  return (
    <div className="prg-table-wrap">
      <table>
        <caption>{D.caption}</caption>
        <thead>
          <tr>
            <th scope="col">{D.day}</th>
            {COLS.map((c) => (
              <th key={c.action} scope="col">
                {c.label}
              </th>
            ))}
            <th scope="col">{D.older}</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => {
            const valid = actionsForDay(d.day, r.startDate);
            return (
              <tr key={d.day}>
                <th scope="row">{d.day}</th>
                {COLS.map((c) => (
                  <td key={c.action}>
                    {!valid.includes(c.action) ? (
                      <>
                        <span aria-hidden="true" className="prg-na">·</span>
                        <span className="sr-only">{D.na}</span>
                      </>
                    ) : d.actions.includes(c.action) ? (
                      <>
                        <span aria-hidden="true" className="prg-yes">✓</span>
                        <span className="sr-only">{D.yes}</span>
                      </>
                    ) : (
                      <>
                        <span aria-hidden="true" className="prg-no">–</span>
                        <span className="sr-only">{D.no}</span>
                      </>
                    )}
                  </td>
                ))}
                <td>
                  {d.day === 1 ? (
                    <>
                      <span aria-hidden="true" className="prg-na">·</span>
                      <span className="sr-only">{D.na}</span>
                    </>
                  ) : (
                    d.olderHabits
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
