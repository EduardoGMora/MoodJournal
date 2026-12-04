import { useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { AuthScreen, SetupScreen } from "./components/AuthScreens";
import { CalendarTab } from "./components/CalendarTab";
import { EmotionsTab } from "./components/EmotionsTab";
import { GlassButton } from "./components/GlassButton";
import {
  FloatingTabs,
  tabs,
  type TabKey,
} from "./components/JournalNavigation";
import { ProfileTab } from "./components/ProfileTab";
import { TodayTab } from "./components/TodayTab";
import { useJournalData } from "./hooks/useJournalData";
import { useTodayKey } from "./hooks/useTodayKey";
import { supabase } from "./lib/supabase";
import { cx, tw } from "./lib/tw";

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setAuthError(error.message);
        setSession(data.session);
        setAuthLoading(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setAuthError(getErrorMessage(error));
        setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthError("");
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (!supabase) return <SetupScreen />;
  if (authLoading) return <main className={tw.app.loadingScreen}>Opening your journal…</main>;
  if (!session) return <AuthScreen error={authError} onError={setAuthError} />;

  return <JournalScreen session={session} />;
}

function JournalScreen({ session }: { session: Session }) {
  const today = useTodayKey();
  const [tab, setTab] = useState<TabKey>("today");
  const [year, setYear] = useState(() => new Date().getFullYear());
  const previousToday = useRef(today);
  const {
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
  } = useJournalData({ session, today, year });

  useEffect(() => {
    const previousYear = Number(previousToday.current.slice(0, 4));
    const currentYear = Number(today.slice(0, 4));
    if (previousYear !== currentYear) {
      setYear((selectedYear) =>
        selectedYear === previousYear ? currentYear : selectedYear,
      );
    }
    previousToday.current = today;
  }, [today]);

  if (accountLoading) {
    return <main className={tw.app.loadingScreen}>Opening your journal…</main>;
  }

  const selectedTab = tabs.find((item) => item.id === tab);
  const avatarInitial = profile?.username.slice(0, 1).toUpperCase() || "•";

  return (
    <main className={tw.app.journalPage}>
      <header className={tw.app.topbar}>
        <a
          className={tw.app.brand}
          href="#"
          aria-label="Day by Day home"
          onClick={(event) => {
            event.preventDefault();
            setTab("today");
          }}
        >
          <img className={tw.app.brandLogo} src="/logo.svg" alt="" />
          <span>day by day</span>
        </a>
        <FloatingTabs activeTab={tab} onSelect={setTab} />
        <div className={tw.app.accountArea}>
          <GlassButton
            glassClassName={tw.app.accountProfileButtonGlass}
            className={tw.app.accountProfileButton}
            aria-label="Open your profile"
            onClick={() => setTab("profile")}
          >
            {avatarUrl ? (
              <img className={tw.app.accountAvatar} src={avatarUrl} alt="" />
            ) : (
              <span className={tw.app.accountAvatarInitial} aria-hidden="true">
                {avatarInitial}
              </span>
            )}
          </GlassButton>
          <button className={tw.app.signOutButton} type="button" onClick={signOut}>
            Sign out
          </button>
        </div>
      </header>

      {signOutError && (
        <p className={cx(tw.shared.message, tw.shared.error, tw.app.globalMessage)} role="alert">
          {signOutError}
        </p>
      )}
      {accountError && (
        <p className={cx(tw.shared.message, tw.shared.error, tw.app.globalMessage)} role="alert">
          {accountError}
        </p>
      )}
      {entriesError && (
        <p className={cx(tw.shared.message, tw.shared.error, tw.app.globalMessage)} role="alert">
          {entriesError}
        </p>
      )}

      <div className={tw.app.tabContent}>
        <div
          id="tabpanel-today"
          role="tabpanel"
          aria-labelledby="nav-today"
          tabIndex={0}
          hidden={tab !== "today"}
        >
          <TodayTab
            today={today}
            entry={entries[today]}
            emotions={emotions}
            onSave={saveToday}
            onManageEmotions={() => setTab("custom")}
          />
        </div>
        <div
          id="tabpanel-calendar"
          role="tabpanel"
          aria-labelledby="nav-calendar"
          tabIndex={0}
          hidden={tab !== "calendar"}
        >
          <CalendarTab
            year={year}
            entries={entries}
            emotions={emotions}
            loading={entriesLoading}
            onYearChange={setYear}
          />
        </div>
        <div
          id="tabpanel-custom"
          role="tabpanel"
          aria-labelledby="nav-custom"
          tabIndex={0}
          hidden={tab !== "custom"}
        >
          <EmotionsTab
            emotions={emotions}
            onSave={saveEmotion}
            onToggleActive={toggleEmotionActive}
          />
        </div>
        <div
          id="tabpanel-profile"
          role="tabpanel"
          aria-labelledby="nav-profile"
          tabIndex={0}
          hidden={tab !== "profile"}
        >
          {profile ? (
            <ProfileTab
              profile={profile}
              email={session.user.email ?? ""}
              avatarUrl={avatarUrl}
              onSave={saveProfile}
              onUploadAvatar={uploadAvatar}
            />
          ) : (
            <p className={tw.app.emptyState}>Your profile is not available yet.</p>
          )}
        </div>
      </div>

      <footer className={tw.app.footer}>Small moments add up. Be kind to yourself.</footer>
      <span className={tw.app.srOnly} aria-live="polite">
        {selectedTab ? `${selectedTab.label} tab selected` : ""}
      </span>
    </main>
  );
}

export default App;
