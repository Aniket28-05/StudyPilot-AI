import React, { useState, useEffect } from 'react';
import { db } from '../mockFirebase';
import type { Task } from '../mockFirebase';
import PageHeader from '../components/ui/PageHeader';
import { useToast } from '../components/ui/useToast';
import { playSound, unlockSoundAudio } from '../utils/soundEffects';
import {
  ClipboardList,
  Sparkles,
  Trash2,
  Plus,
  Clock,
  Calendar as CalendarIcon,
  Filter,
  CheckCircle2,
  Circle,
  TrendingUp,
  Check,
} from 'lucide-react';

export default function ToDoList() {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [priority, setPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [duration, setDuration] = useState(60);
  const [showCompleted, setShowCompleted] = useState(false);
  const [filterSubject, setFilterSubject] = useState('All');
  const [aiSortingActive, setAiSortingActive] = useState(false);

  useEffect(() => {
    setTasks(db.getTasks());
  }, []);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !subject.trim()) return;

    db.addTask({
      title,
      subject,
      priority,
      dueDate,
      duration,
      completed: false,
    });

    setTasks(db.getTasks());
    setTitle('');
    setSubject('');

    window.dispatchEvent(new Event('profile-updated'));
    showToast('Task added (+20 XP). Earn +100 XP upon completion!', 'success');
  };

  const handleToggleTask = (task: Task, completed: boolean) => {
    unlockSoundAudio();
    const updated = db.updateTask(task.id, { completed });
    setTasks(updated);
    window.dispatchEvent(new Event('profile-updated'));
    if (completed) {
      playSound('taskComplete');
      showToast(`Completed "${task.title}" (+100 XP).`, 'success');
    }
  };

  const handleDeleteTask = (taskId: string) => {
    const updated = db.deleteTask(taskId);
    setTasks(updated);
    showToast('Task removed.', 'info');
  };

  const handleAISort = () => {
    setAiSortingActive(true);

    setTimeout(() => {
      const sorted = [...tasks].sort((a, b) => {
        if (a.completed && !b.completed) return 1;
        if (!a.completed && b.completed) return -1;

        const weight = { High: 30, Medium: 20, Low: 10 };
        const scoreA =
          weight[a.priority] -
          (new Date(a.dueDate).getTime() / 86400000) * 0.5 -
          (a.duration / 60) * 0.1;
        const scoreB =
          weight[b.priority] -
          (new Date(b.dueDate).getTime() / 86400000) * 0.5 -
          (b.duration / 60) * 0.1;

        return scoreB - scoreA;
      });

      setTasks(sorted);
      setAiSortingActive(false);
      showToast('Tasks re-ordered by priority, deadline proximity, and focus duration.', 'info');
    }, 600);
  };

  const subjects = ['All', ...Array.from(new Set(tasks.map((t) => t.subject)))];

  const filteredTasks = tasks.filter((t) => {
    return filterSubject === 'All' || t.subject === filterSubject;
  });

  const pendingTasks = filteredTasks.filter((t) => !t.completed);
  const completedTasks = filteredTasks.filter((t) => t.completed);
  const totalCompleted = tasks.filter((t) => t.completed).length;
  const overallCompletionRate =
    tasks.length > 0 ? Math.round((totalCompleted / tasks.length) * 100) : 0;

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Smart To-Do"
        subtitle="Prioritize academic obligations by urgency, subject, and estimated study time."
        badge={
          <span className="editorial-pill editorial-pill-forest tabular-nums">
            {pendingTasks.length} Pending
          </span>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Create Task Form & Stats */}
        <div className="lg:col-span-1 space-y-6">
          <div className="editorial-card p-6">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--theme-border)]">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-[#233D32]" />
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-sm text-[#252A27]">
                  Add Study Task
                </h2>
              </div>
              <span className="editorial-pill editorial-pill-forest tabular-nums">+20 XP</span>
            </div>

            <form onSubmit={handleAddTask} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="todo-title" className="text-xs font-semibold text-[#5B625A] block">
                  Task Objective
                </label>
                <input
                  id="todo-title"
                  type="text"
                  required
                  placeholder="e.g. Read Operating Systems Chapter 3"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="editorial-input"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="todo-subject" className="text-xs font-semibold text-[#5B625A] block">
                  Academic Subject
                </label>
                <input
                  id="todo-subject"
                  type="text"
                  required
                  placeholder="e.g. Computer Science, Calculus"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="editorial-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="todo-priority"
                    className="text-xs font-semibold text-[#5B625A] block"
                  >
                    Priority
                  </label>
                  <select
                    id="todo-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as 'High' | 'Medium' | 'Low')}
                    className="editorial-input cursor-pointer"
                  >
                    <option value="High">High Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="Low">Low Priority</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="todo-duration"
                    className="text-xs font-semibold text-[#5B625A] block"
                  >
                    Est. Minutes
                  </label>
                  <input
                    id="todo-duration"
                    type="number"
                    min={5}
                    max={300}
                    required
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="editorial-input tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="todo-due" className="text-xs font-semibold text-[#5B625A] block">
                  Due Date
                </label>
                <input
                  id="todo-due"
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="editorial-input"
                />
              </div>

              <button type="submit" className="editorial-btn-primary w-full">
                <Plus className="h-4 w-4" />
                <span>Save Study Task</span>
              </button>
            </form>
          </div>

          <div className="editorial-card p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--theme-border)]">
              <span className="text-xs font-bold text-[#5B625A]">Completion Velocity</span>
              <TrendingUp className="h-4 w-4 text-[#233D32]" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-baseline tabular-nums">
                <span className="text-2xl font-bold font-['Plus_Jakarta_Sans',sans-serif] text-[#252A27]">
                  {overallCompletionRate}%
                </span>
                <span className="text-xs font-semibold text-[#5B625A]">
                  {totalCompleted} of {tasks.length} tasks
                </span>
              </div>

              <div className="w-full bg-[#E8E6DE] rounded-full h-2 overflow-hidden">
                <div
                  className="bg-[#233D32] h-full rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${overallCompletionRate}%` }}
                ></div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[var(--theme-surface-subtle)] border border-[var(--theme-border)] text-xs text-[#5B625A] flex items-center gap-2">
              <Check className="h-4 w-4 text-[#233D32] shrink-0" />
              <span>
                Checking off a task awards{' '}
                <strong className="text-[#233D32] font-semibold">+100 XP</strong> to your profile.
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Task List & Filtering */}
        <div className="lg:col-span-2 space-y-6">
          <div className="editorial-card p-6 lg:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--theme-border)]">
              <div>
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-lg text-[#252A27]">
                  Study Checklist
                </h2>
                <p className="text-xs text-[#5B625A] mt-0.5 tabular-nums">
                  {pendingTasks.length} pending academic{' '}
                  {pendingTasks.length === 1 ? 'obligation' : 'obligations'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleAISort}
                disabled={aiSortingActive}
                className="editorial-btn-secondary"
                title="Sort by highest priority and closest deadline"
              >
                {aiSortingActive ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-[#233D32] border-t-transparent rounded-full animate-spin"></span>
                    <span>Optimizing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-[#A35733]" />
                    <span>AI Optimize Order</span>
                  </>
                )}
              </button>
            </div>

            {/* Filtering Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <span className="text-xs font-semibold text-[#5B625A] mr-1 flex items-center gap-1 shrink-0">
                  <Filter className="h-3.5 w-3.5" />
                  <span>Subject:</span>
                </span>
                {subjects.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setFilterSubject(s)}
                    aria-pressed={filterSubject === s}
                    className={`px-3 py-1.5 min-h-[34px] rounded-full text-xs font-semibold transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32] ${
                      filterSubject === s
                        ? 'bg-[#233D32] text-white'
                        : 'bg-[var(--theme-surface-subtle)] border border-[var(--theme-border)] text-[#5B625A] hover:text-[#252A27]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowCompleted(!showCompleted)}
                className="text-xs font-semibold text-[#233D32] hover:underline py-1.5 px-2 rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
              >
                {showCompleted ? 'Hide Completed' : `Show Completed (${completedTasks.length})`}
              </button>
            </div>

            {/* Pending Tasks List */}
            <div className="space-y-3">
              {pendingTasks.length === 0 ? (
                <div className="py-12 text-center text-sm text-[#5B625A] space-y-2">
                  <div className="w-12 h-12 rounded-full bg-[var(--theme-surface-subtle)] border border-[var(--theme-border)] flex items-center justify-center mx-auto text-[#233D32]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="font-bold text-base text-[#252A27] font-['Plus_Jakarta_Sans',sans-serif]">
                    All caught up!
                  </h3>
                  <p className="max-w-xs mx-auto">
                    No pending tasks for this filter. Add more study objectives or review completed
                    work.
                  </p>
                </div>
              ) : (
                pendingTasks.map((task) => (
                  <div
                    key={task.id}
                    className="editorial-card-interactive p-3.5 sm:p-4 flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => handleToggleTask(task, true)}
                        aria-label={`Mark "${task.title}" completed`}
                        className="min-w-[40px] min-h-[40px] -ml-1 flex items-center justify-center rounded-xl text-[#5B625A] hover:text-[#233D32] hover:bg-white active:scale-95 transition-[color,background-color,transform] duration-150 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
                        title="Mark as completed"
                      >
                        <Circle className="h-5 w-5" />
                      </button>

                      <div className="min-w-0">
                        <h3 className="font-semibold text-sm text-[#252A27] truncate">
                          {task.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B625A] mt-0.5">
                          <span className="font-medium text-[#233D32]">{task.subject}</span>
                          <span aria-hidden="true">&middot;</span>
                          <span className="flex items-center gap-1 tabular-nums">
                            <Clock className="h-3.5 w-3.5" />
                            <span>{task.duration}m</span>
                          </span>
                          <span aria-hidden="true">&middot;</span>
                          <span className="flex items-center gap-1">
                            <CalendarIcon className="h-3.5 w-3.5" />
                            <span>Due {task.dueDate}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`editorial-pill ${
                          task.priority === 'High'
                            ? 'editorial-pill-terracotta'
                            : task.priority === 'Medium'
                              ? 'editorial-pill-sand'
                              : 'editorial-pill-sage'
                        }`}
                      >
                        {task.priority}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleDeleteTask(task.id)}
                        aria-label={`Delete "${task.title}"`}
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#5B625A] hover:text-[#A35733] hover:bg-[#FAF1EC] opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A35733]"
                        title="Delete task"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Completed Tasks */}
            {showCompleted && completedTasks.length > 0 && (
              <div className="pt-6 border-t border-[var(--theme-border)] space-y-3">
                <span className="text-xs font-bold text-[#5B625A] block">
                  Completed Tasks ({completedTasks.length})
                </span>

                <div className="space-y-2">
                  {completedTasks.map((task) => (
                    <div
                      key={task.id}
                      className="p-3.5 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-subtle)] flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => handleToggleTask(task, false)}
                          aria-label={`Mark "${task.title}" incomplete`}
                          className="min-w-[40px] min-h-[40px] -ml-1 flex items-center justify-center rounded-xl text-[#233D32] hover:bg-white shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
                          title="Mark incomplete"
                        >
                          <CheckCircle2 className="h-5 w-5" />
                        </button>
                        <div className="min-w-0">
                          <h4 className="font-medium text-sm text-[#5B625A] line-through truncate">
                            {task.title}
                          </h4>
                          <span className="text-xs text-[#5B625A] block mt-0.5 tabular-nums">
                            {task.subject} &middot; {task.duration}m
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteTask(task.id)}
                        aria-label={`Delete completed task "${task.title}"`}
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#5B625A] hover:text-[#A35733] hover:bg-[#FAF1EC] opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity cursor-pointer"
                        title="Delete task"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
