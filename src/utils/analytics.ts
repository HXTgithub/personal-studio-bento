import type { StudioData } from '../types/studio';
import { addDays, formatShortMonthDay, getWeekdayMondayIndex, parseDateKey } from './date';

export interface DailyActivity { dateKey: string; focusMinutes: number; focusCount: number; completedTodos: number; workLogs: number; score: number; level: 0 | 1 | 2 | 3 | 4 }
const emptyActivity = (dateKey: string): DailyActivity => ({ dateKey, focusMinutes: 0, focusCount: 0, completedTodos: 0, workLogs: 0, score: 0, level: 0 });
export function computeActivityLevel(score: number): DailyActivity['level'] {
  return score <= 0 ? 0 : score <= 2 ? 1 : score <= 4 ? 2 : score <= 7 ? 3 : 4;
}
export function computeDailyActivity(data: Pick<StudioData, 'focusSessions' | 'todos' | 'events' | 'workUpdates'>): Record<string, DailyActivity> {
  const map: Record<string, DailyActivity> = {};
  const day = (key: string) => map[key] ?? (map[key] = emptyActivity(key));
  data.focusSessions.forEach(s => { day(s.date).focusMinutes += s.minutes; day(s.date).focusCount++; });
  data.todos.filter(t => t.completed).forEach(t => { day(t.completedAt || t.dueDate).completedTodos++; });
  [...data.events, ...data.workUpdates].forEach(e => { day(e.date).workLogs++; });
  Object.values(map).forEach(d => { d.score = Math.ceil(d.focusMinutes / 25) * 2 + d.completedTodos + d.workLogs; d.level = computeActivityLevel(d.score); });
  return map;
}
export interface HeatmapCell { dateKey: string; isFuture: boolean; activity: DailyActivity }
export interface HeatmapWeekColumn { weekIndex: number; monthLabel?: string; days: HeatmapCell[] }
export function buildHeatmapWeeks(map: Record<string, DailyActivity>, end: string, numWeeks = 20): HeatmapWeekColumn[] {
  const sunday = addDays(end, 6 - getWeekdayMondayIndex(end));
  const start = addDays(sunday, -(numWeeks * 7 - 1));
  let previousMonth = -1;
  return Array.from({ length: numWeeks }, (_, w) => {
    const monday = addDays(start, w * 7);
    const month = parseDateKey(monday).getMonth();
    const monthLabel = month !== previousMonth ? `${month + 1}月` : undefined;
    previousMonth = month;
    return { weekIndex: w, monthLabel, days: Array.from({ length: 7 }, (_, d) => {
      const key = addDays(monday, d);
      return { dateKey: key, isFuture: key > end, activity: map[key] ?? emptyActivity(key) };
    }) };
  });
}
export function computeStreaks(map: Record<string, DailyActivity>, today: string): { currentStreak: number; longestStreak: number } {
  let cursor = map[today]?.score > 0 ? today : addDays(today, -1);
  let currentStreak = 0;
  while (map[cursor]?.score > 0) { currentStreak++; cursor = addDays(cursor, -1); }
  let longestStreak = 0, run = 0, previous = '';
  Object.keys(map).filter(k => k <= today && map[k].score > 0).sort().forEach(k => {
    run = previous && addDays(previous, 1) === k ? run + 1 : 1;
    longestStreak = Math.max(longestStreak, run); previous = k;
  });
  return { currentStreak, longestStreak };
}
export interface RecentDayPoint { dateKey: string; shortLabel: string; weekdayLabel: string; focusMinutes: number; completedTodos: number }
export function buildRecentDaysSeries(map: Record<string, DailyActivity>, today: string, days = 7): RecentDayPoint[] {
  return Array.from({ length: days }, (_, i) => {
    const key = addDays(today, i - days + 1);
    return { dateKey: key, shortLabel: formatShortMonthDay(key), weekdayLabel: `周${'日一二三四五六'[parseDateKey(key).getDay()]}`, focusMinutes: map[key]?.focusMinutes ?? 0, completedTodos: map[key]?.completedTodos ?? 0 };
  });
}
export interface SummaryMetrics { todayFocusMinutes: number; last30DaysFocusMinutes: number; last30DaysCompletedTodos: number; currentStreak: number; longestStreak: number }
export function computeSummaryMetrics(map: Record<string, DailyActivity>, today: string): SummaryMetrics {
  const recent = buildRecentDaysSeries(map, today, 30);
  return { todayFocusMinutes: map[today]?.focusMinutes ?? 0, last30DaysFocusMinutes: recent.reduce((n, d) => n + d.focusMinutes, 0), last30DaysCompletedTodos: recent.reduce((n, d) => n + d.completedTodos, 0), ...computeStreaks(map, today) };
}
