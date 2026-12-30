import { useEffect, useMemo, useState } from 'react';
import { ChevronUp, Sprout } from 'lucide-react';
import HeaderBar from './components/HeaderBar';
import HeroProfileCard from './components/HeroProfileCard';
import PomodoroCard from './components/PomodoroCard';
import TodoCard from './components/TodoCard';
import CalendarCard from './components/CalendarCard';
import HeatmapStatsCard from './components/HeatmapStatsCard';
import WorkShowcase from './components/WorkShowcase';
import ProfileModal from './components/ProfileModal';
import ProjectModal from './components/ProjectModal';
import DataBackupModal from './components/DataBackupModal';
import { useStudioStore } from './hooks/useStudioStore';
import { computeDailyActivity, computeSummaryMetrics } from './utils/analytics';
import { formatChineseDateLabel, getTodayDateKey } from './utils/date';
import type { ProjectItem, StudioData, TodoItem, ViewMode } from './types/studio';

export default function App() {
  const store = useStudioStore();
  const { data } = store;
  const [today, setToday] = useState(getTodayDateKey);
  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [selectedDate, setSelectedDate] = useState(getTodayDateKey);
  const [activeTaskId, setActiveTaskId] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [projectModal, setProjectModal] = useState<ProjectItem | 'new' | null>(null);
  const [timerEpoch, setTimerEpoch] = useState(0);
  const [isTimerRunning, setTimerRunning] = useState(false);
  useEffect(() => { const interval = window.setInterval(() => setToday(getTodayDateKey()), 1000); return () => window.clearInterval(interval); }, []);
  useEffect(() => { if (!data.todos.some(t => t.id === activeTaskId && !t.completed)) setActiveTaskId(''); }, [data.todos, activeTaskId]);
  const activityMap = useMemo(() => computeDailyActivity(data), [data]);
  const metrics = computeSummaryMetrics(activityMap, today);
  const resetTransient = () => { setTimerEpoch(n => n + 1); setTimerRunning(false); setActiveTaskId(''); setSelectedDate(getTodayDateKey()); };
  const onImport = (next: StudioData) => { store.importData(next); resetTransient(); };
  const focusComplete = (minutes: number, task?: TodoItem) => store.recordFocusSession({ minutes, taskId: task?.id, taskTitle: task?.title });
  return <><a className="skip-link" href="#main">跳至主要内容</a><HeaderBar profile={data.profile} theme={data.theme} viewMode={viewMode} onViewChange={setViewMode} onEdit={() => setProfileOpen(true)} onBackup={() => setBackupOpen(true)} onToggleTheme={store.toggleTheme} />
    <main id="main" className={`studio-shell view-${viewMode}`}><div className="page-intro"><div><span className="eyebrow"><Sprout size={15} />一个属于自己的创作空间</span><h1>{viewMode === 'overview' ? '认真生活，持续创造' : viewMode === 'showcase' ? '让作品，替自己说话' : '此刻，只做一件事'}<span className="orange-period">。</span></h1><p>{viewMode === 'overview' ? '把日常的灵感与专注，慢慢积累成自己的作品。' : viewMode === 'showcase' ? '记录走过的路，也为下一个想法留一个位置。' : '安排好今天的节奏，让每一份投入都有回响。'}</p></div><div className="intro-date"><strong>{formatChineseDateLabel(today)}</strong><span>{data.profile.statusText}</span></div></div>
      <div className="bento-grid"><div className="hero-slot" hidden={viewMode !== 'overview'}><HeroProfileCard profile={data.profile} metrics={metrics} todayTodos={data.todos.filter(t => t.dueDate === today)} projectCount={data.projects.length} onEdit={() => setProfileOpen(true)} /></div>
        <div className="pomodoro-slot" hidden={viewMode === 'showcase'}><PomodoroCard key={timerEpoch} settings={data.pomodoroSettings} todos={data.todos} activeTaskId={activeTaskId} onBind={setActiveTaskId} onSettings={store.updatePomodoroSettings} onComplete={focusComplete} onToggleTodo={store.toggleTodo} onRunningChange={setTimerRunning} /></div>
        <div className="todo-slot" hidden={viewMode === 'showcase'}><TodoCard todos={data.todos} selectedDate={selectedDate} activeTaskId={activeTaskId} isTimerRunning={isTimerRunning} onSelectDate={setSelectedDate} onAdd={store.addTodo} onToggle={store.toggleTodo} onDelete={store.deleteTodo} onClear={store.clearCompletedTodos} onBind={setActiveTaskId} /></div>
        <div className="calendar-slot" hidden={viewMode === 'showcase'}><CalendarCard selectedDate={selectedDate} onSelectDate={setSelectedDate} todos={data.todos} events={data.events} activityMap={activityMap} onToggleTodo={store.toggleTodo} onAddEvent={store.addEvent} onDeleteEvent={store.deleteEvent} /></div>
        <div className="analytics-slot" hidden={viewMode === 'showcase'}><HeatmapStatsCard activityMap={activityMap} selectedDate={selectedDate} onSelectDate={setSelectedDate} /></div>
      </div>
      <div hidden={viewMode === 'workspace'}><WorkShowcase projects={data.projects} updates={data.workUpdates} selectedDate={selectedDate} onSelectDate={setSelectedDate} onAddProject={() => setProjectModal('new')} onEditProject={setProjectModal} onDeleteProject={store.deleteProject} onAddUpdate={store.addWorkUpdate} onDeleteUpdate={store.deleteWorkUpdate} /></div>
      <footer className="footer"><span><span className="footer-mark">{data.profile.name.slice(0, 1)}</span>小步向前，日有所长。</span><span>版本 1.0 · 数据仅保存在本机浏览器</span><button className="quiet" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>回到顶部<ChevronUp size={14} /></button></footer>
    </main>
    {profileOpen && <ProfileModal profile={data.profile} onClose={() => setProfileOpen(false)} onSave={store.updateProfile} />}
    {projectModal && <ProjectModal project={projectModal === 'new' ? undefined : projectModal} onClose={() => setProjectModal(null)} onSave={p => projectModal === 'new' ? store.addProject(p) : store.updateProject({ ...p, id: projectModal.id })} />}
    {backupOpen && <DataBackupModal data={data} onImport={onImport} onReset={() => { store.resetToDemoData(); resetTransient(); }} onClear={() => { store.clearAllWorkData(); resetTransient(); }} onClose={() => setBackupOpen(false)} />}
  </>;
}
