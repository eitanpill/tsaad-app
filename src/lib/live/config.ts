import "server-only";
import { getConfig } from "@/config";
import { LIVE } from "@/config/constants";
import { cohortKey } from "@/lib/days/cohort";
import type { LiveDay, LiveInput } from "./model";

const DAYS = LIVE.sessionDays as readonly LiveDay[];
type LiveEnv = Readonly<Record<string, unknown>>;
const str = (v: unknown): string | undefined => (typeof v === "string" ? v : undefined);

/** ערך לפי מחזור: LIVE_TIME_DAYn_YYYYMMDD אם הוגדר, אחרת הכללי LIVE_TIME_DAYn. לא מוגדר = undefined; אין ערך מומצא. */
function pick(env: LiveEnv, kind: "TIME" | "URL", day: LiveDay, cohortStart: string | undefined): string | undefined {
  const generic = str(env[`LIVE_${kind}_DAY${day}`]);
  if (!cohortStart) return generic;
  return str(env[`LIVE_${kind}_DAY${day}_${cohortKey(cohortStart)}`]) ?? generic;
}

/**
 * הקישור והשעה של כל מפגש (LIVE_URL_DAY0/7/14, LIVE_TIME_DAY0/7/14), עם דריסה אופציונלית למחזור שמתחיל ב־cohortStart
 * (LIVE_TIME_DAY0_20270111 וכו'). בלי cohortStart: הערכים הכלליים בלבד.
 */
export function liveInputsFor(env: LiveEnv, cohortStart?: string): Record<LiveDay, LiveInput> {
  const out = {} as Record<LiveDay, LiveInput>;
  for (const d of DAYS) out[d] = { time: pick(env, "TIME", d, cohortStart), url: pick(env, "URL", d, cohortStart) };
  return out;
}

export function getLiveInputs(env: LiveEnv = getConfig().env, cohortStart?: string): Record<LiveDay, LiveInput> {
  return liveInputsFor(env, cohortStart);
}
