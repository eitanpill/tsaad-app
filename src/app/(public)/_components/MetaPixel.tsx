"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { copy } from "@/content/copy.he";
import { fill } from "@/lib/format";
import { META_CONSENT_KEY, META_SCRIPT_URL, clarityScriptUrl, type MetaConsentMode } from "@/lib/meta/pixel";

type Choice = "granted" | "denied";
type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
  disablePushState?: boolean;
};
type Clarity = ((...args: unknown[]) => void) & { q?: unknown[][] };
type MetaWindow = Window & { fbq?: Fbq; _fbq?: Fbq; clarity?: Clarity };

const P = copy.landing.pixel;

function readChoice(): Choice | null {
  try {
    const v = window.localStorage.getItem(META_CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

function saveChoice(v: Choice) {
  try {
    window.localStorage.setItem(META_CONSENT_KEY, v);
  } catch {
    // אחסון חסום: ההחלטה תקפה רק לביקור הזה.
  }
}

function newEventId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/**
 * הקוד הרשמי של מטא, בגרסת TypeScript: תור fbq, והסקריפט fbevents.js נטען כ־<script> שנוצר מהקוד שלנו
 * (מותר ב־CSP דרך 'strict-dynamic', בלי סקריפט inline). פעם אחת לחלון.
 * - disablePushState: בלי PageView אוטומטי במעבר בין דפים באפליקציה (הפיקסל מיועד לדף המכירה בלבד).
 * - autoConfig כבוי: מטא לא אוספת לבד טקסט של כפתורים ונתוני דף; נשלחים רק האירועים שמוגדרים כאן.
 */
function loadPixel(pixelId: string): Fbq {
  const w = window as MetaWindow;
  if (w.fbq) return w.fbq;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  fbq.disablePushState = true;
  w.fbq = fbq;
  if (!w._fbq) w._fbq = fbq;
  const s = document.createElement("script");
  s.async = true;
  s.src = META_SCRIPT_URL;
  document.head.appendChild(s);
  fbq("set", "autoConfig", false, pixelId);
  fbq("init", pixelId);
  return fbq;
}

/**
 * Microsoft Clarity, בגרסת TypeScript של הקוד הרשמי: תור clarity(), והסקריפט נטען מהקוד שלנו ('strict-dynamic').
 * Clarity מסתירה בעצמה תוכן של שדות קלט (ובדף המכירה אין שדות כאלה). פעם אחת לחלון.
 */
function loadClarity(projectId: string): Clarity {
  const w = window as MetaWindow;
  if (w.clarity) return w.clarity;
  const c = function (...args: unknown[]) {
    (c.q = c.q || []).push(args);
  } as Clarity;
  w.clarity = c;
  const s = document.createElement("script");
  s.async = true;
  s.src = clarityScriptUrl(projectId);
  document.head.appendChild(s);
  return c;
}

/** עצירת Clarity: בלי עוגיות מכאן והלאה, וסיום ההקלטה (סירוב, או יציאה מדף המכירה בתוך האפליקציה). */
function stopClarity(c: Clarity | null) {
  if (!c) return;
  c("consent", false);
  c("stop");
}

/**
 * פיקסל מטא בדף המכירה: PageView בטעינה, ViewContent כשמגיעים לחלק "מה מקבלים" ([data-meta-viewcontent]),
 * ו־InitiateCheckout בלחיצה על כל כפתור הרשמה (הקישורים ל־/go/challenge, כולל הכפתור הצף).
 * הרכישה עצמה מתבצעת בדף התשלום החיצוני, ולכן Purchase נשלח מהשרת (lib/meta/capi.ts), לא מכאן.
 * באנר קטן (לא חוסם, בלי מלכודת פוקוס) מודיע ומאפשר לסרב; ההחלטה נשמרת במכשיר. בלי JavaScript: אין פיקסל ואין באנר.
 */
export function MetaPixel({
  pixelId,
  clarityId = null,
  mode,
  value,
}: {
  pixelId: string | null;
  clarityId?: string | null;
  mode: MetaConsentMode;
  value: number;
}) {
  const [banner, setBanner] = useState(false);
  const fbqRef = useRef<Fbq | null>(null);
  const clarityRef = useRef<Clarity | null>(null);
  const startedRef = useRef(false);
  const bannerRef = useRef<HTMLElement | null>(null);

  const start = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    if (pixelId) {
      const fbq = loadPixel(pixelId);
      fbq("consent", "grant");
      fbq("track", "PageView");
      fbqRef.current = fbq;
    }
    if (clarityId) {
      const c = loadClarity(clarityId);
      c("consent");
      clarityRef.current = c;
    }
  }, [pixelId, clarityId]);

  const stop = useCallback(() => {
    fbqRef.current?.("consent", "revoke");
    fbqRef.current = null;
    stopClarity(clarityRef.current);
    clarityRef.current = null;
  }, []);

  useEffect(() => {
    const choice = readChoice();
    if (choice === "granted" || (mode === "notice" && choice !== "denied")) start();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- ההחלטה השמורה נקראת רק בדפדפן, אחרי ההידרציה
    setBanner(choice === null);

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || !fbqRef.current) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== "/go/challenge") return;
      // מזהה אירוע משותף: הפיקסל שולח אותו כאן, והשרת (/go → Conversions API) שולח אותו שוב; מטא סופרת פעם אחת.
      // ה־eid נוסף לקישור רק כשהפיקסל פעיל, ולכן השרת שולח רק למי שלא סירב.
      const eid = newEventId();
      url.searchParams.set("eid", eid);
      a.href = url.pathname + url.search;
      fbqRef.current("track", "InitiateCheckout", { value, currency: "ILS" }, { eventID: eid });
    };
    document.addEventListener("click", onClick);

    // ViewContent: פעם אחת, כשהמבקר/ת גולל/ת עד "מה מקבלים" (מעבר לכותרת). אות טוב יותר למטא מ־PageView בלבד.
    let viewed = false;
    const target = document.querySelector("[data-meta-viewcontent]");
    const io =
      target && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((entries) => {
            if (viewed || !fbqRef.current || !entries.some((e) => e.isIntersecting)) return;
            viewed = true;
            fbqRef.current("track", "ViewContent", {
              content_name: "tsaad-challenge",
              content_type: "product",
              value,
              currency: "ILS",
            });
            io?.disconnect();
          })
        : null;
    if (target) io?.observe(target);

    return () => {
      io?.disconnect();
      document.removeEventListener("click", onClick);
      // יציאה מדף המכירה בתוך האפליקציה: הסקריפטים נשארים בזיכרון, אבל לא שולחים יותר כלום.
      stop();
      startedRef.current = false;
    };
  }, [mode, start, stop, value]);

  // בזמן שהבאנר פתוח הכפתור הצף מוסתר (שניהם בתחתית המסך ואסור שאחד יכסה את השני).
  useEffect(() => {
    const root = document.documentElement;
    if (banner) root.dataset.pixelBanner = "open";
    else delete root.dataset.pixelBanner;
    return () => {
      delete root.dataset.pixelBanner;
    };
  }, [banner]);

  const decide = (v: Choice) => {
    saveChoice(v);
    if (v === "granted") start();
    else stop();
    // הפוקוס היה על כפתור שנעלם: מחזירים אותו לתוכן (2.4.3).
    if (bannerRef.current?.contains(document.activeElement)) {
      const main = document.getElementById("main");
      if (main) {
        main.tabIndex = -1;
        main.focus();
      }
    }
    setBanner(false);
  };

  if (!banner) return null;
  return (
    <section ref={bannerRef} className="pt-consent" aria-label={P.region} data-mode={mode}>
      <p>
        {fill(mode === "optin" ? P.optin : P.notice, {
          tools: [pixelId ? P.tools.meta : null, clarityId ? P.tools.clarity : null].filter(Boolean).join(P.tools.join),
        })}{" "}
        <Link href="/legal/privacy#p-pixel" className="plink">
          {P.more}
        </Link>
      </p>
      <div className="pt-consent-actions">
        <button type="button" className="pt-consent-btn pt-consent-btn--yes" onClick={() => decide("granted")}>
          {P.accept}
        </button>
        <button type="button" className="pt-consent-btn" onClick={() => decide("denied")}>
          {P.decline}
        </button>
      </div>
    </section>
  );
}
