import Link from "next/link";
import { copy } from "@/content/copy.he";
import { FocusHeading } from "./FocusHeading";
import { LoginForm } from "./LoginForm";

/**
 * קישור שכבר שימש לבחירת סיסמה. במקום "הקישור לא תקף": הסבר קצר וטופס כניסה עם שם המשתמש כבר ממולא,
 * ולמי ששכח את הסיסמה, מעבר לשליחת קישור חדש.
 */
export function UsedLink({ username }: { username: string }) {
  return (
    <>
      <section className="tile tile--sage" aria-labelledby="used-title">
        <FocusHeading id="used-title" className="note-title">{copy.activate.used.heading}</FocusHeading>
        <p className="note-body">{copy.activate.used.body}</p>
      </section>
      <section className="tile tile--white">
        <LoginForm initialUsername={username} />
      </section>
      <section className="tile tile--sand">
        <div className="row-between">
          <b>{copy.activate.used.forgotLead}</b>
          <Link href="/forgot" className="link">
            {copy.activate.used.forgot}
          </Link>
        </div>
      </section>
    </>
  );
}
