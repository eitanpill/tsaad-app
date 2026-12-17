import Link from "next/link";
import { notFound } from "next/navigation";
import { getConfig } from "@/config";
import { copy } from "@/content/copy.he";
import { getDb } from "@/db";
import { findParticipant, listParticipants, listWithoutEmail } from "@/lib/admin/participants";
import { isMessagingPaused } from "@/lib/settings/runtime";
import { verifySession } from "@/lib/auth/dal";
import { fill, shortDate } from "@/lib/format";
import { openCohortStart } from "@/lib/cohort";
import { effectiveStartDate } from "@/lib/days/cohort";
import { activePreviewDay } from "@/lib/preview/context";
import { isAdminUsername } from "@/lib/stats/admin";
import "../stats/stats.css";
import { DeleteForm, DisableForm, AddForm, FocusOnMount, MetaPurchaseForm, NewLinkForm, PreviewForm } from "./forms";
import { purchaseBackfillEligible } from "@/lib/meta/backfill";
import { setMessagingPausedAction, stopPreviewAction } from "./actions";

const P = copy.admin.participants;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/**
 * /admin/participants: ניהול משתתפים ותצוגה מקדימה של יום. רק מנהל (ADMIN_USERNAMES); כל השאר מקבלים את ה־404 הרגיל.
 * הדף מציג פרטים אישיים, ולכן no-store (דף דינמי, ללא מטמון) ו־noindex. כל שינוי הוא server action שבודק הרשאה מחדש.
 */
export default async function ParticipantsPage({ searchParams }: Props) {
  const cfg = getConfig();
  const user = await verifySession();
  if (!user || !isAdminUsername(user.username, cfg.env.ADMIN_USERNAMES)) notFound();
  const sp = await searchParams;
  const q = one(sp.q).slice(0, 100);
  const pageNo = Number(one(sp.page)) || 1;
  const db = getDb();
  const [list, previewDay, paused, noEmail] = await Promise.all([
    listParticipants(db, { q, page: pageNo }),
    activePreviewDay(),
    isMessagingPaused(db),
    listWithoutEmail(db),
  ]);
  const deleteId = one(sp.delete);
  const toDelete = UUID.test(deleteId) && deleteId !== user.userId ? await findParticipant(db, deleteId) : null;
  const toDeleteRow = toDelete ? list.rows.find((r) => r.id === toDelete.id) : undefined;
  const pages = Math.max(1, Math.ceil(list.total / list.pageSize));
  const fmt = new Intl.DateTimeFormat("he-IL", { dateStyle: "medium", timeStyle: "short", timeZone: cfg.timeZone });
  const fmtDay = new Intl.DateTimeFormat("he-IL", { dateStyle: "medium", timeZone: cfg.timeZone });
  // מחזור המשתתף/ת: התאריך שלו/ה, ואם אין, המחזור הפתוח (START_DATE)
  const open = openCohortStart(cfg.startDate);
  const cohortStart = (d: string | null) => effectiveStartDate(d, open);
  const href = (page: number) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (page > 1) p.set("page", String(page));
    const s = p.toString();
    return `/admin/participants${s ? `?${s}` : ""}`;
  };

  return (
    <main className="adm" id="main">
      <title>{`${P.title} | ${copy.brand.name}`}</title>
      <h1>{P.title}</h1>
      <p className="adm-lead">{P.lead}</p>
      {one(sp.deleted) === "1" ? (
        <FocusOnMount className="adm-msg">{P.done.deleted}</FocusOnMount>
      ) : null}

      <section aria-labelledby="adm-prev-h">
        <h2 id="adm-prev-h">{P.preview.heading}</h2>
        <p className="adm-lead">{P.preview.lead}</p>
        {previewDay !== null ? (
          <p role="status">
            {previewDay === 0 ? P.preview.activeBefore : fill(P.preview.active, { n: previewDay })}{" "}
            <Link href="/today">{P.preview.toToday}</Link>
          </p>
        ) : null}
        <PreviewForm current={previewDay} />
        {previewDay !== null ? (
          <form action={stopPreviewAction}>
            <button className="adm-btn">{P.preview.stop}</button>
          </form>
        ) : null}
      </section>

      <section aria-labelledby="adm-pause-h">
        <h2 id="adm-pause-h">{P.pause.heading}</h2>
        <p className="adm-lead">{P.pause.lead}</p>
        <p role="status">{paused ? P.pause.statePaused : P.pause.stateOn}</p>
        <form action={setMessagingPausedAction}>
          <input type="hidden" name="paused" value={paused ? "false" : "true"} />
          <button className={paused ? "adm-btn adm-btn--primary" : "adm-btn"}>{paused ? P.pause.resume : P.pause.pause}</button>
        </form>
      </section>

      {noEmail.length > 0 ? (
        <section aria-labelledby="adm-noemail-h">
          <h2 id="adm-noemail-h">{P.noEmail.heading}</h2>
          <p className="adm-lead">{P.noEmail.lead}</p>
          <ul>
            {noEmail.map((u) => (
              <li key={u.id}>
                <Link href={`/admin/participants?q=${encodeURIComponent(u.username)}`}>{u.displayName || u.username}</Link>
                {u.phone ? <span dir="ltr">{` ${u.phone}`}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="adm-add-h">
        <h2 id="adm-add-h">{P.add.heading}</h2>
        <p className="adm-lead">{P.add.note}</p>
        <AddForm />
      </section>

      {toDelete ? (
        <section className="adm-confirm" aria-labelledby="adm-del-h">
          <h2 id="adm-del-h">{P.remove.heading}</h2>
          <DeleteForm id={toDelete.id} name={toDeleteRow?.displayName ?? toDelete.username} username={toDelete.username} />
          <p>
            <Link href={href(list.page)}>{P.remove.cancel}</Link>
          </p>
        </section>
      ) : null}

      <section aria-labelledby="adm-list-h">
        <h2 id="adm-list-h">{P.list.heading}</h2>
        <form className="adm-search" role="search" method="get" action="/admin/participants">
          <label>
            {P.search.label}
            <input name="q" type="search" defaultValue={q} maxLength={100} />
          </label>
          <button className="adm-btn">{P.search.button}</button>
          {q ? (
            <Link className="adm-btn" href="/admin/participants" style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}>
              {P.search.clear}
            </Link>
          ) : null}
        </form>
        <p className="adm-lead" style={{ marginTop: 10 }}>
          {fill(P.list.count, { n: list.total })}
        </p>
        {list.rows.length === 0 ? (
          <p>{P.list.none}</p>
        ) : (
          <ul className="adm-list">
            {list.rows.map((r) => {
              const self = r.id === user.userId;
              return (
                <li key={r.id} className="adm-item" data-username={r.username}>
                  <h3>
                    {r.displayName}
                    {self ? <span className="adm-tag">{P.list.you}</span> : null}
                    {r.disabled ? <span className="adm-tag">{P.list.disabled}</span> : null}
                    {!r.activated && !r.disabled && !r.email ? <span className="adm-tag" data-testid="no-email-badge">{P.list.noEmail}</span> : null}
                  </h3>
                  <dl>
                    <dt>{P.list.username}</dt>
                    <dd dir="ltr">{r.username}</dd>
                    <dt>{P.list.phone}</dt>
                    <dd dir="ltr">{r.phone ?? P.list.none2}</dd>
                    <dt>{P.list.email}</dt>
                    <dd dir="ltr">{r.email ?? P.list.none2}</dd>
                    <dt>{P.list.created}</dt>
                    <dd>{fmtDay.format(r.createdAt)}</dd>
                    <dt>{P.list.cohort}</dt>
                    <dd>{cohortStart(r.startDate) ? fill(P.list.cohortValue, { date: shortDate(cohortStart(r.startDate)!) }) : P.list.none2}</dd>
                    <dt>{P.list.activated}</dt>
                    <dd>{r.activated ? P.list.yes : P.list.no}</dd>
                    <dt>{P.list.disabled}</dt>
                    <dd>{r.disabled ? P.list.yes : P.list.no}</dd>
                    <dt>{P.list.lastActivity}</dt>
                    <dd>{r.lastActivity ? fmt.format(r.lastActivity) : P.list.never}</dd>
                  </dl>
                  {self ? null : (
                    <div className="adm-actions">
                      {r.disabled ? null : <NewLinkForm id={r.id} name={r.displayName} activated={r.activated} />}
                      <DisableForm id={r.id} name={r.displayName} disabled={r.disabled} />
                      {purchaseBackfillEligible(r) ? <MetaPurchaseForm id={r.id} name={r.displayName} /> : null}
                      <Link className="adm-btn" href={`${href(list.page)}${href(list.page).includes("?") ? "&" : "?"}delete=${r.id}`} aria-label={fill(P.remove.buttonFor, { name: r.displayName })}>
                        {P.remove.button}
                      </Link>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {pages > 1 ? (
          <nav className="adm-pager" aria-label={P.list.pagination}>
            {list.page > 1 ? <Link href={href(list.page - 1)}>{P.list.prev}</Link> : null}
            <span>{fill(P.list.pageOf, { page: list.page, pages })}</span>
            {list.page < pages ? <Link href={href(list.page + 1)}>{P.list.next}</Link> : null}
          </nav>
        ) : null}
      </section>
      <p className="adm-note">{P.disable.hint}</p>
      <p className="adm-note">{P.metaPurchase.hint}</p>
    </main>
  );
}
