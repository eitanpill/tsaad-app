import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { copy } from "@/content/copy.he";
import { getDb } from "@/db";
import { POST_LOGIN_PATH } from "@/lib/auth/config";
import { requireUser } from "@/lib/auth/dal";
import { hasCurrentDeclaration } from "@/lib/health/declaration";
import { HealthForm } from "./HealthForm";

export const metadata: Metadata = {
  title: `${copy.health.title} | ${copy.brand.name}`,
};

const H = copy.health;

/** שלב חובה אחרי ההרשמה: מי שכבר אישר את הגרסה הנוכחית ממשיך לאפליקציה. */
async function HealthBody() {
  const user = await requireUser();
  if (await hasCurrentDeclaration(getDb(), user.userId))
    redirect(POST_LOGIN_PATH);
  return (
    <section className="tile tile--white">
      <HealthForm />
      <p className="hint hd-privacy">
        {H.privacy}{" "}
        <a href="/legal/privacy" className="hd-link">
          {H.privacyLink}
        </a>
      </p>
    </section>
  );
}

export default function HealthPage() {
  return (
    <>
      <section className="tile tile--sky">
        <p className="eyebrow">{H.eyebrow}</p>
        <h1 className="auth-title">{H.title}</h1>
        <p>{H.lead}</p>
      </section>
      <Suspense fallback={null}>
        <HealthBody />
      </Suspense>
    </>
  );
}
