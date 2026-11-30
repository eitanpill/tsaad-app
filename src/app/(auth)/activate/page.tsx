import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { copy } from "@/content/copy.he";
import { getDb } from "@/db";
import { POST_LOGIN_PATH } from "@/lib/auth/config";
import { verifySession } from "@/lib/auth/dal";
import { peekToken, usedTokenUsername } from "@/lib/auth/tokens";
import { ActivateForm } from "../_components/ActivateForm";
import { ExpiredLink } from "../_components/ExpiredLink";
import { UsedLink } from "../_components/UsedLink";

export const metadata: Metadata = { title: `${copy.activate.title} | ${copy.brand.name}` };

type Props = { searchParams: Promise<{ token?: string | string[] }> };

async function ActivateBody({ searchParams }: Props) {
  // זמן בקשה בלבד (לא רינדור מוקדם): חיבור המסד משתמש ב־randomBytes.
  await connection();
  const { token } = await searchParams;
  const value = typeof token === "string" ? token : "";
  // בדיקה בלבד (בלי ניצול): כניסה לדף, או סורק קישורים, לא שורפים את הקישור.
  const peeked = value ? await peekToken(getDb(), value) : null;
  if (!peeked) {
    // אנשים שומרים את הקישור מהמייל ולוחצים עליו שוב כדי להיכנס. מחוברים: ישר לאפליקציה.
    if (await verifySession()) redirect(POST_LOGIN_PATH);
    // הקישור כבר שימש לבחירת סיסמה: מציעים להתחבר (עם שם המשתמש), לא "הקישור לא תקף".
    const username = value ? await usedTokenUsername(getDb(), value) : null;
    if (username) return <UsedLink username={username} />;
    return <ExpiredLink />;
  }
  return (
    <section className="tile tile--white">
      <ActivateForm token={value} username={peeked.username} />
    </section>
  );
}

export default function ActivatePage({ searchParams }: Props) {
  return (
    <>
      <section className="tile tile--sky">
        <p className="eyebrow">{copy.activate.greeting}</p>
        <h1 className="auth-title">{copy.activate.title}</h1>
      </section>
      <Suspense fallback={null}>
        <ActivateBody searchParams={searchParams} />
      </Suspense>
    </>
  );
}
