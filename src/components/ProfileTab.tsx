import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { cx, tw } from "../lib/tw";
import type { Profile, ProfileChanges } from "../types";
import { GlassButton } from "./GlassButton";

type ProfileTabProps = {
  profile: Profile;
  email: string;
  avatarUrl: string | null;
  onSave: (changes: ProfileChanges) => Promise<void>;
  onUploadAvatar: (file: File) => Promise<void>;
};

const memberDateFormatter = new Intl.DateTimeFormat("en", {
  month: "long",
  year: "numeric",
});

export function ProfileTab({
  profile,
  email,
  avatarUrl,
  onSave,
  onUploadAvatar,
}: ProfileTabProps) {
  const [username, setUsername] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setUsername(profile.username);
    setBio(profile.bio);
  }, [profile.username, profile.bio]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await onSave({ username: username.trim(), bio: bio.trim() });
      setNotice("Your profile is up to date.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Your profile could not be saved. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    setError("");
    setNotice("");
    try {
      await onUploadAvatar(file);
      setNotice("Your profile picture is updated.");
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Your profile picture could not be uploaded. Please try again.",
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className={tw.shared.panel} aria-labelledby="profile-title">
      <div className={tw.shared.pageHeading}>
        <div>
          <span className={tw.shared.eyebrow}>YOUR SPACE</span>
          <h1 id="profile-title" className={tw.shared.heading}>A little about you.</h1>
          <p className={tw.shared.headingCopy}>Your profile is only visible to you.</p>
        </div>
      </div>

      <div className={tw.profile.card}>
        <div className={tw.profile.cardTop}>
          <div className={tw.profile.avatarWrap}>
            {avatarUrl ? (
              <img className={tw.profile.avatar} src={avatarUrl} alt="Your profile" />
            ) : (
              <span className={tw.profile.avatar} aria-label="Profile picture placeholder">
                {username.trim().charAt(0).toUpperCase() || "•"}
              </span>
            )}
            <label className={tw.profile.avatarUpload}>
              <input
                className={tw.profile.avatarInput}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleAvatarChange}
                disabled={uploading}
              />
              <span className={tw.profile.avatarUploadIcon} aria-hidden="true">＋</span>
              {uploading ? "Uploading…" : "Change picture"}
            </label>
          </div>
          <div>
            <span className={tw.shared.eyebrow}>YOUR JOURNAL</span>
            <h2 className={tw.profile.identityHeading}>@{profile.username}</h2>
            <p className={tw.profile.identityEmail}>{email}</p>
          </div>
        </div>

        {error && <p className={cx(tw.shared.message, tw.shared.error)} role="alert">{error}</p>}
        {notice && <p className={cx(tw.shared.message, tw.shared.success)} role="status">{notice}</p>}

        <form className={tw.profile.form} onSubmit={submit}>
          <label className={tw.profile.formLabel}>
            Username
            <div className={tw.profile.usernameInput}>
              <span className={tw.profile.usernamePrefix}>@</span>
              <input
                autoComplete="nickname"
                minLength={3}
                maxLength={32}
                pattern="[A-Za-z0-9_]+"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
            </div>
            <small>3–32 letters, numbers, or underscores.</small>
          </label>
          <label className={tw.profile.formLabel}>
            A little about you <span className={tw.profile.optional}>optional</span>
            <textarea
              maxLength={240}
              rows={4}
              placeholder="A few words, just for you."
              value={bio}
              onChange={(event) => setBio(event.target.value)}
            />
            <small className={tw.profile.characterCount}>{bio.length}/240</small>
          </label>
          <GlassButton
            glassClassName={cx(tw.shared.primaryButtonGlass, tw.profile.saveButton)}
            className={tw.shared.primaryButton}
            type="submit"
            disabled={saving}
          >
            {saving ? "Saving…" : "Save profile"}
          </GlassButton>
        </form>
      </div>

      <div className={tw.profile.detailList}>
        <div className={tw.profile.detailRow}>
          <span className={tw.profile.detailLabel}>Email address</span>
          <strong className={tw.profile.detailValue}>{email}</strong>
        </div>
        <div className={tw.profile.detailRow}>
          <span className={tw.profile.detailLabel}>Keeping a journal since</span>
          <strong className={tw.profile.detailValue}>{memberDateFormatter.format(new Date(profile.created_at))}</strong>
        </div>
      </div>
      <p className={tw.profile.footnote}>Your feelings and notes remain private to your account.</p>
    </section>
  );
}
