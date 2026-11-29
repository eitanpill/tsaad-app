import type { Metadata } from "next";
import { Fragment, Suspense } from "react";
import { redirect } from "next/navigation";
import { getConfig } from "@/config";
import { copy } from "@/content/copy.he";
import { getDb } from "@/db";
import { POST_LOGIN_PATH } from "@/lib/auth/config";
import { requireUser } from "@/lib/auth/dal";
import { hasCurrentDeclaration } from "@/lib/health/declaration";
import { parseContact, splitContacts } from "@/lib/legal/render";
import { HealthForm } from "./HealthForm";

export const metadata: Metadata = { title: `${copy.health.title} | ${copy.brand.name}` };

const H = copy.health;

function NotCleared() {
  const c = parseContact(getConfig().env.SUPPORT_CONTACT);
  return (
    <>
      {splitContacts(H.notCleared).map((seg, i) => (
        <Fragment key={i}>
          {"contact" in seg ? (
            !c ? (
              copy.legal.contactTba.replace(/\.$/, "")
            ) : c.kind === "text" ? (
              c.value
            ) : (
              <a href={c.href} className="hd-link hd-ltr">
                {c.value}
              </a>
            )
          ) : (
            seg.text
          )}
        </Fragment>
      ))}
    </>
  );
}

/** שלב חובה אחרי ההרשמה: מי שכבר אישר את הגרסה הנוכחית ממשיך לאפליקציה. */
async function HealthBody() {
  const user = await requireUser();
  if (await hasCurrentDeclaration(getDb(), user.userId)) redirect(POST_LOGIN_PATH);
  return (
    <section className="tile tile--white">
      <HealthForm notCleared={<NotCleared />} />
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
