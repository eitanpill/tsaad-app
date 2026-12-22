import { cohortKey } from "@/lib/days/cohort";
import { COHORT_GROUP_URLS } from "@/content/social";

type GroupEnv = Readonly<Record<string, unknown>>;

/**
 * קישור קבוצת הווטסאפ של המחזור: COMMUNITY_GROUP_URL_YYYYMMDD מהסביבה אם הוגדר, אחרת הקבוצה הקבועה של המחזור
 * (COHORT_GROUP_URLS). null = למחזור אין קבוצה, והכפתור לא מוצג.
 */
export function groupUrlFor(env: GroupEnv, cohortStart: string | undefined): string | null {
  if (!cohortStart) return null;
  const fromEnv = env[`COMMUNITY_GROUP_URL_${cohortKey(cohortStart)}`];
  if (typeof fromEnv === "string" && fromEnv) return fromEnv;
  return COHORT_GROUP_URLS[cohortStart] ?? null;
}
