import { useEffect, useState } from 'react';
import { CalendarDays, Check, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import type { CalendarEvent, CalendarEventTag, TodoItem } from '../types/studio';
import type { DailyActivity } from '../utils/analytics';
import { buildMonthGrid, formatChineseDateLabel, getTodayDateKey, parseDateKey } from '../utils/date';
interface Props { selectedDate: string; onSelectDate: (key: string) => void; todos: TodoItem[]; events: CalendarEvent[]; activityMap: Record<string, DailyActivity>; onToggleTodo: (id: string) => void; onAddEvent: (e: Omit<CalendarEvent, 'id'>) => void; onDeleteEvent: (id: string) => void }
export default function CalendarCard({ selectedDate, onSelectDate, todos, events, activityMap, onToggleTodo, onAddEvent, onDeleteEvent }: Props) {
  const [month, setMonth] = useState(() => parseDateKey(selectedDate));
  useEffect(() => setMonth(parseDateKey(selectedDate)), [selectedDate]);
  const cells = buildMonthGrid(month.getFullYear(), month.getMonth());
  const dayTodos = todos.filter(t => t.dueDate === selectedDate);
  const dayEvents = events.filter(e => e.date === selectedDate).sort((a, b) => a.time.localeCompare(b.time));
  const move = (delta: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1, 12));
  return <section className="card calendar-card" aria-labelledby="calendar-title">
    <div className="calendar-main"><div className="card-heading"><h2 id="calendar-title"><CalendarDays size={19} />日程与计划</h2><button className="quiet small" onClick={() => { const today = getTodayDateKey(); onSelectDate(today); setMonth(parseDateKey(today)); }}>回到今天</button></div>
      <div className="month-navigation"><strong>{month.getFullYear()}年 <span>{month.getMonth() + 1}月</span></strong><div className="row"><button className="icon-button" aria-label="上个月" onClick={() => move(-1)}><ChevronLeft size={18} /></button><button className="icon-button" aria-label="下个月" onClick={() => move(1)}><ChevronRight size={18} /></button></div></div>
      <div className="calendar-grid"><div className="weekday-row">{'一二三四五六日'.split('').map(d => <span key={d}>{d}</span>)}</div><div className="calendar-days">{cells.map(c => {
        const taskList = todos.filter(t => t.dueDate === c.dateKey);
        const activity = activityMap[c.dateKey];
        const eventCount = events.filter(e => e.date === c.dateKey).length;
        return <button key={c.dateKey} onClick={() => onSelectDate(c.dateKey)} aria-label={`${formatChineseDateLabel(c.dateKey)}，${taskList.length}项待办，${eventCount}项日程，专注${activity?.focusMinutes ?? 0}分钟`} aria-pressed={selectedDate === c.dateKey} aria-current={c.isToday ? 'date' : undefined} className={`calendar-day ${!c.inCurrentMonth ? 'outside' : ''} ${c.isToday ? 'today' : ''} ${selectedDate === c.dateKey ? 'selected' : ''} ${activity?.focusMinutes ? 'has-focus' : ''}`}><span>{c.dayOfMonth}</span><div className="day-dots">{taskList.some(t => !t.completed) && <i className="pending" />}{taskList.some(t => t.completed) && <i className="done" />}{eventCount > 0 && <i className="event" />}</div></button>;
      })}</div></div><div className="calendar-legend"><span><i className="pending" />待办</span><span><i className="done" />已完成</span><span><i className="event" />日程</span><span className="muted">点击日期，安排一天</span></div>
    </div>
    <aside className="day-inspector" aria-label="所选日期详情"><div className="inspector-date"><span className="eyebrow">这一天</span><h3>{formatChineseDateLabel(selectedDate)}</h3><p>专注 <strong>{activityMap[selectedDate]?.focusMinutes ?? 0}</strong> 分钟<span>·</span>完成 <strong>{activityMap[selectedDate]?.completedTodos ?? 0}</strong> 项</p></div>
      <div className="day-events">{dayEvents.length ? dayEvents.map(e => <div className="day-event" key={e.id}><span className="event-time">{e.time}</span><div><strong>{e.title}</strong><span className="category-tag">{e.tag}</span>{e.note && <p>{e.note}</p>}</div><button className="icon-button delete-button" aria-label={`删除日程：${e.title}`} onClick={() => onDeleteEvent(e.id)}><Trash2 size={13} /></button></div>) : <p className="muted empty-line">暂无日程，自由安排。</p>}</div>
      <form className="event-form" onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); const title = String(f.get('title')).trim(); if (!title) return; onAddEvent({ date: selectedDate, time: String(f.get('time')), tag: f.get('tag') as CalendarEventTag, title }); (e.currentTarget.elements.namedItem('title') as HTMLInputElement).value = ''; }}><div className="row"><input type="time" name="time" aria-label="日程时间" required defaultValue="09:00" /><select name="tag" aria-label="日程标签">{['会议', '里程碑', '日常', '发布'].map(t => <option key={t}>{t}</option>)}</select></div><div className="row"><input name="title" placeholder="为这一天添一项日程" aria-label="日程标题" required maxLength={150} /><button className="icon-button primary" type="submit" aria-label="添加日程"><Plus size={17} /></button></div></form>
      <div className="inspector-todos"><h4>当天待办 <span>{dayTodos.length}</span></h4>{!dayTodos.length && <p className="muted">还没有安排任务。</p>}{dayTodos.map(t => <label className={t.completed ? 'complete' : ''} key={t.id}><input type="checkbox" checked={t.completed} onChange={() => onToggleTodo(t.id)} /><span className="mini-checkbox">{t.completed && <Check size={11} />}</span><span>{t.title}</span></label>)}</div>
    </aside>
  </section>;
}
