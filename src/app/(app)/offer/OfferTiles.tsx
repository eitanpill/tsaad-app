import { copy } from "@/content/copy.he";
import { fill } from "@/lib/format";
import type { getOfferModel } from "@/lib/offer/config";
import { formatDeadline } from "@/lib/offer/model";
import { RefreshAtBoundary } from "../_components/RefreshAtBoundary";
import { YesodotTile } from "./YesodotTile";

type Model = ReturnType<typeof getOfferModel>;

/**
 * ההצעה של יום 14 (יסודות היוגה בלבד, 19.12.2026) כשחלון ההצעה פתוח (offer.state = "open"): אותם אריחים ואותם כללים בשני המקומות,
 * במסך /offer (כותרת h1) ובמסך הסיום של /today (כותרת h2, כי ה־h1 שם שייך לברכה).
 */
export function OfferTiles({ m, headingLevel }: { m: Model; headingLevel: 1 | 2 }) {
  const { offer } = m;
  if (offer.state !== "open") return null;
  const D = copy.offer.day14;
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <>
      <RefreshAtBoundary atIso={offer.nextChange.toISOString()} />
      <section className="t t-ofr-hero" aria-labelledby="ofr-h">
        <Heading id="ofr-h">{D.heading}</Heading>
        <p>{D.lead}</p>
        <p>{fill(D.window, { hours: offer.hours, deadline: formatDeadline(offer.deadline, m.tz) })}</p>
      </section>

      {/* 19.12.2026 (פית): הפגישה האישית (271) והבאנדל (139) הוסרו. נשארת רק הנחת יסודות היוגה. */}
      <YesodotTile />
    </>
  );
}
