import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import type { ProfileInfo } from '../types/studio';

export function ModalShell({ title, description, onClose, children }: { title: string; description?: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const closeRef = useRef(onClose); closeRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusable = () => Array.from(ref.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]') ?? []).filter(el => el.getClientRects().length > 0);
    (focusable()[0] ?? ref.current)?.focus();
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeRef.current(); }
      if (e.key === 'Tab') {
        const elements = focusable(); const first = elements[0]; const last = elements[elements.length - 1];
        if (!first) { e.preventDefault(); ref.current?.focus(); }
        else if (e.shiftKey && (document.activeElement === first || !ref.current?.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (document.activeElement === last || !ref.current?.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', handler);
    return () => { document.removeEventListener('keydown', handler); document.body.style.overflow = previousOverflow; previous?.focus(); };
  }, []);
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><div ref={ref} className="modal card" role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined} tabIndex={-1}><div className="card-heading"><h2 id={titleId}>{title}</h2><button className="icon-button" onClick={onClose} aria-label="关闭对话框"><X size={21} /></button></div>{description && <p className="modal-description" id={descriptionId}>{description}</p>}{children}</div></div>;
}
interface Props { profile: ProfileInfo; onClose: () => void; onSave: (profile: ProfileInfo) => void }
export default function ProfileModal({ profile, onClose, onSave }: Props) {
  const [error, setError] = useState('');
  return <ModalShell title="编辑个人名片" description="用自己的方式，介绍正在创造的你。" onClose={onClose}><form className="modal-form" onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); const value = (k: string) => String(f.get(k)).trim(); const githubUrl = value('githubUrl'), websiteUrl = value('websiteUrl'); if ([githubUrl, websiteUrl].some(v => v && !/^https?:\/\//i.test(v))) { setError('网站链接须以 http:// 或 https:// 开头。'); return; } onSave({ name: value('name'), handle: value('handle'), role: value('role'), bio: value('bio'), statusText: value('statusText'), location: value('location'), skills: value('skills').split(/[,，、]/).map(s => s.trim()).filter(Boolean), githubUrl, websiteUrl, email: value('email') }); onClose(); }}>
    <div className="form-grid two">{([{ key: 'name', label: '姓名', required: true }, { key: 'handle', label: '个人标识', required: true }, { key: 'role', label: '身份与职业', required: true }, { key: 'location', label: '所在城市与时区' }] as const).map(f => <label key={f.key}>{f.label}<input name={f.key} required={'required' in f && f.required} defaultValue={profile[f.key]} maxLength={120} /></label>)}</div>
    <label>个人简介<textarea name="bio" defaultValue={profile.bio} rows={3} maxLength={1200} /></label><label>当前状态<input name="statusText" defaultValue={profile.statusText} maxLength={200} /></label><label>技能标签<span className="muted">使用逗号分隔</span><input name="skills" defaultValue={profile.skills.join('，')} maxLength={500} /></label>
    <div className="form-grid two"><label>代码主页<input type="url" name="githubUrl" defaultValue={profile.githubUrl} placeholder="https://github.com/用户名" /></label><label>个人网站<input type="url" name="websiteUrl" defaultValue={profile.websiteUrl} placeholder="https://example.com" /></label></div><label>电子邮箱<input type="email" name="email" defaultValue={profile.email} placeholder="hello@example.com" /></label>{error && <p role="alert" className="error-message">{error}</p>}<div className="modal-actions"><button type="button" className="secondary" onClick={onClose}>取消</button><button type="submit" className="primary">保存名片</button></div>
  </form></ModalShell>;
}
