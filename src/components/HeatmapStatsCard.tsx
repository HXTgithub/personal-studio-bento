import { useState } from 'react';
import { Activity, Flame, TrendingUp } from 'lucide-react';
import { buildHeatmapWeeks, buildRecentDaysSeries, computeSummaryMetrics, type DailyActivity } from '../utils/analytics';
import { getTodayDateKey } from '../utils/date';
interface Props { activityMap: Record<string, DailyActivity>; selectedDate: string; onSelectDate: (date: string) => void }
export default function HeatmapStatsCard({ activityMap, selectedDate, onSelectDate }: Props) {
  const today = getTodayDateKey();
  const [hover, setHover] = useState<string | null>(null);
  const weeks = buildHeatmapWeeks(activityMap, today);
  const recent = buildRecentDaysSeries(activityMap, today);
  const metrics = computeSummaryMetrics(activityMap, today);
  const readoutDate = hover ?? selectedDate;
  const activity = activityMap[readoutDate];
  const max = Math.max(...recent.map(d => d.focusMinutes), 25);
  const detail = (key: string, a?: DailyActivity) => `${key} · 专注 ${a?.focusMinutes ?? 0} 分钟 · 完成 ${a?.completedTodos ?? 0} 项待办 · ${a?.workLogs ?? 0} 条记录`;
  const activeDays = weeks.flatMap(w => w.days).filter(d => !d.isFuture && d.activity.score > 0).length;
  return <section className="card heatmap-card" aria-labelledby="activity-title"><div className="heatmap-pane"><div className="card-heading"><div><h2 id="activity-title"><Activity size={19} />每一份投入，都算数</h2><p className="section-subtitle">过去 20 周，留下了 {activeDays} 天的创造足迹</p></div><span className="streak-pill"><Flame size={14} />连续 {metrics.currentStreak} 天</span></div>
      <div className="heatmap-scroll"><div className="heatmap"><div className="heatmap-day-labels"><span /><span>一</span><span /><span>三</span><span /><span>五</span><span /><span /></div>{weeks.map(w => <div className="heatmap-week" key={w.weekIndex}><span className="heatmap-month">{w.monthLabel}</span>{w.days.map(d => <button key={d.dateKey} className={`heat-cell level-${d.activity.level} ${d.isFuture ? 'future' : ''} ${selectedDate === d.dateKey ? 'selected' : ''}`} disabled={d.isFuture} aria-label={detail(d.dateKey, d.activity)} title={detail(d.dateKey, d.activity)} aria-pressed={selectedDate === d.dateKey} onMouseEnter={() => setHover(d.dateKey)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(d.dateKey)} onBlur={() => setHover(null)} onClick={() => onSelectDate(d.dateKey)} />)}</div>)}</div></div>
      <div className="heatmap-bottom"><span>小步前进，自有回响。</span><div className="heatmap-legend"><span>少</span>{[0, 1, 2, 3, 4].map(l => <i key={l} className={`level-${l}`} />)}<span>多</span></div></div><p className="activity-readout" aria-live="polite">{detail(readoutDate, activity)}</p>
    </div><div className="chart-pane"><div className="card-heading"><h3><TrendingUp size={17} />最近 7 天</h3><span className="muted">专注 / 分钟</span></div><div className="focus-chart" role="img" aria-label={`最近七天专注：${recent.map(d => `${d.shortLabel} ${d.focusMinutes}分钟`).join('，')}`}>{recent.map(d => <button className={`chart-column ${d.dateKey === today ? 'is-today' : ''} ${selectedDate === d.dateKey ? 'is-selected' : ''}`} key={d.dateKey} onClick={() => onSelectDate(d.dateKey)} aria-label={`${d.shortLabel}，专注 ${d.focusMinutes} 分钟`} title={`${d.shortLabel} · ${d.focusMinutes} 分钟`}><span className="bar-value">{d.focusMinutes}</span><span className="bar-track"><i style={{ height: `${Math.max(d.focusMinutes / max * 100, 3)}%` }} /></span><span className="bar-label">{d.dateKey === today ? '今天' : d.weekdayLabel}</span></button>)}</div><div className="analytics-summary"><div><span>近30天专注</span><strong>{metrics.last30DaysFocusMinutes}<small>分钟</small></strong></div><div><span>近30天完成待办</span><strong>{metrics.last30DaysCompletedTodos}<small>项</small></strong></div><div><span>最长连续活跃</span><strong>{metrics.longestStreak}<small>天</small></strong></div></div></div></section>;
}
