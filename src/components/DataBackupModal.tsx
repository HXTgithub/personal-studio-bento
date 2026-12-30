import { useRef, useState } from 'react';
import { Download, FileJson, RotateCcw, ShieldCheck, Trash2, Upload } from 'lucide-react';
import type { StudioData } from '../types/studio';
import { getTodayDateKey } from '../utils/date';
import { validateAndNormalizeImport } from '../utils/storage';
import { ModalShell } from './ProfileModal';
interface Props { data: StudioData; onImport: (d: StudioData) => void; onReset: () => void; onClear: () => void; onClose: () => void }
export default function DataBackupModal({ data, onImport, onReset, onClear, onClose }: Props) {
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const [confirmation, setConfirmation] = useState<'reset' | 'clear' | 'import' | null>(null);
  const [pending, setPending] = useState<StudioData | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const exportData = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = `studio-backup-${getTodayDateKey()}.json`; document.body.appendChild(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage({ text: '备份已导出，请妥善保存。', error: false });
  };
  const confirm = () => {
    if (confirmation === 'import' && pending) onImport(pending);
    if (confirmation === 'reset') onReset();
    if (confirmation === 'clear') onClear();
    setMessage({ text: confirmation === 'import' ? '备份导入成功，工作台已更新。' : confirmation === 'reset' ? '已恢复演示数据。' : '已清空工作数据，保留你的个人名片与主题。', error: false });
    setPending(null); setConfirmation(null);
  };
  return <ModalShell title="数据备份与管理" description="把积累留在自己手里，随时备份，安心继续。" onClose={onClose}><div className="privacy-note"><ShieldCheck size={22} /><p>数据仅保存在当前浏览器。更换设备或清理浏览器前，请先导出备份。浏览器存储不可用或已满时，当前会话仍可使用，请及时导出。</p></div><div className="backup-summary"><FileJson size={25} /><div><strong>你的工作台快照</strong><p>{data.projects.length} 个项目 · {data.todos.length} 项待办 · {data.focusSessions.length} 次专注</p></div><span className="count-pill">版本 1</span></div><div className="backup-buttons"><button className="primary" onClick={exportData}><Download size={17} />导出 JSON 备份</button><button className="secondary" onClick={() => fileRef.current?.click()}><Upload size={17} />导入 JSON 备份</button><input ref={fileRef} className="sr-only" tabIndex={-1} type="file" accept="application/json,.json" aria-label="选择 JSON 备份文件" onChange={async e => {
    const file = e.currentTarget.files?.[0]; e.currentTarget.value = ''; if (!file) return;
    setConfirmation(null); setPending(null);
    if (file.size > 10 * 1024 * 1024) { setMessage({ text: '备份文件过大，请选择小于 10 MB 的 JSON 文件。', error: true }); return; }
    try { const result = validateAndNormalizeImport(JSON.parse(await file.text())); if (!result.ok) { setMessage({ text: result.error, error: true }); return; } setPending(result.data); setConfirmation('import'); setMessage(null); } catch { setMessage({ text: '无法读取文件，请选择有效的 JSON 备份。', error: true }); }
  }} /></div><div className="data-danger-zone"><h3>重新开始</h3><p>这两个操作会替换现有工作数据，建议先导出备份。</p><button className="secondary" onClick={() => { setConfirmation('reset'); setMessage(null); }}><RotateCcw size={16} />重置为演示数据</button><button className="danger-button" onClick={() => { setConfirmation('clear'); setMessage(null); }}><Trash2 size={16} />清空工作数据（空白模式）</button></div>{confirmation && <div className="confirmation" role="alert"><strong>{confirmation === 'import' ? '用此备份替换当前全部数据？' : confirmation === 'reset' ? '确认恢复演示数据？' : '确认清空全部工作数据？'}</strong><p>替换后无法撤销，请确认已保存需要的数据。</p><div className="row"><button className="secondary small" onClick={() => { setConfirmation(null); setPending(null); }}>取消</button><button className="primary small" onClick={confirm}>确认{confirmation === 'import' ? '导入' : confirmation === 'reset' ? '重置' : '清空'}</button></div></div>}{message && <p role={message.error ? 'alert' : 'status'} className={message.error ? 'error-message' : 'success-message'}>{message.text}</p>}</ModalShell>;
}
