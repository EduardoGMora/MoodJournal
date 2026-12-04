import { useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  dateFromKey,
  dateKey,
  formatFullDate,
  getMonthCalendarDays,
  weekdayLabels,
} from "../lib/dates";
import { cx, tw } from "../lib/tw";
import type { JournalEntry, UserEmotion } from "../types";
import { GlassButton } from "./GlassButton";

type CalendarTabProps = {
  year: number;
  entries: Record<string, JournalEntry>;
  emotions: UserEmotion[];
  loading: boolean;
  onYearChange: (year: number) => void;
};

const monthFormatter = new Intl.DateTimeFormat("en", { month: "long" });

export function CalendarTab({
  year,
  entries,
  emotions,
  loading,
  onYearChange,
}: CalendarTabProps) {
  const [selectedDate, setSelectedDate] = useState(() => dateKey(new Date()));
  const emotionById = useMemo(
    () => new Map(emotions.map((emotion) => [emotion.id, emotion])),
    [emotions],
  );
  const selectedEntry = entries[selectedDate];
  const loggedDays = Object.keys(entries).filter((entryDate) =>
    entryDate.startsWith(`${year}-`),
  ).length;
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    setSelectedDate(
      year === currentYear ? dateKey(new Date()) : `${year}-01-01`,
    );
  }, [currentYear, year]);

  function colorsFor(entry: JournalEntry | undefined): string[] {
    if (!entry) return [];
    const linkedColors = entry.emotion_ids
      .map((id) => emotionById.get(id)?.color)
      .filter((color): color is string => Boolean(color));
    return linkedColors.length ? linkedColors : [entry.color];
  }

  return (
    <section className={tw.shared.panel} aria-labelledby="calendar-title">
      <div className={tw.calendar.headingRow}>
        <div>
          <span className={tw.shared.eyebrow}>YOUR YEAR IN FEELINGS</span>
          <h1 id="calendar-title" className={tw.calendar.title}>A little color, every day.</h1>
          <p className={tw.shared.headingCopy}>Look back gently. Every color belongs to a feeling.</p>
        </div>
        <div className={tw.calendar.yearControls}>
          <GlassButton
            glassClassName={tw.calendar.roundControlGlass}
            className={tw.calendar.roundControl}
            aria-label="Previous year"
            onClick={() => onYearChange(year - 1)}
          >
            ‹
          </GlassButton>
          <span>{year}</span>
          <GlassButton
            glassClassName={tw.calendar.roundControlGlass}
            className={tw.calendar.roundControl}
            aria-label="Next year"
            disabled={year >= currentYear}
            onClick={() => onYearChange(year + 1)}
          >
            ›
          </GlassButton>
        </div>
      </div>

      <div className={tw.calendar.yearSummary}>
        <span className={tw.calendar.summaryNumber}>{loggedDays}</span>
        <span>{loggedDays === 1 ? "day captured" : "days captured"} this year</span>
      </div>

      {loading && <p className={tw.calendar.status} role="status">Gathering your year…</p>}
      <div className={cx(tw.calendar.yearGrid, loading && tw.calendar.yearGridLoading)}>
        {Array.from({ length: 12 }, (_, monthIndex) => {
          const monthDays = getMonthCalendarDays(year, monthIndex);
          return (
            <section
              className={tw.calendar.monthCard}
              key={`${year}-${monthIndex}`}
              aria-label={monthFormatter.format(new Date(year, monthIndex, 1))}
            >
              <h2 className={tw.calendar.monthTitle}>{monthFormatter.format(new Date(year, monthIndex, 1))}</h2>
              <div className={cx(tw.calendar.miniCalendar, tw.calendar.weekdays)} aria-hidden="true">
                {weekdayLabels.map((weekday, index) => (
                  <span key={`${weekday}-${index}`} className={tw.calendar.weekday}>{weekday}</span>
                ))}
              </div>
              <div className={tw.calendar.miniCalendar}>
                {monthDays.map((day, index) => {
                  if (day === null) {
                    return <span className={cx(tw.calendar.miniDay, tw.calendar.blankDay)} key={`blank-${index}`} />;
                  }
                  const key = dateKey(new Date(year, monthIndex, day));
                  const entry = entries[key];
                  const colors = colorsFor(entry);
                  const isSelected = selectedDate === key;
                  const isToday = dateKey(new Date()) === key;
                  const colorStops = colors
                    .map((color, colorIndex) => {
                      const start = (colorIndex / colors.length) * 100;
                      const end = ((colorIndex + 1) / colors.length) * 100;
                      return `${color} ${start}% ${end}%`;
                    })
                    .join(", ");
                  const style = colorStops
                    ? ({ "--entry-background": `linear-gradient(135deg, ${colorStops})` } as CSSProperties)
                    : undefined;
                  const emotionNames = entry?.emotion_ids
                    .map((id) => emotionById.get(id)?.name)
                    .filter((name): name is string => Boolean(name));
                  return (
                    <button
                      className={cx(
                        tw.calendar.miniDay,
                        entry && tw.calendar.entryDay,
                        isSelected && tw.calendar.selectedDay,
                        isToday && tw.calendar.todayDay,
                      )}
                      key={key}
                      type="button"
                      aria-label={`${formatFullDate(dateFromKey(key))}${emotionNames?.length ? `: ${emotionNames.join(", ")}` : entry ? ": mood recorded" : ": no check-in"}`}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedDate(key)}
                      style={style}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <div className={tw.calendar.detailCard} aria-live="polite">
        <div>
          <span className={tw.shared.eyebrow}>A DAY TO REMEMBER</span>
          <h2 className={tw.calendar.detailTitle}>{formatFullDate(dateFromKey(selectedDate))}</h2>
        </div>
        {selectedEntry ? (
          <div className={tw.calendar.detailContent}>
            <div className={tw.today.savedEmotionList}>
              {selectedEntry.emotion_ids
                .map((id) => emotionById.get(id))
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
              {!selectedEntry.emotion_ids.length && (
                <span className={tw.calendar.legacyEmotion}>
                  <i className={tw.today.savedEmotionDot} style={{ backgroundColor: selectedEntry.color }} />
                  Mood recorded
                </span>
              )}
            </div>
            {selectedEntry.note && <p className={tw.calendar.note}>{selectedEntry.note}</p>}
          </div>
        ) : (
          <p className={tw.calendar.emptyDay}>No check-in for this day.</p>
        )}
      </div>
      <p className={tw.calendar.readOnly}>This calendar is just for looking back. Edit today’s mood from the Today tab.</p>
    </section>
  );
}
