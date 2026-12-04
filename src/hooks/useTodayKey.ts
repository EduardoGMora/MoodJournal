import { useEffect, useState } from "react";
import { dateKey } from "../lib/dates";

export function useTodayKey(): string {
  const [today, setToday] = useState(() => dateKey(new Date()));

  useEffect(() => {
    const now = new Date();
    const nextMidnight = new Date(now);
    nextMidnight.setHours(24, 0, 0, 0);

    const timeoutId = window.setTimeout(
      () => setToday(dateKey(new Date())),
      nextMidnight.getTime() - now.getTime(),
    );

    return () => window.clearTimeout(timeoutId);
  }, [today]);

  return today;
}
