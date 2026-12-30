import { useEffect, useState } from 'react';
import { Github, Globe, Mail, MapPin, Pencil, Sparkles } from 'lucide-react';
import type { ProfileInfo, TodoItem } from '../types/studio';
import type { SummaryMetrics } from '../utils/analytics';
interface Props { profile: ProfileInfo; metrics: SummaryMetrics; todayTodos: TodoItem[]; projectCount: number; onEdit: () => void }
export default function HeroProfileCard({ profile, metrics, todayTodos, projectCount, onEdit }: Props) {
  const [clock, setClock] = useState(new Date());
  useEffect(() => { const id = window.setInterval(() => setClock(new Date()), 1000); return () => window.clearInterval(id); }, []);
  return <section className="card hero-card" aria-labelledby="profile-title">
    <div className="hero-top"><span className="eyebrow"><span className="tiny-line" /> 把想法，变成日常。</span><button className="icon-button" aria-label="编辑个人名片" onClick={onEdit}><Pencil size={17} /></button></div>
    <div className="hero-identity"><div className="portrait" aria-hidden="true"><span>{profile.name.slice(-2)}</span><i><Sparkles size={15} /></i></div><div><h2 id="profile-title">你好，我是{profile.name}<span className="orange-period">。</span></h2><p className="profile-handle">{profile.handle}</p></div></div>
    <p className="profile-role">{profile.role}</p><p className="profile-bio">{profile.bio}</p>
    <div className="skill-list">{profile.skills.map((s, i) => <span key={`${s}-${i}`}>{s}</span>)}</div>
    <div className="hero-bottom"><div className="location"><MapPin size={14} /><span>{profile.location}</span><span className="local-clock">{clock.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })}</span></div><div className="social-links">{profile.githubUrl && <a href={profile.githubUrl} target="_blank" rel="noreferrer" aria-label="访问代码主页" title="代码主页"><Github size={17} /></a>}{profile.websiteUrl && <a href={profile.websiteUrl} target="_blank" rel="noreferrer" aria-label="访问个人网站" title="个人网站"><Globe size={17} /></a>}{profile.email && <a href={`mailto:${profile.email}`} aria-label="发送邮件" title="发送邮件"><Mail size={17} /></a>}</div></div>
    <div className="kpi-strip">{[{ label: '今日专注', value: metrics.todayFocusMinutes, unit: '分钟' }, { label: '今日待办', value: `${todayTodos.filter(t => t.completed).length} / ${todayTodos.length}`, unit: '项' }, { label: '连续活跃', value: metrics.currentStreak, unit: '天' }, { label: '展示项目', value: projectCount, unit: '个' }].map(k => <div key={k.label}><span>{k.label}</span><strong>{k.value}<small>{k.unit}</small></strong></div>)}</div>
  </section>;
}
