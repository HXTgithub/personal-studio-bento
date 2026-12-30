import { useEffect, useRef, useState } from 'react';
import type { PomodoroPhase, PomodoroSettings, TodoItem } from '../types/studio';
import { playCompletionChime } from '../utils/sound';

interface Options { settings: PomodoroSettings; activeTask?: TodoItem; onFocusComplete: (minutes: number, task?: TodoItem) => void }
const duration = (settings: PomodoroSettings, phase: PomodoroPhase) => settings[phase === 'focus' ? 'focusMinutes' : phase === 'shortBreak' ? 'shortBreakMinutes' : 'longBreakMinutes'] * 60;
export const formatTimer = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
export function usePomodoro({ settings, activeTask, onFocusComplete }: Options) {
  const [phase, setPhase] = useState<PomodoroPhase>('focus');
  const [isRunning, setRunning] = useState(false);
  const [remainingSeconds, setRemaining] = useState(settings.focusMinutes * 60);
  const [completedRounds, setRounds] = useState(0);
  const [lastCompletedBanner, setBanner] = useState<{ minutes: number; taskId?: string; taskTitle?: string } | null>(null);
  const targetEndTimeMsRef = useRef(0);
  const runningRef = useRef(false);
  const completedRef = useRef(false);
  const fullDurationRef = useRef(settings.focusMinutes * 60);
  const callbacks = useRef({ settings, activeTask, onFocusComplete });
  callbacks.current = { settings, activeTask, onFocusComplete };
  const roundsRef = useRef(0);
  const sessionRef = useRef<{ minutes: number; task?: TodoItem } | null>(null);
  const originalTitle = useRef(document.title);
  const finishRef = useRef<() => void>(() => undefined);
  finishRef.current = () => {
    if (!runningRef.current || completedRef.current) return;
    completedRef.current = true; runningRef.current = false; setRunning(false);
    const latest = callbacks.current;
    if (latest.settings.soundEnabled) playCompletionChime();
    let nextPhase: PomodoroPhase = 'focus';
    if (phase === 'focus') {
      const completed = sessionRef.current ?? { minutes: fullDurationRef.current / 60, task: latest.activeTask };
      latest.onFocusComplete(completed.minutes, completed.task);
      roundsRef.current++; setRounds(roundsRef.current);
      setBanner({ minutes: completed.minutes, taskId: completed.task?.id, taskTitle: completed.task?.title });
      nextPhase = roundsRef.current % 4 === 0 ? 'longBreak' : 'shortBreak';
    }
    sessionRef.current = null; setPhase(nextPhase);
    fullDurationRef.current = duration(latest.settings, nextPhase); setRemaining(fullDurationRef.current);
  };

  useEffect(() => {
    const next = duration(settings, phase);
    if (!isRunning && remainingSeconds === fullDurationRef.current) { setRemaining(next); fullDurationRef.current = next; }
  }, [settings, phase, isRunning, remainingSeconds]);

  useEffect(() => {
    if (!isRunning && sessionRef.current && sessionRef.current.task?.id !== activeTask?.id) {
      sessionRef.current = null;
      fullDurationRef.current = duration(settings, phase);
      setRemaining(fullDurationRef.current);
    }
  }, [activeTask?.id, isRunning, phase, settings]);

  useEffect(() => {
    if (!isRunning) return;
    const tick = () => {
      if (!runningRef.current || completedRef.current) return;
      const remaining = Math.max(0, Math.ceil((targetEndTimeMsRef.current - Date.now()) / 1000));
      setRemaining(remaining);
      if (remaining === 0) finishRef.current();
    };
    const interval = window.setInterval(tick, 250);
    document.addEventListener('visibilitychange', tick);
    tick();
    return () => { window.clearInterval(interval); document.removeEventListener('visibilitychange', tick); };
  }, [isRunning, phase]);

  useEffect(() => {
    document.title = isRunning ? `${formatTimer(remainingSeconds)} · ${phase === 'focus' ? '专注中' : '休息中'} | 个人工作台` : originalTitle.current;
    return () => { document.title = originalTitle.current; };
  }, [isRunning, phase, remainingSeconds]);

  const switchPhase = (next: PomodoroPhase) => {
    runningRef.current = false; setRunning(false); targetEndTimeMsRef.current = 0; completedRef.current = false;
    sessionRef.current = null; setPhase(next); fullDurationRef.current = duration(settings, next); setRemaining(fullDurationRef.current);
  };
  const start = () => {
    if (runningRef.current) return;
    if (!sessionRef.current) sessionRef.current = { minutes: fullDurationRef.current / 60, task: activeTask };
    completedRef.current = false; targetEndTimeMsRef.current = Date.now() + remainingSeconds * 1000; runningRef.current = true; setRunning(true);
  };
  const pause = () => {
    if (!runningRef.current) return;
    const remaining = Math.max(0, Math.ceil((targetEndTimeMsRef.current - Date.now()) / 1000));
    if (remaining === 0) { finishRef.current(); return; }
    setRemaining(remaining); runningRef.current = false; setRunning(false);
  };
  return { phase, isRunning, remainingSeconds, completedRounds, lastCompletedBanner, totalSeconds: fullDurationRef.current, sessionTask: sessionRef.current?.task,
    start, pause, toggle: () => isRunning ? pause() : start(), reset: () => switchPhase(phase),
    skipPhase: () => switchPhase(phase === 'focus' ? (completedRounds > 0 && completedRounds % 4 === 0 ? 'longBreak' : 'shortBreak') : 'focus'),
    switchPhase, dismissBanner: () => setBanner(null) };
}
