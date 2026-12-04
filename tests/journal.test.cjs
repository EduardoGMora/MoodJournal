const assert = require("node:assert/strict");
const test = require("node:test");
const { dateKey, getMonthCalendarDays, getYearRange } = require("/tmp/mood-journal-test/lib/dates.js");
const { mergeYearEntries, getYearEmotionPercentages } = require("/tmp/mood-journal-test/lib/entries.js");

test("dateKey formats single-digit months and days with leading zeros", () => {
  assert.equal(dateKey(new Date(2026, 0, 5)), "2026-01-05");
  assert.equal(dateKey(new Date(2026, 11, 31)), "2026-12-31");
});

test("getYearRange returns inclusive start and end dates for a year", () => {
  assert.deepEqual(getYearRange(2024), {
    start: "2024-01-01",
    end: "2024-12-31",
  });
});

test("getMonthCalendarDays handles leap-year February and Monday-first padding", () => {
  const feb2024 = getMonthCalendarDays(2024, 1); // Feb 1, 2024 is Thursday (3 leading nulls)
  assert.equal(feb2024.slice(0, 4).filter((d) => d === null).length, 3);
  assert.equal(feb2024[3], 1);
  assert.equal(feb2024.at(-1), 29);

  const feb2025 = getMonthCalendarDays(2025, 1); // Non-leap year
  assert.equal(feb2025.at(-1), 28);
});

test("mergeYearEntries preserves other years while replacing the fetched year", () => {
  const initial = {
    "2026-12-04": {
      id: "e-today",
      user_id: "u1",
      entry_date: "2026-12-04",
      color: "#abcdef",
      emotions: ["Calm"],
      note: "today",
      created_at: "2026-12-04T00:00:00Z",
      updated_at: "2026-12-04T00:00:00Z",
      emotion_ids: ["em-1"],
    },
    "2025-01-01": {
      id: "e-stale",
      user_id: "u1",
      entry_date: "2025-01-01",
      color: "#000000",
      emotions: [],
      note: "stale",
      created_at: "2025-01-01T00:00:00Z",
      updated_at: "2025-01-01T00:00:00Z",
      emotion_ids: [],
    },
  };

  const merged = mergeYearEntries(initial, 2025, [
    {
      id: "e-2025",
      user_id: "u1",
      entry_date: "2025-06-15",
      color: "#123456",
      emotions: ["Joy"],
      note: "summer",
      created_at: "2025-06-15T00:00:00Z",
      updated_at: "2025-06-15T00:00:00Z",
      mood_entry_emotions: [{ emotion_id: "em-2" }],
    },
  ]);

  assert.equal(merged["2026-12-04"]?.id, "e-today");
  assert.equal(merged["2025-01-01"], undefined);
  assert.deepEqual(merged["2025-06-15"]?.emotion_ids, ["em-2"]);
});

test("getYearEmotionPercentages returns percentages only for emotions used in the year", () => {
  const emotions = [
    { id: "e1", user_id: "u1", name: "Calm", color: "#111", sort_order: 1, is_active: true, created_at: "", updated_at: "" },
    { id: "e2", user_id: "u1", name: "Joy", color: "#222", sort_order: 2, is_active: true, created_at: "", updated_at: "" },
    { id: "e3", user_id: "u1", name: "Unused", color: "#333", sort_order: 3, is_active: true, created_at: "", updated_at: "" },
  ];
  const entries = {
    "2026-01-01": { id: "1", user_id: "u1", entry_date: "2026-01-01", color: "#111", emotions: [], note: "", created_at: "", updated_at: "", emotion_ids: ["e1", "e2"] },
    "2026-01-02": { id: "2", user_id: "u1", entry_date: "2026-01-02", color: "#111", emotions: [], note: "", created_at: "", updated_at: "", emotion_ids: ["e1"] },
    "2025-12-31": { id: "3", user_id: "u1", entry_date: "2025-12-31", color: "#333", emotions: [], note: "", created_at: "", updated_at: "", emotion_ids: ["e3"] },
  };

  const shares = getYearEmotionPercentages(entries, emotions, 2026);
  assert.deepEqual(
    shares.map((s) => ({ name: s.emotion.name, percent: s.percent })),
    [
      { name: "Calm", percent: 67 },
      { name: "Joy", percent: 33 },
    ],
  );
});
