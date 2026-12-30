import { Database, LayoutGrid, Moon, PanelsTopLeft, Pencil, Sun, Timer } from 'lucide-react';
import type { ProfileInfo, ThemeMode, ViewMode } from '../types/studio';
interface Props { profile: ProfileInfo; theme: ThemeMode; viewMode: ViewMode; onViewChange: (v: ViewMode) => void; onEdit: () => void; onBackup: () => void; onToggleTheme: () => void }
export default function HeaderBar({ profile, theme, viewMode, onViewChange, onEdit, onBackup, onToggleTheme }: Props) {
  return <header className="header"><div className="header-inner">
    <a className="brand" href="#main" aria-label="跳至工作台"><span className="monogram">{profile.name.slice(0, 1)}</span><span><strong>{profile.name}</strong><span className="brand-caption">个人创作工作室</span></span></a>
    <nav className="view-switch" aria-label="工作台视图">
      {([{ key: 'overview', label: '总览工作台', icon: LayoutGrid }, { key: 'showcase', label: '作品与日常', icon: PanelsTopLeft }, { key: 'workspace', label: '专注空间', icon: Timer }] as const).map(({ key, label, icon: Icon }) => <button key={key} className={viewMode === key ? 'active' : ''} aria-pressed={viewMode === key} onClick={() => onViewChange(key)}><Icon size={16} /><span>{label}</span></button>)}
    </nav>
    <div className="header-actions"><span className="live-pill" title={profile.statusText}><i />正在创造</span><button className="quiet header-edit" onClick={onEdit}><Pencil size={15} />编辑名片</button><button className="quiet" onClick={onBackup}><Database size={16} /><span>数据备份</span></button><button className="icon-button" aria-label={theme === 'light' ? '切换深色主题' : '切换浅色主题'} title={theme === 'light' ? '切换深色主题' : '切换浅色主题'} onClick={onToggleTheme}>{theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}</button></div>
  </div></header>;
}
