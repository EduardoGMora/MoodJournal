import { useEffect, useState, type FormEvent, type CSSProperties } from "react";
import { dateFromKey, formatFullDate } from "../lib/dates";
import { cx, tw } from "../lib/tw";
import type { JournalEntry, UserEmotion } from "../types";
import { GlassButton } from "./GlassButton";

type TodayTabProps = {
  today: string;
  entry: JournalEntry | undefined;
  emotions: UserEmotion[];
  onSave: (emotionIds: string[], note: string) => Promise<void>;
  onManageEmotions: () => void;
};

export function TodayTab({
  today,
  entry,
  emotions,
  onSave,
  onManageEmotions,
}: TodayTabProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSelectedIds(entry?.emotion_ids ?? []);
    setNote(entry?.note ?? "");
    setSaved(false);
    setError("");
  }, [entry?.id]);

  const activeEmotions = emotions.filter((emotion) => emotion.is_active);
  const originalIds = entry?.emotion_ids ?? [];
  const isDirty =
    selectedIds.length !== originalIds.length ||
    selectedIds.some((emotionId) => !originalIds.includes(emotionId)) ||
    note !== (entry?.note ?? "");

  function toggleEmotion(id: string) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((emotionId) => emotionId !== id)
        : [...current, id],
    );
    setSaved(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      await onSave(selectedIds, note);
      setSaved(true);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Your check-in could not be saved. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className={tw.shared.panel} aria-labelledby="today-title">
      <div className={tw.today.intro}>
        <div>
          <p className={tw.today.date}>{formatFullDate(dateFromKey(today))}</p>
          <h1 id="today-title" className={tw.today.heading}>How are you feeling?</h1>
        </div>
      </div>

      <form className={tw.today.form} onSubmit={submit}>
        <div className={tw.today.sectionHeading}>
          <div>
            <h2 className={tw.today.sectionTitle}>Choose what feels true</h2>
            <p className={tw.today.sectionCopy}>Select one or more. Each feeling keeps its own color.</p>
          </div>
          <GlassButton
            glassClassName={tw.shared.subtleButtonGlass}
            className={tw.shared.subtleButton}
            onClick={onManageEmotions}
          >
            Edit feelings
          </GlassButton>
        </div>

        {activeEmotions.length ? (
          <div className={tw.today.emotionGrid}>
            {activeEmotions.map((emotion) => {
              const isSelected = selectedIds.includes(emotion.id);
              return (
                <GlassButton
                  key={emotion.id}
                  glassClassName={cx(tw.today.emotionGlass, isSelected && tw.today.emotionSelectedGlass)}
                  className={cx(tw.today.emotion, isSelected && tw.today.emotionSelected)}
                  aria-pressed={isSelected}
                  onClick={() => toggleEmotion(emotion.id)}
                  style={{ "--emotion-color": emotion.color } as CSSProperties}
                >
                  <span className={tw.today.emotionDot} />
                  <span>{emotion.name}</span>
                  {isSelected && <span className={tw.today.selectedCheck} aria-hidden="true">✓</span>}
                </GlassButton>
              );
            })}
          </div>
        ) : (
          <div className={tw.today.emptyEmotions}>
            <p className={tw.today.emptyEmotionsCopy}>There aren’t any active feelings yet.</p>
            <GlassButton
              glassClassName={tw.shared.subtleButtonGlass}
              className={tw.shared.subtleButton}
              onClick={onManageEmotions}
            >
              Add a feeling
            </GlassButton>
          </div>
        )}

        <label className={tw.today.noteLabel}>
          A quiet note <span className={tw.today.optional}>optional</span>
          <textarea
            className={tw.today.textarea}
            maxLength={500}
            rows={4}
            placeholder="Anything you’d like to remember about today?"
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
              setSaved(false);
            }}
          />
          <small className={tw.today.characterCount}>{note.length}/500</small>
        </label>

        {error && (
          <p className={cx(tw.shared.message, tw.shared.error)} role="alert">
            {error}
          </p>
        )}
        {saved && (
          <p className={cx(tw.shared.message, tw.shared.success)} role="status">
            Today’s mood is saved.
          </p>
        )}
        <div className={tw.today.submitRow}>
          <p className={tw.today.privateCaption}>
            <svg
              className={tw.today.privacyIcon}
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              <rect x="5" y="10" width="14" height="11" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
            </svg>
            Private to you — never shared.
          </p>
          <GlassButton
            glassClassName={cx(tw.shared.primaryButtonGlass, tw.today.saveButton)}
            className={tw.shared.primaryButton}
            type="submit"
            disabled={saving || !isDirty || selectedIds.length === 0}
          >
            {saving ? "Saving…" : entry ? "Update today’s mood" : "Save today’s mood"}
          </GlassButton>
        </div>
        {selectedIds.length === 0 && (
          <p className={tw.today.selectionHint}>Choose at least one feeling to save today.</p>
        )}
      </form>

      {entry && (
        <div className={tw.today.savedSummary} aria-label="Today’s reflection">
          <span className={tw.shared.eyebrow}>TODAY’S REFLECTION</span>
          <div className={tw.today.savedEmotionList}>
            {entry.emotion_ids
              .map((id) => emotions.find((emotion) => emotion.id === id))
              .filter((emotion): emotion is UserEmotion => Boolean(emotion))
              .map((emotion) => (
                <span
                  className={tw.today.savedEmotion}
                  key={emotion.id}
                  style={{ "--emotion-color": emotion.color } as CSSProperties}
                >
                  <i className={tw.today.savedEmotionDot} />
                  {emotion.name}
                </span>
              ))}
          </div>
          <p className={tw.today.savedNote}>
            {entry.note ? `“${entry.note}”` : "No note added yet."}
          </p>
        </div>
      )}
    </section>
  );
}
