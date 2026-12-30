import type { ProfileInfo, StudioData, ThemeMode } from '../types/studio';
import { addDays, getTodayDateKey, isValidDateKey, parseDateKey } from './date';

export const STUDIO_STORAGE_KEY = 'personal-studio-bento-v1';
export function createSeedStudioData(todayKey = getTodayDateKey()): StudioData {
  const day = (offset: number) => addDays(todayKey, offset);
  return {
    version: 1, theme: 'light',
    profile: { name: '林知行', handle: '@linzhixing', role: '全栈工程师 · 独立产品构建者', bio: '在代码与设计之间，构建有用、好用的数字产品。关注开发者工具与清晰的界面，也认真记录每一天的小步前进。', statusText: '正在专注推进个人工作台与设计系统', location: '上海 · UTC+8', skills: ['TypeScript', 'React', 'Node.js', '系统设计', '交互动效', '产品架构'], githubUrl: 'https://github.com/linzhixing', email: 'hello@example.com', websiteUrl: 'https://example.com' },
    projects: [
      { id: 'project-1', title: '个人工作台', summary: '把项目、日程与专注时刻收进同一个空间。为独立创作者打造轻盈、可持续的日常工作流。', category: '核心项目', status: '进行中', highlight: '提效 42% · 日均稳定运行', tags: ['React', 'TypeScript', '本地优先'], updatedAt: day(0), featured: true },
      { id: 'project-2', title: '轻舟开发工具箱', summary: '为重复的开发工作减负。一组开箱即用的命令行工具，让构建、检查与发布更加从容。', category: '开源工具', status: '已上线', highlight: '12 个实用模块 · 开箱即用', tags: ['Node.js', '命令行', '开源'], link: 'https://github.com', updatedAt: day(-2) },
      { id: 'project-3', title: '从零搭建可靠服务', summary: '记录一套可观测、可测试的服务架构。从接口设计到性能优化，把实践沉淀为可复用的经验。', category: '技术实践', status: '持续迭代', highlight: '响应耗时降低 35%', tags: ['系统设计', '性能优化', '工程实践'], updatedAt: day(-4) },
      { id: 'project-4', title: '留白 · 界面实验室', summary: '探索文字、秩序与微交互的关系。用克制的视觉语言，让复杂的信息变得自然易读。', category: '设计探索', status: '持续迭代', highlight: '24 个组件 · 双主题设计', tags: ['设计系统', '交互动效', '可访问性'], updatedAt: day(-6) }
    ],
    workUpdates: [
      { id: 'update-1', date: day(0), title: '让专注有迹可循', detail: '完成工作台的专注统计，把每一次投入转化为可见的积累。', tag: '产品进展' },
      { id: 'update-2', date: day(-2), title: '发布轻舟工具箱新版本', detail: '简化初始化流程，补齐使用文档与边界检查。', tag: '版本发布' },
      { id: 'update-3', date: day(-5), title: '整理双主题设计规范', detail: '统一色彩、间距与交互状态，为后续组件保持一致性。', tag: '设计记录' },
      { id: 'update-4', date: day(-9), title: '一次关于性能的复盘', detail: '从真实调用链出发，记录慢请求的定位过程与改进思路。', tag: '技术笔记' }
    ],
    todos: [
      { id: 'todo-1', title: '打磨工作台的日历交互', completed: false, priority: 'high', category: '研发', dueDate: day(0), createdAt: day(-1), focusMinutes: 25 },
      { id: 'todo-2', title: '整理设计系统的色彩规范', completed: false, priority: 'medium', category: '设计', dueDate: day(0), createdAt: day(-2) },
      { id: 'todo-3', title: '写下本周的产品思考', completed: false, priority: 'low', category: '写作', dueDate: day(0), createdAt: day(0) },
      { id: 'todo-4', title: '检查新版本发布清单', completed: true, priority: 'high', category: '研发', dueDate: day(0), createdAt: day(-1), completedAt: day(0), focusMinutes: 25 },
      { id: 'todo-5', title: '散步，给思绪留一点空白', completed: true, priority: 'low', category: '日常', dueDate: day(0), createdAt: day(0), completedAt: day(0) },
      { id: 'todo-6', title: '规划下一轮组件迭代', completed: false, priority: 'medium', category: '设计', dueDate: day(1), createdAt: day(0) }
    ],
    events: [
      { id: 'event-1', date: day(0), time: '14:00', title: '工作台设计评审', tag: '会议', note: '梳理日历与任务之间的联动。' },
      { id: 'event-2', date: day(1), time: '10:30', title: '每周计划与回顾', tag: '日常' },
      { id: 'event-3', date: day(3), time: '16:00', title: '工具箱新版本发布', tag: '发布' },
      { id: 'event-4', date: day(-2), time: '15:00', title: '设计系统第一阶段完成', tag: '里程碑' }
    ],
    focusSessions: Array.from({ length: 38 }, (_, i) => {
      const offset = i < 2 ? 0 : i < 10 ? -(i - 1) : -(10 + Math.floor((i - 10) * 79 / 27));
      const date = day(offset);
      const at = parseDateKey(date); at.setHours(i % 2 ? 15 : 10);
      return { id: `focus-${i}`, date, minutes: i < 2 ? 25 : [25, 50, 25, 45][i % 4], completedAtIso: at.toISOString(), ...(i < 2 ? { taskId: i ? 'todo-4' : 'todo-1', taskTitle: i ? '检查新版本发布清单' : '打磨工作台的日历交互' } : {}) };
    }),
    pomodoroSettings: { focusMinutes: 25, shortBreakMinutes: 5, longBreakMinutes: 15, soundEnabled: true }
  };
}
export function createBlankStudioData(existingProfile?: ProfileInfo, theme: ThemeMode = 'light'): StudioData {
  return { version: 1, theme, profile: existingProfile ?? { name: '我的工作台', handle: '@studio', role: '创造，记录，持续前进', bio: '', statusText: '从今天开始', location: '', skills: [], githubUrl: '', email: '', websiteUrl: '' }, projects: [], workUpdates: [], todos: [], events: [], focusSessions: [], pomodoroSettings: { focusMinutes: 25, shortBreakMinutes: 5, longBreakMinutes: 15, soundEnabled: true } };
}
const object = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown): v is string => typeof v === 'string';
const strings = (v: unknown): v is string[] => Array.isArray(v) && v.every(text);
const oneOf = (v: unknown, values: string[]) => text(v) && values.includes(v);
const date = (v: unknown) => text(v) && isValidDateKey(v);
const optionalText = (v: unknown) => v === undefined || text(v);
const positive = (v: unknown, max: number) => typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= max;
const safeUrl = (v: unknown) => text(v) && (v === '' || /^https?:\/\//i.test(v)) && (v === '' || (() => { try { return Boolean(new URL(v).hostname); } catch { return false; } })());
export function validateAndNormalizeImport(raw: unknown): { ok: true; data: StudioData } | { ok: false; error: string } {
  const fail = (error: string) => ({ ok: false as const, error });
  if (!object(raw) || raw.version !== 1) return fail('备份格式或版本不正确，请选择版本 1 的工作台备份。');
  if (!oneOf(raw.theme, ['light', 'dark'])) return fail('主题设置无效。');
  if (!object(raw.profile)) return fail('缺少完整的个人名片。');
  const p = raw.profile;
  if (!['name', 'handle', 'role', 'bio', 'statusText', 'location', 'githubUrl', 'email', 'websiteUrl'].every(k => text(p[k])) || !strings(p.skills) || !safeUrl(p.githubUrl) || !safeUrl(p.websiteUrl) || /[\r\n]/.test(String(p.email))) return fail('个人名片字段或链接无效，链接须以 http:// 或 https:// 开头。');
  const s = raw.pomodoroSettings;
  if (!object(s) || !positive(s.focusMinutes, 180) || !positive(s.shortBreakMinutes, 60) || !positive(s.longBreakMinutes, 120) || ![s.focusMinutes, s.shortBreakMinutes, s.longBreakMinutes].every(Number.isInteger) || typeof s.soundEnabled !== 'boolean') return fail('番茄钟时长无效：专注 1–180 分钟，短休 1–60 分钟，长休 1–120 分钟。');
  const validators: Record<string, (v: Record<string, unknown>) => boolean> = {
    projects: v => ['title', 'summary', 'highlight'].every(k => text(v[k])) && oneOf(v.category, ['核心项目', '开源工具', '技术实践', '设计探索']) && oneOf(v.status, ['进行中', '已上线', '持续迭代']) && strings(v.tags) && date(v.updatedAt) && (v.link === undefined || safeUrl(v.link)) && (v.featured === undefined || typeof v.featured === 'boolean'),
    workUpdates: v => date(v.date) && ['title', 'detail', 'tag'].every(k => text(v[k])),
    todos: v => text(v.title) && typeof v.completed === 'boolean' && oneOf(v.priority, ['high', 'medium', 'low']) && oneOf(v.category, ['研发', '设计', '写作', '日常']) && date(v.dueDate) && date(v.createdAt) && (v.completedAt === undefined || date(v.completedAt)) && (v.focusMinutes === undefined || (typeof v.focusMinutes === 'number' && Number.isFinite(v.focusMinutes) && v.focusMinutes >= 0)),
    events: v => date(v.date) && text(v.time) && /^([01]\d|2[0-3]):[0-5]\d$/.test(v.time) && text(v.title) && oneOf(v.tag, ['会议', '里程碑', '日常', '发布']) && optionalText(v.note),
    focusSessions: v => date(v.date) && positive(v.minutes, 180) && optionalText(v.taskId) && optionalText(v.taskTitle) && text(v.completedAtIso) && Number.isFinite(Date.parse(v.completedAtIso))
  };
  const labels: Record<string, string> = { projects: '项目', workUpdates: '工作动态', todos: '待办', events: '日程', focusSessions: '专注记录' };
  for (const [key, validate] of Object.entries(validators)) {
    const items = raw[key];
    if (!Array.isArray(items)) return fail(`${labels[key]}必须为列表。`);
    const ids = new Set<string>();
    for (const item of items) {
      if (!object(item) || !text(item.id) || !item.id.trim() || ids.has(item.id) || !validate(item)) return fail(`${labels[key]}中存在无效字段、日期或重复编号。`);
      ids.add(item.id);
    }
  }
  // Copy JSON-only validated data so caller-owned objects cannot mutate the store.
  try { return { ok: true, data: JSON.parse(JSON.stringify(raw)) as StudioData }; }
  catch { return fail('备份包含无法读取的数据，请选择有效的 JSON 文件。'); }
}
export function loadStudioData(): StudioData {
  try {
    const raw = localStorage.getItem(STUDIO_STORAGE_KEY);
    if (raw) { const result = validateAndNormalizeImport(JSON.parse(raw)); if (result.ok) return result.data; }
  } catch { /* Private browsing or a damaged backup: start with the demo. */ }
  return createSeedStudioData();
}
export function saveStudioData(data: StudioData): void {
  try { localStorage.setItem(STUDIO_STORAGE_KEY, JSON.stringify(data)); } catch { /* Storage can be disabled or full; the current session remains usable. */ }
}
