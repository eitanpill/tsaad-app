"use client";

import { AudioTile } from "./AudioTile";
import { VideoTile } from "./VideoTile";

/**
 * המדיטציה של היום, נגן שלישי מתחת לתרגול. יש סרטון מדיטציה ליום: נגן וידאו (כמו התרגול). אין סרטון אבל יש הקלטה:
 * נגן השמע. אין אף אחד מהם: מצב ממתין של נגן הווידאו (כך המדיטציות עולות מעכשיו).
 */
export function MeditationTile({
  day,
  videoAvailable,
  audioAvailable,
  transcript,
  poster = null,
}: {
  day: number;
  videoAvailable: boolean;
  audioAvailable: boolean;
  transcript?: readonly string[];
  poster?: string | null;
}) {
  if (!videoAvailable && audioAvailable) return <AudioTile day={day} available transcript={transcript} />;
  return <VideoTile day={day} meditation availableLong={videoAvailable} availableShort={false} poster={poster} transcript={transcript} />;
}
