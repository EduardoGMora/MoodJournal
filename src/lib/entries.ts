import type { JournalEntry, MoodEntry, UserEmotion } from "../types";

export type EmotionShare = {
  emotion: UserEmotion;
  count: number;
  percent: number;
};

export function getYearEmotionPercentages(
  entries: Record<string, JournalEntry>,
  emotions: UserEmotion[],
  year: number,
): EmotionShare[] {
  const prefix = `${year}-`;
  const counts = new Map<string, number>();
  let total = 0;

  for (const [date, entry] of Object.entries(entries)) {
    if (!date.startsWith(prefix)) continue;
    for (const id of entry.emotion_ids) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
      total += 1;
    }
  }

  if (!total) return [];

  return emotions
    .map((emotion) => {
      const count = counts.get(emotion.id) ?? 0;
      return { emotion, count, percent: Math.round((count / total) * 100) };
    })
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count || a.emotion.name.localeCompare(b.emotion.name));
}

export type EntryRowWithEmotions = MoodEntry & {
  mood_entry_emotions?: { emotion_id: string }[] | null;
};

export function mergeYearEntries(
  current: Record<string, JournalEntry>,
  year: number,
  rows: EntryRowWithEmotions[],
): Record<string, JournalEntry> {
  const prefix = `${year}-`;
  const next: Record<string, JournalEntry> = {};
  for (const [key, entry] of Object.entries(current)) {
    if (!key.startsWith(prefix)) next[key] = entry;
  }
  for (const { mood_entry_emotions, ...entry } of rows) {
    next[entry.entry_date] = {
      ...entry,
      emotion_ids: (mood_entry_emotions ?? []).map((link) => link.emotion_id),
    };
  }
  return next;
}
