"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { copy } from "@/content/copy.he";
import { fill } from "@/lib/format";
import { blockWhile } from "@/lib/forms/block-while";
import {
  FEEDBACK_FIELDS as F,
  FEEDBACK_HELPED,
  FEEDBACK_LIMITS,
  FEEDBACK_CLUB_INTEREST,
  FEEDBACK_NEXT_STEPS,
  type FeedbackAnswers,
} from "@/lib/feedback/model";
import { AlertCircle } from "../_components/icons";
import { saveFeedbackAction, type FeedbackState } from "./actions";

const Q = copy.feedback.q;
const E = copy.feedback.errors;
const SCALE = [1, 2, 3, 4, 5] as const;
const NPS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

type Values = {
  bodyFeel: string;
  helped: string[];
  appEase: string;
  hard: string;
  takeaway: string;
  recommend: string;
  nextStep: string;
  clubInterest: string;
  testimonial: string;
  consent: boolean;
};

const toValues = (a: FeedbackAnswers | null): Values => ({
  bodyFeel: a ? String(a.bodyFeel) : "",
  helped: a ? [...a.helped] : [],
  appEase: a?.appEase != null ? String(a.appEase) : "",
  hard: a?.hard ?? "",
  takeaway: a?.takeaway ?? "",
  recommend: a?.recommend != null ? String(a.recommend) : "",
  nextStep: a?.nextStep ?? "",
  clubInterest: a?.clubInterest ?? "",
  testimonial: a?.testimonial ?? "",
  consent: a?.testimonialConsent ?? false,
});

/**
 * שאלון המשוב. כל השדות נשלטים (useState): React מאפס טופס אחרי כל שליחה, וכך התשובות לא נמחקות כשחוזרת שגיאה
 * וכשעורכים אחרי השליחה. כל קבוצה היא fieldset עם legend, כל שדה עם label אמיתי. רק השאלה הראשונה חובה.
 * השגיאה נקשרת לקבוצה (aria-describedby + aria-invalid), מוכרזת (role="alert"), והמיקוד עובר לשדה הראשון הלא תקין.
 * אחרי שליחה מוצלחת: מצב תודה עם קישור חזרה ל"היום" וכפתור עריכה. הוולידציה האמיתית בשרת.
 */
export function FeedbackForm({ initial }: { initial: FeedbackAnswers | null }) {
  const [state, action, pending] = useActionState<FeedbackState, FormData>(saveFeedbackAction, {});
  const [v, setV] = useState<Values>(() => toValues(initial));
  const [editing, setEditing] = useState(false);
  const [seen, setSeen] = useState<FeedbackState>(state);
  const bodyRef = useRef<HTMLInputElement>(null);
  const alertRef = useRef<HTMLParagraphElement>(null);
  const thanksRef = useRef<HTMLHeadingElement>(null);
  const formHeadRef = useRef<HTMLParagraphElement>(null);
  const uid = useId();
  const set = <K extends keyof Values>(k: K, val: Values[K]) => setV((cur) => ({ ...cur, [k]: val }));

  // תוצאה חדשה מהשרת: שליחה מוצלחת סוגרת את מצב העריכה (מציגה תודה).
  if (state !== seen) {
    setSeen(state);
    if (state.done) setEditing(false);
  }
  const showThanks = state.done === true && !editing;

  useEffect(() => {
    if (state.error === "bodyFeelRequired") bodyRef.current?.focus();
    else if (state.error) alertRef.current?.focus();
    else if (state.done) thanksRef.current?.focus();
  }, [state]);

  const bodyErr = state.error === "bodyFeelRequired";
  const bodyErrId = `${uid}-body-err`;
  const left = (text: string, max: number) => fill(copy.feedback.charsLeft, { n: max - text.length });

  if (showThanks) {
    return (
      <section className="t t-fb t-fb-thanks" aria-labelledby={`${uid}-thanks`}>
        <h2 id={`${uid}-thanks`} ref={thanksRef} tabIndex={-1}>
          {copy.feedback.thanks.heading}
        </h2>
        <p>{copy.feedback.thanks.body}</p>
        <p className="fb-hint">{copy.feedback.thanks.editNote}</p>
        <div className="fb-actions">
          <Link href="/today" className="btn-p">
            {copy.feedback.thanks.back}
          </Link>
          <button
            type="button"
            className="btn-s"
            onClick={() => {
              setEditing(true);
              requestAnimationFrame(() => formHeadRef.current?.focus());
            }}
          >
            {copy.feedback.thanks.edit}
          </button>
        </div>
      </section>
    );
  }

  return (
    <form action={action} onSubmit={blockWhile(pending)} noValidate className="t t-fb fb-form" aria-label={copy.feedback.title}>
      {initial || editing ? (
        <p className="fb-saved" ref={formHeadRef} tabIndex={-1}>
          {copy.feedback.edited}
        </p>
      ) : null}

      <fieldset className="fb-group" aria-describedby={bodyErr ? bodyErrId : undefined}>
        <legend>
          {Q.bodyFeel.legend} <span className="fb-req">{copy.feedback.required}</span>
        </legend>
        <div className="fb-chips fb-chips--col">
          {SCALE.map((n) => (
            <label key={n} className="fb-chip">
              <input
                ref={n === 1 ? bodyRef : undefined}
                type="radio"
                name={F.bodyFeel}
                value={n}
                checked={v.bodyFeel === String(n)}
                onChange={() => set("bodyFeel", String(n))}
                data-invalid={bodyErr || undefined}
              />
              <span>{Q.bodyFeel.options[n]}</span>
            </label>
          ))}
        </div>
        {bodyErr ? (
          <p id={bodyErrId} role="alert" className="fb-error">
            <AlertCircle />
            {E.bodyFeelRequired}
          </p>
        ) : null}
      </fieldset>

      <fieldset className="fb-group">
        <legend>
          {Q.helped.legend} <span className="fb-opt">{Q.helped.hint}</span>
        </legend>
        <div className="fb-chips fb-chips--col">
          {FEEDBACK_HELPED.map((k) => (
            <label key={k} className="fb-chip">
              <input
                type="checkbox"
                name={F.helped}
                value={k}
                checked={v.helped.includes(k)}
                onChange={(e) => set("helped", e.target.checked ? [...v.helped, k] : v.helped.filter((x) => x !== k))}
              />
              <span>{Q.helped.options[k]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="fb-group">
        <legend>
          {Q.appEase.legend} <span className="fb-opt">{copy.feedback.optional}</span>
        </legend>
        <div className="fb-chips fb-chips--col">
          {SCALE.map((n) => (
            <label key={n} className="fb-chip">
              <input type="radio" name={F.appEase} value={n} checked={v.appEase === String(n)} onChange={() => set("appEase", String(n))} />
              <span>{Q.appEase.options[n]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="fb-group">
        <label htmlFor={`${uid}-hard`} className="fb-label">
          {Q.hard.label} <span className="fb-opt">{copy.feedback.optional}</span>
        </label>
        <textarea
          id={`${uid}-hard`}
          name={F.hard}
          className="fb-text"
          rows={4}
          maxLength={FEEDBACK_LIMITS.hard}
          value={v.hard}
          onChange={(e) => set("hard", e.target.value)}
          aria-describedby={`${uid}-hard-n`}
        />
        <p id={`${uid}-hard-n`} className="fb-hint">
          {left(v.hard, FEEDBACK_LIMITS.hard)}
        </p>
      </div>

      <div className="fb-group">
        <label htmlFor={`${uid}-take`} className="fb-label">
          {Q.takeaway.label} <span className="fb-opt">{copy.feedback.optional}</span>
        </label>
        <textarea
          id={`${uid}-take`}
          name={F.takeaway}
          className="fb-text"
          rows={4}
          maxLength={FEEDBACK_LIMITS.takeaway}
          value={v.takeaway}
          onChange={(e) => set("takeaway", e.target.value)}
          aria-describedby={`${uid}-take-n`}
        />
        <p id={`${uid}-take-n`} className="fb-hint">
          {left(v.takeaway, FEEDBACK_LIMITS.takeaway)}
        </p>
      </div>

      <fieldset className="fb-group" aria-describedby={`${uid}-nps-ends`}>
        <legend>
          {Q.recommend.legend} <span className="fb-opt">{copy.feedback.optional}</span>
        </legend>
        <div className="fb-chips fb-chips--row">
          {NPS.map((n) => (
            <label key={n} className="fb-chip fb-chip--num">
              <input type="radio" name={F.recommend} value={n} checked={v.recommend === String(n)} onChange={() => set("recommend", String(n))} />
              <span>{n}</span>
            </label>
          ))}
        </div>
        <p className="fb-ends" id={`${uid}-nps-ends`}>
          <span>{`0 = ${Q.recommend.low}`}</span>
          <span>{`10 = ${Q.recommend.high}`}</span>
        </p>
      </fieldset>

      <fieldset className="fb-group">
        <legend>
          {Q.nextStep.legend} <span className="fb-opt">{copy.feedback.optional}</span>
        </legend>
        <div className="fb-chips fb-chips--col">
          {FEEDBACK_NEXT_STEPS.map((k) => (
            <label key={k} className="fb-chip">
              <input type="radio" name={F.nextStep} value={k} checked={v.nextStep === k} onChange={() => set("nextStep", k)} />
              <span>{Q.nextStep.options[k]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="fb-group">
        <legend>
          {Q.clubInterest.legend} <span className="fb-opt">{copy.feedback.optional}</span>
        </legend>
        <div className="fb-chips fb-chips--col">
          {FEEDBACK_CLUB_INTEREST.map((k) => (
            <label key={k} className="fb-chip">
              <input type="radio" name={F.clubInterest} value={k} checked={v.clubInterest === k} onChange={() => set("clubInterest", k)} />
              <span>{Q.clubInterest.options[k]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="fb-group">
        <legend>
          {Q.testimonial.legend} <span className="fb-opt">{copy.feedback.optional}</span>
        </legend>
        <label htmlFor={`${uid}-tst`} className="fb-label fb-label--sub">
          {Q.testimonial.label}
        </label>
        <textarea
          id={`${uid}-tst`}
          name={F.testimonial}
          className="fb-text"
          rows={3}
          maxLength={FEEDBACK_LIMITS.testimonial}
          value={v.testimonial}
          onChange={(e) => set("testimonial", e.target.value)}
          aria-describedby={`${uid}-tst-n`}
        />
        <p id={`${uid}-tst-n`} className="fb-hint">
          {left(v.testimonial, FEEDBACK_LIMITS.testimonial)}
        </p>
        <label className="fb-chip fb-chip--consent">
          <input type="checkbox" name={F.consent} checked={v.consent} onChange={(e) => set("consent", e.target.checked)} />
          <span>{Q.testimonial.consent}</span>
        </label>
      </fieldset>

      {state.error && state.error !== "bodyFeelRequired" ? (
        <p ref={alertRef} tabIndex={-1} role="alert" className="fb-error">
          <AlertCircle />
          {state.error === "invalid" ? E.invalid : E.generic}
        </p>
      ) : null}

      <button type="submit" className="btn-p fb-submit" aria-disabled={pending || undefined} aria-busy={pending || undefined}>
        {pending ? copy.feedback.submitting : copy.feedback.submit}
      </button>

      <p className="fb-hint">
        {copy.feedback.privacy}{" "}
        <Link href="/legal/privacy" className="fb-link">
          {copy.feedback.privacyLink}
        </Link>
      </p>
    </form>
  );
}
