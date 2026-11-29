/**
 * 14 ימי האתגר "צעד קטן ביום". התוכן לפי קובץ התוכן של פיט מ־2026-11-10 (pit-content.docx),
 * והכותרות מועתקות כלשונן. הסדר בכל יום: הרגל, תנועה, מדיטציה. אלה שמות ותקצירי תוכן, לא הנחיות ולא סרטונים.
 * בימים 7 ו־14 הלייב מחליף את רכיבי התנועה והמדיטציה (הכותרת "לייב" בשניהם).
 * לכל יום יש גם "opening": משפט הפתיחה שנאמר בצילום.
 * עדכון 2026-11-29: כותרות התנועה והמדיטציה ושמות ההרגלים יושרו לתסריטים הסופיים של אביטל (וואטסאפ, 23.11):
 * מדיטציה של N דקות ביום N, ונוסח ההזמנה "קחו נשימה יחד איתי, מתחילים.".
 */

export type ActionType = "habit" | "move" | "meditate";

export type DayAction = {
  readonly type: ActionType;
  readonly title: string;
  /** נוסח ארוך יותר, אופציונלי; מוצג כשורה משנית מתחת לכותרת. */
  readonly detail?: string;
};

export type DayContent = {
  readonly day: number;
  /** יום עם מפגש לייב (7 ו־14). */
  readonly live: boolean;
  /** משפט הפתיחה בצילום, כלשונו (בלי מרכאות החיצוניות). */
  readonly opening: string;
  /**
   * מזהה סרטון התרגול ב־Bunny Stream (רק האותיות, הספרות, "_" ו־"-" של המזהה). אופציונלי: בלי מזהה אין סרטון ליום.
   * המשתנה BUNNY_VIDEO_IDS דורס אותו לאותו יום כשהוא מוגדר. קובץ זה נשאר בשרת: המזהה לא נשלח לדפדפן, והסרטון נחתם בבקשה (ראו docs/CONTENT.md).
   */
  readonly videoId?: string;
  /** מזהה גרסת התרגול הקצרה (כ־5 דקות) ב־Bunny Stream, באותו פורמט. אופציונלי; המשתנה BUNNY_SHORT_VIDEO_IDS דורס אותו לאותו יום. */
  readonly shortVideoId?: string;
  readonly habit: DayAction;
  readonly movement: DayAction;
  readonly meditation: DayAction;
};

export const ACTION_TYPES = ["habit", "move", "meditate"] as const;

export const DAYS: readonly DayContent[] = [
  {
    day: 1,
    live: false,
    opening: "יום 1. ההרגל של היום: כוס מים חמימים עם לימון כשקמים. קחו נשימה יחד איתי, מתחילים.",
    habit: { type: "habit", title: "כוס מים חמימים עם לימון כשקמים" },
    movement: { type: "move", title: "איפוס לכל הגוף בעמידה" },
    meditation: { type: "meditate", title: "3 דקות של תשומת לב פנימה" },
  },
  {
    day: 2,
    live: false,
    opening: "יום 2. ההרגל של היום: לסדר את המיטה מיד כשקמים. קחו נשימה יחד איתי, מתחילים.",
    habit: { type: "habit", title: "לסדר את המיטה מיד כשקמים" },
    movement: { type: "move", title: "חימום לעמוד השדרה ותרגול שיווי משקל" },
    meditation: { type: "meditate", title: "3 דקות של מדיטציה וסריקת גוף" },
  },
  {
    day: 3,
    live: false,
    opening: "יום 3. ההרגל של היום: רבע שעה בלי טלפון מרגע ההתעוררות. קחו נשימה יחד איתי, מתחילים.",
    habit: { type: "habit", title: "רבע שעה בלי טלפון מרגע ההתעוררות" },
    movement: { type: "move", title: "כפיפה קדימה רכה ופתיחת חזה" },
    meditation: { type: "meditate", title: "3 דקות של תשומת לב לתחושות בגוף" },
  },
  {
    day: 4,
    live: false,
    opening: "יום 4. ההרגל של היום: 5 דקות של אמבטיית שמש. קחו נשימה יחד איתי, מתחילים.",
    habit: { type: "habit", title: "5 דקות של אמבטיית שמש" },
    movement: { type: "move", title: "חיזוק פלג גוף תחתון" },
    meditation: { type: "meditate", title: "4 דקות של הקשבה לצלילים סביבנו" },
  },
  {
    day: 5,
    live: false,
    opening: "יום 5. ההרגל של היום: מדרגות במקום מעלית, והליכה במקום נסיעה קצרה. קחו נשימה יחד איתי, מתחילים.",
    habit: { type: "habit", title: "מדרגות במקום מעלית, והליכה במקום נסיעה קצרה" },
    movement: { type: "move", title: "חיזוק פלג גוף עליון" },
    meditation: { type: "meditate", title: "5 דקות של מדיטציית הודיה" },
  },
  {
    day: 6,
    live: false,
    opening: "יום 6. ההרגל של היום: הודעה אחת טובה לאדם שאוהבים. קחו נשימה יחד איתי, מתחילים.",
    habit: { type: "habit", title: "הודעה אחת טובה לאדם שאוהבים" },
    movement: { type: "move", title: "תנועה דינמית להזרמת הדם" },
    meditation: { type: "meditate", title: "6 דקות של מדיטציית השקטה" },
  },
  {
    day: 7,
    live: true,
    opening: "יום 7. ההרגל של היום: ארוחה אחת בלי מסכים. קחו נשימה יחד איתי, מתחילים.",
    habit: { type: "habit", title: "ארוחה אחת בלי מסכים" },
    movement: { type: "move", title: "לייב" },
    meditation: { type: "meditate", title: "לייב" },
  },
  {
    day: 8,
    live: false,
    opening: "יום 8. ההרגל של היום: אכילה קשובה, 3 ביסים ראשונים לאט. קחו נשימה יחד איתי, מתחילים.",
    habit: { type: "habit", title: "אכילה קשובה, 3 ביסים ראשונים לאט" },
    movement: { type: "move", title: "איפוס לכל הגוף עם ברכת השמש" },
    meditation: { type: "meditate", title: "8 דקות של הליכה מודעת" },
  },
  {
    day: 9,
    live: false,
    opening: "יום 9. ההרגל של היום: כוס מים לפני כל ארוחה, ולפחות 2 ליטר ביום. קחו נשימה יחד איתי, מתחילים.",
    habit: { type: "habit", title: "כוס מים לפני כל ארוחה, ולפחות 2 ליטר ביום" },
    movement: { type: "move", title: "חיזוק הליבה" },
    meditation: { type: "meditate", title: "9 דקות על אהימסה: אי־אלימות ורכות כלפי עצמנו" },
  },
  {
    day: 10,
    live: false,
    opening: "יום 10. ההרגל של היום: לכתוב 3 הודיות. קחו נשימה יחד איתי, מתחילים.",
    habit: { type: "habit", title: "לכתוב 3 הודיות" },
    movement: { type: "move", title: "קשתות וכפיפות לפנים" },
    meditation: { type: "meditate", title: "10 דקות של מדיטציית loving kindness" },
  },
  {
    day: 11,
    live: false,
    opening: "יום 11. ההרגל של היום: להטעין את הטלפון מחוץ לחדר השינה. קחו נשימה יחד איתי, מתחילים.",
    habit: { type: "habit", title: "להטעין את הטלפון מחוץ לחדר השינה" },
    movement: { type: "move", title: "חיזוק לכל הגוף" },
    meditation: { type: "meditate", title: "11 דקות של נשימה מודעת" },
  },
  {
    day: 12,
    live: false,
    opening: "יום 12. ההרגל של היום: חצי שעה בלי מסכים לפני השינה. קחו נשימה יחד איתי, מתחילים.",
    habit: { type: "habit", title: "חצי שעה בלי מסכים לפני השינה" },
    movement: { type: "move", title: "יוגה רכה" },
    meditation: { type: "meditate", title: "12 דקות של יוגה נידרה" },
  },
  {
    day: 13,
    live: false,
    opening: "יום 13. ההרגל של היום: שעת שינה קבועה. קחו נשימה יחד איתי, מתחילים.",
    habit: { type: "habit", title: "שעת שינה קבועה" },
    movement: { type: "move", title: "יין יוגה להרפיה עמוקה" },
    meditation: { type: "meditate", title: "13 דקות על הגשמת חלומות דרך הרגלים" },
  },
  {
    day: 14,
    live: true,
    opening: "יום 14. ההרגל של היום: לבחור את ההרגלים שממשיכים איתם. קחו נשימה יחד איתי, מתחילים.",
    habit: { type: "habit", title: "לבחור את ההרגלים שממשיכים איתם" },
    movement: { type: "move", title: "לייב" },
    meditation: { type: "meditate", title: "לייב" },
  },
];
