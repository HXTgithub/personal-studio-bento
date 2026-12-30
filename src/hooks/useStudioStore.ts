import { useEffect, useState } from 'react';
import type { CalendarEvent, FocusSession, PomodoroSettings, ProfileInfo, ProjectItem, StudioData, TodoCategory, TodoPriority, WorkUpdate } from '../types/studio';
import { getTodayDateKey } from '../utils/date';
import { createBlankStudioData, createSeedStudioData, loadStudioData, saveStudioData } from '../utils/storage';

const id = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
export function useStudioStore() {
  const [data, setData] = useState<StudioData>(loadStudioData);
  useEffect(() => { saveStudioData(data); document.documentElement.dataset.theme = data.theme; }, [data]);
  return {
    data,
    toggleTheme: () => setData(d => ({ ...d, theme: d.theme === 'light' ? 'dark' : 'light' })),
    updateProfile: (profile: ProfileInfo) => setData(d => ({ ...d, profile })),
    addProject: (p: Omit<ProjectItem, 'id'>) => setData(d => ({ ...d, projects: [...d.projects, { ...p, id: id() }] })),
    updateProject: (p: ProjectItem) => setData(d => ({ ...d, projects: d.projects.map(v => v.id === p.id ? p : v) })),
    deleteProject: (key: string) => setData(d => ({ ...d, projects: d.projects.filter(p => p.id !== key) })),
    addWorkUpdate: (u: Omit<WorkUpdate, 'id'>) => setData(d => ({ ...d, workUpdates: [{ ...u, id: id() }, ...d.workUpdates] })),
    deleteWorkUpdate: (key: string) => setData(d => ({ ...d, workUpdates: d.workUpdates.filter(u => u.id !== key) })),
    addTodo: (input: { title: string; priority: TodoPriority; category: TodoCategory; dueDate: string }) => { if (input.title.trim()) setData(d => ({ ...d, todos: [...d.todos, { ...input, title: input.title.trim(), id: id(), completed: false, createdAt: getTodayDateKey() }] })); },
    toggleTodo: (key: string) => setData(d => ({ ...d, todos: d.todos.map(t => t.id === key ? { ...t, completed: !t.completed, completedAt: t.completed ? undefined : getTodayDateKey() } : t) })),
    deleteTodo: (key: string) => setData(d => ({ ...d, todos: d.todos.filter(t => t.id !== key) })),
    clearCompletedTodos: () => setData(d => ({ ...d, todos: d.todos.filter(t => !t.completed) })),
    addEvent: (e: Omit<CalendarEvent, 'id'>) => setData(d => ({ ...d, events: [...d.events, { ...e, id: id() }] })),
    deleteEvent: (key: string) => setData(d => ({ ...d, events: d.events.filter(e => e.id !== key) })),
    recordFocusSession: (s: { minutes: number; taskId?: string; taskTitle?: string; date?: string }) => {
      const session: FocusSession = { ...s, id: id(), date: s.date ?? getTodayDateKey(), completedAtIso: new Date().toISOString() };
      setData(d => ({ ...d, focusSessions: [...d.focusSessions, session], todos: d.todos.map(t => t.id === s.taskId ? { ...t, focusMinutes: (t.focusMinutes ?? 0) + s.minutes } : t) }));
    },
    updatePomodoroSettings: (pomodoroSettings: PomodoroSettings) => setData(d => ({ ...d, pomodoroSettings })),
    importData: (next: StudioData) => setData(next),
    resetToDemoData: () => setData(d => ({ ...createSeedStudioData(), theme: d.theme })),
    clearAllWorkData: () => setData(d => createBlankStudioData(d.profile, d.theme))
  };
}
export type StudioStore = ReturnType<typeof useStudioStore>;
