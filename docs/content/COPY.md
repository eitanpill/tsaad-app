# חוברת הקופי: צעד קטן ביום

נוצר אוטומטית מ־`src/content/copy.he.ts`. לא עורכים כאן. משנים בקוד ומריצים `node --experimental-strip-types scripts/gen-copy-deck.mjs`.

כללי הקול: רגוע, חם, ישיר, מקורקע. ניסוח ניטרלי למגדר (רבים, “אפשר”, שמות עצם). בלי הבטחות לתוצאה ובלי לחץ. בלי ספירה לאחור ובלי מספר מקומות מומצא. ערכים בסוגריים מסולסלים, כמו {day}, מתמלאים בקוד. ערכים בסוגריים מרובעים, כמו [START_DATE], הם מצייני מקום מהמפרט ולא ממציאים להם ערך.

תוכן 14 הימים נמצא ב־`src/content/days.ts`, מועתק כלשונו מקובץ התוכן של פיט מ־2026-11-10 (כולל משפט הפתיחה בצילום לכל יום).

## מותג

| מפתח | טקסט | הערות |
|---|---|---|
| `brand.name` | צעד קטן ביום |  |
| `brand.tagline` | 14 ימים של הרגל, תנועה ומדיטציה |  |
| `brand.byline` | עם אביטל פלס |  |
| `brand.pageTitle` | צעד קטן ביום, YOGIT | כותרת הדף, במקום שם העיצוב הפנימי. |

## ניווט תחתון

| מפתח | טקסט | הערות |
|---|---|---|
| `nav.today` | היום |  |
| `nav.path` | השביל |  |
| `nav.live` | לייב |  |
| `nav.reminders` | תזכורות |  |

## כללי

| מפתח | טקסט | הערות |
|---|---|---|
| `common.pauseMotion` | עצירת אנימציה |  |
| `common.retry` | לנסות שוב |  |
| `common.cancel` | ביטול |  |
| `common.undo` | ביטול הסימון |  |
| `common.close` | סגירה |  |
| `common.back` | חזרה |  |
| `common.save` | שמירה |  |
| `common.dayLabel` | יום {n} |  |
| `common.logout` | יציאה |  |
| `common.loggingOut` | רגע, יוצאים… |  |
| `common.dayOfTotal` | יום {n} מתוך 14 | n מגיע מהקוד. |
| `common.days` | ימים |  |
| `common.actionTypes.habit` | הרגל |  |
| `common.actionTypes.move` | תנועה |  |
| `common.actionTypes.meditate` | מדיטציה |  |

## היום

| מפתח | טקסט | הערות |
|---|---|---|
| `today.greeting.morning` | בוקר טוב | בוקר עד 12:00, אחר כך שלום, ובערב ערב טוב. השעות לפי שעון ישראל. |
| `today.greeting.day` | שלום | בוקר עד 12:00, אחר כך שלום, ובערב ערב טוב. השעות לפי שעון ישראל. |
| `today.greeting.evening` | ערב טוב | בוקר עד 12:00, אחר כך שלום, ובערב ערב טוב. השעות לפי שעון ישראל. |
| `today.heroLive` | היום יש מפגש לייב עם אביטל | בימים 7 ו־14. |
| `today.videoTitle` | התרגול של היום עם אביטל |  |
| `today.liveRecordingTitle` | הקלטת הלייב עם אביטל |  |
| `today.videoLength.legend` | כמה זמן יש לכם היום? |  |
| `today.videoLength.long` | התרגול המלא |  |
| `today.videoLength.longTime` | כ־15 דקות |  |
| `today.videoLength.short` | התרגול הקצר |  |
| `today.videoLength.shortTime` | כ־5 דקות |  |
| `today.audio.title` | המדיטציה של היום |  |
| `today.audio.lead` | אפשר לעצום עיניים ולהקשיב. |  |
| `today.audio.pending` | ההקלטה תעלה לכאן בקרוב. |  |
| `today.audio.error` | ההקלטה לא נטענה. אפשר לנסות שוב בעוד רגע. |  |
| `today.audio.retry` | לנסות שוב |  |
| `today.audio.unsupported` | הדפדפן הזה לא מנגן שמע. |  |
| `today.audio.transcript` | תמליל ההקלטה |  |
| `today.audio.videoPending` | סרטון המדיטציה יעלה לכאן בקרוב. |  |
| `today.audio.videoTranscript` | תמליל המדיטציה |  |
| `today.dayChip` | יום {n} |  |
| `today.counted` | ימים של תרגול |  |
| `today.remaining.many` | צעד קטן אחרי צעד קטן | שורה קצרה בטבעת, בלי ספירה ובלי השוואה. done מוצג כשהכלל בקוד מתקיים. |
| `today.remaining.one` | צעד קטן אחרי צעד קטן | שורה קצרה בטבעת, בלי ספירה ובלי השוואה. done מוצג כשהכלל בקוד מתקיים. |
| `today.remaining.done` | תודה שאתם כאן | שורה קצרה בטבעת, בלי ספירה ובלי השוואה. done מוצג כשהכלל בקוד מתקיים. |
| `today.remaining.unreachable` | אפשר להמשיך לתרגל עד יום 14, בקצב שלכם. | שורה קצרה בטבעת, בלי ספירה ובלי השוואה. done מוצג כשהכלל בקוד מתקיים. |
| `today.yesterday.prompt` | שכחתם לסמן אתמול? אפשר עד חצות. |  |
| `today.yesterday.action` | לסימון אתמול |  |
| `today.afterCompletion` | אפשר להמשיך עד יום 14. |  |
| `today.ended` | האתגר הסתיים |  |
| `today.videoPending` | הסרטון יעלה לכאן בקרוב. |  |
| `today.liveDay.title` | ביום הזה נפגשים בלייב |  |
| `today.liveDay.body` | אין סרטון תרגול ליום הזה. המפגש החי עם אביטל מופיע במסך הלייב. |  |
| `today.liveDay.action` | למסך הלייב |  |
| `today.liveDay.evening.title` | בערב: לייב של שאלות ומדיטציה |  |
| `today.liveDay.evening.body` | התנועה של היום בסרטון. בערב נפגשים בלייב עם אביטל, עונים על שאלות ומסיימים במדיטציה משותפת. |  |
| `today.liveDay.evening.action` | למסך הלייב |  |
| `today.videoLoading` | רגע, הסרטון נטען… |  |
| `today.yesterdayDayLabel` | הפעולות של יום {n} |  |
| `today.cup.empty` | כוס ריקה |  |
| `today.cup.one` | חצי כוס |  |
| `today.cup.two` | שלושה רבעים | שתי פעולות (או לייב לבד) = שלושה רבעים. אושר עם הקופי, 2026-11-08. |
| `today.cup.three` | כוס מלאה |  |
| `today.counts` | כל צעד קטן טוב |  |
| `today.cupExplain` | פעולה אחת ממלאת חצי כוס, שתיים שלושה רבעים, ושלוש ממלאות אותה. | מוצג פעם אחת, במסך הראשון. |
| `today.cupExplainLive` | היום יש שתי פעולות: ההרגל והלייב. הלייב ממלא שני צעדים בכוס, ויחד עם ההרגל הכוס מתמלאת. |  |
| `today.cupExplainLiveEvening` | היום יש שלוש פעולות: ההרגל, התנועה בסרטון והלייב בערב. כל אחת ממלאת צעד בכוס. |  |
| `today.markHint` | מסמנים פעולה, והכוס עולה. |  |
| `today.habitWhy` | למה ההרגל הזה? |  |
| `today.marksTitle` | מה עשיתי היום |  |
| `today.marksLead` | התנועה בסרטון של היום, והמדיטציה בהקלטה שמתחתיו. אחרי שעשיתם, מסמנים כאן. |  |
| `today.marksLeadLive` | אחרי שעשיתם, מסמנים כאן. |  |
| `today.marksLeadDay` | מסמנים כאן מה עשיתם ביום {n}. |  |
| `today.didIt` | עשיתי |  |
| `today.wasThere` | הייתי |  |
| `today.liveAction` | לייב עם אביטל | בימים 7 ו־14 מחליף את התנועה והמדיטציה וממלא שני צעדים בכוס (החלטת פית, 2026-11-08). |
| `today.liveActionHint` | הסימון לא חובה. |  |
| `today.greetingName` | {greeting}, {name} |  |
| `today.strip.link` | לשביל |  |
| `today.toastFirst` | צעד אחד, וזה יפה. |  |
| `today.toastFull` | הכוס מלאה. |  |

## השביל

| מפתח | טקסט | הערות |
|---|---|---|
| `path.title` | השביל שלכם |  |
| `path.intro` | אבן אחת בכל יום, שתתמלא בהדרגה עם כל פעולה שתסיימו. |  |
| `path.stone.counted` | בוצע |  |
| `path.stone.today` | היום |  |
| `path.stone.yesterday` | אפשר לסמן עד חצות | אתמול בלבד, עד חצות שעון ישראל (החלטת פית, 2026-11-08). |
| `path.stone.missed` | לצפייה בלבד | יום ישן יותר שלא סומן. סגור לסימון; הסרטון עדיין זמין לצפייה. |
| `path.stone.locked` | עוד לא נפתח |  |
| `path.liveTag` | לייב |  |
| `path.legend.counted` | בוצע |  |
| `path.legend.today` | היום |  |
| `path.legend.missed` | לצפייה בלבד |  |
| `path.legend.locked` | עוד לא נפתח |  |
| `path.legend.live` | מפגש לייב |  |
| `path.completed` | {days}. תודה שאתם כאן. |  |
| `path.liveNote` | מפגש לייב ביום 7. |  |

## ההרגלים שלי (חדש: רשימת הרגלים מצטברת)

| מפתח | טקסט | הערות |
|---|---|---|
| `habits.title` | ההרגלים שלי | הכותרת של בעל האתר, כלשונה. |
| `habits.intro` | כל בוקר מצטרף הרגל חדש, וההרגלים הקודמים נשארים כאן. כל יום מתחילים רשימה נקייה. |  |
| `habits.newTag` | חדש היום |  |
| `habits.note` | ההרגל החדש הוא זה שממלא את הכוס. את ההרגלים מהימים הקודמים אפשר לסמן לעצמכם, והכוס לא משתנה. | הכלל מרוכז ב־src/lib/habits/rule.ts. אם בעל האתר יחליט ש“כל הרגל” או “כל ההרגלים” סופרים, מחליפים שם ואת הנוסח הזה. |
| `habits.count` | {done} מתוך {total} הרגלים |  |
| `habits.countOne` | {done} מתוך הרגל אחד |  |
| `habits.saved` | נשמר. ההרגל סומן. |  |
| `habits.marked` | סומן |  |
| `habits.notMarked` | לא סומן |  |
| `habits.closed` | הסימון של ההרגלים ביום {n} נסגר. |  |
| `habits.pathTitle` | ההרגלים שלי בכל יום |  |

## day

| מפתח | טקסט | הערות |
|---|---|---|
| `day.videoTitle` | התרגול של יום {n} עם אביטל |  |
| `day.liveRecordingTitle` | הקלטת הלייב של יום {n} |  |
| `day.closedMissed` | הסימון של יום {n} נסגר. אפשר לצפות בסרטון. |  |
| `day.closedCounted` | יום {n} סומן. הסימון נסגר, ואפשר לצפות בסרטון. |  |
| `day.notMarked` | לא סומן |  |
| `day.toPath` | חזרה לשביל |  |

## finish

| מפתח | טקסט | הערות |
|---|---|---|
| `finish.warm` | {days}. צעד קטן אחרי צעד קטן. תודה שאתם כאן. |  |
| `finish.endedLine` | כל צעד קטן טוב. |  |
| `finish.countedDays` | ימי התרגול שלכם |  |
| `finish.cups` | הכוסות שלכם |  |
| `finish.share` | שתפו |  |
| `finish.download` | להורדת התמונה |  |
| `finish.shareText` | תרגלתי בצעד קטן ביום |  |
| `finish.toast` | תודה שאתם כאן. |  |

## group

| מפתח | טקסט | הערות |
|---|---|---|
| `group.title` | קבוצת האתגר בווטסאפ |  |
| `group.body` | כל מי שבאתגר, במקום אחד. |  |
| `group.cta` | להצטרפות לקבוצת האתגר בווטסאפ |  |
| `group.newTab` | (נפתח בווטסאפ, בחלון חדש) |  |

## before

| מפתח | טקסט | הערות |
|---|---|---|
| `before.days` | ימים עד ההתחלה |  |
| `before.tomorrow` | מחר מתחילים |  |
| `before.today` | היום מתחילים |  |
| `before.expectHeading` | מה מחכה בכל יום |  |
| `before.prepare` | שתי הכנות קטנות |  |
| `before.remindersCta` | להפעלת תזכורות |  |
| `before.installCta` | להוספה למסך הבית |  |
| `before.introCta` | סרטון הסבר על האפליקציה |  |
| `before.live.heading` | מפגש פתיחה בלייב |  |
| `before.live.todayTag` | היום: מפגש הפתיחה | חדש. ביום 0 עצמו כרטיס מפגש הפתיחה מודגש ועולה מיד אחרי הכותרת. |
| `before.live.lead` | פותחים יחד, יום לפני היום הראשון. |  |

## יום נעול

| מפתח | טקסט | הערות |
|---|---|---|
| `locked.title` | יום {n} נפתח מחר בבוקר |  |
| `locked.body` | הסרטון והפעולות יופיעו כאן ב־{unlockTime}. אם התזכורות פעילות, תגיע הודעה בשעה שבחרתם (ברירת המחדל {reminderTime}). | 05:00 הוא שעת הפתיחה. השעה של ההודעה היא בחירת המשתתפים, ברירת המחדל 07:30 (החלטת פית). המשפט על ההודעה מותנה בכך שהתזכורות פעילות. |
| `locked.tomorrowTag` | נפתח מחר בבוקר |  |
| `locked.previousOpen` | את יום {prev} אפשר לסמן עד חצות |  |
| `locked.backToToday` | חזרה להיום |  |
| `locked.pastDays` | אפשר לצפות שוב בסרטונים של ימים קודמים |  |
| `locked.pastDaysLink` | לצפייה בימים קודמים |  |
| `locked.schedule` | הימים נפתחים בשעה קבועה, בכל בוקר, לפי שעון ישראל. | מחליף את “השעון של השרת”. |
| `locked.farTitle` | יום {n} עוד לא נפתח |  |
| `locked.farTitleDate` | יום {n} נפתח ב{date} |  |
| `locked.farBody` | כל בוקר ב־{unlockTime} נפתח יום אחד, לפי הסדר. |  |
| `locked.beforeStartTitle` | האתגר מתחיל ב־[START_DATE] | לפני תחילת האתגר. התאריך מהקונפיג. |
| `locked.beforeStartBody` | היום הראשון נפתח ב־[START_DATE] בשעה {unlockTime}. |  |

## לייב

| מפתח | טקסט | הערות |
|---|---|---|
| `live.title` | לייב |  |
| `live.count` | 2 מפגשים |  |
| `live.day0.tag` | מפגש פתיחה | חדש: מפגש הפתיחה ("יום 0"), היום הקלנדרי שלפני START_DATE. אין לו סימון נוכחות ואין לו כוס. |
| `live.day0.title` | מפגש הפתיחה, יחד עם אביטל |  |
| `live.day0.time` | [LIVE_DAY0_TIME] | מציין מקום מהמפרט. מוחלף מהקונפיג (LIVE_TIME_DAY0). כשלא הוגדר, המשתתפים רואים את live.timeTba. |
| `live.day7.tag` | מפגש לייב ביום 7 |  |
| `live.day7.title` | חצי הדרך: שאלות ומדיטציה עם אביטל |  |
| `live.day7.time` | [LIVE_DAY7_TIME] | מציין מקום מהמפרט. מוחלף מהקונפיג (LIVE_TIME_DAY7). כשלא הוגדר, המשתתפים רואים את live.timeTba. |
| `live.day7.hint` | ביום 14 יש גם הצעות להמשך, ואפשר להחליט בלי לחץ. | הרמז להצעה ביום 7, בלי פרטים. אושר עם הקופי, 2026-11-08. |
| `live.timeTba` | השעה תפורסם בקרוב. | חדש בשלב 9 (בדיקת שער). מוצג למשתתפים כש־LIVE_TIME_DAYn לא הוגדר, במקום מציין המקום. מציין המקום נשאר בקופי ובתצורה. |
| `live.linkOpensLater` | הקישור ייפתח כאן שעה לפני המפגש. |  |
| `live.calendarNote` | הקישור למפגש ייפתח באפליקציה, במסך הלייב, שעה לפני המפגש. |  |
| `live.linkMissing` | הקישור למפגש עוד לא נוסף כאן. | חדש בשלב 9. החלון פתוח אבל LIVE_URL_DAYn לא הוגדר: לא ממציאים קישור ולא מבטיחים אחד. |
| `live.calendarUnavailable` | אפשר יהיה להוסיף ליומן כשהתאריך והשעה יתפרסמו. | חדש בשלב 9. אין START_DATE או LIVE_TIME_DAYn, ולכן אין קובץ יומן. |
| `live.join` | הצטרפות למפגש |  |
| `live.joinTarget` | [ZOOM_LINK] | הכפתור מוצג כלא פעיל כל עוד זה עדיין מציין מקום. |
| `live.addToCalendar` | הוספה ליומן |  |
| `live.attendedLabel` | הייתי במפגש |  |
| `live.attendedHint` | הסימון לא חובה. |  |
| `live.attendedDone` | סומן: הייתי במפגש |  |
| `live.ended` | המפגש הסתיים. |  |
| `live.allHeading` | כל המפגשים |  |
| `live.allLabel` | מפגשי הלייב לפי הסדר |  |
| `live.stateUpcoming` | בקרוב |  |
| `live.stateOpen` | הקישור פתוח עכשיו |  |
| `live.stateEnded` | הסתיים |  |
| `live.cantAttend` | לא מצליחים להגיע? | ללא שורת ההקלטה עד שיוחלט אם מקליטים. ראו שאלה 2. |
| `live.cantAttendBody` | ההקלטה של המפגש תישלח לכל מי שלא יוכלו להגיע. |  |

## תזכורות

| מפתח | טקסט | הערות |
|---|---|---|
| `reminders.title` | תזכורת יומית |  |
| `reminders.intro` | תזכורת בוקר אחת בכל יום, בשעה שבחרתם, אחרי שהיום החדש נפתח. ברירת המחדל היא {reminderTime}. אפשר לכבות בכל רגע. |  |
| `reminders.previewLabel` | ככה זה ייראה |  |
| `reminders.toggleTitle` | התראה בטלפון |  |
| `reminders.toggleSub` | דרך האפליקציה שבמסך הבית |  |
| `reminders.whatsappTitle` | תזכורת בוואטסאפ |  |
| `reminders.timeLabel` | שעת התזכורת היומית |  |
| `reminders.liveNote` | לפני כל מפגש לייב (מפגש הפתיחה ויום 7) תגיע גם תזכורת נפרדת, כשעה לפני המפגש, כשהקישור נפתח באפליקציה. |  |
| `reminders.eveningNote` | בערב תגיע גם הודעה קצרה עם ההרגל של מחר. |  |
| `reminders.timeNote` | ההתראה והתזכורת בוואטסאפ מגיעות בשעה שבחרתם. ברירת המחדל היא {reminderTime}, והיום נפתח ב־{unlockTime}. | חדש: שעת התזכורת נבחרת בדף התזכורות, כל 30 דקות בין 05:30 ל־21:00, ואחת לשני הערוצים (התראה ווטסאפ). ההודעה לא מבטיחה זמן מעבר ל“בשעה שבחרתם”. |
| `reminders.timeSave` | שמירת השעה |  |
| `reminders.timeSaved` | השעה נשמרה. התזכורת תגיע בשעה שבחרתם. |  |
| `reminders.timeError` | לא הצלחנו לשמור את השעה. אפשר לנסות שוב בעוד רגע. |  |
| `reminders.iosNote` | באייפון ההתראות עובדות אחרי שמוסיפים את האפליקציה למסך הבית. |  |
| `reminders.installLink` | איך מוסיפים למסך הבית |  |
| `reminders.status.on` | ההתראות פעילות | מוצג באזור סטטוס מוקרא. |
| `reminders.status.off` | ההתראות כבויות | מוצג באזור סטטוס מוקרא. |
| `reminders.status.blocked` | ההתראות חסומות בהגדרות הטלפון | מוצג באזור סטטוס מוקרא. |
| `reminders.status.unsupported` | הדפדפן הזה לא תומך בהתראות. אפשר להוסיף את האפליקציה למסך הבית ולנסות שוב. | מוצג באזור סטטוס מוקרא. |
| `reminders.status.error` | לא הצלחנו להפעיל את ההתראות. אפשר לנסות שוב בעוד רגע. | מוצג באזור סטטוס מוקרא. |

## התקנה

| מפתח | טקסט | הערות |
|---|---|---|
| `install.title` | צעד קטן ביום, על המסך שלכם |  |
| `install.lead` | פחות מדקה, פעם אחת, ומאז האתגר נפתח כמו כל אפליקציה. | מחליף את “שתי לחיצות”, שלא היה מדויק. |
| `install.why.heading` | למה להוסיף למסך הבית? | במקום “למה זה חשוב”. הניסוח מדויק לאייפון בלבד. |
| `install.why.items.0.0` | לחיצה אחת, וישר לצעד של היום | במקום “למה זה חשוב”. הניסוח מדויק לאייפון בלבד. |
| `install.why.items.0.1` | בלי לחפש את הקישור בוואטסאפ או במייל. | במקום “למה זה חשוב”. הניסוח מדויק לאייפון בלבד. |
| `install.why.items.1.0` | התזכורת של הבוקר מגיעה לטלפון | במקום “למה זה חשוב”. הניסוח מדויק לאייפון בלבד. |
| `install.why.items.1.1` | באייפון היא מגיעה רק אחרי ההוספה למסך הבית. | במקום “למה זה חשוב”. הניסוח מדויק לאייפון בלבד. |
| `install.why.items.2.0` | נפתח במסך מלא, כמו אפליקציה | במקום “למה זה חשוב”. הניסוח מדויק לאייפון בלבד. |
| `install.why.items.2.1` | בלי שורת כתובת ובלי לשוניות שמסיחות את הדעת. | במקום “למה זה חשוב”. הניסוח מדויק לאייפון בלבד. |
| `install.why.items.3.0` | בלי חנות אפליקציות ובלי הורדה | במקום “למה זה חשוב”. הניסוח מדויק לאייפון בלבד. |
| `install.why.items.3.1` | כמעט לא תופס מקום, ואפשר למחוק בכל רגע. | במקום “למה זה חשוב”. הניסוח מדויק לאייפון בלבד. |
| `install.prompt.lead` | הדפדפן הזה מוכן להתקנה בלחיצה אחת: |  |
| `install.prompt.button` | התקנה |  |
| `install.how.heading` | איך מוסיפים? |  |
| `install.how.lead` | בחרו את המכשיר שלכם. פתחנו את ההוראות שמתאימות למכשיר הזה. |  |
| `install.how.yours` | המכשיר שלכם |  |
| `install.iphone.heading` | אייפון, בספארי |  |
| `install.iphone.steps.0.0` | לוחצים על כפתור השיתוף |  |
| `install.iphone.steps.0.1` | הריבוע עם החץ למעלה, בתחתית המסך. לא רואים אותו? לוחצים קודם על שלוש הנקודות ליד הכתובת. |  |
| `install.iphone.steps.1.0` | בוחרים “הוספה למסך הבית” |  |
| `install.iphone.steps.1.1` | גוללים קצת למטה ברשימה, עד שמופיע. |  |
| `install.iphone.steps.2.0` | לוחצים “הוספה” |  |
| `install.iphone.steps.2.1` | בפינה העליונה של המסך. |  |
| `install.iphone.steps.3.0` | פותחים מהאייקון החדש |  |
| `install.iphone.steps.3.1` | מעכשיו נכנסים לאתגר רק ממנו. |  |
| `install.iphoneOther.heading` | אייפון, בכרום או בדפדפן אחר |  |
| `install.iphoneOther.lead` | באייפון הכי בטוח להוסיף מספארי. זה לוקח עוד חצי דקה: |  |
| `install.iphoneOther.steps.0.0` | מעתיקים את הקישור |  |
| `install.iphoneOther.steps.0.1` | בכפתור “העתקת הקישור” כאן למטה. |  |
| `install.iphoneOther.steps.1.0` | פותחים את ספארי ומדביקים בשורת הכתובת |  |
| `install.iphoneOther.steps.1.1` | שם נכנסים שוב עם שם המשתמש והסיסמה. |  |
| `install.iphoneOther.steps.2.0` | ממשיכים לפי השלבים של ספארי |  |
| `install.iphoneOther.steps.2.1` | כפתור השיתוף, ואז “הוספה למסך הבית”. |  |
| `install.iphoneOther.copy` | העתקת הקישור |  |
| `install.iphoneOther.copied` | הקישור הועתק. עכשיו פותחים את ספארי. |  |
| `install.iphoneOther.copyFailed` | לא הצלחנו להעתיק. אפשר להעתיק ידנית את הכתובת: |  |
| `install.iphoneOther.inApp` | פתחתם מתוך וואטסאפ, אינסטגרם או פייסבוק? לוחצים על שלוש הנקודות ובוחרים “פתיחה בדפדפן” או “פתיחה בספארי”. |  |
| `install.android.heading` | אנדרואיד |  |
| `install.android.steps.0.0` | פותחים את תפריט הדפדפן |  |
| `install.android.steps.0.1` | שלוש הנקודות בפינה העליונה. בדפדפן של סמסונג: שלושת הקווים למטה. |  |
| `install.android.steps.1.0` | בוחרים “התקנת אפליקציה” או “הוספה למסך הבית” |  |
| `install.android.steps.1.1` | השם משתנה קצת מטלפון לטלפון. |  |
| `install.android.steps.2.0` | מאשרים, ופותחים מהאייקון החדש |  |
| `install.android.steps.2.1` | האייקון מופיע במסך הבית אחרי כמה שניות. |  |
| `install.desktop.heading` | מחשב |  |
| `install.desktop.lead` | האתגר בנוי לטלפון, ושם גם מגיעה התזכורת. במחשב אפשר פשוט להמשיך מהדפדפן. רוצים אייקון גם במחשב? |  |
| `install.desktop.steps.0.0` | בכרום או באדג׳: לוחצים על סמל ההתקנה |  |
| `install.desktop.steps.0.1` | בקצה שורת הכתובת. אין סמל? בתפריט שלוש הנקודות מחפשים “התקנה”. |  |
| `install.desktop.steps.1.0` | במק, בספארי: תפריט “קובץ” |  |
| `install.desktop.steps.1.1` | ובוחרים “הוספה ל־Dock”. |  |
| `install.done` | הוספתי, אפשר להתחיל |  |
| `install.later` | אחר כך |  |
| `install.installed` | האפליקציה כבר על המסך שלכם. | חדש בשלב 9. מוצג במקום ההוראות כשהאפליקציה כבר נפתחה מהמסך הראשי. |

## admin

| מפתח | טקסט | הערות |
|---|---|---|
| `admin.stats.title` | סטטיסטיקה |  |
| `admin.stats.lead` | מספרים מצטברים בלבד. אין כאן שמות או פרטים אישיים. |  |
| `admin.stats.summary.heading` | במספרים |  |
| `admin.stats.summary.signedUp` | נרשמו |  |
| `admin.stats.summary.activated` | הפעילו חשבון |  |
| `admin.stats.summary.activatedLast7Days` | מתוכם הופעלו בשבוע האחרון |  |
| `admin.stats.summary.completed` | השלימו את האתגר ({done} ימים מתוך {total}) |  |
| `admin.stats.summary.remindersOptIn` | הפעילו תזכורות בטלפון |  |
| `admin.stats.perDay.heading` | פעילות לפי יום |  |
| `admin.stats.perDay.caption` | כמה משתמשים סימנו לפחות פעולה אחת בכל יום |  |
| `admin.stats.perDay.day` | יום |  |
| `admin.stats.perDay.active` | סימנו |  |
| `admin.stats.perDay.returning` | מתוכם חזרו |  |
| `admin.stats.distribution.heading` | כמה ימים נספרו |  |
| `admin.stats.distribution.caption` | משתמשים שהפעילו חשבון, לפי מספר הימים שנספרו להם |  |
| `admin.stats.distribution.counted` | ימים שנספרו |  |
| `admin.stats.distribution.users` | משתמשים |  |
| `admin.stats.offers.heading` | לחיצות על כפתורי ההצעות |  |
| `admin.stats.offers.caption` | מונים מצטברים, בלי מידע על מי לחץ |  |
| `admin.stats.offers.offer` | הצעה |  |
| `admin.stats.offers.total` | סך הכל |  |
| `admin.stats.offers.last7Days` | בשבוע האחרון |  |
| `admin.stats.offers.names.challenge` | הרשמה לאתגר (עמוד הנחיתה) |  |
| `admin.stats.offers.names.session` | פגישת זום אישית |  |
| `admin.stats.offers.names.bundle` | באנדל |  |
| `admin.stats.offers.names.yesodot` | יסודות היוגה |  |
| `admin.stats.notes` | יום נספר מפעולה אחת ומעלה. ״חזרו״ נגזר מהסימונים: משתמש שסימן ביום הזה וגם ביום מוקדם יותר. אין מעקב אחרי כניסות, ואין עוגיות או כלי ניתוח של צד שלישי. |  |
| `admin.nav.label` | דפי הבעלים |  |
| `admin.nav.stats` | סטטיסטיקה |  |
| `admin.nav.participants` | משתתפים |  |
| `admin.nav.progress` | התקדמות |  |
| `admin.nav.feedback` | משוב |  |
| `admin.feedback.title` | משוב מהמשתתפים |  |
| `admin.feedback.lead` | תשובות לשאלון הסיום (נפתח ביום 14). קריאה בלבד. |  |
| `admin.feedback.count` | {n} תשובות |  |
| `admin.feedback.none` | עוד לא התקבלו תשובות. |  |
| `admin.feedback.summary.heading` | בקצרה |  |
| `admin.feedback.summary.responses` | תשובות |  |
| `admin.feedback.summary.avgBodyFeel` | איך הגוף מרגיש (ממוצע, 1–5) |  |
| `admin.feedback.summary.avgAppEase` | קלות השימוש באפליקציה (ממוצע, 1–5) |  |
| `admin.feedback.summary.nps` | NPS (ממליצים פחות מבקרים) |  |
| `admin.feedback.summary.npsPromoters` | ממליצים (9–10): {n} |  |
| `admin.feedback.summary.npsPassives` | נייטרליים (7–8): {n} |  |
| `admin.feedback.summary.npsDetractors` | מבקרים (0–6): {n} |  |
| `admin.feedback.summary.npsAnswered` | ענו על השאלה: {n} |  |
| `admin.feedback.summary.npsNone` | אין עדיין תשובות |  |
| `admin.feedback.helped.heading` | מה הכי עזר |  |
| `admin.feedback.helped.caption` | בחירה מרובה |  |
| `admin.feedback.nextStep.heading` | מה רוצים בהמשך |  |
| `admin.feedback.clubInterest.heading` | מועדון יוגיט: הייתם מצטרפים? |  |
| `admin.feedback.item.col` | פריט |  |
| `admin.feedback.item.n` | כמה |  |
| `admin.feedback.item.none` | לא נענתה |  |
| `admin.feedback.list.heading` | כל התשובות |  |
| `admin.feedback.cols.bodyFeel` | איך הגוף מרגיש |  |
| `admin.feedback.cols.helped` | מה עזר |  |
| `admin.feedback.cols.appEase` | קלות האפליקציה |  |
| `admin.feedback.cols.hard` | קשה או חסר |  |
| `admin.feedback.cols.takeaway` | ייקחו הלאה |  |
| `admin.feedback.cols.recommend` | המלצה (0–10) |  |
| `admin.feedback.cols.nextStep` | בהמשך |  |
| `admin.feedback.cols.clubInterest` | מועדון |  |
| `admin.feedback.cols.testimonial` | ציטוט |  |
| `admin.feedback.cols.consent` | הסכמה לשיתוף |  |
| `admin.feedback.cols.date` | תאריך |  |
| `admin.feedback.consent.yes` | מסכימים לשיתוף עם שם פרטי |  |
| `admin.feedback.consent.no` | לא הסכימו לשיתוף |  |
| `admin.feedback.noAnswer` | לא נענתה |  |
| `admin.feedback.csv.name` | שם |  |
| `admin.feedback.csv.username` | שם משתמש |  |
| `admin.feedback.csv.email` | מייל |  |
| `admin.feedback.csv.phone` | טלפון |  |
| `admin.feedback.csv.yes` | כן |  |
| `admin.feedback.csv.no` | לא |  |
| `admin.feedback.export` | הורדת CSV |  |
| `admin.feedback.exportNote` | הקובץ כולל שמות ופרטי קשר ומיועד לבעלים בלבד. |  |
| `admin.feedback.hideTests` | להסתיר חשבונות בדיקה ומושבתים |  |
| `admin.feedback.showTests` | להציג גם חשבונות בדיקה ומושבתים |  |
| `admin.feedback.contact.whatsapp` | וואטסאפ |  |
| `admin.feedback.contact.email` | מייל |  |
| `admin.feedback.contact.call` | שיחה |  |
| `admin.feedback.contact.whatsappFor` | וואטסאפ ל{name} (נפתח בחלון חדש) |  |
| `admin.feedback.contact.emailFor` | מייל ל{name} |  |
| `admin.feedback.contact.callFor` | שיחה ל{name} |  |
| `admin.progress.title` | התקדמות המשתתפים |  |
| `admin.progress.lead` | מה כל אחד ואחת סימנו, ומי צריך מילה טובה. ההודעות נפתחות בוואטסאפ או במייל שלכם, ושום דבר לא נשלח מכאן. |  |
| `admin.progress.today.before` | האתגר עוד לא התחיל. |  |
| `admin.progress.today.active` | היום יום {n} מתוך 14. |  |
| `admin.progress.today.ended` | האתגר הסתיים. |  |
| `admin.progress.groups.heading` | תמונת מצב |  |
| `admin.progress.groups.drifting` | לא סימנו יומיים ומעלה |  |
| `admin.progress.groups.not_started` | הפעילו ועוד לא התחילו |  |
| `admin.progress.groups.not_activated` | עוד לא נכנסו לאפליקציה |  |
| `admin.progress.groups.on_track` | בקצב (סימנו היום או אתמול) |  |
| `admin.progress.groups.waiting` | מחכים להתחלה |  |
| `admin.progress.filter.label` | סינון |  |
| `admin.progress.filter.all` | כולם |  |
| `admin.progress.filter.showTests` | להציג גם חשבונות בדיקה ומושבתים |  |
| `admin.progress.filter.hideTests` | להסתיר חשבונות בדיקה ומושבתים |  |
| `admin.progress.cohort.label` | מחזור |  |
| `admin.progress.cohort.apply` | הצגה |  |
| `admin.progress.cohort.option` | מחזור {date} |  |
| `admin.progress.cohort.line` | המחזור מתחיל ב־{date}. |  |
| `admin.progress.count` | {n} משתתפים בתצוגה |  |
| `admin.progress.none` | אין משתתפים בקבוצה הזאת. |  |
| `admin.progress.tags.test` | בדיקה |  |
| `admin.progress.tags.disabled` | מושבת |  |
| `admin.progress.tags.noHealth` | בלי הצהרת בריאות |  |
| `admin.progress.summary.activeDays` | ימים עם סימון: {n} מתוך {open} |  |
| `admin.progress.summary.steps` | צעדים: {n} |  |
| `admin.progress.summary.lastMark` | סימון אחרון: יום {day}, {at} |  |
| `admin.progress.summary.noMark` | עוד אין סימונים |  |
| `admin.progress.summary.sinceMark` | {n} ימים בלי סימון |  |
| `admin.progress.summary.lastActivity` | פעילות אחרונה: {at} |  |
| `admin.progress.summary.never` | אין עדיין פעילות |  |
| `admin.progress.summary.practice` | תרגול |  |
| `admin.progress.summary.meditation` | מדיטציה |  |
| `admin.progress.summary.habit` | הרגל היום |  |
| `admin.progress.summary.live` | לייב |  |
| `admin.progress.summary.reminders` | תזכורות |  |
| `admin.progress.summary.whatsappOn` | וואטסאפ |  |
| `admin.progress.summary.pushOn` | התראות |  |
| `admin.progress.summary.remindersOff` | כבויות |  |
| `admin.progress.strip` | סימונים לפי יום (מספר = צעדים) |  |
| `admin.progress.details.open` | פירוט לפי יום |  |
| `admin.progress.details.caption` | מה סומן בכל יום שנפתח |  |
| `admin.progress.details.day` | יום |  |
| `admin.progress.details.habit` | הרגל היום |  |
| `admin.progress.details.practice` | תרגול |  |
| `admin.progress.details.meditation` | מדיטציה |  |
| `admin.progress.details.live` | לייב |  |
| `admin.progress.details.older` | הרגלים קודמים |  |
| `admin.progress.details.yes` | סומן |  |
| `admin.progress.details.no` | לא סומן |  |
| `admin.progress.details.na` | לא רלוונטי ביום הזה |  |
| `admin.progress.details.noneOpen` | עוד לא נפתח אף יום. |  |
| `admin.progress.contact.heading` | לכתוב לו או לה |  |
| `admin.progress.contact.whatsapp` | וואטסאפ |  |
| `admin.progress.contact.whatsappFor` | וואטסאפ ל{name} (נפתח בחלון חדש) |  |
| `admin.progress.contact.email` | מייל |  |
| `admin.progress.contact.emailFor` | מייל ל{name} |  |
| `admin.progress.contact.call` | שיחה |  |
| `admin.progress.contact.callFor` | שיחה ל{name} |  |
| `admin.progress.contact.noContact` | אין טלפון או מייל |  |
| `admin.progress.contact.preview` | ההודעה שתיפתח (אפשר לערוך לפני השליחה) |  |
| `admin.progress.contact.subject` | צעד קטן ביום |  |
| `admin.progress.messages.not_activated` | {hi}<br>ראיתי שעוד לא נכנסת לאפליקציה של צעד קטן ביום. אם משהו לא מסתדר עם הקישור או הסיסמה, אפשר לכתוב לי כאן ונסדר את זה יחד.<br>מחכה לך בפנים |  |
| `admin.progress.messages.not_started` | {hi}<br>רציתי לבדוק מה שלומך. האתגר פתוח באפליקציה, ואפשר להתחיל מתי שנוח, גם עם צעד אחד קטן של כמה דקות.<br>אם משהו מסתבך, אני כאן |  |
| `admin.progress.messages.drifting` | {hi}<br>שולחת חיבוק קטן ותזכורת עדינה: התרגול של היום מחכה לך באפליקציה, וגם כמה דקות הן צעד שלם.<br>אם משהו מפריע או מסתבך, אפשר לכתוב לי כאן |  |
| `admin.progress.messages.on_track` | {hi}<br>רק רציתי לומר שאני שמחה שהצטרפת לדרך. ממשיכים יחד, צעד קטן בכל יום |  |
| `admin.progress.messages.waiting` | {hi}<br>שמחה שהצטרפת לצעד קטן ביום. אם יש שאלה לפני שמתחילים, אפשר לכתוב לי כאן |  |
| `admin.progress.messages.hiName` | היי {name} |  |
| `admin.progress.messages.hi` | היי |  |
| `admin.progress.notes` | ״בקצב״ = סימנו היום או אתמול (אתמול עוד פתוח לסימון עד חצות). יום עם סימון = לפחות צעד אחד. חשבונות בדיקה מזוהים לפי שם משתמש של מנהל, אימייל או טלפון שזהים לחשבון מנהל, או המילה test/טסט בשם. המסך הזה לקריאה בלבד. |  |
| `admin.participants.title` | משתתפים |  |
| `admin.participants.lead` | ניהול משתתפים ידני. הקישורים נוצרים כאן ונשלחים על ידכם בלבד: האפליקציה לא שולחת כלום. |  |
| `admin.participants.search.label` | חיפוש לפי שם, שם משתמש, אימייל או טלפון |  |
| `admin.participants.search.button` | חיפוש |  |
| `admin.participants.search.clear` | ניקוי החיפוש |  |
| `admin.participants.pause.heading` | עצירת תזכורות |  |
| `admin.participants.pause.lead` | עוצר מיד את כל התזכורות (בוקר, לייב וערב, בוואטסאפ, במייל ובהתראות), בלי פריסה מחדש. נכנס לתוקף תוך 15 דקות. קישורי הפעלה ואיפוס ממשיכים לצאת. |  |
| `admin.participants.pause.stateOn` | התזכורות פועלות. |  |
| `admin.participants.pause.statePaused` | התזכורות עצורות כרגע. |  |
| `admin.participants.pause.pause` | לעצור את כל התזכורות |  |
| `admin.participants.pause.resume` | להחזיר את התזכורות |  |
| `admin.participants.noEmail.heading` | נרשמו בלי מייל |  |
| `admin.participants.noEmail.lead` | החשבונות האלה נוצרו בלי כתובת מייל תקינה, ולכן לא קיבלו קישור הפעלה במייל. אפשר לפתוח כל אחד ולשלוח לו קישור ידנית. |  |
| `admin.participants.list.heading` | הרשימה |  |
| `admin.participants.list.count` | {n} משתתפים |  |
| `admin.participants.list.none` | אין משתתפים להצגה. |  |
| `admin.participants.list.username` | שם משתמש |  |
| `admin.participants.list.phone` | טלפון |  |
| `admin.participants.list.email` | אימייל |  |
| `admin.participants.list.created` | נרשמו |  |
| `admin.participants.list.cohort` | מחזור |  |
| `admin.participants.list.cohortValue` | מחזור {date} |  |
| `admin.participants.list.activated` | הופעל |  |
| `admin.participants.list.disabled` | מושבת |  |
| `admin.participants.list.lastActivity` | פעילות אחרונה |  |
| `admin.participants.list.yes` | כן |  |
| `admin.participants.list.no` | לא |  |
| `admin.participants.list.never` | אין עדיין |  |
| `admin.participants.list.none2` | אין |  |
| `admin.participants.list.you` | (החשבון שלכם) |  |
| `admin.participants.list.noEmail` | אין מייל: שלחו קישור ידנית |  |
| `admin.participants.list.prev` | הקודם |  |
| `admin.participants.list.next` | הבא |  |
| `admin.participants.list.pageOf` | עמוד {page} מתוך {pages} |  |
| `admin.participants.list.pagination` | דפדוף ברשימה |  |
| `admin.participants.add.heading` | הוספת משתתפת או משתתף ידנית |  |
| `admin.participants.add.name` | שם |  |
| `admin.participants.add.phone` | טלפון (אפשר להשאיר ריק אם יש אימייל) |  |
| `admin.participants.add.email` | אימייל (אפשר להשאיר ריק אם יש טלפון) |  |
| `admin.participants.add.submit` | יצירה וקבלת קישור |  |
| `admin.participants.add.note` | שם משתמש נוצר אוטומטית, באותו כלל כמו בהרשמה האוטומטית. |  |
| `admin.participants.link.showOnce` | הקישור מוצג פעם אחת. שלחו אותו בעצמכם בוואטסאפ או במייל. |  |
| `admin.participants.link.forActivate` | קישור הפעלה עבור {name} (שם משתמש: {username}). בתוקף עד {until}. |  |
| `admin.participants.link.forReset` | קישור לאיפוס סיסמה עבור {name} (שם משתמש: {username}). בתוקף עד {until}. |  |
| `admin.participants.link.sharedContact` | שימו לב: המייל או הטלפון כבר רשומים בחשבון אחר. אם זה אותו אדם, עדיף לשלוח קישור חדש מהחשבון הקיים ולהשבית את החדש. |  |
| `admin.participants.link.label` | הקישור |  |
| `admin.participants.link.copy` | העתקת הקישור |  |
| `admin.participants.link.copied` | הקישור הועתק |  |
| `admin.participants.link.copyFailed` | ההעתקה לא הצליחה. סמנו את הקישור והעתיקו ידנית. |  |
| `admin.participants.link.issueActivate` | קישור הפעלה חדש |  |
| `admin.participants.link.issueReset` | קישור איפוס סיסמה |  |
| `admin.participants.link.issueActivateFor` | קישור הפעלה חדש עבור {name} |  |
| `admin.participants.link.issueResetFor` | קישור איפוס סיסמה עבור {name} |  |
| `admin.participants.metaPurchase.button` | שליחת הרכישה למטא |  |
| `admin.participants.metaPurchase.buttonFor` | שליחת הרכישה של {name} למטא |  |
| `admin.participants.metaPurchase.hint` | לרכישה שקרתה לפני שהשליחה האוטומטית למטא עלתה. לחיצה נוספת לא נספרת פעמיים. |  |
| `admin.participants.disable.button` | השבתה |  |
| `admin.participants.disable.enable` | הפעלה מחדש |  |
| `admin.participants.disable.buttonFor` | השבתה של {name} |  |
| `admin.participants.disable.enableFor` | הפעלה מחדש של {name} |  |
| `admin.participants.disable.hint` | משתמש מושבת לא יכול להיכנס, נותקים אותו מיד, והוא לא מקבל תזכורות או קישורים. |  |
| `admin.participants.remove.button` | מחיקה |  |
| `admin.participants.remove.buttonFor` | מחיקה של {name} |  |
| `admin.participants.remove.heading` | מחיקה לצמיתות |  |
| `admin.participants.remove.warning` | מחיקת {name} היא לצמיתות: כל הנתונים של המשתתף או המשתתפת נמחקים, ואי אפשר לשחזר. כדי לאשר, הקלידו את שם המשתמש ({username}). |  |
| `admin.participants.remove.confirmLabel` | שם המשתמש לאישור |  |
| `admin.participants.remove.submit` | מחיקה סופית |  |
| `admin.participants.remove.cancel` | ביטול |  |
| `admin.participants.preview.heading` | תצוגה מקדימה של יום |  |
| `admin.participants.preview.lead` | לבדיקת האפליקציה לפני ההתחלה: ממשיכים לראות את מסכי היום, השביל והלייב כאילו זה יום מסוים. רק אצלכם, רק בחשבון המחובר. סימונים שתעשו נשמרים בחשבון שלכם. |  |
| `admin.participants.preview.dayLabel` | יום |  |
| `admin.participants.preview.start` | הפעלת תצוגה מקדימה |  |
| `admin.participants.preview.stop` | הפסקת התצוגה המקדימה |  |
| `admin.participants.preview.active` | תצוגה מקדימה פעילה: יום {n}. |  |
| `admin.participants.preview.activeBefore` | תצוגה מקדימה פעילה: לפני ההתחלה (יום 0, מפגש הפתיחה). |  |
| `admin.participants.preview.optionBefore` | 0 (לפני ההתחלה, מפגש הפתיחה) |  |
| `admin.participants.preview.toToday` | למסך היום |  |
| `admin.participants.errors.generic` | משהו השתבש. נסו שוב. |  |
| `admin.participants.errors.forbidden` | הבקשה נדחתה. |  |
| `admin.participants.errors.tooMany` | יותר מדי פעולות בזמן קצר. נסו שוב בעוד כמה דקות. |  |
| `admin.participants.errors.invalidName` | הכניסו שם. |  |
| `admin.participants.errors.invalidContact` | הכניסו טלפון תקין או אימייל תקין (לפחות אחד). |  |
| `admin.participants.errors.notFound` | המשתתף לא נמצא. |  |
| `admin.participants.errors.self` | אי אפשר לבצע את זה על החשבון שלכם. |  |
| `admin.participants.errors.disabledUser` | החשבון מושבת. הפעילו אותו מחדש כדי להנפיק קישור. |  |
| `admin.participants.errors.confirmMismatch` | שם המשתמש שהוקלד לא תואם. לא נמחק כלום. |  |
| `admin.participants.errors.invalidDay` | בחרו יום בין 0 ל־14. |  |
| `admin.participants.errors.metaNotEligible` | אפשר לשלוח רכישה למטא רק להרשמה אחרי תשלום שקרתה לפני שהשליחה האוטומטית עלתה, ובתוך 7 ימים. |  |
| `admin.participants.errors.metaOff` | השליחה למטא כבויה כרגע (בהגדרות ב־Vercel). לא נשלח כלום. |  |
| `admin.participants.errors.metaFailed` | מטא לא קיבלה את האירוע. נסו שוב מאוחר יותר. |  |
| `admin.participants.done.disabled` | {name} הושבת/ה. |  |
| `admin.participants.done.enabled` | {name} הופעל/ה מחדש. |  |
| `admin.participants.done.deleted` | המשתתף נמחק. |  |
| `admin.participants.done.previewStopped` | התצוגה המקדימה הופסקה. |  |
| `admin.participants.done.metaSent` | הרכישה של {name} נשלחה למטא. |  |
| `admin.previewBanner.text` | מצב תצוגה מקדימה: יום {n} |  |
| `admin.previewBanner.textBefore` | מצב תצוגה מקדימה: לפני ההתחלה (יום 0) |  |
| `admin.previewBanner.label` | תצוגה מקדימה |  |
| `admin.previewBanner.stop` | הפסקה |  |
| `admin.previewBanner.stopLabel` | הפסקה של מצב התצוגה המקדימה |  |

## כניסה

| מפתח | טקסט | הערות |
|---|---|---|
| `login.title` | כניסה לאתגר |  |
| `login.lead` | אפשר להיכנס עם המייל או הטלפון שמסרתם בהרשמה (או עם שם המשתמש), ועם הסיסמה שבחרתם. |  |
| `login.username.label` | שם משתמש, טלפון או מייל |  |
| `login.password.label` | סיסמה |  |
| `login.submit` | כניסה |  |
| `login.submitting` | נכנסים… |  |
| `login.forgot` | שכחתי סיסמה |  |
| `login.firstTime.heading` | כניסה ראשונה? |  |
| `login.firstTime.body` | אחרי ההרשמה נשלח קישור אישי למייל שמסרתם. דרכו בוחרים סיסמה, ומכאן נכנסים איתה. |  |
| `login.notRegistered` | עוד לא נרשמתם? |  |
| `login.toLanding` | לפרטים על האתגר |  |
| `login.errors.usernameRequired` | יש להזין שם משתמש, טלפון או מייל. |  |
| `login.errors.passwordRequired` | יש להזין סיסמה. |  |
| `login.errors.invalid` | הפרטים או הסיסמה לא נכונים. | אותו משפט לשני השדות, בכוונה. לא חושף מה שגוי. |
| `login.errors.tooMany` | היו כמה ניסיונות ברצף. אפשר לנסות שוב בעוד כמה דקות. |  |
| `login.errors.tooManyReset` | אפשר גם להיכנס עכשיו דרך |  |
| `login.errors.network` | אין חיבור כרגע. אפשר לנסות שוב כשהחיבור יחזור. |  |
| `login.errors.generic` | משהו לא עבד. אפשר לנסות שוב בעוד רגע. |  |

## הפעלה וקביעת סיסמה (מהקישור החד־פעמי)

| מפתח | טקסט | הערות |
|---|---|---|
| `activate.title` | בוחרים סיסמה ומתחילים |  |
| `activate.greeting` | שלום, כמה טוב שהגעתם |  |
| `activate.username.label` | שם משתמש |  |
| `activate.username.hint` | נקבע בהרשמה ואי אפשר לשנות אותו. |  |
| `activate.password.label` | בחירת סיסמה |  |
| `activate.password.requirementsTitle` | דרישות לסיסמה |  |
| `activate.password.minLength` | לפחות 8 תווים | דרישות הסיסמה הן הצעה מהעיצוב. ראו שאלה 3. |
| `activate.password.digit` | לפחות ספרה אחת |  |
| `activate.confirm.label` | אימות הסיסמה |  |
| `activate.submit` | שמירה וכניסה |  |
| `activate.submitting` | שומרים… |  |
| `activate.success` | הסיסמה נשמרה. נכנסים לאתגר. |  |
| `activate.errors.passwordRequired` | יש לבחור סיסמה. |  |
| `activate.errors.tooShort` | הסיסמה קצרה מדי. נדרשים לפחות 8 תווים. |  |
| `activate.errors.noDigit` | הסיסמה צריכה לכלול לפחות ספרה אחת. |  |
| `activate.errors.tooLong` | הסיסמה ארוכה מדי. אפשר עד 128 תווים. |  |
| `activate.errors.sameAsUsername` | הסיסמה לא יכולה להיות זהה לשם המשתמש. |  |
| `activate.errors.common` | זו סיסמה נפוצה מדי. כדאי לבחור משהו שקשה לנחש. |  |
| `activate.errors.adminTooShort` | לחשבון ניהול נדרשים לפחות 12 תווים. |  |
| `activate.errors.confirmRequired` | יש להקליד את הסיסמה שוב. |  |
| `activate.errors.mismatch` | הסיסמאות לא זהות. כדאי להקליד שוב. |  |
| `activate.errors.network` | אין חיבור כרגע. אפשר לנסות שוב כשהחיבור יחזור. |  |
| `activate.errors.generic` | משהו לא עבד. אפשר לנסות שוב בעוד רגע. |  |
| `activate.expired.heading` | הקישור כבר לא בתוקף | מוצג במקום הטופס כשהקישור לא תקף או כבר נוצל. |
| `activate.expired.body` | הקישור עובד פעם אחת ולזמן מוגבל. אם כבר בחרתם סיסמה, אפשר פשוט להתחבר. אחרת אפשר לבקש קישור חדש למייל שמסרתם בהרשמה. | מוצג במקום הטופס כשהקישור לא תקף או כבר נוצל. |
| `activate.expired.login` | להתחברות | מוצג במקום הטופס כשהקישור לא תקף או כבר נוצל. |
| `activate.expired.action` | שליחת קישור חדש | מוצג במקום הטופס כשהקישור לא תקף או כבר נוצל. |
| `activate.used.heading` | הסיסמה כבר נבחרה |  |
| `activate.used.body` | בקישור הזה כבר בחרתם סיסמה, אז מכאן נכנסים עם הסיסמה. שם המשתמש כבר ממולא. |  |
| `activate.used.forgotLead` | לא זוכרים את הסיסמה? |  |
| `activate.used.forgot` | שליחת קישור חדש |  |

## health

| מפתח | טקסט | הערות |
|---|---|---|
| `health.title` | הצהרת בריאות |  |
| `health.eyebrow` | עוד צעד אחד לפני שמתחילים |  |
| `health.lead` | חשוב לי שהתרגול יעשה לכם טוב. מסמנים פעם אחת, ונכנסים. |  |
| `health.declaration` | אין לי בעיה רפואית שמונעת ממני לתרגל יוגה, תנועה ומדיטציה. אם יש לי מצב רפואי, הריון או פציעה, אתייעץ עם רופא לפני שאתחיל. ידוע לי שהתרגול אינו ייעוץ או טיפול רפואי, אקשיב לגוף שלי בכל תרגול, וההשתתפות באתגר היא באחריותי. |  |
| `health.privacy` | נשמרים רק האישור ומועדו, בלי פרטים רפואיים. הם נמחקים יחד עם החשבון. |  |
| `health.privacyLink` | מדיניות הפרטיות |  |
| `health.submit` | אישור וכניסה לאתגר |  |
| `health.submitting` | שומרים… |  |
| `health.errors.confirmRequired` | כדי להמשיך יש לסמן את ההצהרה. |  |
| `health.errors.generic` | משהו לא עבד. אפשר לנסות שוב בעוד רגע. |  |

## שאלון משוב בסוף האתגר (/feedback, מיום 14)

| מפתח | טקסט | הערות |
|---|---|---|
| `feedback.title` | ספרו לי איך היה |  |
| `feedback.lead` | סיימנו 14 ימים יחד. חשוב לי לשמוע מכם איך היה, כדי שהסבב הבא יהיה עוד יותר טוב. זה לוקח 2–3 דקות. |  |
| `feedback.notYet.heading` | השאלון ייפתח ביום 14 |  |
| `feedback.notYet.body` | ביום האחרון של האתגר אשמח לשמוע מכם איך היה. עד אז, ממשיכים בצעד הקטן של היום. |  |
| `feedback.notYet.back` | חזרה להיום |  |
| `feedback.required` | שאלה חובה |  |
| `feedback.optional` | לא חובה |  |
| `feedback.privacy` | התשובות נשמרות אצלנו ונמחקות יחד עם החשבון. |  |
| `feedback.privacyLink` | מדיניות הפרטיות |  |
| `feedback.q.bodyFeel.legend` | איך הגוף שלכם מרגיש היום, לעומת לפני האתגר? |  |
| `feedback.q.bodyFeel.options.1` | הרבה פחות טוב |  |
| `feedback.q.bodyFeel.options.2` | קצת פחות טוב |  |
| `feedback.q.bodyFeel.options.3` | אותו דבר |  |
| `feedback.q.bodyFeel.options.4` | קצת יותר טוב |  |
| `feedback.q.bodyFeel.options.5` | הרבה יותר טוב |  |
| `feedback.q.helped.legend` | מה הכי עזר לכם? |  |
| `feedback.q.helped.hint` | אפשר לסמן כמה |  |
| `feedback.q.helped.options.long_practice` | התרגול של 15 הדקות |  |
| `feedback.q.helped.options.short_practice` | התרגול הקצר |  |
| `feedback.q.helped.options.meditation` | המדיטציה |  |
| `feedback.q.helped.options.habits` | ההרגלים הקטנים |  |
| `feedback.q.helped.options.reminders` | התזכורות |  |
| `feedback.q.helped.options.lives` | המפגשים החיים |  |
| `feedback.q.helped.options.group` | קבוצת הוואטסאפ |  |
| `feedback.q.appEase.legend` | איך היה להשתמש באפליקציה? |  |
| `feedback.q.appEase.options.1` | קשה מאוד |  |
| `feedback.q.appEase.options.2` | די קשה |  |
| `feedback.q.appEase.options.3` | בסדר |  |
| `feedback.q.appEase.options.4` | די קל |  |
| `feedback.q.appEase.options.5` | קל מאוד |  |
| `feedback.q.hard.label` | מה היה קשה או חסר לכם? |  |
| `feedback.q.takeaway.label` | איזה הרגל או תרגול תיקחו איתכם הלאה? |  |
| `feedback.q.recommend.legend` | כמה סביר שתמליצו על האתגר לחברה או לחבר? |  |
| `feedback.q.recommend.low` | בכלל לא סביר |  |
| `feedback.q.recommend.high` | סביר מאוד |  |
| `feedback.q.nextStep.legend` | מה הייתם רוצים בהמשך? |  |
| `feedback.q.nextStep.options.yesodot` | יסודות |  |
| `feedback.q.nextStep.options.another_challenge` | עוד אתגר כזה |  |
| `feedback.q.nextStep.options.not_sure` | עוד לא יודעים |  |
| `feedback.q.clubInterest.legend` | אם היה מועדון של יוגיט, עם תרגולים פעמיים או שלוש בשבוע, של 15 עד 20 דקות, וגם טיפים, הסברים ומפגשים חיים, בעלות של כ־90 ₪ לחודש, הייתם מצטרפים? |  |
| `feedback.q.clubInterest.options.yes` | כן, בשמחה |  |
| `feedback.q.clubInterest.options.maybe` | אולי, תלוי בפרטים |  |
| `feedback.q.clubInterest.options.no` | לא כרגע |  |
| `feedback.q.testimonial.legend` | רוצים לכתוב כמה מילים שנוכל לשתף? |  |
| `feedback.q.testimonial.label` | כמה מילים משלכם |  |
| `feedback.q.testimonial.consent` | מסכימים שנשתף את המילים האלה עם השם הפרטי שלי |  |
| `feedback.charsLeft` | אפשר להוסיף עוד {n} תווים |  |
| `feedback.submit` | שליחה |  |
| `feedback.submitting` | שולחים… |  |
| `feedback.errors.bodyFeelRequired` | כדי לשלוח צריך לענות על השאלה הראשונה. |  |
| `feedback.errors.invalid` | משהו בתשובות לא תקין. אפשר לבדוק ולנסות שוב. |  |
| `feedback.errors.generic` | משהו לא עבד. אפשר לנסות שוב בעוד רגע. |  |
| `feedback.thanks.heading` | תודה רבה |  |
| `feedback.thanks.body` | קראתי כל מילה. מה שכתבתם עוזר לי לבנות את הסבב הבא. |  |
| `feedback.thanks.editNote` | אפשר לחזור ולערוך את התשובות בכל זמן. |  |
| `feedback.thanks.edit` | לעריכת התשובות |  |
| `feedback.thanks.back` | חזרה להיום |  |
| `feedback.edited` | התשובות שלכם שמורות. אפשר לערוך ולשלוח שוב. |  |
| `feedback.tile.heading` | ספרו לי איך היה |  |
| `feedback.tile.body` | כמה שאלות קצרות על 14 הימים, ב־2–3 דקות. |  |
| `feedback.tile.cta` | לשאלון |  |
| `feedback.tile.doneHeading` | תודה שסיפרתם |  |
| `feedback.tile.doneBody` | התשובות שלכם אצלי. |  |
| `feedback.tile.doneCta` | לעריכת התשובות |  |
| `feedback.popup.eyebrow` | 14 ימים של צעדים קטנים |  |
| `feedback.popup.heading` | איזה כיף שהייתם איתי |  |
| `feedback.popup.body` | לפני שממשיכים, חשוב לי מאוד לשמוע איך היה לכם. זה לוקח 2–3 דקות, וזה עוזר לי לבנות את הסבב הבא. |  |
| `feedback.popup.cta` | למלא את השאלון |  |
| `feedback.popup.later` | אחר כך |  |

## intro

| מפתח | טקסט | הערות |
|---|---|---|
| `intro.title` | איך משתמשים באפליקציה |  |
| `intro.eyebrow` | ברוכים הבאים לצעד קטן ביום |  |
| `intro.lead` | סרטון קצר, פחות מ־3 דקות, שמראה את כל מה שיש באפליקציה. רוצים לדלג? אפשר לחזור אליו בכל זמן מ"החשבון שלי". |  |
| `intro.skip` | דילוג, ישר לאפליקציה |  |
| `intro.videoLabel` | סרטון ההסבר: איך משתמשים באפליקציה. כולל כתוביות בעברית |  |
| `intro.videoFallback` | הדפדפן הזה לא מציג את הסרטון. אפשר לקרוא את התמליל המלא כאן למטה. |  |
| `intro.captionsNote` | בסרטון יש כתוביות בעברית, והקול מתחיל רק כשלוחצים על הפעלה. |  |
| `intro.transcript` | התמליל המלא של הסרטון |  |
| `intro.continue` | להמשיך לאפליקציה |  |

## שכחתי סיסמה

| מפתח | טקסט | הערות |
|---|---|---|
| `forgot.title` | שכחתי סיסמה |  |
| `forgot.lead` | כותבים את שם המשתמש, הטלפון או המייל, ונשלח לכם קישור לבחירת סיסמה חדשה. |  |
| `forgot.field.label` | שם משתמש, טלפון או מייל |  |
| `forgot.field.hint` | אותם פרטים שמסרתם בהרשמה. |  |
| `forgot.submit` | שליחת קישור |  |
| `forgot.submitting` | שולחים… |  |
| `forgot.backToLogin` | חזרה לכניסה |  |
| `forgot.errors.required` | יש להזין שם משתמש, טלפון או מייל. |  |
| `forgot.errors.tooMany` | היו כמה בקשות ברצף. אפשר לנסות שוב בעוד כמה דקות. |  |
| `forgot.errors.network` | אין חיבור כרגע. אפשר לנסות שוב כשהחיבור יחזור. |  |
| `forgot.errors.generic` | משהו לא עבד. אפשר לנסות שוב בעוד רגע. |  |
| `forgot.confirmation.heading` | אם הפרטים נכונים, יגיע קישור | אותו נוסח בדיוק בין אם יש חשבון ובין אם אין. |
| `forgot.confirmation.body` | אם יש חשבון עם הפרטים האלה, הקישור נשלח למייל שמסרתם בהרשמה. לא הגיע? כדאי לבדוק גם בתיקיית הספאם. | אותו נוסח בדיוק בין אם יש חשבון ובין אם אין. |
| `forgot.confirmation.resend` | שליחה מחדש | אותו נוסח בדיוק בין אם יש חשבון ובין אם אין. |
| `forgot.confirmation.resendWait` | אפשר לשלוח שוב בעוד {seconds} | seconds מהמגבלה בפועל. |
| `forgot.forgotUsername.heading` | לא זוכרים את שם המשתמש? |  |
| `forgot.forgotUsername.body` | לא צריך אותו: אפשר להיכנס גם עם המייל או הטלפון שמסרתם בהרשמה. |  |

## מצבים: שגיאה, אין חיבור, טעינה, הצלחה

| מפתח | טקסט | הערות |
|---|---|---|
| `states.videoError.heading` | הסרטון לא נטען |  |
| `states.videoError.body` | משהו לא עבד. אפשר לנסות שוב בעוד רגע. |  |
| `states.videoError.retry` | לנסות שוב |  |
| `states.genericError.heading` | משהו לא עבד |  |
| `states.genericError.body` | אפשר לנסות שוב בעוד רגע. |  |
| `states.offline.heading` | אין חיבור לאינטרנט | שלב 9: אין תור לא־מקוון, ולכן הנוסח כבר לא מבטיח שמירה. אותו טקסט ב־public/offline.html (נבדק בבדיקה). |
| `states.offline.body` | כדי לסמן צריך חיבור לאינטרנט. כשהוא חוזר, אפשר להמשיך. | שלב 9: אין תור לא־מקוון, ולכן הנוסח כבר לא מבטיח שמירה. אותו טקסט ב־public/offline.html (נבדק בבדיקה). |
| `states.offline.back` | החיבור חזר. | שלב 9: אין תור לא־מקוון, ולכן הנוסח כבר לא מבטיח שמירה. אותו טקסט ב־public/offline.html (נבדק בבדיקה). |
| `states.loading` | טוענים את היום… |  |
| `states.saveFailed` | הסימון לא נשמר. אפשר לנסות שוב. |  |
| `states.saving` | שומרים… |  |
| `states.sessionEnded.heading` | ההתחברות הסתיימה |  |
| `states.sessionEnded.body` | אפשר להיכנס שוב ולהמשיך מאותו מקום. |  |
| `states.sessionEnded.action` | כניסה |  |
| `states.notFound.heading` | הדף לא נמצא |  |
| `states.notFound.body` | אולי הקישור השתנה. אפשר לחזור למסך היום. |  |
| `states.notFound.action` | חזרה להיום |  |
| `states.success.saved` | נשמר. הכוס עלתה. |  |
| `states.success.undo` | ביטול הסימון |  |
| `states.success.undone` | הסימון בוטל. |  |

## התראות: יומית (בשעה שבחרתם, בלי אזכור לייב) ותזכורת לייב (כשעה לפני)

| מפתח | טקסט | הערות |
|---|---|---|
| `push.title` | צעד קטן ביום |  |
| `push.generic` | יום {day} לאתגר מתחיל. עוד צעד קטן ביום | ברירת המחדל. האמוג'י 🧘‍♀️ נוסף בקוד אחרי הטקסט. |
| `push.perDay` | יום {day} לאתגר מתחיל. עוד צעד קטן ביום | זהה ל־generic (בלי שם ההרגל, לפי אביטל). האמוג'י נוסף בקוד. |
| `push.previewDay` | 5 | היום שמוצג בתצוגה המקדימה במסך התזכורות. |
| `push.liveTitle` | המפגש החי מתחיל בעוד כשעה | תזכורת הלייב (נפרדת מהיומית): ביום 7 וביום 14 בלבד, כשעה לפני המפגש. לשון רבים. |
| `push.liveBody` | הקישור למפגש עם אביטל נפתח עכשיו באפליקציה. נשמח לראות אתכם שם. | מפנה למסך הלייב באפליקציה. בלי טענות בריאות ובלי מחסור מומצא. |

## evening

| מפתח | טקסט | הערות |
|---|---|---|
| `evening.pushTitle` | ערב טוב |  |
| `evening.pushOpen` | אם עוד לא יצא לכם לתרגל היום, יש עוד זמן. ההרגל של מחר: {habit}. |  |
| `evening.pushDone` | ההרגל של מחר: {habit}. לילה טוב. |  |
| `evening.pushLast` | היום האחרון של האתגר עוד כאן, ויש עוד זמן לצעד קטן. לילה טוב. |  |
| `evening.liveTomorrowPractice` | תנועה בסרטון, ובערב לייב של שאלות ומדיטציה עם אביטל |  |
| `evening.whatsappOpen` | ערב טוב {name}, אם עוד לא יצא לכם לתרגל היום, יש עוד זמן. אפילו צעד אחד קטן לפני השינה עושה טוב. ההרגל של מחר: {habit}, ובתרגול: {practice}. לא רוצים תזכורת בוואטסאפ? אפשר לכבות במסך התזכורות באפליקציה. |  |
| `evening.whatsappDone` | ערב טוב {name}, ההרגל של מחר: {habit}, ובתרגול: {practice}. לילה טוב. לא רוצים תזכורת בוואטסאפ? אפשר לכבות במסך התזכורות באפליקציה. |  |
| `evening.whatsappLast` | ערב טוב {name}, היום האחרון של האתגר עוד כאן. אם בא לכם, יש עוד זמן לצעד קטן אחד לפני השינה. לילה טוב. לא רוצים תזכורת בוואטסאפ? אפשר לכבות במסך התזכורות באפליקציה. |  |

## הודעות שהמערכת החיצונית תשלח (טיוטה, לא נשלח)

| מפתח | טקסט | הערות |
|---|---|---|
| `messages.status` | draft, not sent | כל ההודעות כאן הן טיוטה. אין שליחה. |
| `messages.activation.emailSubject` | הקישור שלכם לצעד קטן ביום | קישור חד־פעמי. אחריו בוחרים סיסמה לבד. אין סיסמה בהודעה, ויש בה בקשה לא להעביר את הקישור. |
| `messages.activation.emailBody` | שלום {name},<br><br>כמה טוב שהגעתם לצעד קטן ביום.<br><br>שם המשתמש: {username} (אפשר להיכנס גם עם הטלפון או המייל)<br>לבחירת סיסמה ולכניסה: {link}<br><br>הקישור עובד פעם אחת ולזמן מוגבל. הוא אישי, ולא כדאי להעביר אותו לאף אחד. אם הוא כבר לא בתוקף, אפשר לבקש חדש במסך הכניסה, דרך “שכחתי סיסמה”.<br>האתגר מתחיל ב־[START_DATE].<br><br>אביטל, YOGIT | קישור חד־פעמי. אחריו בוחרים סיסמה לבד. אין סיסמה בהודעה, ויש בה בקשה לא להעביר את הקישור. |
| `messages.forgot.emailSubject` | בחירת סיסמה חדשה לצעד קטן ביום | נשלח רק כשיש חשבון, ורק למייל שנמסר בהרשמה (בלי מייל: לא נשלח כלום). המסך מציג תמיד את אותו אישור, ולכן הוא לא חושף אם יש חשבון. בלי סיסמה בהודעה. |
| `messages.forgot.emailBody` | שלום {name},<br><br>קיבלנו בקשה לבחירת סיסמה חדשה.<br>הקישור: {link}<br><br>הוא עובד פעם אחת ולזמן מוגבל, ולא כדאי להעביר אותו לאף אחד. אם לא ביקשתם, אפשר להתעלם מההודעה, והסיסמה הקיימת תישאר כמו שהיא.<br><br>שם המשתמש שלכם: {username} | נשלח רק כשיש חשבון, ורק למייל שנמסר בהרשמה (בלי מייל: לא נשלח כלום). המסך מציג תמיד את אותו אישור, ולכן הוא לא חושף אם יש חשבון. בלי סיסמה בהודעה. |
| `messages.liveReminder.whatsapp` | שלום {name}, המפגש החי עם אביטל מתחיל היום ב־{liveTime}. הקישור למפגש נפתח עכשיו באפליקציה, במסך הלייב. נתראה שם. לא רוצים תזכורת בוואטסאפ? אפשר לכבות במסך התזכורות באפליקציה. | תבנית 4. נשלחת כשעה לפני הלייב (תג tsaad_live_reminder). בלי קישור סיסמה. ב־GHL לא מוסיפים Wait. |
| `messages.day14.whatsapp` | יום 14, והגעתם לסוף. תודה שהייתם איתנו.<br>אפשר להמשיך בשלוש דרכים:<br>פגישת זום אישית של 45 דקות, 271 ₪: {sessionLink}<br>באנדל של הקורסים “לשחרר את הכיסא” ו“ריסט”, 139 ₪: {bundleLink}<br>ולמי שרוצה להעמיק: מסלול יסודות היוגה, 1,265 ₪: {yesodotLink}<br>ההצעה פתוחה {hours} שעות. | ההודעה הוגדרה במפרט. הנוסח טיוטה. Pit 2026-11-11: valid 48h from the end of the challenge, same window as the day-14 offers; no strikethrough price. |
| `messages.sessionReminder.whatsapp` | תזכורת: ההצעה לפגישת הזום האישית פתוחה עוד 24 שעות.<br>פגישה של 45 דקות, 271 ₪: {sessionLink}<br>באנדל של הקורסים “לשחרר את הכיסא” ו“ריסט”, 139 ₪: {bundleLink} | 24 שעות לפני סוף חלון ההצעה. שורת יסודות לכל המשתתפים, מוצגת בנפרד (החלטת פית, 2026-11-08). |
| `messages.sessionReminder.yesodotLine` | גם המחיר של מסלול יסודות היוגה, 1,265 ₪, תקף עוד 24 שעות: {yesodotLink} | 24 שעות לפני סוף חלון ההצעה. שורת יסודות לכל המשתתפים. Pit 2026-11-11: valid 48h from the end of the challenge, same window as the day-14 offers; no strikethrough price. |

## עמוד נחיתה /tsaad

| מפתח | טקסט | הערות |
|---|---|---|
| `landing.meta.title` | צעד קטן ביום: 14 ימים של הרגל, תנועה ומדיטציה \| YOGIT |  |
| `landing.meta.description` | 14 ימים עם אביטל פלס. כל בוקר הרגל קטן, תרגול תנועה בסרטון ומדיטציה מוקלטת. שני מפגשי לייב. 97 ₪, תשלום אחד. |  |
| `landing.hero.eyebrow` | 14 ימים עם אביטל פלס |  |
| `landing.hero.title` | צעד קטן ביום |  |
| `landing.hero.subtitle` | 14 בקרים. מתחילים מתרגול של 5 דקות. |  |
| `landing.hero.lead` | בכל בוקר הרגל אחד קטן, תרגול בסרטון ממני ומדיטציה קצרה. |  |
| `landing.hero.cta` | אני בפנים |  |
| `landing.hero.ctaTarget` | [MORNING_URL_CHALLENGE_79] | הכפתור לא פעיל כל עוד זה מציין מקום. |
| `landing.hero.ctaDisabledNote` | ההרשמה תיפתח כאן. |  |
| `landing.hero.closed` | ההרשמה למחזור הזה נסגרה |  |
| `landing.hero.closedNext` | לעדכון על המחזור הבא |  |
| `landing.hero.start` | מתחילים ב־[START_DATE] |  |
| `landing.hero.startTba` | תאריך ההתחלה יפורסם בקרוב. | חדש בשלב 10. מוצג כש־START_DATE לא הוגדר, במקום השורה עם [START_DATE]. |
| `landing.hero.closes` | ההרשמה פתוחה עד סוף {closeDate}. |  |
| `landing.hero.haveAccount` | כבר נרשמתם? |  |
| `landing.hero.login` | כניסה |  |
| `landing.price.amount` | 97 |  |
| `landing.price.currency` | ₪ |  |
| `landing.price.note` | תשלום אחד. בלי מנוי. פחות מ־7 ₪ לבוקר. |  |
| `landing.price.after` | אחרי התשלום מגיע למייל קישור אישי לאפליקציה. |  |
| `landing.price.refund` | שיניתם את דעתכם? אפשר לבטל ולקבל את כל הסכום בחזרה עד סוף {day0Date}. |  |
| `landing.pain.heading` | מכירים את זה? |  |
| `landing.pain.quotes.0` | “כבר ניסיתי. זה החזיק שבוע.” |  |
| `landing.pain.quotes.1` | “אין לי חצי שעה ביום ליוגה.” |  |
| `landing.pain.answer` | אז מתחילים קטן: צעד אחד בכל בוקר. מספיק קטן כדי שיקרה גם ביום עמוס. |  |
| `landing.how.lead` | כל יום מורכב מ־3 פעולות קטנות. תוכלו לסמן אחרי שעשיתם אותן. |  |
| `landing.how.daily` | כל יום נפתח ב־{unlockTime}. אם מפעילים תזכורת, מגיעה הודעה בשעה שבחרתם (ברירת המחדל {reminderTime}). |  |
| `landing.how.access` | אחרי התשלום נשלח קישור אישי למייל. דרכו בוחרים סיסמה ונכנסים. |  |
| `landing.includes.heading` | מה מקבלים |  |
| `landing.includes.lead` | יוגה, חיזוק ליבה, תנועה דינמית, כוח וגמישות, מכל עולמות התנועה והכושר. כל בוקר נראה קצת אחרת. |  |
| `landing.includes.items.0` | תרגול ממני בכל בוקר, בשתי גרסאות: קצרה של כ־5 דקות וארוכה של כ־15 דקות |  |
| `landing.includes.items.1` | הרגל אחד קטן לכל יום |  |
| `landing.includes.items.2` | מדיטציה מוקלטת, מ־3 דקות ביום הראשון עד 14 ביום האחרון |  |
| `landing.includes.items.3` | שני מפגשי לייב איתי |  |
| `landing.includes.items.4` | תזכורת בבוקר ותזכורת בערב |  |
| `landing.includes.items.5` | אפליקציה אישית עם שביל של 14 ימים |  |
| `landing.includes.shotAlt` | צילום מסך מאפליקציית האתגר: מסך הבוקר של יום 4, עם השביל של 14 הימים והתרגול של היום |  |
| `landing.lives.heading` | שני מפגשי לייב איתי |  |
| `landing.lives.day0` | מפגש פתיחה | חדש. מציין המקום [LIVE_DAY0_TIME] מוחלף מהקונפיג (LIVE_TIME_DAY0); בלי שעה מוצג live.timeTba. |
| `landing.lives.day7` | אמצע הדרך: שאלות ומדיטציה |  |
| `landing.avital.heading` | אביטל פלס | בעמוד הנחיתה אביטל מדברת בגוף ראשון. |
| `landing.avital.body.0` | אחרי הצבא הייתי מאמנת כושר. ליוגה הגעתי בקטן: עשר דקות ביום מול סרטון, שלושים יום ברצף. | בעמוד הנחיתה אביטל מדברת בגוף ראשון. |
| `landing.avital.body.1` | אחרי שנה של תרגול רציף הגעתי לקורס מורים של שנתיים. היום אני מלמדת כמעט עשור: ויניאסה, אשטנגה ויין. | בעמוד הנחיתה אביטל מדברת בגוף ראשון. |
| `landing.avital.body.2` | YOGIT היא יוגה לאנשים חושבים. בקהילה יש טיפים יומיים, תרגולים מוקלטים ולייבים שבועיים, בלי עלות. לא צריך גמישות ולא ניסיון, רק להגיע. | בעמוד הנחיתה אביטל מדברת בגוף ראשון. |
| `landing.avital.body.3` | בניתי את האתגר כמו שאני מלמדת: צעד קטן, נשימה, ועוד צעד. | בעמוד הנחיתה אביטל מדברת בגוף ראשון. |
| `landing.faq.heading` | שאלות ותשובות | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.0.q` | מה קורה בכל יום? | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.0.a` | בכל בוקר נפתח באפליקציה יום חדש, ב־{unlockTime}. יש בו הרגל אחד קטן, תרגול תנועה בסרטון ממני ומדיטציה מוקלטת, שמתחילה ב־3 דקות ומתארכת בהדרגה, עד 14 דקות ביום האחרון. בבוקר מגיעה תזכורת (ברירת המחדל {reminderTime}), ובערב עוד אחת עם הצצה למחר. | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.1.q` | כמה זמן זה לוקח? | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.1.a` | כל תרגול מגיע בשתי גרסאות: קצרה של כ־5 דקות וארוכה של כ־15 דקות. בוחרים כל בוקר לפי מה שיש לכם באותו יום. המדיטציה מתחילה ב־3 דקות ומתארכת בהדרגה, עד 14 דקות ביום האחרון. | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.2.q` | זה רק יוגה? | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.2.a` | לא. יש יוגה, ויש גם חיזוק ליבה, תנועה דינמית, עבודה על כוח ועל גמישות. כל יום נראה קצת אחרת. | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.3.q` | אין לי ניסיון ואין לי גמישות. זה בשבילי? | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.3.a` | כן. לא צריך ניסיון, כושר או גמישות. האתגר בנוי בשביל להתחיל מאפס, והגרסה הקצרה היא דרך טובה להתחיל בה. | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.4.q` | מה צריך כדי לתרגל? | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.4.a` | מזרן תרגול, טלפון או מחשב, קצת מקום בבית ובגדים נוחים. | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.5.q` | ואם יום אחד לא הולך? | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.5.a` | זה קורה. הסרטונים של ימים קודמים נשארים פתוחים לצפייה, ואת אתמול אפשר לסמן עד חצות. ממשיכים מהיום שבו אתם נמצאים. | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.6.q` | איך עובדים מפגשי הלייב? | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.6.a` | שני מפגשים חיים איתי: מפגש פתיחה בערב שלפני היום הראשון, ובאמצע הדרך, ביום 7 בערב, מפגש של שאלות ומדיטציה משותפת. התנועה של יום 7 מחכה בסרטון כמו בכל יום. הקישור נפתח באפליקציה ביום המפגש. מי שלא מצליחים להגיע יקבלו את ההקלטה. | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.7.q` | איך נכנסים, ובאיזה מכשיר? | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.7.a` | אחרי התשלום נשלח קישור אישי למייל, ודרכו בוחרים סיסמה. האפליקציה עובדת בדפדפן בכל טלפון ומחשב, בלי הורדה מחנות. בטלפון מוסיפים אותה למסך הבית, ומשם היא נפתחת כמו כל אפליקציה. | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.8.q` | עד מתי אפשר להירשם? | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.8.a` | עד סוף היום השלישי של האתגר. | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.9.q` | ומה אחרי 14 הימים? | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.9.a` | ביום האחרון בוחרים את ההרגלים שממשיכים איתם, עם תרגול ומדיטציה מסכמים. למי שירצו להמשיך איתי, מחכות באפליקציה כמה דרכים לעשות את זה. | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.10.q` | ואם אני משנה את דעתי? | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.10.a` | אפשר לבטל ולקבל את כל הסכום בחזרה עד סוף יום מפגש הפתיחה, עד חצות. כותבים ל־info@yogit-yoga.co.il עם השם והטלפון שמסרתם בהרשמה, וההחזר חוזר לאמצעי התשלום. אחרי המועד הזה, ביטול לפי חוק הגנת הצרכן. | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.11.q` | יש לי מצב רפואי, הריון או פציעה | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.faq.items.11.a` | כדאי להתייעץ איתי וגם עם רופא לפני שמתחילים. בכל תרגול מקשיבים לגוף: מה שלא מרגיש נכון, מדלגים עליו או בוחרים בגרסה הקצרה. | כל התשובות נגזרות מההחלטות. אין בהן טענות חדשות. |
| `landing.close.heading` | מתחילים ב־[START_DATE] |  |
| `landing.close.headingTba` | מתחילים בקרוב | חדש בשלב 10. מוצג כש־START_DATE לא הוגדר. |
| `landing.close.body` | 14 בקרים, וצעד קטן בכל אחד מהם. אני מחכה לכם. |  |
| `landing.close.cta` | אני בפנים |  |
| `landing.quotes.hero.text` | היה בדיוק מה שהייתי צריכה כדי להיכנס ברוגע לשבת, תודה אביטל |  |
| `landing.quotes.hero.by` | שלי |  |
| `landing.quotes.hero.context` | מקבוצת הוואטסאפ של הקהילה |  |
| `landing.quotes.avital.text` | אביטל את מיוחדת, תודה על ההוראה המקסימה |  |
| `landing.quotes.avital.by` | הודיה |  |
| `landing.quotes.avital.context` | מקבוצת הוואטסאפ של הקהילה |  |
| `landing.quotes.close.text` | תרגול נהדר כמו תמיד! תודה רבה אביטל |  |
| `landing.quotes.close.by` | קתרין |  |
| `landing.quotes.close.context` | הקבוצה באבן יהודה |  |
| `landing.floating` | להרשמה לאתגר, 97 ₪ |  |
| `landing.pixel.region` | הודעה על מדידת פרסום |  |
| `landing.pixel.notice` | הדף הזה משתמש בכלי מדידה {tools}, כדי למדוד ולשפר את הדף ואת הפרסום שלנו. |  |
| `landing.pixel.optin` | אפשר להפעיל בדף הזה כלי מדידה {tools}, כדי שנוכל למדוד ולשפר את הדף ואת הפרסום שלנו? |  |
| `landing.pixel.tools.meta` | של מטא (פייסבוק ואינסטגרם) |  |
| `landing.pixel.tools.clarity` | של Microsoft Clarity |  |
| `landing.pixel.tools.join` |  ו |  |
| `landing.pixel.more` | פרטים במדיניות הפרטיות |  |
| `landing.pixel.accept` | אישור |  |
| `landing.pixel.decline` | לא, תודה |  |
| `landing.social.heading` | להמשיך להכיר |  |
| `landing.social.linktree` | כל הקישורים של YOGIT |  |
| `landing.social.media` | אביטל בתקשורת |  |
| `landing.social.community` | הקהילה שלנו |  |
| `landing.footer.nav` | מידע משפטי וכניסה | חדש בשלב 10: תחתית הדף הציבורי. |
| `landing.footer.accessibility` | הצהרת נגישות | חדש בשלב 10: תחתית הדף הציבורי. |
| `landing.footer.privacy` | מדיניות פרטיות | חדש בשלב 10: תחתית הדף הציבורי. |
| `landing.footer.terms` | תנאי שימוש | חדש בשלב 10: תחתית הדף הציבורי. |
| `landing.footer.login` | כניסה למשתתפים | חדש בשלב 10: תחתית הדף הציבורי. |
| `landing.footer.copyright` | YOGIT, אביטל פלס | חדש בשלב 10: תחתית הדף הציבורי. |

## הצעת יום 14 ויסודות היוגה

| מפתח | טקסט | הערות |
|---|---|---|
| `offer.notYet.heading` | ההצעה תופיע כאן ביום 14 |  |
| `offer.notYet.body` | ביום 14, היום האחרון, נפתחות כאן אפשרויות להמשך. |  |
| `offer.day14.heading` | ההמשך אחרי 14 הימים |  |
| `offer.day14.lead` | שלוש אפשרויות. אפשר לבחור אחת, או לא לבחור. |  |
| `offer.day14.window` | ההצעה פתוחה עד {deadline}. | hours ו־deadline מהקונפיג בצד השרת. בלי ספירה לאחור. |
| `offer.day14.session.title` | פגישת זום אישית |  |
| `offer.day14.session.detail` | 45 דקות עם אביטל. שיחה אישית והכוונה להמשך. |  |
| `offer.day14.session.price` | 271 ₪ |  |
| `offer.day14.session.scope` | המחיר הזה תקף לכל משתתפי האתגר. |  |
| `offer.day14.session.spots` | {spots} מקומות. | spots מהקונפיג. מוצג רק אם יש מגבלה אמיתית, ראו שאלה 1. |
| `offer.day14.session.cta` | לקביעת הפגישה |  |
| `offer.day14.session.ctaTarget` | [MORNING_URL_SESSION_271] |  |
| `offer.day14.session.utm` | [UTM_SESSION] |  |
| `offer.day14.bundle.title` | באנדל שני קורסים | קישור הבאנדל עם UTM של וואטסאפ או אינסטגרם מהקונפיג. |
| `offer.day14.bundle.detail` | הקורסים “לשחרר את הכיסא” ו“ריסט”. | לפי פית: הקורסים “לשחרר את הכיסא” ו“ריסט”. |
| `offer.day14.bundle.price` | 139 ₪ | קישור הבאנדל עם UTM של וואטסאפ או אינסטגרם מהקונפיג. |
| `offer.day14.bundle.cta` | לפרטים ולהזמנה | קישור הבאנדל עם UTM של וואטסאפ או אינסטגרם מהקונפיג. |
| `offer.day14.bundle.ctaTarget` | [MORNING_URL_BUNDLE_139] | חדש בשלב 10. מציין מקום; הכפתור לא פעיל עד שמוגדר MORNING_URL_BUNDLE_139. |
| `offer.day14.bundle.utm` | [UTM_BUNDLE] | חדש בשלב 10. ערך utm_campaign מהקונפיג (OFFER_UTM_BUNDLE). |
| `offer.day14.disabled` | הכפתור יהיה פעיל כשהקישור יהיה מוכן. |  |
| `offer.day14.expired` | ההצעה הסתיימה. |  |
| `offer.yesodot.heading` | יסודות היוגה | פתוח לכל המשתתפים (החלטת פית, 2026-11-08). האתגר מוביל ליסודות. |
| `offer.yesodot.lead` | מסלול ההמשך, פתוח לכל משתתפי האתגר. | פתוח לכל המשתתפים (החלטת פית, 2026-11-08). האתגר מוביל ליסודות. |
| `offer.yesodot.price` | 1,265 ₪ | פתוח לכל המשתתפים (החלטת פית, 2026-11-08). האתגר מוביל ליסודות. |
| `offer.yesodot.priceNote` | מחיר למשתתפי האתגר. | פתוח לכל המשתתפים (החלטת פית, 2026-11-08). האתגר מוביל ליסודות. |
| `offer.yesodot.expiry` | המחיר הזה תקף עד {until}. | Pit 2026-11-11: valid 48h from the end of the challenge, same window as the day-14 offers; no strikethrough price. {until} הוא מועד סוף חלון יום 14. |
| `offer.yesodot.cta` | להרשמה ליסודות היוגה | פתוח לכל המשתתפים (החלטת פית, 2026-11-08). האתגר מוביל ליסודות. |
| `offer.yesodot.ctaTarget` | [MORNING_URL_YESODOT_1265] | פתוח לכל המשתתפים (החלטת פית, 2026-11-08). האתגר מוביל ליסודות. |
| `offer.yesodot.utm` | [UTM_YESODOT] | פתוח לכל המשתתפים (החלטת פית, 2026-11-08). האתגר מוביל ליסודות. |
| `offer.yesodot.emailTiming` | [YESODOT_EMAIL_TIMING] | מועד יציאת שני המיילים עוד פתוח. ראו שאלה 3. |
| `offer.yesodot.expiryTba` | תוקף המחיר יפורסם בקרוב. | חדש בשלב 10. מוצג כשאי אפשר לחשב את חלון יום 14 (חסר START_DATE או LIVE_TIME_DAY14), במקום expiry. |
| `offer.yesodot.expired` | המחיר הזה כבר לא תקף. | חדש בשלב 10. אחרי תום התוקף: בלי כפתור. |
| `offer.yesodot.more` | למחיר ולהרשמה ליסודות היוגה | חדש בשלב 10. כפתור בתקציר שבמסך ההצעות, מוביל ל־/yesodot. |
| `offer.yesodot.disabled` | הכפתור יהיה פעיל כשהקישור יהיה מוכן. | חדש בשלב 10 (כפל של offer.day14.disabled, למסך הנפרד). |
| `offer.entry.cta` | לצפייה בהצעות | חדש בשלב 10. אריח קטן במסך היום ביום 14 ואחריו. |

## החשבון ומחיקת חשבון (חדש בשלב 10)

| מפתח | טקסט | הערות |
|---|---|---|
| `account.title` | החשבון שלי | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.footerLink` | החשבון שלי | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.legalLink` | פרטיות ונגישות | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.details.heading` | פרטי החשבון | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.details.username` | שם משתמש | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.details.displayName` | שם | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.intro.heading` | סרטון ההסבר | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.intro.lead` | איך משתמשים באפליקציה, בפחות מ־3 דקות. | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.intro.link` | לצפייה בסרטון ההסבר | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.logout.heading` | יציאה | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.logout.lead` | היציאה מנתקת את ההתחברות במכשיר הזה. אפשר להיכנס שוב בכל זמן. | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.legal.heading` | פרטיות ונגישות | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.legal.privacy` | מדיניות פרטיות | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.legal.accessibility` | הצהרת נגישות | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.legal.terms` | תנאי שימוש | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.delete.heading` | מחיקת חשבון | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.delete.lead` | אפשר למחוק את החשבון בכל זמן. המחיקה סופית ואי אפשר לשחזר אותה. | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.delete.whatHeading` | מה נמחק | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.delete.whatItems.0` | שם המשתמש, השם, האימייל והטלפון שנשמרו באפליקציה. | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.delete.whatItems.1` | הסימונים וההתקדמות באתגר. | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.delete.whatItems.2` | ההתחברויות והתראות הטלפון. | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.delete.remains` | פרטי הקשר נשמרים גם במערכת ההרשמה של YOGIT, מחוץ לאפליקציה. מחיקה משם נעשית בפנייה אל YOGIT. | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.delete.passwordLabel` | סיסמה | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.delete.passwordHint` | כדי למחוק צריך להקליד את הסיסמה של החשבון. | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.delete.submit` | מחיקת החשבון | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.delete.busy` | מוחקים… | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.delete.errors.required` | צריך להקליד את הסיסמה. | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.delete.errors.invalid` | הסיסמה לא נכונה. אפשר לנסות שוב. | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.delete.errors.tooMany` | יותר מדי ניסיונות. אפשר לנסות שוב בעוד כמה דקות. | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.delete.errors.generic` | משהו לא עבד, והחשבון לא נמחק. אפשר לנסות שוב. | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.deleted.title` | החשבון נמחק | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.deleted.body` | כל מה שנשמר באפליקציה נמחק, וההתחברות הסתיימה. | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.deleted.outside` | פרטי הקשר נשמרים גם במערכת ההרשמה של YOGIT, מחוץ לאפליקציה. מחיקה משם נעשית בפנייה אל YOGIT. | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.deleted.toLanding` | לדף האתגר | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |
| `account.deleted.toPrivacy` | מדיניות פרטיות | חדש בשלב 10. נוסח מחיקת החשבון: מה נמחק ומה נשאר מחוץ לאפליקציה (במערכת ההרשמה); דורש אישור הבעלים ובדיקה משפטית. |

## דפים משפטיים: מילות ממשק (חדש בשלב 10)

| מפתח | טקסט | הערות |
|---|---|---|
| `legal.indexTitle` | מידע משפטי |  |
| `legal.indexLead` | הצהרת הנגישות, מדיניות הפרטיות ותנאי השימוש של האפליקציה. |  |
| `legal.updated` | עודכן לאחרונה: {date} |  |
| `legal.toc` | בדף הזה |  |
| `legal.back` | חזרה למידע המשפטי |  |
| `legal.contactLabel` | ליצירת קשר |  |
| `legal.contactTba` | פרטי הקשר ייוספו כאן בקרוב. | חדש בשלב 10. מוצג כשפרט הקשר לא הוגדר בקונפיג, במקום [ACCESSIBILITY_CONTACT], [PRIVACY_CONTACT] או [SUPPORT_CONTACT]. |
| `legal.home` | לדף האתגר |  |

## נגישות: תוויות, טקסט לקורא מסך, הודעות חיות

| מפתח | טקסט | הערות |
|---|---|---|
| `a11y.refreshed` | המסך התעדכן. |  |
| `a11y.strip.region` | השביל של 14 הימים |  |
| `a11y.strip.counted` | יום {day}, {counted} ימים של תרגול |  |
| `a11y.strip.oneCounted` | יום {day}, יום אחד של תרגול |  |
| `a11y.strip.noDay` | {days} |  |
| `a11y.skipLink` | דילוג לתוכן |  |
| `a11y.mainNav` | ניווט ראשי |  |
| `a11y.logo` | YOGIT |  |
| `a11y.logoHome` | YOGIT, למסך היום |  |
| `a11y.pauseMotion` | עצירת אנימציה |  |
| `a11y.ring` | {days} |  |
| `a11y.cup.empty` | הכוס של היום, ריקה | טקסט חלופי לאיור הכוס. |
| `a11y.cup.one` | הכוס של היום, חצי מלאה | טקסט חלופי לאיור הכוס. |
| `a11y.cup.two` | הכוס של היום, שלושה רבעים | טקסט חלופי לאיור הכוס. |
| `a11y.cup.three` | הכוס של היום, מלאה | טקסט חלופי לאיור הכוס. |
| `a11y.action.name` | {type}, {title} | השם הנגיש של כפתור פעולה. המצב מגיע מ־aria-pressed. |
| `a11y.action.pressedHint` | סומן |  |
| `a11y.habits.group` | ההרגלים שלי, יום {n} |  |
| `a11y.habits.list` | ההרגלים של יום {n} |  |
| `a11y.video.play` | הפעלת סרטון יום {n} |  |
| `a11y.video.frameTitle` | סרטון התרגול של יום {n} |  |
| `a11y.video.frameTitleShort` | סרטון התרגול הקצר של יום {n} |  |
| `a11y.video.frameTitleMeditation` | סרטון המדיטציה של יום {n} |  |
| `a11y.video.frameTitleLive` | הקלטת הלייב של יום {n} |  |
| `a11y.video.playMeditation` | הפעלת סרטון המדיטציה של יום {n} |  |
| `a11y.audio.player` | הקלטת המדיטציה של יום {n} |  |
| `a11y.path.summary` | 14 ימים, {days}. מפגש לייב ביום 7 |  |
| `a11y.path.stone` | יום {n}, {state} |  |
| `a11y.path.stoneLive` | יום {n}, לייב, {state} |  |
| `a11y.path.stoneOpening` | יום 0, מפגש ההיכרות |  |
| `a11y.locked.time` | נפתח מחר בבוקר ב־{unlockTime} |  |
| `a11y.live.addToCalendar7` | הוספה ליומן: המפגש ביום 7 | הטקסט הגלוי “הוספה ליומן” נמצא בתחילת השם הנגיש (WCAG 2.5.3). |
| `a11y.live.join7` | הצטרפות למפגש של יום 7 |  |
| `a11y.live.addToCalendar0` | הוספה ליומן: מפגש הפתיחה |  |
| `a11y.live.join0` | הצטרפות למפגש הפתיחה |  |
| `a11y.live.joinDisabled` | ההצטרפות עוד לא זמינה. הקישור ייפתח שעה לפני המפגש. |  |
| `a11y.live.joinOpened` | הקישור למפגש פתוח |  |
| `a11y.live.attended` | סימון: הייתי במפגש |  |
| `a11y.reminders.switchName` | התראה בטלפון |  |
| `a11y.reminders.switchOn` | פעילה |  |
| `a11y.reminders.switchOff` | כבויה |  |
| `a11y.reminders.preview` | דוגמה להתראה: {text} |  |
| `a11y.reminders.statusOn` | ההתראות פעילות |  |
| `a11y.reminders.statusBlocked` | ההתראות חסומות בהגדרות הטלפון |  |
| `a11y.install.later` | להתקין אחר כך |  |
| `a11y.install.stepList` | שלבי ההוספה למסך הבית |  |
| `a11y.forms.showPassword` | הצגת הסיסמה |  |
| `a11y.forms.showConfirmPassword` | הצגת אימות הסיסמה | לכפתור ההצגה של שדה האימות, כדי ששני הכפתורים לא יישמעו אותו דבר. |
| `a11y.forms.requirementsList` | דרישות לסיסמה |  |
| `a11y.forms.requirementDone` | , בוצע | טקסט מוסתר מהעין, נקרא בקורא מסך. |
| `a11y.forms.requirementPending` | , עוד לא |  |
| `a11y.forms.required` | שדה חובה |  |
| `a11y.forms.errorSummary` | הטופס לא נשלח. יש לתקן שדה אחד או יותר. |  |
| `a11y.forms.loginTitle` | פרטי כניסה |  |
| `a11y.toast.region` | הודעות |  |
| `a11y.toast.undo` | ביטול הסימון האחרון |  |
| `a11y.landing.cta` | אני בפנים, להרשמה לאתגר | aria-label לכפתור “אני בפנים”. הטקסט הגלוי בתחילתו. |
| `a11y.offer.sessionCta` | לקביעת פגישת הזום האישית | aria-label לכפתורי ההצעה, כשהטקסט הגלוי לא ברור מחוץ להקשר. |
| `a11y.offer.bundleCta` | לפרטים ולהזמנה של הבאנדל | aria-label לכפתורי ההצעה, כשהטקסט הגלוי לא ברור מחוץ להקשר. |

## דפים משפטיים (DRAFT: טיוטה, ממתינה לבדיקה משפטית)

הנוסחים נמצאים ב־`src/content/legal.he.ts`. אין הערת טיוטה גלויה למשתמשים. כל סעיף ממופה ב־`docs/LEGAL_REVIEW.md`.

| מפתח | טקסט |
|---|---|
| `legal.accessibility.title` | הצהרת נגישות |
| `legal.accessibility.metaDescription` | הצהרת הנגישות של האפליקציה צעד קטן ביום: מה הונגש, מגבלות ידועות ודרכי פנייה. |
| `legal.accessibility.lead` | YOGIT ואביטל פלס רוצות שכל אחד ואחת יוכלו להשתמש באפליקציה ובעמודי האתגר, בנוחות ובעצמאות. |
| `legal.accessibility.sections.0.id` | a-standard |
| `legal.accessibility.sections.0.heading` | התקן והדין |
| `legal.accessibility.sections.0.body.0` | האפליקציה ועמודי האתגר נבנים בהתאם לחוק שוויון זכויות לאנשים עם מוגבלות, התשנ״ח־1998, ולתקנות שוויון זכויות לאנשים עם מוגבלות (התאמות נגישות לשירות), התשע״ג־2013. |
| `legal.accessibility.sections.0.body.1` | היעד הוא עמידה בתקן הישראלי ת״י 5568, שמבוסס על הנחיות WCAG 2.0 ברמה AA, ובפועל בנינו לפי WCAG 2.1 ברמה AA. |
| `legal.accessibility.sections.1.id` | a-done |
| `legal.accessibility.sections.1.heading` | מה הונגש |
| `legal.accessibility.sections.1.body.0` | נבדקו ותוקנו, בין היתר, הדברים האלה: |
| `legal.accessibility.sections.1.body.1.list.0` | מבנה: כותרות לפי סדר, אזורי עמוד (ראש, תוכן, ניווט ותחתית) וקישור ״דילוג לתוכן״ בתחילת כל עמוד. |
| `legal.accessibility.sections.1.body.1.list.1` | מקלדת: אפשר להגיע לכל פקד ולהפעיל אותו במקלדת, בסדר הגיוני, עם סימון מיקוד ברור. |
| `legal.accessibility.sections.1.body.1.list.2` | גודל פקדים: אזורי לחיצה של לפחות 44 על 44 פיקסלים. |
| `legal.accessibility.sections.1.body.1.list.3` | צבעים: ניגודיות לפי התקן. מידע לא מועבר בצבע בלבד: למצב של כוס, אבן או פעולה יש גם טקסט, צורה או סימון. |
| `legal.accessibility.sections.1.body.1.list.4` | התאמה למסך: הגדלת טקסט עד 200 אחוזים ותצוגה במסך צר (320 פיקסלים) בלי גלילה לצדדים. |
| `legal.accessibility.sections.1.body.1.list.5` | טפסים: כל שדה עם תווית גלויה, הודעות שגיאה בטקסט ליד השדה, ומעבר המיקוד לשגיאה הראשונה. |
| `legal.accessibility.sections.1.body.1.list.6` | קורא מסך: תוויות לאיורים ולפקדים, והודעות סטטוס (למשל ״נשמר״) שנשמעות בלי להזיז את המיקוד. |
| `legal.accessibility.sections.1.body.1.list.7` | תנועה: כפתור ״עצירת אנימציה״ בכל מסך עם תנועה, והתחשבות בהעדפת המערכת להפחתת תנועה. |
| `legal.accessibility.sections.1.body.1.list.8` | שפה וכיוון: עברית, מימין לשמאל, עם סימון שפה נכון בקוד. |
| `legal.accessibility.sections.1.body.1.list.9` | סרטונים: בסרטוני התרגול ובסרטון ההסבר יש כתוביות בעברית שצרובות בסרטון. לסרטון ההסבר יש גם תמליל מלא מתחת לנגן. |
| `legal.accessibility.sections.1.body.1.list.10` | הקלטות המדיטציה: לכל הקלטה יש תמליל מלא, שנפתח בלחיצה על ״תמליל ההקלטה״ מתחת לנגן. |
| `legal.accessibility.sections.2.id` | a-method |
| `legal.accessibility.sections.2.heading` | איך נבדקה הנגישות |
| `legal.accessibility.sections.2.body.0` | הבדיקות כוללות בדיקה אוטומטית של כל מסך ומצב בכלי axe, ובדיקה ידנית של ניווט במקלדת, הגדלה ותצוגה בנייד. |
| `legal.accessibility.sections.2.body.1` | עד כה לא נערכה בדיקה של גורם חיצוני מוסמך, ולא נערכו בדיקות מקיפות עם כל סוגי הטכנולוגיות המסייעות. |
| `legal.accessibility.sections.3.id` | a-limits |
| `legal.accessibility.sections.3.heading` | מגבלות ידועות |
| `legal.accessibility.sections.3.body.0` | יש דברים שעוד לא הושלמו, ואנחנו מציינות אותם בגלוי: |
| `legal.accessibility.sections.3.body.1.list.0` | נגן הסרטונים מסופק על ידי שירות חיצוני. ייתכן שחלק מהפקדים שבתוכו לא נגישים במלואם, והם לא בשליטתנו המלאה. |
| `legal.accessibility.sections.3.body.1.list.1` | מפגשי הלייב מתקיימים בשירות שיחות וידאו חיצוני, והתשלום מתבצע בדף תשלום חיצוני. הנגישות שם היא באחריות השירותים האלה. |
| `legal.accessibility.sections.3.body.1.list.2` | התראות בטלפון תלויות בהגדרות המכשיר והדפדפן ובתמיכה שלהם. |
| `legal.accessibility.sections.4.id` | a-date |
| `legal.accessibility.sections.4.heading` | תאריך הבדיקה האחרון |
| `legal.accessibility.sections.4.body.0` | הנגישות נבדקה לאחרונה בתאריך {accessibilityDate}. ההצהרה תתעדכן כשייעשו שינויים. |
| `legal.accessibility.sections.5.id` | a-contact |
| `legal.accessibility.sections.5.heading` | נתקלתם בקושי? אפשר לפנות |
| `legal.accessibility.sections.5.body.0` | אם משהו לא נגיש, אם יש הצעה לשיפור, או אם צריך את התוכן בדרך אחרת, אפשר לפנות אל רכזת הנגישות, אביטל פלס: בטלפון 050-5776638, או במייל [ACCESSIBILITY_CONTACT]. |
| `legal.accessibility.sections.5.body.1` | כדי לטפל מהר, כדאי לציין באיזה עמוד זה קרה, באיזה מכשיר ודפדפן, ואם משתמשים בטכנולוגיה מסייעת. |
| `legal.privacy.title` | מדיניות פרטיות |
| `legal.privacy.metaDescription` | מדיניות הפרטיות של האפליקציה צעד קטן ביום: איזה מידע נשמר, למה, אצל מי, לכמה זמן ואיך אפשר למחוק. |
| `legal.privacy.lead` | כאן מוסבר איזה מידע האפליקציה שומרת, בשביל מה, לכמה זמן, ומה אפשר לעשות איתו. המדיניות כתובה לפי חוק הגנת הפרטיות, התשמ״א־1981, כולל תיקון 13. |
| `legal.privacy.sections.0.id` | p-who |
| `legal.privacy.sections.0.heading` | מי אחראית על המידע |
| `legal.privacy.sections.0.body.0` | האפליקציה ״צעד קטן ביום״ מופעלת על ידי איתן פלס, עוסק מס׳ 021665773, בשם המסחרי YOGIT (להלן: YOGIT), ההדרים 131, אבן יהודה, טלפון 054-8000195. YOGIT מחזיקה את המידע שנאסף באפליקציה ואחראית לו. |
| `legal.privacy.sections.0.body.1` | לשאלות ולבקשות בנושא פרטיות: [PRIVACY_CONTACT]. |
| `legal.privacy.sections.1.id` | p-data |
| `legal.privacy.sections.1.heading` | איזה מידע נשמר |
| `legal.privacy.sections.1.body.0` | האפליקציה שומרת רק את מה שנחוץ להפעלת האתגר: |
| `legal.privacy.sections.1.body.1.list.0` | פרטי חשבון: שם משתמש, שם להצגה, אימייל ו/או טלפון (כפי שנמסרו בהרשמה), מזהה איש הקשר שלכם במערכת ההרשמה של YOGIT, ומועדי יצירת החשבון והפעלתו. |
| `legal.privacy.sections.1.body.1.list.1` | סיסמה: נשמרת רק בצורה מוצפנת חד־כיוונית (argon2id). אף אחד לא יכול לקרוא אותה, גם לא אנחנו. |
| `legal.privacy.sections.1.body.1.list.2` | התחברות: סימן התחברות אקראי (נשמר רק כגיבוב), מועד היצירה, התפוגה והפעילות האחרונה. |
| `legal.privacy.sections.1.body.1.list.3` | קישורי הפעלה ואיפוס סיסמה: נשמר רק גיבוב של הקישור, סוגו ותוקפו. |
| `legal.privacy.sections.1.body.1.list.4` | התקדמות באתגר: אילו פעולות סומנו (הרגל, תנועה, מדיטציה, לייב), באיזה יום ובאיזו שעה. |
| `legal.privacy.sections.1.body.1.list.5` | הצהרת בריאות (שלב חובה לפני הכניסה לאתגר): שסימנתם את ההצהרה, גרסת הנוסח ומועד האישור. לא נשמרים אבחנות, תרופות או כל פרט רפואי אחר. רק בעלי האפליקציה יכולים לראות את הנתון, והוא משמש רק כדי לתעד שההצהרה אושרה. |
| `legal.privacy.sections.1.body.1.list.6` | שאלון משוב בסוף האתגר (לא חובה): התשובות שבחרתם ומה שכתבתם בחופשיות, והסכמתכם לשתף ציטוט, אם סימנתם. הציטוט משותף רק בהסכמתכם, ועם השם הפרטי בלבד. התשובות נשמרות עד מחיקת החשבון, ואפשר לערוך אותן. |
| `legal.privacy.sections.1.body.1.list.7` | התראות בטלפון (רק למי שהפעילו): כתובת המנוי של הדפדפן והמפתחות הנדרשים לשליחה אליו, ויומן תזכורות עם התאריך והסטטוס. |
| `legal.privacy.sections.1.body.1.list.8` | שעת התזכורת היומית שבחרתם (ברירת המחדל {reminderTime}), אחת להתראה ולוואטסאפ. אפשר לשנות בדף ״תזכורות״. |
| `legal.privacy.sections.1.body.1.list.9` | אבטחה והגבלת קצב: ניסיונות כניסה כושלים ופעולות רגישות נרשמים כגיבוב של המזהה ושל כתובת ה־IP, בלי הערכים עצמם. |
| `legal.privacy.sections.1.body.1.list.10` | ספירות שימוש מצטברות, בלי קשר לאדם מסוים: כמה לחיצות נרשמו על כפתורי ההצעות (לפי הצעה ולפי יום). מספרים כלליים על האתגר (כמה נרשמו, הפעילו חשבון וסימנו בכל יום) נגזרים מהמידע שלמעלה, ומוצגים לבעלי האפליקציה רק כסיכום, בלי שמות. |
| `legal.privacy.sections.1.body.1.list.11` | נתונים טכניים של שירות האירוח: כתובת IP וכותרות בקשה, ביומני הפעלה זמניים. |
| `legal.privacy.sections.2.id` | p-not |
| `legal.privacy.sections.2.heading` | מה האפליקציה לא עושה |
| `legal.privacy.sections.2.body.0.list.0` | היא לא מבקשת ולא שומרת פרטים רפואיים, כמו אבחנות, תרופות או תיאור של מצב בריאותי. מהצהרת הבריאות נשמר רק מה שמתואר למעלה. |
| `legal.privacy.sections.2.body.0.list.1` | מסכי האפליקציה (אחרי ההתחברות) לא כוללים פרסומות, כלי ניתוח התנהגות או מעקב של צד שלישי. החריג היחיד הוא דף המכירה הציבורי, ראו ״כלי מדידה בדף המכירה״. |
| `legal.privacy.sections.2.body.0.list.2` | היא לא שומרת פרטי תשלום. התשלום מתבצע מחוץ לאפליקציה. |
| `legal.privacy.sections.3.id` | p-purpose |
| `legal.privacy.sections.3.heading` | למה משתמשים במידע |
| `legal.privacy.sections.3.body.0.list.0` | לפתוח חשבון, להתחבר ולהציג את התוכן ואת ההתקדמות באתגר. |
| `legal.privacy.sections.3.body.0.list.1` | לתעד שאישרתם את הצהרת הבריאות לפני שמתחילים לתרגל. |
| `legal.privacy.sections.3.body.0.list.2` | לשלוח קישור הפעלה או איפוס סיסמה באימייל. |
| `legal.privacy.sections.3.body.0.list.3` | לשלוח תזכורות: תזכורת בוקר בשעה שבחרתם, תזכורת כשעה לפני כל מפגש לייב, ותזכורת ערב עם ההרגל של מחר (בוואטסאפ ובאימייל). התראה בטלפון רק למי שהפעילו אותה, ותזכורות בוואטסאפ ובאימייל למי שלא כיבו אותן. |
| `legal.privacy.sections.3.body.0.list.4` | בסוף האתגר (ביום 14) לשלוח הודעה עם הצעות להמשך. זו הודעה שיווקית: אפשר לבקש בכל זמן להפסיק לקבל הודעות כאלה, בפנייה אל [PRIVACY_CONTACT] או בכיבוי ״תזכורת בוואטסאפ״ בדף ״תזכורות״. |
| `legal.privacy.sections.3.body.0.list.5` | לשמור על אבטחת האפליקציה ולמנוע ניצול לרעה. |
| `legal.privacy.sections.3.body.0.list.6` | לעמוד בחובות לפי דין. |
| `legal.privacy.sections.3.body.1` | מסירת הפרטים אינה חובה על פי דין, אבל בלי פרטי קשר ושם משתמש אי אפשר לפתוח חשבון ולהשתמש באפליקציה. |
| `legal.privacy.sections.4.id` | p-processors |
| `legal.privacy.sections.4.heading` | מי עוד מטפל במידע |
| `legal.privacy.sections.4.body.0` | כדי להפעיל את האפליקציה אנחנו משתמשות בשירותים של חברות אחרות. הן מטפלות במידע רק בשבילנו ולפי ההסכמים איתן: |
| `legal.privacy.sections.4.body.1.list.0` | Vercel: אירוח האפליקציה ויומני הפעלה זמניים. |
| `legal.privacy.sections.4.body.1.list.1` | Neon: מסד הנתונים שבו נשמר המידע. המסד ממוקם בפרנקפורט, גרמניה (אזור aws-eu-central-1). |
| `legal.privacy.sections.4.body.1.list.2` | Bunny: הזרמת סרטוני התרגול. בזמן צפייה, השירות מקבל כתובת IP ונתונים טכניים של הצפייה. |
| `legal.privacy.sections.4.body.1.list.3` | GoHighLevel: מערכת ההרשמה, הדיוור וניהול הקשרים של YOGIT. ממנה מגיעים פרטי ההרשמה, ודרכה נשלחים באימייל קישורי הפעלה ואיפוס סיסמה, ובוואטסאפ ובאימייל נשלחות התזכורות והודעת ההצעות של יום 14. לשם כך האפליקציה כותבת באיש הקשר שלכם ב־GoHighLevel קישור אישי קצר־תוקף, את ההרגל והתרגול של מחר (לתזכורת הערב) ותג. היא אינה שולחת לשם את ההתקדמות שלכם באתגר. |
| `legal.privacy.sections.4.body.1.list.4` | WhatsApp: קבוצת הוואטסאפ של המשתתפים (למי שבוחרים להצטרף אליה). בקבוצה, מספר הטלפון והשם שלכם בוואטסאפ גלויים לכל חברי הקבוצה. ההצטרפות היא בחירה שלכם, ואפשר לצאת ממנה בכל זמן. |
| `legal.privacy.sections.4.body.1.list.5` | שירותי התראות של הדפדפן (לפי הדפדפן והמכשיר: Google, Apple, Mozilla או Microsoft): מקבלים את כתובת המנוי ואת תוכן ההתראה, רק למי שהפעילו התראות. |
| `legal.privacy.sections.4.body.2` | התשלום מתבצע בדף תשלום חיצוני (Morning) ומפגשי הלייב מתקיימים בשירות שיחות וידאו חיצוני. השירותים האלה מטפלים במידע לפי המדיניות שלהם. |
| `legal.privacy.sections.4.body.3` | איננו מוכרות מידע אישי. ההתקדמות באפליקציה לא מועברת לצורך פרסום, ופרטי החשבון לא מועברים לפרסום מלבד הודעת הרכישה למטא, בגיבוב, כמתואר בסעיף הבא. |
| `legal.privacy.sections.5.id` | p-pixel |
| `legal.privacy.sections.5.heading` | כלי מדידה בדף המכירה: מטא ו־Microsoft Clarity |
| `legal.privacy.sections.5.body.0` | בדף המכירה הציבורי (/tsaad) בלבד, ולא במסכי האפליקציה, עשוי לפעול הפיקסל של Meta Platforms (פייסבוק ואינסטגרם). הוא עוזר לנו למדוד את הפרסום: כמה אנשים הגיעו לדף מתוך מודעה, וכמה לחצו על כפתור ההרשמה. |
| `legal.privacy.sections.5.body.1.list.0` | מה נשלח למטא מהדפדפן: שהדף נצפה, שגללתם עד החלק שמתאר את האתגר, ושנלחץ כפתור הרשמה (עם מחיר האתגר), יחד עם כתובת הדף, כתובת IP, פרטי הדפדפן והמכשיר ומזהי עוגיות של מטא. אם אתם מחוברים לפייסבוק או לאינסטגרם באותו דפדפן, מטא יכולה לקשר את המידע לחשבון שלכם שם. |
| `legal.privacy.sections.5.body.1.list.1` | שליחה מהשרת בלחיצה: כשלוחצים על כפתור ההרשמה, השרת שלנו שולח למטא את אותו אירוע לחיצה (Conversions API) עם כתובת ה־IP, פרטי הדפדפן ועוגיות מטא בלבד. כך אפשר למדוד גם כשהדפדפן חוסם את הפיקסל. השליחה הזו קורית רק כשהפיקסל פעיל בדף, כלומר לא אחרי ״לא, תודה״. |
| `legal.privacy.sections.5.body.1.list.2` | Microsoft Clarity: כלי של Microsoft שמראה לנו איך משתמשים בדף (לאן גוללים, על מה לוחצים, מפות חום והקלטות של התנועה בדף), כדי שנוכל לשפר אותו. נאספים פרטי הדפדפן והמכשיר, כתובת IP, והפעולות בדף. Clarity מסתירה תוכן של שדות קלט, ובדף המכירה אין שדות כאלה. Clarity שומרת עוגיות משלה (למשל _clck ו־_clsk), והמידע מעובד אצל Microsoft, גם מחוץ לישראל, לפי מדיניות הפרטיות שלה: privacy.microsoft.com. |
| `legal.privacy.sections.5.body.1.list.3` | מה לא נשלח מהדפדפן: שם, אימייל, טלפון, סיסמה, פרטי תשלום או התקדמות באתגר. איסוף אוטומטי של טקסט מהדף כבוי. |
| `legal.privacy.sections.5.body.1.list.4` | אחרי תשלום על האתגר (מהשרת שלנו, לא מהדפדפן): כשנפתח חשבון חדש אנחנו עשויות לשלוח למטא הודעה שהתבצעה רכישה, עם המחיר, ועם האימייל, הטלפון ומזהה איש הקשר שלכם אחרי גיבוב (hashing: קוד חד־כיווני, לא הפרטים עצמם). מטא משתמשת בזה כדי להתאים את הרכישה למודעה שראיתם ולמדוד את הפרסום, ולפי מדיניותה מוחקת את הנתונים המגובבים אחרי ההתאמה. היא לא מקבלת מאיתנו שם, פרטי תשלום או התקדמות באתגר. ההודעה הזו לא תלויה בבחירה בהודעה שבדף המכירה. אם אינכם רוצים שנשלח אותה עליכם, כתבו לנו לפני התשלום אל [PRIVACY_CONTACT], ונסמן זאת אצלנו. |
| `legal.privacy.sections.5.body.1.list.5` | עוגיות: הפיקסל שומר בדפדפן עוגיות של מטא (למשל _fbp) לפי המדיניות של מטא. מטא מעבדת את המידע גם מחוץ לישראל, ובכלל זה בארצות הברית. |
| `legal.privacy.sections.5.body.1.list.6` | הבחירה שלכם: בדף המכירה מופיעה הודעה עם ״אישור״ ו־״לא, תודה״. כברירת מחדל, כלי המדידה מתחילים לפעול כשהדף נטען, עוד לפני הבחירה. ״לא, תודה״ עוצר את הפיקסל, את Clarity ואת השליחה מהשרת, והם לא יופעלו שוב בדפדפן הזה. ההחלטה נשמרת באחסון המקומי של הדפדפן; מחיקת נתוני האתר מחזירה את ההודעה. אפשר גם לחסום עוגיות של צד שלישי בהגדרות הדפדפן, ולנהל את העדפות הפרסום בהגדרות החשבון במטא. |
| `legal.privacy.sections.5.body.2` | מטא מטפלת במידע לפי מדיניות הפרטיות שלה: facebook.com/privacy/policy. |
| `legal.privacy.sections.6.id` | p-abroad |
| `legal.privacy.sections.6.heading` | העברת מידע אל מחוץ לישראל |
| `legal.privacy.sections.6.body.0` | חלק מהשירותים שמפורטים למעלה פועלים מחוץ לישראל. מסד הנתונים נמצא באירופה (גרמניה). אנחנו מעבירות מידע אל מחוץ לישראל רק לשירותים הדרושים להפעלת האפליקציה, ולמטא ול־Microsoft דרך כלי המדידה בדף המכירה ודרך הודעת הרכישה מהשרת (כשהם פועלים), ובהתאם לדין. |
| `legal.privacy.sections.7.id` | p-retention |
| `legal.privacy.sections.7.heading` | לכמה זמן שומרים |
| `legal.privacy.sections.7.body.0.list.0` | חשבון, התקדמות, הצהרת הבריאות ותשובות שאלון המשוב: נשמרים עד שמוחקים את החשבון. אפשר למחוק בכל זמן (ראו ״הזכויות שלכם״). |
| `legal.privacy.sections.7.body.0.list.1` | התחברות: עד {sessionAbsoluteDays} ימים מרגע הכניסה, או עד {sessionIdleDays} ימים בלי שימוש. אחר כך היא נמחקת. |
| `legal.privacy.sections.7.body.0.list.2` | קישורי הפעלה ואיפוס: נמחקים 7 ימים אחרי שפג תוקפם או שנעשה בהם שימוש. |
| `legal.privacy.sections.7.body.0.list.3` | ניסיונות כניסה והגבלת קצב: נמחקים אחרי יום. |
| `legal.privacy.sections.7.body.0.list.4` | מזהים טכניים של אירועי הרשמה: {webhookEventsDays} ימים. |
| `legal.privacy.sections.7.body.0.list.5` | עדכונים לתור הסנכרון: שנשלחו, {syncSentDays} ימים. שנכשלו סופית, {syncDeadDays} ימים לצורך בדיקה. |
| `legal.privacy.sections.7.body.0.list.6` | יומן תזכורות: {reminderLogDays} ימים. |
| `legal.privacy.sections.7.body.1` | מחיקת חשבון מוחקת את כל המידע שמפורט כאן, חוץ ממה שמוחזק במערכות חיצוניות (ראו ״מחיקת חשבון״), ומזהים טכניים מגובבים (של ניסיונות כניסה ושל אירועי הרשמה) שאינם כוללים שם או פרטי קשר ונמחקים במועדים שלמעלה. |
| `legal.privacy.sections.8.id` | p-cookies |
| `legal.privacy.sections.8.heading` | עוגיות ואחסון בדפדפן |
| `legal.privacy.sections.8.body.0` | האפליקציה משתמשת בעוגייה אחת בלבד: עוגיית התחברות חיונית. היא מוגדרת כ־HttpOnly, Secure ו־SameSite=Lax, ונמחקת ביציאה מהחשבון. במסכי האפליקציה אין עוגיות פרסום, מעקב או ניתוח. ספירות השימוש המצטברות נשמרות בשרת בלבד, בלי עוגיות ובלי כלי ניתוח של צד שלישי. |
| `legal.privacy.sections.8.body.1` | בדף המכירה הציבורי בלבד, הפיקסל של מטא ו־Microsoft Clarity (כשהם פועלים) שומרים עוגיות משלהם. ראו ״כלי מדידה בדף המכירה״. |
| `legal.privacy.sections.8.body.2` | בדפדפן נשמרות גם ההעדפה ״עצירת אנימציה״ וההחלטה לגבי כלי המדידה בדף המכירה (אחסון מקומי, רק במכשיר שלכם), ומטמון של קבצים סטטיים ושל עמוד ״אין חיבור״, בלי מידע אישי. |
| `legal.privacy.sections.8.body.3` | נגן הסרטונים של Bunny פועל בדומיין שלו, ועשוי לשמור מידע בדפדפן לפי המדיניות של Bunny. |
| `legal.privacy.sections.9.id` | p-rights |
| `legal.privacy.sections.9.heading` | הזכויות שלכם |
| `legal.privacy.sections.9.body.0` | לפי חוק הגנת הפרטיות אפשר לבקש לעיין במידע שנשמר עליכם, לבקש לתקן מידע שגוי ולבקש למחוק אותו. |
| `legal.privacy.sections.9.body.1.list.0` | מחיקה: בדף ״החשבון שלי״ באפליקציה אפשר למחוק את החשבון בעצמכם. הסיסמה נדרשת כדי לוודא שזו בקשה שלכם. |
| `legal.privacy.sections.9.body.1.list.1` | עיון ותיקון: בפנייה אל [PRIVACY_CONTACT]. |
| `legal.privacy.sections.9.body.1.list.2` | התראות: אפשר לכבות בכל זמן בדף ״תזכורות״ או בהגדרות הדפדפן והמכשיר. תזכורת בוואטסאפ: אפשר לכבות בכל זמן בדף ״תזכורות״. |
| `legal.privacy.sections.9.body.2` | אם נראה לכם שנפגעה הפרטיות שלכם, אפשר גם לפנות אל הרשות להגנת הפרטיות. |
| `legal.privacy.sections.10.id` | p-delete |
| `legal.privacy.sections.10.heading` | מחיקת חשבון |
| `legal.privacy.sections.10.body.0` | מחיקת חשבון מוחקת מהאפליקציה את פרטי החשבון, ההתקדמות, ההתחברויות, ההתראות והתור, ומנתקת את החשבון מכל המכשירים. אי אפשר לשחזר. |
| `legal.privacy.sections.10.body.1` | פרטי הקשר שלכם נשמרים גם במערכת ההרשמה של YOGIT, מחוץ לאפליקציה. מחיקה משם נעשית בפנייה אל YOGIT: [PRIVACY_CONTACT]. |
| `legal.privacy.sections.11.id` | p-security |
| `legal.privacy.sections.11.heading` | אבטחה |
| `legal.privacy.sections.11.body.0` | אנחנו נוקטות אמצעים סבירים להגנה על המידע: חיבור מוצפן, סיסמאות מוצפנות חד־כיוונית, גיבוב של אסימונים, הגבלת ניסיונות כניסה וגישה מוגבלת למידע. אין מערכת שאפשר להבטיח עליה אבטחה מוחלטת. |
| `legal.privacy.sections.12.id` | p-changes |
| `legal.privacy.sections.12.heading` | שינויים במדיניות |
| `legal.privacy.sections.12.body.0` | אם המדיניות תשתנה, העמוד הזה יתעדכן, והתאריך שבראשו ישתנה. |
| `legal.terms.title` | תנאי שימוש |
| `legal.terms.metaDescription` | תנאי השימוש באפליקציה צעד קטן ביום: השירות, החשבון, שימוש מותר, זמינות, קניין רוחני ואחריות. |
| `legal.terms.lead` | התנאים האלה חלים על השימוש באפליקציה ״צעד קטן ביום״ של YOGIT (איתן פלס, עוסק מס׳ 021665773, ההדרים 131, אבן יהודה, טלפון 054-8000195), עם אביטל פלס. השימוש באפליקציה מהווה הסכמה להם. |
| `legal.terms.sections.0.id` | t-service |
| `legal.terms.sections.0.heading` | מה השירות |
| `legal.terms.sections.0.body.0` | האפליקציה מלווה את האתגר ״צעד קטן ביום״: 14 ימים עם סרטוני תרגול, סימון פעולות, שני מפגשי לייב עם אביטל (מפגש פתיחה לפני היום הראשון, וביום 7) ותזכורות לבחירה. |
| `legal.terms.sections.0.body.1` | גם אחרי שהאתגר מסתיים, החשבון והתכנים של 14 הימים נשארים פתוחים לכם, בלי הגבלת זמן. |
| `legal.terms.sections.1.id` | t-signup |
| `legal.terms.sections.1.heading` | הרשמה ותשלום |
| `legal.terms.sections.1.body.0` | ההרשמה לאתגר עולה 97 ₪. זה תשלום חד־פעמי ואינו מנוי. ההרשמה והתשלום מתבצעים מחוץ לאפליקציה, ואחריהם מגיע קישור אישי להפעלת החשבון. |
| `legal.terms.sections.1.body.1` | הצעות להמשך (למשל פגישה אישית או קורסים) הן שירותים נפרדים, ונרכשים מחוץ לאפליקציה, בהתאם לתנאים שמוצגים בעת הרכישה. |
| `legal.terms.sections.1.body.2` | אין גיל מינימלי להשתתפות. |
| `legal.terms.sections.1.body.3` | ביטול והחזר כספי: אפשר לבטל את ההרשמה ולקבל את מלוא הסכום בחזרה עד סוף {refundDeadline}, עד חצות. כדי לבטל, כותבים אל info@yogit-yoga.co.il עם השם והטלפון שמסרתם בהרשמה. ההחזר יבוצע באמצעי התשלום שבו שילמתם. אחרי המועד הזה, ביטול והחזר הם לפי חוק הגנת הצרכן, התשמ״א־1981. |
| `legal.terms.sections.2.id` | t-health |
| `legal.terms.sections.2.heading` | אין כאן ייעוץ רפואי |
| `legal.terms.sections.2.body.0` | התוכן באפליקציה הוא תרגול כללי של הרגלים, תנועה, נשימה ומדיטציה. הוא אינו ייעוץ רפואי, אבחון או טיפול, ואינו מחליף התייעצות עם רופא או איש מקצוע מוסמך. |
| `legal.terms.sections.2.body.1` | מי שיש להם מצב רפואי, הריון, פציעה או חשש לגבי התאמת התרגול, מתבקשים להתייעץ עם רופא או איש מקצוע לפני ההתחלה. |
| `legal.terms.sections.2.body.2` | לפני הכניסה לאתגר מאשרים הצהרת בריאות: שאין בעיה רפואית שמונעת תרגול, שמי שיש לו או לה מצב רפואי, הריון או פציעה יתייעצו עם רופא לפני שמתחילים, ושההשתתפות היא באחריות המשתתפים. |
| `legal.terms.sections.2.body.3` | ההשתתפות היא באחריות כל אחד ואחת. מומלץ לפעול לפי היכולת, ולהפסיק כשצריך. |
| `legal.terms.sections.3.id` | t-account |
| `legal.terms.sections.3.heading` | החשבון |
| `legal.terms.sections.3.body.0.list.0` | החשבון אישי. אין להעביר את הקישור האישי, שם המשתמש או הסיסמה לאחרים. |
| `legal.terms.sections.3.body.0.list.1` | יש למסור פרטים נכונים ולשמור על סודיות הסיסמה. |
| `legal.terms.sections.3.body.0.list.2` | אם יש חשד לשימוש בלתי מורשה בחשבון, צריך לפנות אלינו בהקדם. |
| `legal.terms.sections.3.body.0.list.3` | אפשר למחוק את החשבון בכל זמן בדף ״החשבון שלי״. |
| `legal.terms.sections.4.id` | t-use |
| `legal.terms.sections.4.heading` | שימוש מותר |
| `legal.terms.sections.4.body.0` | השימוש הוא אישי בלבד, לצורך השתתפות באתגר. אסור: |
| `legal.terms.sections.4.body.1.list.0` | לשתף גישה לחשבון או לתוכן עם מי שלא נרשמו. |
| `legal.terms.sections.4.body.1.list.1` | להעתיק, להקליט, להפיץ או לפרסם סרטונים וחומרים מהאפליקציה. |
| `legal.terms.sections.4.body.1.list.2` | לעקוף את מנגנוני האפליקציה, כולל פתיחת הימים בשעות שנקבעו. |
| `legal.terms.sections.4.body.1.list.3` | לפגוע בפעולת האפליקציה, לסרוק אותה באופן אוטומטי או לנסות לחדור אליה. |
| `legal.terms.sections.5.id` | t-availability |
| `legal.terms.sections.5.heading` | זמינות השירות |
| `legal.terms.sections.5.body.0` | האפליקציה ניתנת כפי שהיא. אנחנו עושות מאמץ שתפעל באופן רציף, אבל ייתכנו הפסקות, תקלות ושינויים, ואין התחייבות לזמינות רציפה. |
| `legal.terms.sections.5.body.1` | כל יום באתגר נפתח ב־{unlockTime} לפי שעון ישראל. מועדי הלייב והקישורים אליו מוצגים באפליקציה. |
| `legal.terms.sections.6.id` | t-ip |
| `legal.terms.sections.6.heading` | קניין רוחני |
| `legal.terms.sections.6.body.0` | הסרטונים, הטקסטים, תוכני התרגול, הלוגו והעיצוב שייכים ל־YOGIT ולאביטל פלס, או לבעלי הזכויות בהם. ההרשמה נותנת רישיון אישי, מוגבל, לא בלעדי ולא ניתן להעברה, לצפות ולהשתמש בתוכן לצורך ההשתתפות באתגר. |
| `legal.terms.sections.7.id` | t-liability |
| `legal.terms.sections.7.heading` | הגבלת אחריות |
| `legal.terms.sections.7.body.0` | במידה המותרת בדין, YOGIT לא תישא באחריות לנזק עקיף או תוצאתי שנגרם מהשימוש באפליקציה או מחוסר היכולת להשתמש בה, וכן לשימוש בשירותים של צד שלישי שמופיעים בה. |
| `legal.terms.sections.7.body.1` | אין בסעיף הזה כדי לפגוע בזכויות שהדין לא מאפשר להתנות עליהן, ואין בו הגבלה של אחריות לנזק שנגרם בכוונה. |
| `legal.terms.sections.8.id` | t-suspend |
| `legal.terms.sections.8.heading` | השעיה וסיום |
| `legal.terms.sections.8.body.0` | YOGIT רשאית להשעות או לסגור חשבון שנעשה בו שימוש בניגוד לתנאים האלה. |
| `legal.terms.sections.9.id` | t-privacy |
| `legal.terms.sections.9.heading` | פרטיות |
| `legal.terms.sections.9.body.0` | המידע האישי באפליקציה מטופל לפי מדיניות הפרטיות. |
| `legal.terms.sections.10.id` | t-changes |
| `legal.terms.sections.10.heading` | שינויים בתנאים |
| `legal.terms.sections.10.body.0` | התנאים עשויים להתעדכן. הנוסח המעודכן יופיע בעמוד הזה, והתאריך שבראשו ישתנה. |
| `legal.terms.sections.11.id` | t-law |
| `legal.terms.sections.11.heading` | דין וסמכות שיפוט |
| `legal.terms.sections.11.body.0` | על התנאים האלה ועל השימוש באפליקציה יחולו דיני מדינת ישראל. סמכות השיפוט היא לבתי המשפט המוסמכים בישראל. |
| `legal.terms.sections.12.id` | t-contact |
| `legal.terms.sections.12.heading` | יצירת קשר |
| `legal.terms.sections.12.body.0` | לשאלות על התנאים: [SUPPORT_CONTACT]. YOGIT, ההדרים 131, אבן יהודה, טלפון 054-8000195. |

## שאלות פתוחות לאישור

1. מקומות לפגישה: האם יש מגבלה אמיתית? אם לא, השורה לא מוצגת.
2. האם הלייבים מוקלטים? אם כן, אוסיף “ההקלטה תעלה לכאן אחרי המפגש”.
3. חשבון: כללי הסיסמה ו־[YESODOT_EMAIL_TIMING].
4. [ACCESSIBILITY_CONTACT] להצהרת הנגישות, ופרט אישי על אביטל לדף הנחיתה.
5. שלב 10: [PRIVACY_CONTACT], [SUPPORT_CONTACT] ו־[MORNING_URL_BUNDLE_139] חדשים. מחיר הבאנדל: קישור ו־UTM מהקונפיג.
6. שלב 10: הדפים המשפטיים הם טיוטה לבדיקת עורך דין (docs/LEGAL_REVIEW.md), כולל שאלות פתוחות על שמירת חשבונות ללא מחיקה.

## טענות טכניות לבדיקה בפועל (שלב 11)

- שמירת סימונים בלי אינטרנט: לא נבנתה (today.toastOffline לא בשימוש; states.offline אומר שסימון צריך חיבור).
- תזכורת בוקר בהתראה, כולל באייפון אחרי הוספה למסך הבית (reminders, install.why, landing.faq).
- שליחת קישור הפעלה ושחזור במייל בלבד (login.firstTime, forgot, messages).
- התקנה באנדרואיד (install.android, בנוסח מותנה).
- קישור הלייב מופיע שעה לפני המפגש (live).

סך הכול 1135 מחרוזות.
