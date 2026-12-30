export type ThemeMode = 'light' | 'dark';
export type ViewMode = 'overview' | 'showcase' | 'workspace';
export type TodoPriority = 'high' | 'medium' | 'low';
export type TodoCategory = '研发' | '设计' | '写作' | '日常';
export type ProjectCategory = '核心项目' | '开源工具' | '技术实践' | '设计探索';
export type ProjectStatus = '进行中' | '已上线' | '持续迭代';
export type CalendarEventTag = '会议' | '里程碑' | '日常' | '发布';
export type PomodoroPhase = 'focus' | 'shortBreak' | 'longBreak';

export interface ProfileInfo {
  name: string; handle: string; role: string; bio: string; statusText: string;
  location: string; skills: string[]; githubUrl: string; email: string; websiteUrl: string;
}
export interface ProjectItem {
  id: string; title: string; summary: string; category: ProjectCategory;
  status: ProjectStatus; highlight: string; tags: string[]; link?: string;
  updatedAt: string; featured?: boolean;
}
export interface WorkUpdate { id: string; date: string; title: string; detail: string; tag: string }
export interface TodoItem {
  id: string; title: string; completed: boolean; priority: TodoPriority;
  category: TodoCategory; dueDate: string; createdAt: string;
  completedAt?: string; focusMinutes?: number;
}
export interface CalendarEvent { id: string; date: string; time: string; title: string; tag: CalendarEventTag; note?: string }
export interface FocusSession { id: string; date: string; minutes: number; taskId?: string; taskTitle?: string; completedAtIso: string }
export interface PomodoroSettings { focusMinutes: number; shortBreakMinutes: number; longBreakMinutes: number; soundEnabled: boolean }
export interface StudioData {
  version: 1; theme: ThemeMode; profile: ProfileInfo; projects: ProjectItem[];
  workUpdates: WorkUpdate[]; todos: TodoItem[]; events: CalendarEvent[];
  focusSessions: FocusSession[]; pomodoroSettings: PomodoroSettings;
}
