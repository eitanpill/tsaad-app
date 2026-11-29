"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { copy } from "@/content/copy.he";
import { HEALTH_CONFIRMS, HEALTH_STATUSES } from "@/lib/health/model";
import { saveHealthAction, type HealthState } from "./actions";

const H = copy.health;

/**
 * טופס הצהרת הבריאות. שתי קבוצות (fieldset + legend): בחירה אחת מתוך שתיים, ושלושה אישורים. השגיאה נקשרת לקבוצה
 * (aria-describedby + aria-invalid) ומוכרזת (role="alert"), והמיקוד עובר לשדה הראשון של הקבוצה. הוולידציה האמיתית בשרת.
 * השדות נשלטים (useState): React מאפס טופס אחרי כל שליחה, וכך מה שסומן לא נמחק כשחוזרת שגיאה.
 */
export function HealthForm({ notCleared }: { notCleared: React.ReactNode }) {
  const [state, action, pending] = useActionState<HealthState, FormData>(
    saveHealthAction,
    {},
  );
  const statusRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string>("");
  const [confirmed, setConfirmed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (state.error === "statusRequired") statusRef.current?.focus();
    else if (state.error === "confirmRequired") confirmRef.current?.focus();
  }, [state]);

  const statusErr = state.error === "statusRequired";
  const confirmErr = state.error === "confirmRequired";

  return (
    <form action={action} noValidate className="form" aria-label={H.title}>
      <fieldset
        className="hd-group"
        aria-describedby={statusErr ? "hd-status-err" : "hd-not-cleared"}
        aria-invalid={statusErr || undefined}
      >
        <legend>{H.statusLegend}</legend>
        {HEALTH_STATUSES.map((s, i) => (
          <label key={s} className="hd-choice">
            <input
              ref={i === 0 ? statusRef : undefined}
              type="radio"
              name="status"
              value={s}
              required
              checked={status === s}
              onChange={() => setStatus(s)}
            />
            <span>{H.status[s]}</span>
          </label>
        ))}
        <p id="hd-not-cleared" className="hint">
          {notCleared}
        </p>
        {statusErr ? (
          <p id="hd-status-err" role="alert" className="error">
            {H.errors.statusRequired}
          </p>
        ) : null}
      </fieldset>

      <fieldset
        className="hd-group"
        aria-describedby={confirmErr ? "hd-confirm-err" : undefined}
        aria-invalid={confirmErr || undefined}
      >
        <legend>{H.confirmsLegend}</legend>
        {HEALTH_CONFIRMS.map((c, i) => (
          <label key={c} className="hd-choice">
            <input
              ref={i === 0 ? confirmRef : undefined}
              type="checkbox"
              name={c}
              required
              checked={!!confirmed[c]}
              onChange={(e) =>
                setConfirmed((m) => ({ ...m, [c]: e.target.checked }))
              }
            />
            <span>{H.confirms[c]}</span>
          </label>
        ))}
        {confirmErr ? (
          <p id="hd-confirm-err" role="alert" className="error">
            {H.errors.confirmRequired}
          </p>
        ) : null}
      </fieldset>

      {state.error === "generic" ? (
        <p role="alert" className="error">
          {H.errors.generic}
        </p>
      ) : null}

      <button type="submit" className="btn" disabled={pending}>
        {pending ? H.submitting : H.submit}
      </button>
    </form>
  );
}
