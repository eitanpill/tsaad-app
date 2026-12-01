"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { copy } from "@/content/copy.he";
import { HEALTH_AGREE_FIELD } from "@/lib/health/model";
import { saveHealthAction, type HealthState } from "./actions";
import { blockWhile } from "@/lib/forms/block-while";

const H = copy.health;

/**
 * טופס הצהרת הבריאות: תיבת סימון אחת שהתווית שלה היא כל נוסח ההצהרה. השגיאה נקשרת לתיבה (aria-describedby +
 * aria-invalid), מוכרזת (role="alert"), והמיקוד חוזר לתיבה. הוולידציה האמיתית בשרת.
 * התיבה נשלטת (useState): React מאפס טופס אחרי כל שליחה, וכך הסימון לא נמחק כשחוזרת שגיאה.
 */
export function HealthForm() {
  const [state, action, pending] = useActionState<HealthState, FormData>(
    saveHealthAction,
    {},
  );
  const boxRef = useRef<HTMLInputElement>(null);
  const [agree, setAgree] = useState(false);

  useEffect(() => {
    if (state.error === "confirmRequired") boxRef.current?.focus();
  }, [state]);

  const err = state.error === "confirmRequired";

  return (
    <form action={action} onSubmit={blockWhile(pending)} noValidate className="form" aria-label={H.title}>
      <label className="hd-choice">
        <input
          ref={boxRef}
          type="checkbox"
          name={HEALTH_AGREE_FIELD}
          required
          checked={agree}
          onChange={(e) => setAgree(e.target.checked)}
          aria-invalid={err || undefined}
          aria-describedby={err ? "hd-agree-err" : undefined}
        />
        <span>{H.declaration}</span>
      </label>
      {err ? (
        <p id="hd-agree-err" role="alert" className="error">
          {H.errors.confirmRequired}
        </p>
      ) : null}

      {state.error === "generic" ? (
        <p role="alert" className="error">
          {H.errors.generic}
        </p>
      ) : null}

      <button type="submit" className="btn" aria-disabled={pending || undefined}>
        {pending ? H.submitting : H.submit}
      </button>
    </form>
  );
}
