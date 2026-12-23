import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getConfig } from "@/config";
import { copy } from "@/content/copy.he";
import { getDb } from "@/db";
import { requireUser } from "@/lib/auth/dal";
import { actionsForDay, isLiveDay, recordedMovementOnLiveDay, stepsFor, type Action } from "@/lib/days";
import { fill } from "@/lib/format";
import { dayScreen, parseDayParam } from "@/lib/path/view";
import { getAppClock } from "@/lib/preview/context";
import { dayNote, dayOpeningLead, dayTitles, formatUnlockDate } from "@/lib/today/titles";
import { HabitWhy } from "../../_components/HabitWhy";
import { listDayCompletions } from "@/lib/today/completions";
import { buildChecklist } from "@/lib/habits/model";
import { listDayHabitChecks } from "@/lib/habits/checks";
import { getHabitList } from "@/lib/habits/list";
import { getAudioConfig, hasAudio } from "@/lib/today/audio";
import { MEDITATION_TRANSCRIPTS } from "@/content/meditations";
import { getVideoConfig, hasVideo } from "@/lib/today/video";
import { nextBoundary, todayModel } from "@/lib/today/view";
import { CheckIcon } from "../../_components/icons";
import { RefreshAtBoundary } from "../../_components/RefreshAtBoundary";
import { TYPE_LABEL, actionDetail, actionTitle } from "../../today/action-labels";
import { HabitChecklistReadOnly } from "../../today/HabitChecklist";
import { MeditationTile } from "../../today/MeditationTile";
import { VideoTile } from "../../today/VideoTile";
import { LiveDayTile } from "../../today/LiveDayTile";
import { DayActions } from "./DayActions";
import { LockedDay } from "./LockedDay";

type Props = { params: Promise<{ n: string }> };

/** הכותרת לא תלויה במצב הנעילה: רק "יום N" (בלי תוכן). */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const day = parseDayParam((await params).n);
  return { title: `${day ? fill(copy.common.dayLabel, { n: day }) : copy.nav.path} | ${copy.brand.name}` };
}

/**
 * מסך יום. כל ההחלטות לפי שעון השרת (dayScreen):
 *  - n שאינו 1 עד 14 (או לא מספר שלם): 404.
 *  - היום הנוכחי: הפניה ל־/today (שם הלוח המלא, כדי שלא יהיו שני מסכי סימון ליום אחד).
 *  - יום שנפתח (אתמול עד חצות, או ישן יותר): תוכן. אתמול ניתן לסימון; ישן יותר לצפייה בלבד ("לא נספר" אם לא סומן).
 *  - יום נעול: המסך הנעול בלבד. לא נקראים כאן תוכן היום, כותרות הפעולות או מזהה הסרטון.
 */
export default async function DayPage({ params }: Props) {
  const n = parseDayParam((await params).n);
  if (n === null) notFound();
  const user = await requireUser();
  const { now, schedule, previewDay, cohortStart } = await getAppClock();
  const cfg = getConfig();

  // הסימונים של היום הזה בלבד; לימים נעולים אין סימונים ממילא.
  const doneRaw = schedule ? await listDayCompletions(getDb(), user.userId, n) : [];
  const done: Action[] = doneRaw.filter((a) => actionsForDay(n, cohortStart).includes(a));
  const screen = dayScreen(n, now, schedule, stepsFor(n, done, cohortStart));

  if (screen.kind === "today") redirect("/today");

  const next = schedule ? nextBoundary(now, schedule) : null;
  const refresh = <RefreshAtBoundary atIso={next ? next.toISOString() : null} />;

  if (screen.kind === "locked") {
    return (
      <>
        {refresh}
        <LockedDay
          day={n}
          reason={screen.reason}
          previousDay={screen.reason === "tomorrow" ? todayModel(now, schedule).yesterday : null}
          startDate={cohortStart}
          opensOn={screen.reason === "far" && schedule ? formatUnlockDate(n, schedule) : null}
        />
      </>
    );
  }

  // יום פתוח (לא הנוכחי): התוכן שלו.
  const titles = dayTitles(n);
  const stateText = screen.markable ? copy.path.stone.yesterday : screen.counted ? copy.path.stone.counted : copy.path.stone.missed;
  const availableLong = hasVideo(n, getVideoConfig(cfg.env, undefined, cohortStart));
  const availableShort = hasVideo(n, getVideoConfig(cfg.env, undefined, cohortStart), "short");
  const audioAvailable = hasAudio(n, getAudioConfig(cfg.env));
  const meditationVideo = hasVideo(n, getVideoConfig(cfg.env, undefined, cohortStart), "meditation");
  // יום לייב במבנה של דצמבר 2026 (לייב בבוקר, הסרטון הוא הקלטת הלייב). מינואר 2027 התנועה בסרטון והלייב בערב.
  const liveMorning = isLiveDay(n) && !recordedMovementOnLiveDay(cohortStart);
  // "ההרגלים שלי" של היום הזה (1..n; כולם כבר נפתחו). אתמול ניתן לעריכה עד חצות; ישן יותר לקריאה בלבד.
  const habitRows = getHabitList(n).map(({ habitDay, title }) => ({ habitDay, title }));
  const olderChecked = await listDayHabitChecks(getDb(), user.userId, n);
  return (
    <>
      {refresh}
      <section className="t t-hero" aria-labelledby="day-h">
        <span className="eyebrow-s">{stateText}</span>
        <h1 id="day-h">{fill(copy.common.dayLabel, { n })}</h1>
        <p className="opening">{dayOpeningLead(n)}</p>
        <HabitWhy why={dayNote(n).why} />
      </section>

      {liveMorning && !availableLong && !availableShort ? (
        <LiveDayTile />
      ) : (
        <VideoTile
          day={n}
          availableLong={availableLong}
          availableShort={availableShort}
          title={fill(liveMorning ? copy.day.liveRecordingTitle : copy.day.videoTitle, { n })}
          forceChoice={previewDay !== null}
          liveRecording={liveMorning}
        />
      )}
      {audioAvailable || meditationVideo || actionsForDay(n, cohortStart).includes("meditate") ? (
        <MeditationTile day={n} videoAvailable={meditationVideo} audioAvailable={audioAvailable} transcript={MEDITATION_TRANSCRIPTS[n]?.lines} />
      ) : isLiveDay(n) && !liveMorning ? (
        <LiveDayTile variant="evening" />
      ) : null}

      {screen.markable ? (
        <DayActions
          day={n}
          titles={titles}
          done={done}
          heading={fill(copy.today.yesterdayDayLabel, { n })}
          habits={habitRows}
          olderChecked={olderChecked}
          cohortStart={cohortStart ?? null}
        />
      ) : (
        <>
          <section className="t t-actions" aria-labelledby="day-actions-h">
            <h2 id="day-actions-h" className="act-title">
              {fill(copy.today.yesterdayDayLabel, { n })}
            </h2>
            <ul className="ro-list">
              {actionsForDay(n, cohortStart).map((a) => {
                const marked = done.includes(a);
                return (
                  <li key={a} className="ro-item" data-marked={marked}>
                    <b>{TYPE_LABEL(a)}</b>
                    <span>
                      {actionTitle(titles, a)}
                      {actionDetail(titles, a) ? <small className="act-detail">{actionDetail(titles, a)}</small> : null}
                    </span>
                    <span className="ro-state">
                      {marked ? <CheckIcon size={14} /> : null}
                      {marked ? copy.a11y.action.pressedHint : copy.day.notMarked}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="act-hint">{fill(screen.counted ? copy.day.closedCounted : copy.day.closedMissed, { n })}</p>
          </section>
          <HabitChecklistReadOnly day={n} items={buildChecklist(n, habitRows, done.includes("habit"), olderChecked)} />
        </>
      )}

      <section className="t t-links">
        <Link href="/path" className="btn-s">
          {copy.day.toPath}
        </Link>
        <Link href="/today" className="btn-s">
          {copy.locked.backToToday}
        </Link>
      </section>
    </>
  );
}
