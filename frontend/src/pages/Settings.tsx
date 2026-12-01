import React, { useState } from 'react';
import { db } from '../mockFirebase';
import PageHeader from '../components/ui/PageHeader';
import ConfirmModal from '../components/ui/ConfirmModal';
import { useToast } from '../components/ui/useToast';
import {
  Bell,
  Clock,
  Sparkles,
  Save,
  RefreshCcw,
  AlertTriangle,
  Sliders,
} from 'lucide-react';

const VALID_THEMES = ['editorial', 'minimal', 'academic'];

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
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const applyTheme = (selectedTheme: string) => {
    const next = VALID_THEMES.includes(selectedTheme) ? selectedTheme : 'editorial';
    document.documentElement.setAttribute('data-theme', next);
  };

  const handleThemeChange = (nextTheme: string) => {
    setTheme(nextTheme);
    applyTheme(nextTheme);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    db.updateSettings({
      notificationEmail: emailNotif,
      notificationPush: pushNotif,
      studyReminderTime: reminderTime,
      autoPlanner,
      theme,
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
