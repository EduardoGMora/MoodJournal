import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { cx, tw } from "../lib/tw";
import type { UserEmotion } from "../types";
import { GlassButton } from "./GlassButton";

type EmotionChanges = Pick<UserEmotion, "name" | "color">;

type EmotionsTabProps = {
  emotions: UserEmotion[];
  onSave: (id: string | null, changes: EmotionChanges) => Promise<void>;
  onToggleActive: (emotion: UserEmotion) => Promise<void>;
};

export function EmotionsTab({
  emotions,
  onSave,
  onToggleActive,
}: EmotionsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#a3a89a");
  const [saving, setSaving] = useState(false);
  const [busyEmotionId, setBusyEmotionId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const activeEmotions = emotions.filter((emotion) => emotion.is_active);
  const archivedEmotions = emotions.filter((emotion) => !emotion.is_active);

  useEffect(() => {
    if (editingId) {
      const current = emotions.find((emotion) => emotion.id === editingId);
      if (current) {
        setName(current.name);
        setColor(current.color);
      }
    }
  }, [editingId, emotions]);

  function startAdding() {
    setEditingId(null);
    setName("");
    setColor("#a3a89a");
    setIsAdding(true);
    setError("");
    setNotice("");
  }

  function startEditing(emotion: UserEmotion) {
    setIsAdding(false);
    setEditingId(emotion.id);
    setError("");
    setNotice("");
  }

  function cancelEditing() {
    setIsAdding(false);
    setEditingId(null);
    setName("");
    setError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await onSave(editingId, { name: name.trim(), color });
      setNotice(editingId ? "Feeling updated." : "Feeling added.");
      cancelEditing();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Your feeling could not be saved. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(emotion: UserEmotion) {
    setBusyEmotionId(emotion.id);
    setError("");
    setNotice("");
    try {
      await onToggleActive(emotion);
      setNotice(emotion.is_active ? "Feeling archived. Past check-ins are unchanged." : "Feeling restored.");
    } catch (toggleError) {
      setError(
        toggleError instanceof Error
          ? toggleError.message
          : "The feeling could not be updated. Please try again.",
      );
    } finally {
      setBusyEmotionId(null);
    }
  }

  function renderEmotion(emotion: UserEmotion, archived = false) {
    return (
      <article
        className={cx(tw.emotions.setting, archived && tw.emotions.archivedSetting)}
        key={emotion.id}
        style={{ "--emotion-color": emotion.color } as CSSProperties}
      >
        {editingId === emotion.id ? (
          <EmotionForm
            name={name}
            color={color}
            saving={saving}
            compact
            onNameChange={setName}
            onColorChange={setColor}
            onCancel={cancelEditing}
            onSubmit={submit}
          />
        ) : (
          <>
            <div className={tw.emotions.settingMain}>
              <span className={tw.emotions.colorPreview} aria-label={`${emotion.color} color`} />
              <div>
                <h3 className={tw.emotions.settingTitle}>{emotion.name}</h3>
                <span className={tw.emotions.colorValue}>{emotion.color.toUpperCase()}</span>
              </div>
            </div>
            <div className={tw.emotions.settingActions}>
              <GlassButton
                glassClassName={tw.emotions.iconTextButtonGlass}
                className={tw.emotions.iconTextButton}
                onClick={() => startEditing(emotion)}
              >
                Edit
              </GlassButton>
              <GlassButton
                glassClassName={tw.emotions.iconTextButtonGlass}
                className={tw.emotions.iconTextButton}
                disabled={busyEmotionId === emotion.id}
                onClick={() => void toggleActive(emotion)}
              >
                {busyEmotionId === emotion.id
                  ? "Saving…"
                  : archived
                    ? "Restore"
                    : "Archive"}
              </GlassButton>
            </div>
          </>
        )}
      </article>
    );
  }

  return (
    <section className={tw.shared.panel} aria-labelledby="emotions-title">
      <div className={tw.shared.pageHeading}>
        <div>
          <span className={tw.shared.eyebrow}>MAKE IT YOURS</span>
          <h1 id="emotions-title" className={tw.shared.heading}>Colors for your feelings.</h1>
          <p className={tw.shared.headingCopy}>
            Choose a color that feels right for each emotion. Add, rename, or adjust colors anytime.
          </p>
        </div>
        {!isAdding && (
          <GlassButton
            glassClassName={cx(tw.shared.primaryButtonGlass, tw.emotions.addButton)}
            className={cx(tw.shared.primaryButton, tw.shared.compactButton)}
            onClick={startAdding}
          >
            <span className={tw.emotions.addIcon} aria-hidden="true">+</span> Add a feeling
          </GlassButton>
        )}
      </div>

      {isAdding && (
        <div className={tw.emotions.formCard}>
          <div>
            <span className={tw.shared.eyebrow}>{isAdding ? "A NEW FEELING" : "EDIT FEELING"}</span>
            <h2 className={tw.emotions.formCardTitle}>{isAdding ? "Give it a name and a color." : "Update your feeling."}</h2>
          </div>
          <EmotionForm
            name={name}
            color={color}
            saving={saving}
            onNameChange={setName}
            onColorChange={setColor}
            onCancel={cancelEditing}
            onSubmit={submit}
          />
        </div>
      )}

      {error && <p className={cx(tw.shared.message, tw.shared.error)} role="alert">{error}</p>}
      {notice && <p className={cx(tw.shared.message, tw.shared.success)} role="status">{notice}</p>}

      <div className={tw.emotions.list}>
        {activeEmotions.length ? (
          activeEmotions.map((emotion) => renderEmotion(emotion))
        ) : (
          <div className={tw.emotions.emptyState}>
            <p className="m-0">No active feelings. Add one or restore an archived feeling.</p>
          </div>
        )}
      </div>

      {archivedEmotions.length > 0 && (
        <details className={tw.emotions.archived} open>
          <summary className={tw.emotions.archivedSummary}>
            Archived feelings <span className={tw.emotions.archivedCount}>{archivedEmotions.length}</span>
          </summary>
          <div className={tw.emotions.list}>
            {archivedEmotions.map((emotion) => renderEmotion(emotion, true))}
          </div>
        </details>
      )}

      <p className={tw.emotions.footnote}>
        Archiving hides a feeling from new check-ins but keeps it on past days.
      </p>
    </section>
  );
}

function EmotionForm({
  name,
  color,
  saving,
  compact = false,
  onNameChange,
  onColorChange,
  onCancel,
  onSubmit,
}: {
  name: string;
  color: string;
  saving: boolean;
  compact?: boolean;
  onNameChange: (name: string) => void;
  onColorChange: (color: string) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form className={compact ? tw.emotions.settingEditForm : tw.emotions.editForm} onSubmit={onSubmit}>
      <label className={tw.shared.formLabel}>
        Feeling
        <input
          className={tw.emotions.editInput}
          autoFocus
          maxLength={32}
          required
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          placeholder="e.g. Peaceful"
        />
      </label>
      <label className={tw.shared.formLabel}>
        Color
        <input
          className={tw.emotions.colorInput}
          aria-label="Choose emotion color"
          type="color"
          value={color}
          onChange={(event) => onColorChange(event.target.value)}
        />
      </label>
      <div className={tw.emotions.editActions}>
        <GlassButton
          glassClassName={tw.shared.primaryButtonGlass}
          className={cx(tw.shared.primaryButton, tw.shared.compactButton)}
          type="submit"
          disabled={saving || !name.trim()}
        >
          {saving ? "Saving…" : "Save feeling"}
        </GlassButton>
        <button className={tw.shared.textButton} type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
