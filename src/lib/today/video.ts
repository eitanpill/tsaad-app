import "server-only";
import { getConfig } from "@/config";
import { DAYS } from "@/content/days";
import { buildBunnyEmbedUrl } from "@/lib/bunny/token";
import type { Schedule } from "@/lib/days";
import { isDayUnlocked } from "@/lib/days";
import { cohortKey } from "@/lib/days/cohort";

/** "long" ו־"short": שתי גרסאות התרגול. "meditation": סרטון המדיטציה של היום (נגן נפרד). */
export type VideoLength = "long" | "short" | "meditation";
export type VideoConfig = {
  libraryId: string;
  tokenKey: string;
  ids: readonly (string | undefined)[];
  shortIds: readonly (string | undefined)[];
  meditationIds: readonly (string | undefined)[];
};

function idsFor(cfg: VideoConfig | null | undefined, length: VideoLength) {
  return length === "short" ? cfg?.shortIds : length === "meditation" ? cfg?.meditationIds : cfg?.ids;
}

const ID_RE = /^[A-Za-z0-9_-]+$/;

/** "none" בדריסת מחזור = אין סרטון ליום הזה (לא חוזרים לרשימה הכללית ולא ל־days.ts). */
const NONE = "none";

/** רשימת מזהים מופרדת בפסיקים; מקום ריק = undefined. */
function parseList(v: unknown): (string | undefined)[] {
  return (typeof v === "string" ? v : "").split(",").map((s) => s.trim() || undefined);
}

/**
 * מזהה ליום i: רשומת הדריסה של המחזור (BUNNY_..._IDS_YYYYMMDD) אם אינה ריקה (none = אין סרטון); אחרת הרשומה הכללית; אחרת קובץ days.ts.
 * שם הרשימה הכללית ושל המחזור נקבעים לפי `name` (VIDEO_IDS / SHORT_VIDEO_IDS / MEDITATION_VIDEO_IDS).
 */
function resolveIds(
  env: Readonly<Record<string, unknown>>,
  name: string,
  cohortStart: string | undefined,
  fileIds: readonly (string | undefined)[],
): (string | undefined)[] {
  const generic = parseList(env[`BUNNY_${name}`]);
  const cohort = cohortStart ? parseList(env[`BUNNY_${name}_${cohortKey(cohortStart)}`]) : [];
  return fileIds.map((fileId, i) => {
    const c = cohort[i];
    if (c === NONE) return undefined;
    return c ?? generic[i] ?? fileId;
  });
}

/**
 * הגדרות הסרטונים של משתתף. cohortStart = תאריך תחילת המחזור שלו (users.start_date, מ־getAppClock): רשימות ה־BUNNY_*_IDS_YYYYMMDD
 * שלו גוברות ברמת היום. בלי cohortStart: הרשימות הכלליות בלבד.
 */
export function getVideoConfig(
  env = getConfig().env,
  days: readonly { videoId?: string; shortVideoId?: string }[] = DAYS,
  cohortStart?: string,
): VideoConfig | null {
  if (!env.BUNNY_LIBRARY_ID || !env.BUNNY_TOKEN_KEY) return null;
  const e = env as Readonly<Record<string, unknown>>;
  // BUNNY_VIDEO_IDS גובר על days.ts ליום שהוגדר בו; יום ריק מקבל את videoId מ־src/content/days.ts.
  const ids = resolveIds(e, "VIDEO_IDS", cohortStart, days.map((d) => d.videoId));
  // אותו כלל לגרסה הקצרה.
  const shortIds = resolveIds(e, "SHORT_VIDEO_IDS", cohortStart, days.map((d) => d.shortVideoId));
  // סרטוני המדיטציה: רק מהמשתנה (אין להם מקום ב־days.ts)
  const meditationIds = resolveIds(e, "MEDITATION_VIDEO_IDS", cohortStart, days.map(() => undefined));
  return { libraryId: env.BUNNY_LIBRARY_ID, tokenKey: env.BUNNY_TOKEN_KEY, ids, shortIds, meditationIds };
}

/**
 * כתובת התמונה הממוזערת של הסרטון (https://{BUNNY_CDN_HOST}/{videoId}/thumbnail.jpg), רק כשהוגדרו מארח ומזהה ליום.
 * נקראת רק ליום שנפתח (הדף שולח אותה ללקוח רק ליום הנוכחי או ליום שכבר נפתח).
 */
export function posterUrl(
  day: number,
  cfg: VideoConfig | null = getVideoConfig(),
  host = getConfig().env.BUNNY_CDN_HOST,
  kind: "practice" | "meditation" = "practice",
): string | null {
  // תרגול: התמונה מהסרטון הארוך; בלעדיו, מהקצר. מדיטציה: מסרטון המדיטציה.
  const id = kind === "meditation" ? cfg?.meditationIds[day - 1] : cfg?.ids[day - 1] || cfg?.shortIds[day - 1];
  if (!id || !host || !ID_RE.test(id)) return null;
  return `https://${host}/${id}/thumbnail.jpg`;
}

/** האם יש סרטון מוגדר ליום (בלי לחשוף את המזהה). */
export function hasVideo(day: number, cfg: VideoConfig | null = getVideoConfig(), length: VideoLength = "long"): boolean {
  const id = idsFor(cfg, length)?.[day - 1];
  return !!id && ID_RE.test(id);
}

export type VideoResult =
  | { status: "ok"; url: string }
  | { status: "unavailable" }
  | { status: "locked" }
  | { status: "invalid" };

/** כתובת הטמעה חתומה, רק ליום שנפתח לפי שעון השרת, ורק אם הוגדר לו סרטון. */
export function videoFor(
  dayParam: unknown,
  now: Date,
  schedule: Schedule | null,
  cfg: VideoConfig | null,
  length: VideoLength = "long",
): VideoResult {
  if (typeof dayParam !== "number" || !Number.isInteger(dayParam) || dayParam < 1 || dayParam > 14) {
    return { status: "invalid" };
  }
  if (!schedule || !isDayUnlocked(dayParam, now, schedule)) return { status: "locked" };
  const id = idsFor(cfg, length)?.[dayParam - 1];
  if (!cfg || !id || !ID_RE.test(id)) return { status: "unavailable" };
  const { url } = buildBunnyEmbedUrl({ libraryId: cfg.libraryId, videoId: id, tokenKey: cfg.tokenKey, now });
  return { status: "ok", url };
}
