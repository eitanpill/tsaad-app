import type { Metadata } from "next";
import Link from "next/link";
import { copy } from "@/content/copy.he";
import { INTRO_POSTER_SRC, INTRO_TRANSCRIPT, INTRO_VIDEO_SRC } from "@/content/intro";
import { requireUser } from "@/lib/auth/dal";
import { POST_LOGIN_PATH } from "@/lib/auth/config";

export const metadata: Metadata = { title: `${copy.intro.title} | ${copy.brand.name}` };

const I = copy.intro;

/**
 * סרטון ההסבר. מגיעים לכאן פעם אחת, מיד אחרי אישור הצהרת הבריאות הראשון, ומהחשבון בכל זמן.
 * אין כאן שום שמירה: "דילוג" ו"המשך" הם קישורים רגילים למסך היום, ולכן הסרטון לא חוזר מעצמו.
 * נגישות: כפתור הדילוג הוא הדבר הראשון בתוכן (מקלדת וקורא מסך מגיעים אליו מיד), בלי autoplay (הקול רק בלחיצה),
 * preload="none" (בלי הורדת 7MB למי שמדלג), כתוביות צרובות בסרטון ותמליל מלא מתחתיו.
 */
export default async function IntroPage() {
  await requireUser();
  return (
    <>
      <section className="t t-hero t-intro" aria-labelledby="intro-h">
        <p className="eyebrow-s">{I.eyebrow}</p>
        <h1 id="intro-h">{I.title}</h1>
        <p>{I.lead}</p>
        <Link href={POST_LOGIN_PATH} className="btn-s intro-skip">
          {I.skip}
        </Link>
      </section>

      <section className="t t-video intro-video" aria-label={I.videoLabel}>
        <video
          className="intro-player"
          controls
          playsInline
          preload="none"
          poster={INTRO_POSTER_SRC}
          aria-describedby="intro-cc"
          width={720}
          height={1280}
        >
          <source src={INTRO_VIDEO_SRC} type="video/mp4" />
          <p>{I.videoFallback}</p>
        </video>
        <p id="intro-cc" className="act-hint intro-cc">
          {I.captionsNote}
        </p>
      </section>

      <section className="t t-note intro-transcript">
        <details>
          <summary>{I.transcript}</summary>
          <div className="intro-transcript__body" lang="he">
            {INTRO_TRANSCRIPT.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </details>
      </section>

      <div className="t intro-next">
        <Link href={POST_LOGIN_PATH} className="btn-p">
          {I.continue}
        </Link>
      </div>
    </>
  );
}
