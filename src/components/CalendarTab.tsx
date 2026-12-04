import { memo, useMemo, useState, type CSSProperties } from "react";
import {
  dateFromKey,
  dateKey,
  formatFullDate,
  getMonthCalendarDays,
  weekdayLabels,
} from "../lib/dates";
import { cx, tw } from "../lib/tw";
import { getYearEmotionPercentages } from "../lib/entries";
import type { JournalEntry, UserEmotion } from "../types";
import { EmotionPillList } from "./EmotionPillList";
import { GlassButton } from "./GlassButton";

type CalendarTabProps = {
  year: number;
  entries: Record<string, JournalEntry>;
  emotions: UserEmotion[];
  loading: boolean;
  onYearChange: (year: number) => void;
};

const monthFormatter = new Intl.DateTimeFormat("en", { month: "long" });

function entryBackgroundStyle(
  entry: JournalEntry | undefined,
  emotionById: Map<string, UserEmotion>,
): CSSProperties | undefined {
  if (!entry) return undefined;
  const linkedColors = entry.emotion_ids
    .map((id) => emotionById.get(id)?.color)
    .filter((color): color is string => Boolean(color));
  const colors = linkedColors.length ? linkedColors : [entry.color];
  const colorStops = colors
    .map((color, index) => {
      const start = (index / colors.length) * 100;
      const end = ((index + 1) / colors.length) * 100;
      return `${color} ${start}% ${end}%`;
    })
    .join(", ");
  return { "--entry-background": `linear-gradient(135deg, ${colorStops})` } as CSSProperties;
}

const MonthCard = memo(function MonthCard({
  year,
  monthIndex,
  entries,
  emotionById,
  todayKey,
  selectedDateInMonth,
  onSelectDate,
}: {
  year: number;
  monthIndex: number;
  entries: Record<string, JournalEntry>;
  emotionById: Map<string, UserEmotion>;
  todayKey: string;
  selectedDateInMonth: string | null;
  onSelectDate: (key: string) => void;
}) {
  const { title, cells } = useMemo(() => {
    const monthTitle = monthFormatter.format(new Date(year, monthIndex, 1));
    const monthCells = getMonthCalendarDays(year, monthIndex).map((day, index) => {
      if (day === null) return { day: null, key: `blank-${index}`, fullDate: "" };
      const key = dateKey(new Date(year, monthIndex, day));
      return { day, key, fullDate: formatFullDate(dateFromKey(key)) };
    });
    return { title: monthTitle, cells: monthCells };
  }, [year, monthIndex]);

  return (
    <section className={tw.calendar.monthCard} aria-label={title}>
      <h2 className={tw.calendar.monthTitle}>{title}</h2>
      <div className={cx(tw.calendar.miniCalendar, tw.calendar.weekdays)} aria-hidden="true">
        {weekdayLabels.map((weekday, index) => (
          <span key={`${weekday}-${index}`} className={tw.calendar.weekday}>{weekday}</span>
        ))}
      </div>
      <div className={tw.calendar.miniCalendar}>
        {cells.map((cell) => {
          if (cell.day === null) {
            return <span className={cx(tw.calendar.miniDay, tw.calendar.blankDay)} key={cell.key} />;
          }
          const entry = entries[cell.key];
          const isSelected = selectedDateInMonth === cell.key;
          const emotionNames = entry?.emotion_ids
            .map((id) => emotionById.get(id)?.name)
            .filter((name): name is string => Boolean(name));
          return (
            <button
              className={cx(
                tw.calendar.miniDay,
                entry && tw.calendar.entryDay,
                isSelected && tw.calendar.selectedDay,
                todayKey === cell.key && tw.calendar.todayDay,
              )}
              key={cell.key}
              type="button"
              aria-label={`${cell.fullDate}${emotionNames?.length ? `: ${emotionNames.join(", ")}` : entry ? ": mood recorded" : ": no check-in"}`}
              aria-pressed={isSelected}
              onClick={() => onSelectDate(cell.key)}
              style={entryBackgroundStyle(entry, emotionById)}
            >
              {cell.day}
            </button>
          );
        })}
      </div>
    </section>
  );
});

export function CalendarTab({
  year,
  entries,
  emotions,
  loading,
  onYearChange,
}: CalendarTabProps) {
  const todayKey = dateKey(new Date());
  const currentYear = new Date().getFullYear();
  const [selectedDate, setSelectedDate] = useState(() =>
    year === currentYear ? todayKey : `${year}-01-01`,
  );
  const emotionById = useMemo(
    () => new Map(emotions.map((emotion) => [emotion.id, emotion])),
    [emotions],
  );
  const selectedEntry = entries[selectedDate];
  const loggedDays = useMemo(
    () => Object.keys(entries).filter((entryDate) => entryDate.startsWith(`${year}-`)).length,
    [entries, year],
  );
  const emotionShares = useMemo(
    () => getYearEmotionPercentages(entries, emotions, year),
    [entries, emotions, year],
  );

  function handleYearChange(nextYear: number) {
    setSelectedDate(nextYear === currentYear ? todayKey : `${nextYear}-01-01`);
    onYearChange(nextYear);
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
            onClick={() => handleYearChange(year - 1)}
          >
            ‹
          </GlassButton>
          <span>{year}</span>
          <GlassButton
            glassClassName={tw.calendar.roundControlGlass}
            className={tw.calendar.roundControl}
            aria-label="Next year"
            disabled={year >= currentYear}
            onClick={() => handleYearChange(year + 1)}
          >
            ›
          </GlassButton>
        </div>
      </div>

      <div className={tw.calendar.yearSummary}>
        <span className={tw.calendar.summaryNumber}>{loggedDays}</span>
        <span>{loggedDays === 1 ? "day captured" : "days captured"} this year</span>
      </div>

      {emotionShares.length > 0 && (
        <div className={cx(tw.today.savedEmotionList, "mb-[17px]")} aria-label="Emotion breakdown for the year">
          {emotionShares.map(({ emotion, percent }) => (
            <span
              className={tw.today.savedEmotion}
              key={emotion.id}
              style={{ "--emotion-color": emotion.color } as CSSProperties}
            >
              <i className={tw.today.savedEmotionDot} />
              {emotion.name} <strong className="font-semibold text-[#1b1c19]">{percent}%</strong>
            </span>
          ))}
        </div>
      )}

      {loading && <p className={tw.calendar.status} role="status">Gathering your year…</p>}
      <div className={cx(tw.calendar.yearGrid, loading && tw.calendar.yearGridLoading)}>
        {Array.from({ length: 12 }, (_, monthIndex) => {
          const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, "0")}-`;
          return (
            <MonthCard
              key={`${year}-${monthIndex}`}
              year={year}
              monthIndex={monthIndex}
              entries={entries}
              emotionById={emotionById}
              todayKey={todayKey}
              selectedDateInMonth={selectedDate.startsWith(monthPrefix) ? selectedDate : null}
              onSelectDate={setSelectedDate}
            />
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
            <EmotionPillList
              emotions={selectedEntry.emotion_ids
                .map((id) => emotionById.get(id))
                .filter((emotion): emotion is UserEmotion => Boolean(emotion))}
              fallbackColor={selectedEntry.color}
            />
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
