import React, { useState, useRef, useEffect } from 'react';
import { db } from '../mockFirebase';
import PageHeader from '../components/ui/PageHeader';
import ConfirmModal from '../components/ui/ConfirmModal';
import { useToast } from '../components/ui/useToast';
import { playSound, unlockSoundAudio } from '../utils/soundEffects';
import type { SoundEffectId } from '../utils/soundEffects';
import {
  Bell,
  Clock,
  Sparkles,
  Save,
  RefreshCcw,
  AlertTriangle,
  Sliders,
  Volume2,
  VolumeX,
  Play,
} from 'lucide-react';

const VALID_THEMES = ['editorial', 'minimal', 'academic'];

const SOUND_PREVIEWS: { id: SoundEffectId; label: string; description: string }[] = [
  {
    id: 'focusComplete',
    label: 'Focus Session Complete',
    description: 'Gentle ascending chime when a 25-minute Pomodoro block concludes.',
  },
  {
    id: 'breakEnd',
    label: 'Break Complete',
    description: 'Soft two-note transition cue when a 5-minute rest break finishes.',
  },
  {
    id: 'taskComplete',
    label: 'Task Completed',
    description: 'Subtle success pluck when marking a study task complete.',
  },
];

export default function Settings() {
  const { showToast } = useToast();
  const initialSettings = db.getSettings();
  const normalizedTheme = VALID_THEMES.includes(initialSettings.theme)
    ? initialSettings.theme
    : 'editorial';

  const [emailNotif, setEmailNotif] = useState(initialSettings.notificationEmail);
  const [pushNotif, setPushNotif] = useState(initialSettings.notificationPush);
  const [reminderTime, setReminderTime] = useState(initialSettings.studyReminderTime);
  const [autoPlanner, setAutoPlanner] = useState(initialSettings.autoPlanner);
  const [theme, setTheme] = useState(normalizedTheme);
  const [soundEnabled, setSoundEnabled] = useState(initialSettings.soundEnabled);
  const [soundVolume, setSoundVolume] = useState(initialSettings.soundVolume);
  const [previewingSound, setPreviewingSound] = useState<SoundEffectId | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const previewTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (previewTimerRef.current !== null) {
        window.clearTimeout(previewTimerRef.current);
      }
    };
  }, []);

  const applyTheme = (selectedTheme: string) => {
    const next = VALID_THEMES.includes(selectedTheme) ? selectedTheme : 'editorial';
    document.documentElement.setAttribute('data-theme', next);
  };

  const handleThemeChange = (nextTheme: string) => {
    setTheme(nextTheme);
    applyTheme(nextTheme);
  };

  const handleSoundToggle = (enabled: boolean) => {
    if (enabled) {
      unlockSoundAudio();
    }
    setSoundEnabled(enabled);
    db.updateSettings({ soundEnabled: enabled });
  };

  const handleVolumeChange = (percent: number) => {
    const normalized = Math.min(1, Math.max(0, percent / 100));
    setSoundVolume(normalized);
    db.updateSettings({ soundVolume: normalized });
  };

  const handlePreviewSound = (soundId: SoundEffectId) => {
    unlockSoundAudio();
    const didPlay = playSound(soundId, {
      enabledOverride: soundEnabled,
      volumeOverride: soundVolume,
      cooldownMs: 0,
    });
    if (!didPlay) return;

    setPreviewingSound(soundId);
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
    }
    previewTimerRef.current = window.setTimeout(() => {
      setPreviewingSound(null);
    }, 700);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    db.updateSettings({
      notificationEmail: emailNotif,
      notificationPush: pushNotif,
      studyReminderTime: reminderTime,
      autoPlanner,
      theme,
      soundEnabled,
      soundVolume,
    });
    applyTheme(theme);
    showToast('Application preferences saved.', 'success');
  };

  const executeResetData = () => {
    localStorage.removeItem('study_pilot_user');
    localStorage.removeItem('study_pilot_tasks');
    localStorage.removeItem('study_pilot_plans');
    localStorage.removeItem('study_pilot_events');
    localStorage.removeItem('study_pilot_chats');
    localStorage.removeItem('study_pilot_profile');
    localStorage.removeItem('study_pilot_settings');

    setConfirmResetOpen(false);
    showToast('Mock database reset. Reloading workspace...', 'info');
    window.setTimeout(() => {
      window.location.reload();
    }, 600);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-8">
      <PageHeader
        title="Preferences & System Settings"
        subtitle="Configure notification alerts, AI study pacing, visual atmosphere, and sandbox storage."
      />

      <form onSubmit={handleSave} className="space-y-6">
        {/* Notifications & Reminders */}
        <section className="editorial-card p-6 lg:p-8 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[var(--theme-border)]">
            <Bell className="h-4 w-4 text-[#233D32]" />
            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-sm text-[#252A27]">
              Study Notifications &amp; Reminders
            </h2>
          </div>

          <div className="space-y-3.5">
            <label
              htmlFor="setting-email"
              className="flex items-center justify-between gap-4 p-4 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-subtle)] hover:bg-white transition-colors cursor-pointer"
            >
              <div className="space-y-0.5">
                <span className="text-sm font-semibold text-[#252A27] block">
                  Email Study Digests
                </span>
                <span className="text-xs text-[#5B625A] block leading-relaxed">
                  Receive a weekly email recap with your focus hours, completed topics, and upcoming
                  milestones.
                </span>
              </div>
              <input
                id="setting-email"
                type="checkbox"
                checked={emailNotif}
                onChange={(e) => setEmailNotif(e.target.checked)}
                className="rounded border-[#E8E6DE] text-[#233D32] focus-visible:ring-2 focus-visible:ring-[#233D32] h-5 w-5 cursor-pointer accent-[#233D32] shrink-0"
              />
            </label>

            <label
              htmlFor="setting-push"
              className="flex items-center justify-between gap-4 p-4 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-subtle)] hover:bg-white transition-colors cursor-pointer"
            >
              <div className="space-y-0.5">
                <span className="text-sm font-semibold text-[#252A27] block">
                  Desktop Pomodoro Alerts
                </span>
                <span className="text-xs text-[#5B625A] block leading-relaxed">
                  Notify you when 25-minute study focus blocks and rest breaks conclude.
                </span>
              </div>
              <input
                id="setting-push"
                type="checkbox"
                checked={pushNotif}
                onChange={(e) => setPushNotif(e.target.checked)}
                className="rounded border-[#E8E6DE] text-[#233D32] focus-visible:ring-2 focus-visible:ring-[#233D32] h-5 w-5 cursor-pointer accent-[#233D32] shrink-0"
              />
            </label>

            <div className="p-4 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <label
                  htmlFor="setting-reminder-time"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#252A27]"
                >
                  <Clock className="h-4 w-4 text-[#233D32]" />
                  <span>Daily Study Reminder Time</span>
                </label>
                <span className="text-xs text-[#5B625A] block">
                  Time of day to prompt you to start your daily study streak.
                </span>
              </div>
              <input
                id="setting-reminder-time"
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="editorial-input sm:w-40"
              />
            </div>
          </div>
        </section>

        {/* Focus Sounds & Audio Feedback */}
        <section className="editorial-card p-6 lg:p-8 space-y-5">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--theme-border)]">
            <div className="flex items-center gap-2">
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-[#233D32]" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#5B625A]" />
              )}
              <h2 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-sm text-[#252A27]">
                Focus Sounds &amp; Audio Cues
              </h2>
            </div>
            <span
              className={`editorial-pill ${
                soundEnabled ? 'editorial-pill-forest' : 'editorial-pill-sand'
              }`}
            >
              {soundEnabled ? `Enabled (${Math.round(soundVolume * 100)}%)` : 'Muted'}
            </span>
          </div>

          <div className="space-y-3.5">
            <label
              htmlFor="setting-sound-enabled"
              className="flex items-center justify-between gap-4 p-4 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-subtle)] hover:bg-white transition-colors cursor-pointer"
            >
              <div className="space-y-0.5">
                <span className="text-sm font-semibold text-[#252A27] block">
                  Enable Study Sound Effects
                </span>
                <span className="text-xs text-[#5B625A] block leading-relaxed">
                  Play gentle acoustic chimes for Pomodoro transitions and completed study tasks.
                </span>
              </div>
              <input
                id="setting-sound-enabled"
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => handleSoundToggle(e.target.checked)}
                className="rounded border-[#E8E6DE] text-[#233D32] focus-visible:ring-2 focus-visible:ring-[#233D32] h-5 w-5 cursor-pointer accent-[#233D32] shrink-0"
              />
            </label>

            <div className="p-4 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-subtle)] space-y-3">
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="setting-sound-volume"
                  className="text-sm font-semibold text-[#252A27]"
                >
                  Chime Volume
                </label>
                <span className="text-xs font-semibold text-[#233D32] tabular-nums">
                  {Math.round(soundVolume * 100)}%
                </span>
              </div>

              <input
                id="setting-sound-volume"
                type="range"
                min={0}
                max={100}
                step={5}
                value={Math.round(soundVolume * 100)}
                disabled={!soundEnabled}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                aria-valuetext={`${Math.round(soundVolume * 100)} percent`}
                className="w-full h-2 rounded-lg appearance-none bg-[#E8E6DE] accent-[#233D32] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32] focus-visible:ring-offset-2"
              />

              <p className="text-xs text-[#5B625A]">
                {soundEnabled
                  ? 'Sounds activate only after you interact with the workspace.'
                  : 'Sound effects are muted. Enable above to adjust volume or preview chimes.'}
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#5B625A] block">
                Sound Previews
              </span>

              <div className="space-y-2.5">
                {SOUND_PREVIEWS.map((item) => {
                  const isPreviewing = previewingSound === item.id;
                  const canPreview = soundEnabled && Math.round(soundVolume * 100) > 0;

                  return (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <span className="text-sm font-semibold text-[#252A27] block">
                          {item.label}
                        </span>
                        <span className="text-xs text-[#5B625A] block leading-relaxed">
                          {item.description}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handlePreviewSound(item.id)}
                        disabled={!canPreview}
                        aria-label={`Preview ${item.label} chime`}
                        className="editorial-btn-secondary shrink-0 px-3.5 min-h-[38px] text-xs"
                      >
                        <Play
                          className={`h-3.5 w-3.5 ${
                            isPreviewing ? 'text-[#233D32] fill-[#233D32]' : 'text-[#233D32]'
                          }`}
                        />
                        <span>{isPreviewing ? 'Playing...' : 'Preview'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* AI Assistance & Pacing */}
        <section className="editorial-card p-6 lg:p-8 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[var(--theme-border)]">
            <Sparkles className="h-4 w-4 text-[#A35733]" />
            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-sm text-[#252A27]">
              AI Companion &amp; Atmosphere Preferences
            </h2>
          </div>

          <div className="space-y-3.5">
            <label
              htmlFor="setting-auto-planner"
              className="flex items-center justify-between gap-4 p-4 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-subtle)] hover:bg-white transition-colors cursor-pointer"
            >
              <div className="space-y-0.5">
                <span className="text-sm font-semibold text-[#252A27] block">
                  Adaptive Curriculum Pacing
                </span>
                <span className="text-xs text-[#5B625A] block leading-relaxed">
                  Automatically adjust daily hour recommendations as milestone deadlines approach.
                </span>
              </div>
              <input
                id="setting-auto-planner"
                type="checkbox"
                checked={autoPlanner}
                onChange={(e) => setAutoPlanner(e.target.checked)}
                className="rounded border-[#E8E6DE] text-[#233D32] focus-visible:ring-2 focus-visible:ring-[#233D32] h-5 w-5 cursor-pointer accent-[#233D32] shrink-0"
              />
            </label>

            <div className="p-4 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <label
                  htmlFor="setting-theme"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#252A27]"
                >
                  <Sliders className="h-4 w-4 text-[#233D32]" />
                  <span>Visual Atmosphere</span>
                </label>
                <span className="text-xs text-[#5B625A] block">
                  Surface palette tuned for extended academic reading contrast.
                </span>
              </div>
              <select
                id="setting-theme"
                value={theme}
                onChange={(e) => handleThemeChange(e.target.value)}
                className="editorial-input sm:w-64 cursor-pointer"
              >
                <option value="editorial">Warm Ivory &amp; Forest Green (Default)</option>
                <option value="minimal">Soft Sand &amp; Charcoal</option>
                <option value="academic">Sage Paper &amp; Forest</option>
              </select>
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button type="submit" className="editorial-btn-primary px-6">
            <Save className="h-4 w-4" />
            <span>Save Preferences</span>
          </button>
        </div>
      </form>

      {/* Sandbox Database Reset */}
      <section className="editorial-card p-6 lg:p-8 space-y-4 border-[#F0D5C7] bg-[#FAF1EC]/40">
        <div className="flex items-center gap-2 pb-3 border-b border-[#F0D5C7]">
          <AlertTriangle className="h-4 w-4 text-[#A35733]" />
          <h2 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-sm text-[#252A27]">
            Sandbox Database Reset
          </h2>
        </div>

        <p className="text-sm text-[#5B625A] leading-relaxed">
          Reset all locally persisted study tasks, chat history, custom curriculum plans, calendar
          events, and student experience points back to initial demonstration defaults.
        </p>

        <div className="pt-1">
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="editorial-btn-caution"
          >
            <RefreshCcw className="h-4 w-4" />
            <span>Reset Local Mock Database</span>
          </button>
        </div>
      </section>

      <ConfirmModal
        open={confirmResetOpen}
        title="Reset Local Mock Database?"
        description="This clears all custom study tasks, AI plans, chat messages, and calendar events, and restores default Level 4 student records."
        confirmLabel="Reset Database"
        onConfirm={executeResetData}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
