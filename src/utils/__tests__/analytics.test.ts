import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildHeatmapWeeks, buildRecentDaysSeries, computeActivityLevel, computeDailyActivity, computeStreaks, computeSummaryMetrics } from '../analytics';
import { createBlankStudioData, createSeedStudioData, loadStudioData, saveStudioData, STUDIO_STORAGE_KEY, validateAndNormalizeImport } from '../storage';
import { addDays } from '../date';

describe('活动聚合与热力图', () => {
  it('各个分数边界对应五档强度', () => {
    expect([-1, 0, 1, 2, 3, 4, 5, 7, 8, 100].map(computeActivityLevel)).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
  });
  it('按完成日期聚合待办，短专注向上取整，并纳入日程与工作记录', () => {
    const data = createBlankStudioData();
    data.focusSessions = [15, 10].map((minutes, i) => ({ id: String(i), date: '2026-12-30', minutes, completedAtIso: '2026-12-30T03:00:00Z' }));
    data.todos = [
      { id: 't1', title: '任务', priority: 'high', category: '研发', completed: true, completedAt: '2026-12-30', dueDate: '2026-12-29', createdAt: '2026-12-28' },
      { id: 't2', title: '旧任务', priority: 'low', category: '日常', completed: true, dueDate: '2026-12-30', createdAt: '2026-12-28' },
      { id: 't3', title: '未完成', priority: 'low', category: '日常', completed: false, dueDate: '2026-12-30', createdAt: '2026-12-28' }
    ];
    data.events = [{ id: 'e', title: '日程', date: '2026-12-30', time: '09:00', tag: '日常' }];
    data.workUpdates = [{ id: 'u', date: '2026-12-30', title: '记录', detail: '', tag: '日常' }];
    const activity = computeDailyActivity(data)['2026-12-30'];
    expect(activity).toEqual({ dateKey: '2026-12-30', focusMinutes: 25, focusCount: 2, completedTodos: 2, workLogs: 2, score: 6, level: 3 });
    data.focusSessions.pop();
    expect(computeDailyActivity(data)['2026-12-30'].score).toBe(6);
  });
  it('20 列，每列周一至周日，保留本周未来格且禁用', () => {
    const weeks = buildHeatmapWeeks({}, '2026-12-30');
    expect(weeks).toHaveLength(20);
    expect(weeks.every(w => w.days.length === 7)).toBe(true);
    expect(weeks[19].days.map(d => d.dateKey)).toEqual(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
    expect(weeks[19].days.map(d => d.isFuture)).toEqual([false, false, false, true, true, true, true]);
    expect(weeks[0].monthLabel).toBeDefined();
  });
  it('今天未活跃时保留昨天结束的连续记录，并忽略未来', () => {
    const d = createBlankStudioData();
    d.workUpdates = ['2026-12-27', '2026-12-28', '2026-12-29', '2027-01-01'].map(date => ({ id: date, date, title: '', detail: '', tag: '' }));
    expect(computeStreaks(computeDailyActivity(d), '2026-12-30')).toEqual({ currentStreak: 3, longestStreak: 3 });
    d.workUpdates.push({ id: 'today', date: '2026-12-30', title: '', detail: '', tag: '' });
    expect(computeStreaks(computeDailyActivity(d), '2026-12-30')).toEqual({ currentStreak: 4, longestStreak: 4 });
    expect(computeStreaks({}, '2026-12-30')).toEqual({ currentStreak: 0, longestStreak: 0 });
  });
  it('近七日顺序与三十日窗口边界正确', () => {
    const data = createBlankStudioData();
    data.focusSessions = [-30, -29, 0, 1].map((offset, i) => ({ id: String(i), date: addDays('2026-12-30', offset), minutes: 25, completedAtIso: '2026-12-30T03:00:00Z' }));
    const map = computeDailyActivity(data);
    const series = buildRecentDaysSeries(map, '2026-12-30');
    expect(series).toHaveLength(7);
    expect(series[0].dateKey).toBe('2026-12-24');
    expect(series[6].focusMinutes).toBe(25);
    expect(computeSummaryMetrics(map, '2026-12-30').last30DaysFocusMinutes).toBe(50);
  });
});

describe('动态种子与备份验证', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('种子可导入，任意日期均包含今天两次 25 分钟专注和连续历史', () => {
    for (const today of ['2026-12-30', '2027-01-01', '2028-02-29']) {
      const data = createSeedStudioData(today);
      expect(validateAndNormalizeImport(data).ok).toBe(true);
      expect(data.focusSessions).toHaveLength(38);
      expect(data.focusSessions.filter(s => s.date === today).reduce((n, s) => n + s.minutes, 0)).toBe(50);
      expect(computeSummaryMetrics(computeDailyActivity(data), today).currentStreak).toBeGreaterThanOrEqual(8);
    }
  });
  it('拒绝坏 JSON 对象、无效日期、重复编号、不安全链接与非法时长', () => {
    for (const raw of [null, [], {}, { version: 2 }, { ...createSeedStudioData(), todos: 'wrong' }]) expect(validateAndNormalizeImport(raw).ok).toBe(false);
    const wrongDate = createSeedStudioData(); wrongDate.events[0].date = '2026-02-30'; expect(validateAndNormalizeImport(wrongDate).ok).toBe(false);
    const duplicate = createSeedStudioData(); duplicate.todos.push({ ...duplicate.todos[0] }); expect(validateAndNormalizeImport(duplicate).ok).toBe(false);
    const wrongDuration = createSeedStudioData(); wrongDuration.pomodoroSettings.focusMinutes = 0; expect(validateAndNormalizeImport(wrongDuration).ok).toBe(false);
    wrongDuration.pomodoroSettings.focusMinutes = 181; expect(validateAndNormalizeImport(wrongDuration).ok).toBe(false);
    const wrongLink = createSeedStudioData(); wrongLink.profile.websiteUrl = 'javascript:alert(1)'; expect(validateAndNormalizeImport(wrongLink).ok).toBe(false);
    const wrongRecord = createSeedStudioData(); wrongRecord.focusSessions[0].minutes = NaN; expect(validateAndNormalizeImport(wrongRecord).ok).toBe(false);
    const cyclic = { ...createSeedStudioData(), extra: {} as unknown }; cyclic.extra = cyclic;
    expect(validateAndNormalizeImport(cyclic).ok).toBe(false);
  });
  it('空白模式保留名片与主题，清空工作记录', () => {
    const seed = createSeedStudioData();
    const blank = createBlankStudioData(seed.profile, 'dark');
    expect(blank.profile).toEqual(seed.profile); expect(blank.theme).toBe('dark');
    expect([blank.projects, blank.todos, blank.events, blank.workUpdates, blank.focusSessions].every(a => a.length === 0)).toBe(true);
    expect(validateAndNormalizeImport(blank).ok).toBe(true);
  });
  it('受限存储与损坏缓存安全回退，正常存储可恢复', () => {
    vi.stubGlobal('localStorage', { getItem: () => '{broken', setItem: () => { throw new Error('full'); } });
    expect(loadStudioData().version).toBe(1); expect(() => saveStudioData(createSeedStudioData())).not.toThrow();
    const data = createBlankStudioData(undefined, 'dark');
    const setItem = vi.fn(); vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(data), setItem });
    expect(loadStudioData()).toEqual(data); saveStudioData(data);
    expect(setItem).toHaveBeenCalledWith(STUDIO_STORAGE_KEY, JSON.stringify(data));
  });
});
