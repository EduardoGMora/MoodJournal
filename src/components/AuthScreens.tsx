import { useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";
import { cx, tw } from "../lib/tw";
import { GlassButton } from "./GlassButton";

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export function SetupScreen() {
  return (
    <main className={tw.app.screenCenter}>
      <div className={tw.auth.card}>
        <span className={tw.shared.eyebrow}>DAY BY DAY</span>
        <h1 className={tw.auth.heading}>Your journal is almost ready.</h1>
        <p className={tw.auth.setupParagraph}>
          Connect a Supabase project to turn on private sign-in and keep your
          entries in sync.
        </p>
        <ol className={tw.auth.setupList}>
          <li>Create a Supabase project.</li>
          <li>Run the SQL migrations in <code className={tw.auth.code}>supabase/migrations</code>.</li>
          <li>
            Copy <code className={tw.auth.code}>.env.example</code> to <code className={tw.auth.code}>.env</code> and add your
            project URL and anon key.
          </li>
          <li>Restart the development server.</li>
        </ol>
        <p className={tw.auth.smallNote}>
          Use only the publishable anon key here. Never put a service-role key
          in the browser.
        </p>
      </div>
    </main>
  );
}

export function AuthScreen({
  error,
  onError,
}: {
  error: string;
  onError: (message: string) => void;
}) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;

    setLoading(true);
    setNotice("");
    onError("");

    try {
      const result = isSignUp
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });

      if (result.error) {
        onError(result.error.message);
        return;
      }
      if (isSignUp && !result.data.session) {
        setNotice("Check your email for a confirmation link to finish signing up.");
      }
    } catch (error) {
      onError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={tw.app.screenCenter}>
      <section className={tw.auth.card}>
        <span className={tw.shared.eyebrow}>A LITTLE SPACE FOR YOU</span>
        <h1 className={tw.auth.heading}>Day by day.</h1>
        <p className={tw.auth.intro}>
          A gentle place to notice how you feel, one day at a time.
        </p>
        <form onSubmit={submit} className={tw.auth.form}>
          <label className={tw.auth.label}>
            Email
            <input
              className={tw.auth.input}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label className={tw.auth.label}>
            Password
            <input
              className={tw.auth.input}
              type="password"
              autoComplete={isSignUp ? "new-password" : "current-password"}
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          {error && (
            <p className={cx(tw.shared.message, tw.shared.error)} role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className={cx(tw.shared.message, tw.shared.success)} role="status">
              {notice}
            </p>
          )}
          <GlassButton
            glassClassName={cx(tw.shared.primaryButtonGlass, tw.auth.submit)}
            className={tw.shared.primaryButton}
            type="submit"
            disabled={loading}
          >
            {loading ? "One moment…" : isSignUp ? "Create my journal" : "Sign in"}
          </GlassButton>
        </form>
        <button
          className={cx(tw.shared.textButton, tw.auth.toggle)}
          type="button"
          onClick={() => {
            setIsSignUp((current) => !current);
            setNotice("");
            onError("");
          }}
        >
          {isSignUp
            ? "Already have an account? Sign in"
            : "New here? Create an account"}
        </button>
        <p className={tw.auth.note}>Your journal is personal and private to your account.</p>
      </section>
    </main>
  );
}
