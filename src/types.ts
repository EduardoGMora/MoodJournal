export type MoodEntry = {
  id: string;
  user_id: string;
  entry_date: string;
  color: string;
  emotions: string[];
  note: string;
  created_at: string;
  updated_at: string;
};

export type EntryEmotion = {
  user_id: string;
  entry_id: string;
  emotion_id: string;
  created_at: string;
};

export type JournalEntry = MoodEntry & {
  emotion_ids: string[];
};

export type UserEmotion = {
  id: string;
  user_id: string;
  name: string;
  color: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Profile = {
  user_id: string;
  username: string;
  bio: string;
  avatar_path: string | null;
  created_at: string;
  updated_at: string;
};

export type ProfileChanges = Pick<Profile, "username" | "bio">;

export type Database = {
  public: {
    Tables: {
      mood_entries: {
        Row: MoodEntry;
        Insert: {
          id?: string;
          user_id: string;
          entry_date: string;
          color: string;
          emotions?: string[];
          note?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          entry_date?: string;
          color?: string;
          emotions?: string[];
          note?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      mood_entry_emotions: {
        Row: EntryEmotion;
        Insert: {
          user_id: string;
          entry_id: string;
          emotion_id: string;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          entry_id?: string;
          emotion_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "mood_entry_emotions_entry_id_fkey";
            columns: ["entry_id"];
            isOneToOne: false;
            referencedRelation: "mood_entries";
            referencedColumns: ["id"];
          },
        ];
      };
      user_emotions: {
        Row: UserEmotion;
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          color: string;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          color?: string;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: Profile;
        Insert: {
          user_id: string;
          username: string;
          bio?: string;
          avatar_path?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          username?: string;
          bio?: string;
          avatar_path?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      save_mood_entry: {
        Args: {
          p_entry_date: string;
          p_note: string;
          p_emotion_ids: string[];
        };
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
