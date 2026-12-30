import { useEffect, useState } from 'react';
import { Check, CheckCheck, Circle, ListTodo, Plus, Timer, Trash2 } from 'lucide-react';
import type { TodoCategory, TodoItem, TodoPriority } from '../types/studio';
import { formatShortMonthDay } from '../utils/date';
interface Props { todos: TodoItem[]; selectedDate: string; activeTaskId: string; isTimerRunning: boolean; onSelectDate: (date: string) => void; onAdd: (t: { title: string; category: TodoCategory; priority: TodoPriority; dueDate: string }) => void; onToggle: (id: string) => void; onDelete: (id: string) => void; onClear: () => void; onBind: (id: string) => void }
export default function TodoCard({ todos, selectedDate, activeTaskId, isTimerRunning, onSelectDate, onAdd, onToggle, onDelete, onClear, onBind }: Props) {
  const [filter, setFilter] = useState('date');
  const [dueDate, setDueDate] = useState(selectedDate);
  const [manuallyChanged, setManuallyChanged] = useState(false);
  useEffect(() => { if (!manuallyChanged) setDueDate(selectedDate); }, [selectedDate, manuallyChanged]);
  const filtered = todos.filter(t => filter === 'date' ? t.dueDate === selectedDate : filter === 'pending' ? !t.completed : filter === 'done' ? t.completed : true);
  const completed = filtered.filter(t => t.completed).length;
  return <section className="card todo-card" aria-labelledby="todos-title">
    <div className="card-heading"><h2 id="todos-title"><ListTodo size={19} />待办清单 <span className="count-pill">{completed}/{filtered.length}</span></h2><button className="quiet small" disabled={!todos.some(t => t.completed)} onClick={onClear}><CheckCheck size={15} />清理已完成</button></div>
    <form className="todo-add" onSubmit={e => { e.preventDefault(); const form = e.currentTarget; const f = new FormData(form); const title = String(f.get('title')).trim(); if (!title) return; onAdd({ title, dueDate, priority: f.get('priority') as TodoPriority, category: f.get('category') as TodoCategory }); (form.elements.namedItem('title') as HTMLInputElement).value = ''; setManuallyChanged(false); }}>
      <div className="quick-input"><Plus size={17} /><input name="title" aria-label="新任务标题" placeholder="接下来，想完成什么？" required maxLength={200} autoComplete="off" /><button className="primary icon-button" type="submit" aria-label="添加任务"><Plus size={18} /></button></div>
      <div className="todo-options"><select name="priority" aria-label="任务优先级" defaultValue="medium"><option value="high">高优先级</option><option value="medium">中优先级</option><option value="low">低优先级</option></select><select name="category" aria-label="任务分类">{['研发', '设计', '写作', '日常'].map(c => <option key={c}>{c}</option>)}</select><input aria-label="任务截止日期" type="date" required value={dueDate} onChange={e => { setDueDate(e.target.value); setManuallyChanged(true); }} /></div>
      <span className="input-helper">添加到{manuallyChanged ? '指定日期' : '所选日期'} · {dueDate}</span>
    </form>
    <div className="filter-pills">{[{ key: 'date', label: `所选日期 (${formatShortMonthDay(selectedDate)})` }, { key: 'all', label: '全部' }, { key: 'pending', label: '进行中' }, { key: 'done', label: '已完成' }].map(f => <button key={f.key} className={filter === f.key ? 'active' : ''} aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>{f.label}</button>)}</div>
    <div className="todo-list">{filtered.length === 0 && <div className="empty-state"><Circle size={24} /><p>留一点空白，或写下新的计划。</p></div>}{filtered.map(t => <div className={`todo-row ${t.completed ? 'is-complete' : ''} ${activeTaskId === t.id && !t.completed ? 'is-bound' : ''}`} key={t.id}>
      <button role="checkbox" aria-checked={t.completed} aria-label={`${t.completed ? '取消完成' : '完成'}：${t.title}`} className="task-checkbox" onClick={() => onToggle(t.id)}>{t.completed && <Check size={13} strokeWidth={3} />}</button>
      <div className="todo-main"><span className="todo-title">{t.title}</span><div className="todo-meta"><span className={`priority-dot ${t.priority}`} title={`${({ high: '高', medium: '中', low: '低' })[t.priority]}优先级`} /><span className="category-tag">{t.category}</span><button className="date-tag" title="选择该日期" onClick={() => onSelectDate(t.dueDate)}>{formatShortMonthDay(t.dueDate)}</button>{Boolean(t.focusMinutes) && <span className="focus-tag"><Timer size={11} />{t.focusMinutes} 分钟</span>}</div></div>
      {!t.completed && <button className={`bind-button ${activeTaskId === t.id ? 'active' : ''}`} disabled={isTimerRunning} title={isTimerRunning ? '暂停后可更换专注任务' : '绑定到番茄钟'} onClick={() => onBind(activeTaskId === t.id ? '' : t.id)} aria-label={`专注：${t.title}`}><Timer size={13} /><span>{activeTaskId === t.id ? '已绑定' : '专注'}</span></button>}<button className="icon-button delete-button" aria-label={`删除任务：${t.title}`} onClick={() => onDelete(t.id)}><Trash2 size={14} /></button>
    </div>)}</div>
    <div className="todo-progress"><span>一步一步，也在向前。</span><strong>{filtered.length ? Math.round(completed / filtered.length * 100) : 0}%</strong><div role="progressbar" aria-label="待办完成进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={filtered.length ? Math.round(completed / filtered.length * 100) : 0}><i style={{ width: `${filtered.length ? completed / filtered.length * 100 : 0}%` }} /></div></div>
  </section>;
}
