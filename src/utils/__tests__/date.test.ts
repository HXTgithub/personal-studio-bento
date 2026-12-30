import { describe, expect, it } from 'vitest';
import { addDays, buildMonthGrid, formatChineseDateLabel, formatDateKey, formatShortMonthDay, getWeekdayMondayIndex, isValidDateKey, parseDateKey } from '../date';

describe('本地日期', () => {
  it('使用本地年月日，不受 UTC 偏移影响', () => {
    expect(formatDateKey(new Date(2026, 11, 30, 0, 1))).toBe('2026-12-30');
    expect(formatDateKey(new Date(2026, 0, 2, 23, 59))).toBe('2026-01-02');
    expect(parseDateKey('2026-12-30').getHours()).toBe(12);
  });
  it('跨年与跨闰日加减', () => {
    expect(addDays('2026-12-30', 2)).toBe('2027-01-01');
    expect(addDays('2027-01-01', -2)).toBe('2026-12-30');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2028-02-29', 1)).toBe('2028-03-01');
  });
  it('日历固定 42 格，周一开始，正确标记今天与跨月', () => {
    const grid = buildMonthGrid(2026, 11, '2026-12-30');
    expect(grid).toHaveLength(42);
    expect(grid[0].dateKey).toBe('2026-11-30');
    expect(getWeekdayMondayIndex(grid[0].dateKey)).toBe(0);
    expect(grid[0].inCurrentMonth).toBe(false);
    expect(grid.find(c => c.dateKey === '2026-12-30')).toEqual({ dateKey: '2026-12-30', dayOfMonth: 30, inCurrentMonth: true, isToday: true });
    expect(grid[41].dateKey).toBe('2027-01-10');
  });
  it('验证真实日历日期并输出中文标签', () => {
    expect(isValidDateKey('2026-02-29')).toBe(false);
    expect(isValidDateKey('2028-02-29')).toBe(true);
    expect(isValidDateKey('2026-13-01')).toBe(false);
    expect(isValidDateKey('2026-2-01')).toBe(false);
    expect(isValidDateKey('bad')).toBe(false);
    expect(formatChineseDateLabel('2026-12-30')).toBe('12月30日 周三');
    expect(formatShortMonthDay('2026-01-02')).toBe('01/02');
  });
});
