import type { CSSProperties } from "react";
import { tw } from "../lib/tw";
import type { UserEmotion } from "../types";

export function EmotionPillList({
  emotions,
  fallbackColor,
}: {
  emotions: UserEmotion[];
  fallbackColor?: string;
}) {
  return (
    <div className={tw.today.savedEmotionList}>
      {emotions.map((emotion) => (
        <span
          className={tw.today.savedEmotion}
          key={emotion.id}
          style={{ "--emotion-color": emotion.color } as CSSProperties}
        >
          <i className={tw.today.savedEmotionDot} />
          {emotion.name}
        </span>
      ))}
      {!emotions.length && fallbackColor && (
        <span className={tw.calendar.legacyEmotion}>
          <i className={tw.today.savedEmotionDot} style={{ backgroundColor: fallbackColor }} />
          Mood recorded
        </span>
      )}
    </div>
  );
}
