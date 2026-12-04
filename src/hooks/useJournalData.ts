import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getYearRange } from "../lib/dates";
import { supabase } from "../lib/supabase";
import type {
  JournalEntry,
  Profile,
  ProfileChanges,
  UserEmotion,
} from "../types";

const avatarBucket = "mood-journal-avatars";

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function getDatabaseErrorMessage(error: { code?: string; message: string }): string {
  if (error.code === "23505") {
    return "That username or feeling is already in use.";
  }
  return error.message;
}

type UseJournalDataOptions = {
  session: Session;
  today: string;
  year: number;
};

export function useJournalData({ session, today, year }: UseJournalDataOptions) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [emotions, setEmotions] = useState<UserEmotion[]>([]);
  const [entries, setEntries] = useState<Record<string, JournalEntry>>({});
  const [accountLoading, setAccountLoading] = useState(true);
  const [entriesLoading, setEntriesLoading] = useState(true);
  const [accountError, setAccountError] = useState("");
  const [entriesError, setEntriesError] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [signOutError, setSignOutError] = useState("");

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    setAccountLoading(true);
    setAccountError("");

    void (async () => {
      try {
        const [profileResult, emotionsResult] = await Promise.all([
          supabase
            .from("profiles")
            .select("*")
            .eq("user_id", session.user.id)
            .maybeSingle(),
          supabase
            .from("user_emotions")
            .select("*")
            .eq("user_id", session.user.id)
            .order("sort_order")
            .order("name"),
        ]);
        if (!active) return;

        const errors: string[] = [];
        if (profileResult.error) {
          errors.push(profileResult.error.message);
        } else if (!profileResult.data) {
          errors.push("Your profile could not be found. Please sign out and back in.");
        } else {
          setProfile(profileResult.data);
        }

        if (emotionsResult.error) {
          errors.push(emotionsResult.error.message);
        } else {
          setEmotions(emotionsResult.data);
        }
        setAccountError(errors.join(" "));
      } catch (error) {
        if (!active) return;
        setAccountError(getErrorMessage(error));
      } finally {
        if (active) setAccountLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [session.user.id]);

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    setEntriesLoading(true);
    setEntriesError("");
    setEntries({});

    void (async () => {
      try {
        const range = getYearRange(year);
        const { data: entryRows, error: entryError } = await supabase
          .from("mood_entries")
          .select("*")
          .eq("user_id", session.user.id)
          .gte("entry_date", range.start)
          .lte("entry_date", range.end)
          .order("entry_date");
        if (!active) return;
        if (entryError) {
          setEntriesError(entryError.message);
          return;
        }

        const emotionIdsByEntry = new Map<string, string[]>();
        if (entryRows.length) {
          const { data: links, error: linkError } = await supabase
            .from("mood_entry_emotions")
            .select("entry_id,emotion_id")
            .eq("user_id", session.user.id)
            .in("entry_id", entryRows.map((entry) => entry.id));
          if (!active) return;
          if (linkError) {
            setEntriesError(linkError.message);
            return;
          }
          for (const link of links) {
            const current = emotionIdsByEntry.get(link.entry_id) ?? [];
            current.push(link.emotion_id);
            emotionIdsByEntry.set(link.entry_id, current);
          }
        }

        setEntries(
          Object.fromEntries(
            entryRows.map((entry) => [
              entry.entry_date,
              {
                ...entry,
                emotion_ids: emotionIdsByEntry.get(entry.id) ?? [],
              },
            ]),
          ),
        );
      } catch (error) {
        if (!active) return;
        setEntriesError(getErrorMessage(error));
      } finally {
        if (active) setEntriesLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [session.user.id, year]);

  useEffect(() => {
    if (!supabase || !profile?.avatar_path) {
      setAvatarUrl(null);
      return;
    }

    let active = true;
    void supabase.storage
      .from(avatarBucket)
      .createSignedUrl(profile.avatar_path, 3600)
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setAccountError(error.message);
          setAvatarUrl(null);
          return;
        }
        setAvatarUrl(data.signedUrl);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setAccountError(getErrorMessage(error));
      });

    return () => {
      active = false;
    };
  }, [profile?.avatar_path]);

  async function signOut() {
    if (!supabase) return;
    setSignOutError("");
    try {
      const { error } = await supabase.auth.signOut();
      if (error) setSignOutError(error.message);
    } catch (error) {
      setSignOutError(getErrorMessage(error));
    }
  }

  async function saveToday(emotionIds: string[], note: string) {
    if (!supabase) throw new Error("The journal connection is unavailable.");
    const selectedEmotions = emotionIds
      .map((id) => emotions.find((emotion) => emotion.id === id && emotion.is_active))
      .filter((emotion): emotion is UserEmotion => Boolean(emotion));
    if (selectedEmotions.length !== new Set(emotionIds).size || !selectedEmotions.length) {
      throw new Error("Choose at least one active feeling.");
    }

    const { data: entryId, error } = await supabase.rpc("save_mood_entry", {
      p_entry_date: today,
      p_note: note.trim(),
      p_emotion_ids: selectedEmotions.map((emotion) => emotion.id),
    });
    if (error) throw new Error(getDatabaseErrorMessage(error));

    const currentEntry = entries[today];
    const now = new Date().toISOString();
    setEntries((current) => ({
      ...current,
      [today]: {
        id: entryId,
        user_id: session.user.id,
        entry_date: today,
        color: selectedEmotions[0].color,
        emotions: selectedEmotions.map((emotion) => emotion.name),
        note: note.trim(),
        created_at: currentEntry?.created_at ?? now,
        updated_at: now,
        emotion_ids: selectedEmotions.map((emotion) => emotion.id),
      },
    }));
  }

  async function saveEmotion(id: string | null, changes: Pick<UserEmotion, "name" | "color">) {
    if (!supabase) throw new Error("The journal connection is unavailable.");

    const result = id
      ? await supabase
          .from("user_emotions")
          .update(changes)
          .eq("user_id", session.user.id)
          .eq("id", id)
          .select()
          .single()
      : await supabase
          .from("user_emotions")
          .insert({
            user_id: session.user.id,
            ...changes,
            sort_order: Math.max(0, ...emotions.map((emotion) => emotion.sort_order)) + 1,
          })
          .select()
          .single();

    if (result.error) throw new Error(getDatabaseErrorMessage(result.error));
    setEmotions((current) => {
      const next = id
        ? current.map((emotion) => (emotion.id === id ? result.data : emotion))
        : [...current, result.data];
      return next.sort(
        (first, second) =>
          first.sort_order - second.sort_order || first.name.localeCompare(second.name),
      );
    });
  }

  async function toggleEmotionActive(emotion: UserEmotion) {
    if (!supabase) throw new Error("The journal connection is unavailable.");
    const { data, error } = await supabase
      .from("user_emotions")
      .update({ is_active: !emotion.is_active })
      .eq("user_id", session.user.id)
      .eq("id", emotion.id)
      .select()
      .single();
    if (error) throw new Error(getDatabaseErrorMessage(error));
    setEmotions((current) =>
      current.map((item) => (item.id === data.id ? data : item)),
    );
  }

  async function saveProfile(changes: ProfileChanges) {
    if (!supabase) throw new Error("The journal connection is unavailable.");
    const { data, error } = await supabase
      .from("profiles")
      .update(changes)
      .eq("user_id", session.user.id)
      .select()
      .single();
    if (error) throw new Error(getDatabaseErrorMessage(error));
    setProfile(data);
  }

  async function uploadAvatar(file: File) {
    if (!supabase || !profile) throw new Error("Your profile is still loading.");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error("Choose a JPG, PNG, or WebP image.");
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error("Choose an image smaller than 5 MB.");
    }

    const path = `${session.user.id}/${crypto.randomUUID()}`;
    const storage = supabase.storage.from(avatarBucket);
    const { error: uploadError } = await storage.upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });
    if (uploadError) throw new Error(uploadError.message);

    const { data, error: profileError } = await supabase
      .from("profiles")
      .update({ avatar_path: path })
      .eq("user_id", session.user.id)
      .select()
      .single();

    if (profileError) {
      const { error: cleanupError } = await storage.remove([path]);
      if (cleanupError) {
        throw new Error(
          `${profileError.message} The uploaded image could not be cleaned up: ${cleanupError.message}`,
        );
      }
      throw new Error(profileError.message);
    }

    const { data: signedUrl, error: signedUrlError } = await storage.createSignedUrl(
      path,
      3600,
    );
    setProfile(data);
    if (signedUrlError) throw new Error(signedUrlError.message);
    setAvatarUrl(signedUrl.signedUrl);

    if (profile.avatar_path) {
      const { error: cleanupError } = await storage.remove([profile.avatar_path]);
      if (cleanupError) {
        throw new Error(
          `Your new picture is saved, but the previous picture could not be removed: ${cleanupError.message}`,
        );
      }
    }
  }

  return {
    accountError,
    accountLoading,
    avatarUrl,
    emotions,
    entries,
    entriesError,
    entriesLoading,
    profile,
    saveEmotion,
    saveProfile,
    saveToday,
    signOut,
    signOutError,
    toggleEmotionActive,
    uploadAvatar,
  };
}
