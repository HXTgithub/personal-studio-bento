const pad = (n: number) => String(n).padStart(2, '0');
export function formatDateKey(date: Date): string {
  return `${String(date.getFullYear()).padStart(4, '0')}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
export const getTodayDateKey = (): string => formatDateKey(new Date());
export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
}
export function addDays(dateKey: string, deltaDays: number): string {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + deltaDays);
  return formatDateKey(date);
}
export const getWeekdayMondayIndex = (key: string): number => (parseDateKey(key).getDay() + 6) % 7;
export interface CalendarCell { dateKey: string; dayOfMonth: number; inCurrentMonth: boolean; isToday: boolean }
export function buildMonthGrid(year: number, monthZeroBased: number, todayKey = getTodayDateKey()): CalendarCell[] {
  const first = new Date(year, monthZeroBased, 1, 12);
  const start = addDays(formatDateKey(first), -getWeekdayMondayIndex(formatDateKey(first)));
  return Array.from({ length: 42 }, (_, i) => {
    const dateKey = addDays(start, i);
    const date = parseDateKey(dateKey);
    return { dateKey, dayOfMonth: date.getDate(), inCurrentMonth: date.getMonth() === first.getMonth() && date.getFullYear() === first.getFullYear(), isToday: dateKey === todayKey };
  });
}
export const formatChineseDateLabel = (key: string): string => {
  const d = parseDateKey(key);
  return `${d.getMonth() + 1}月${d.getDate()}日 周${'日一二三四五六'[d.getDay()]}`;
};
export const formatShortMonthDay = (key: string): string => `${pad(parseDateKey(key).getMonth() + 1)}/${pad(parseDateKey(key).getDate())}`;
export function isValidDateKey(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && formatDateKey(parseDateKey(value)) === value;
}
