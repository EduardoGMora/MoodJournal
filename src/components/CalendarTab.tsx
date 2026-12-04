import { useMemo, useState, type CSSProperties } from "react";
import {
  dateFromKey,
  dateKey,
  formatFullDate,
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

const monthFormatter = new Intl.DateTimeFormat("en", { month: "short" });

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
        <section className={tw.calendar.emotionBreakdown} aria-label={`Emotion breakdown for ${year}`}>
          <h2 className={tw.calendar.breakdownTitle}>Feelings this year</h2>
          <div className={tw.today.savedEmotionList}>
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
        </section>
      )}

      {loading && <p className={tw.calendar.status} role="status">Gathering your year…</p>}
      <div className={cx(tw.calendar.yearGrid, loading && tw.calendar.yearGridLoading)}>
        <table className={tw.calendar.yearMatrix}>
          <thead>
            <tr>
              <th className={tw.calendar.matrixCorner} scope="col">Day</th>
              {Array.from({ length: 12 }, (_, monthIndex) => (
                <th className={tw.calendar.monthHeader} key={monthIndex} scope="col">
                  <abbr title={new Intl.DateTimeFormat("en", { month: "long" }).format(new Date(year, monthIndex, 1))}>
                    {monthFormatter.format(new Date(year, monthIndex, 1))}
                  </abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 31 }, (_, dayIndex) => {
              const day = dayIndex + 1;
              return (
                <tr key={day}>
                  <th className={tw.calendar.dayHeader} scope="row">{day}</th>
                  {Array.from({ length: 12 }, (_, monthIndex) => {
                    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
                    if (day > daysInMonth) return <td className={tw.calendar.matrixCell} key={monthIndex} />;

                    const key = dateKey(new Date(year, monthIndex, day));
                    const entry = entries[key];
                    const isSelected = selectedDate === key;
                    const emotionNames = entry?.emotion_ids
                      .map((id) => emotionById.get(id)?.name)
                      .filter((name): name is string => Boolean(name));

                    return (
                      <td className={tw.calendar.matrixCell} key={monthIndex}>
                        <button
                          className={cx(
                            tw.calendar.matrixDay,
                            entry && tw.calendar.entryDay,
                            isSelected && tw.calendar.selectedDay,
                            todayKey === key && tw.calendar.todayDay,
                          )}
                          type="button"
                          aria-label={`${formatFullDate(dateFromKey(key))}${emotionNames?.length ? `: ${emotionNames.join(", ")}` : entry ? ": mood recorded" : ": no check-in"}`}
                          aria-pressed={isSelected}
                          onClick={() => setSelectedDate(key)}
                          style={entryBackgroundStyle(entry, emotionById)}
                        />
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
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
