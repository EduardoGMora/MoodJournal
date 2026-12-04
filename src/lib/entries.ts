import type { JournalEntry, MoodEntry } from "../types";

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
