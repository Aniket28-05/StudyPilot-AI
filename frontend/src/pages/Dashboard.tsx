import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../mockFirebase';
import type { Task, CalendarEvent, UserProfile } from '../mockFirebase';
import { useToast } from '../components/ui/useToast';
import { playSound, unlockSoundAudio } from '../utils/soundEffects';
import {
  Flame,
  Clock,
  Award,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  ChevronRight,
  Plus,
  BookOpen,
  Calendar as CalendarIcon,
  CheckCircle2,
  Circle,
  TrendingUp,
  Brain,
  Target,
} from 'lucide-react';

export default function Dashboard() {
  const { showToast } = useToast();
  const [profile, setProfile] = useState<UserProfile>(db.getProfile());
  const [tasks, setTasks] = useState<Task[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [chartReady, setChartReady] = useState(false);
  const [completingTaskId, setCompletingTaskId] = useState<string | null>(null);

  // Pomodoro timer state
  const [pomodoroMode, setPomodoroMode] = useState<'study' | 'break'>('study');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [timerActive, setTimerActive] = useState(false);
  const [pomodoroSessionsCompleted, setPomodoroSessionsCompleted] = useState(0);
  const completionTriggeredRef = useRef(false);

  const studyTips = [
    {
      title: 'Active Recall',
      text: 'Instead of passively re-reading slides, test your memory. Close the notebook and write down everything you remember to strengthen retrieval pathways.',
    },
    {
      title: 'Spaced Repetition',
      text: 'Review topics 1 day, 3 days, and 7 days after learning. It prevents the forgetting curve from wiping out your progress.',
    },
    {
      title: 'Feynman Technique',
      text: 'Explain a concept to a beginner in simple terms. Wherever you struggle with the analogy is exactly where your understanding needs reinforcement.',
    },
    {
      title: 'Interleaving Study',
      text: 'Mix different subjects during a session. Alternating math and programming forces the brain to classify and compare patterns.',
    },
    {
      title: 'Cognitive Offloading',
      text: 'Keep task lists out of working memory. Record assignments on your Smart To-Do list so all energy goes toward deep comprehension.',
    },
    {
      title: 'Ultradian Rhythm',
      text: 'Focus peaks in 90-minute cycles. Take a 15-minute screen-free break after every extended study block.',
    },
  ];

  const currentTip = studyTips[new Date().getDay() % studyTips.length];

  useEffect(() => {
    setTasks(db.getTasks());
    setEvents(db.getEvents());

    const rafId = window.requestAnimationFrame(() => {
      setChartReady(true);
    });

    const syncProfileData = () => {
      setProfile(db.getProfile());
    };
    window.addEventListener('profile-updated', syncProfileData);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('profile-updated', syncProfileData);
    };
  }, []);

  const handleTimerComplete = useCallback(() => {
    if (completionTriggeredRef.current) return;
    completionTriggeredRef.current = true;

    setTimerActive(false);
    if (pomodoroMode === 'study') {
      const updated = db.updateUserXp(50);
      setProfile(updated);
      window.dispatchEvent(new Event('profile-updated'));

      playSound('focusComplete');
      showToast('Completed 25-minute focus session! +50 XP earned.', 'success');
      setPomodoroSessionsCompleted((prev) => prev + 1);
      setPomodoroMode('break');
      setTimeLeft(5 * 60);
    } else {
      playSound('breakEnd');
      showToast('Break complete. Ready for your next focus block.', 'info');
      setPomodoroMode('study');
      setTimeLeft(25 * 60);
    }
  }, [pomodoroMode, showToast]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => Math.max(0, prev - 1));
      }, 1000);
    } else if (timerActive && timeLeft === 0) {
      handleTimerComplete();
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive, timeLeft, handleTimerComplete]);

  const toggleTimer = () => {
    unlockSoundAudio();
    if (!timerActive) {
      completionTriggeredRef.current = false;
    }
    setTimerActive((prev) => !prev);
  };

  const resetTimer = () => {
    completionTriggeredRef.current = false;
    setTimerActive(false);
    setTimeLeft(pomodoroMode === 'study' ? 25 * 60 : 5 * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const uncompletedTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);

  const urgentTasks = [...uncompletedTasks]
    .sort((a, b) => {
      const priorityWeights = { High: 3, Medium: 2, Low: 1 };
      return priorityWeights[b.priority] - priorityWeights[a.priority];
    })
    .slice(0, 4);

  const upcomingEvents = events
    .filter((e) => new Date(e.date) >= new Date(new Date().toDateString()))
    .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime())
    .slice(0, 3);

  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const avgStudyHours = (profile.weeklyStudyHours.reduce((a, b) => a + b, 0) / 7).toFixed(1);

  const handleTaskToggle = (task: Task) => {
    if (completingTaskId === task.id) return;
    unlockSoundAudio();
    setCompletingTaskId(task.id);

    window.setTimeout(() => {
      const updated = db.updateTask(task.id, { completed: true });
      setTasks(updated);
      setCompletingTaskId(null);
      window.dispatchEvent(new Event('profile-updated'));
      setProfile(db.getProfile());
      playSound('taskComplete');
      showToast(`Completed "${task.title}" (+100 XP).`, 'success');
    }, 240);
  };

  // Pomodoro SVG Ring Geometry
  const totalModeDuration = pomodoroMode === 'study' ? 25 * 60 : 5 * 60;
  const timerProgress = Math.round(((totalModeDuration - timeLeft) / totalModeDuration) * 100);
  const ringRadius = 78;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - timerProgress / 100);

  return (
    <div className="space-y-6 pb-8">
      {/* Welcome Banner */}
      <section className="editorial-card-forest p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 border border-white/15 text-xs text-[#E9DFC9] font-semibold">
              <Sparkles className="h-3.5 w-3.5 text-[#D98C68]" />
              <span>Smart Student Workspace</span>
            </div>

            <h1 className="font-['Plus_Jakarta_Sans',sans-serif] text-2xl lg:text-3xl font-extrabold text-white tracking-tight leading-tight">
              Welcome back, {profile.name}
            </h1>

            <p className="text-sm text-white/85 leading-relaxed">
              You have completed <strong className="text-white font-semibold">{completedTasks.length} tasks</strong> this
              week. Your daily focus goal is{' '}
              <span className="underline decoration-[#91A995] decoration-2 underline-offset-4">
                {profile.dailyStudyGoal} hours
              </span>
              .
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/chat"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-white text-[#233D32] hover:bg-[#FAF8F3] font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Brain className="h-4 w-4 text-[#233D32]" />
                <span>Consult AI Coach</span>
              </Link>
              <Link
                to="/planner"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white font-['Plus_Jakarta_Sans',sans-serif] text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <BookOpen className="h-4 w-4 text-[#E9DFC9]" />
                <span>Review Study Plans</span>
              </Link>
            </div>
          </div>

          {/* Streak & Level Quick Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 w-full lg:w-56 shrink-0">
            <div className="bg-white/10 border border-white/15 p-3.5 rounded-2xl flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#D98C68]/20 border border-[#D98C68]/40 flex items-center justify-center shrink-0">
                <Flame className="h-5 w-5 text-[#D98C68]" />
              </div>
              <div>
                <div className="text-lg font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-white leading-none tabular-nums">
                  5 Days
                </div>
                <span className="text-xs text-white/80 font-medium block mt-1">Active Streak</span>
              </div>
            </div>

            <div className="bg-white/10 border border-white/15 p-3.5 rounded-2xl flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#91A995]/20 border border-[#91A995]/40 flex items-center justify-center shrink-0">
                <Award className="h-5 w-5 text-[#91A995]" />
              </div>
              <div>
                <div className="text-lg font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-white leading-none tabular-nums">
                  Level {profile.level}
                </div>
                <span className="text-xs text-white/80 font-medium block mt-1 tabular-nums">
                  {profile.xp} / {profile.targetXp} XP
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metric Highlights Row */}
      <section aria-label="Study metrics summary" className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="editorial-card p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-[#5B625A]">
            <span className="text-xs font-semibold">Weekly Average</span>
            <Clock className="h-4 w-4 text-[#233D32]" />
          </div>
          <div>
            <div className="text-2xl font-bold font-['Plus_Jakarta_Sans',sans-serif] text-[#252A27] tabular-nums">
              {avgStudyHours}h
            </div>
            <span className="text-xs text-[#5B625A] mt-0.5 block">
              Target: {profile.dailyStudyGoal}h/day
            </span>
          </div>
        </div>

        <div className="editorial-card p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-[#5B625A]">
            <span className="text-xs font-semibold">Tasks Done</span>
            <CheckCircle2 className="h-4 w-4 text-[#233D32]" />
          </div>
          <div>
            <div className="text-2xl font-bold font-['Plus_Jakarta_Sans',sans-serif] text-[#252A27] tabular-nums">
              {completedTasks.length}{' '}
              <span className="text-sm font-normal text-[#5B625A]">/ {tasks.length}</span>
            </div>
            <span className="text-xs text-[#5B625A] mt-0.5 block tabular-nums">
              {tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0}% completion
            </span>
          </div>
        </div>

        <div className="editorial-card p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-[#5B625A]">
            <span className="text-xs font-semibold">Upcoming Events</span>
            <CalendarIcon className="h-4 w-4 text-[#A35733]" />
          </div>
          <div>
            <div className="text-2xl font-bold font-['Plus_Jakarta_Sans',sans-serif] text-[#252A27] tabular-nums">
              {upcomingEvents.length}
            </div>
            <span className="text-xs text-[#5B625A] mt-0.5 block">Scheduled ahead</span>
          </div>
        </div>

        <div className="editorial-card p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-[#5B625A]">
            <span className="text-xs font-semibold">Session XP</span>
            <TrendingUp className="h-4 w-4 text-[#233D32]" />
          </div>
          <div>
            <div className="text-2xl font-bold font-['Plus_Jakarta_Sans',sans-serif] text-[#252A27] tabular-nums">
              +{completedTasks.length * 100 + pomodoroSessionsCompleted * 50}
            </div>
            <span className="text-xs text-[#5B625A] mt-0.5 block">Earned from tasks &amp; focus</span>
          </div>
        </div>
      </section>

      {/* Main Grid: Weekly Chart & Pomodoro Focus Station */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Study Allocation */}
        <div className="lg:col-span-2 editorial-card p-6 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-[var(--theme-border)]">
            <div>
              <h2 className="text-base font-bold text-[#252A27] font-['Plus_Jakarta_Sans',sans-serif]">
                Weekly Study Allocation
              </h2>
              <p className="text-xs text-[#5B625A] mt-0.5">
                Logged study hours compared against your {profile.dailyStudyGoal}h daily target.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1 rounded-full bg-[var(--theme-surface-subtle)] border border-[var(--theme-border)] text-xs font-semibold text-[#233D32] tabular-nums">
              <Target className="h-3.5 w-3.5 text-[#233D32]" />
              <span>Goal: {profile.dailyStudyGoal}h/day</span>
            </div>
          </div>

          <div className="flex items-end justify-between gap-2.5 sm:gap-3 h-52 px-1 sm:px-2 pt-4">
            {profile.weeklyStudyHours.map((hours, idx) => {
              const heightPercent = Math.max(12, Math.min(100, (hours / 8) * 100));
              const isGoalMet = hours >= profile.dailyStudyGoal;

              return (
                <div
                  key={daysOfWeek[idx]}
                  tabIndex={0}
                  aria-label={`${daysOfWeek[idx]}: ${hours} hours studied`}
                  className="flex-1 flex flex-col items-center gap-2 group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
                >
                  <div className="opacity-0 group-hover:opacity-100 group-focus:opacity-100 bg-[#233D32] text-white text-[11px] font-semibold px-2 py-0.5 rounded-md transition-opacity duration-150 pointer-events-none tabular-nums whitespace-nowrap">
                    {hours}h
                  </div>

                  <div className="w-full bg-[#F4EFE6] rounded-t-xl h-36 flex items-end overflow-hidden p-1">
                    <div
                      className={`w-full rounded-t-lg transition-[height,background-color] duration-500 ease-out ${
                        isGoalMet
                          ? 'bg-[#233D32] group-hover:bg-[#304D3F]'
                          : 'bg-[#91A995] group-hover:bg-[#7D9882]'
                      }`}
                      style={{
                        height: chartReady ? `${heightPercent}%` : '0%',
                        transitionDelay: `${idx * 40}ms`,
                      }}
                    ></div>
                  </div>

                  <span
                    className={`text-xs font-semibold ${
                      isGoalMet ? 'text-[#233D32]' : 'text-[#5B625A]'
                    }`}
                  >
                    {daysOfWeek[idx]}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-5 pt-4 mt-3 border-t border-[var(--theme-border)] text-xs text-[#5B625A]">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#233D32]"></span>
              <span>Goal Met (&ge; {profile.dailyStudyGoal}h)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#91A995]"></span>
              <span>In Progress</span>
            </div>
          </div>
        </div>

        {/* Pomodoro Focus Station */}
        <div className="editorial-card p-6 flex flex-col justify-between text-center">
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--theme-border)]">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#233D32]" />
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold text-[#252A27]">
                  Pomodoro Focus Station
                </h2>
              </div>
              <span
                className={`editorial-pill ${
                  pomodoroMode === 'study' ? 'editorial-pill-forest' : 'editorial-pill-terracotta'
                }`}
              >
                {pomodoroMode === 'study' ? 'Deep Work' : 'Rest Break'}
              </span>
            </div>

            {/* Mode Selector Tabs */}
            <div
              role="tablist"
              aria-label="Pomodoro timer mode"
              className="flex p-1 bg-[var(--theme-surface-subtle)] border border-[var(--theme-border)] rounded-xl mb-5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={pomodoroMode === 'study'}
                onClick={() => {
                  unlockSoundAudio();
                  completionTriggeredRef.current = false;
                  setTimerActive(false);
                  setPomodoroMode('study');
                  setTimeLeft(25 * 60);
                }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  pomodoroMode === 'study'
                    ? 'bg-white text-[#233D32] shadow-xs'
                    : 'text-[#5B625A] hover:text-[#252A27]'
                }`}
              >
                25m Focus
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={pomodoroMode === 'break'}
                onClick={() => {
                  unlockSoundAudio();
                  completionTriggeredRef.current = false;
                  setTimerActive(false);
                  setPomodoroMode('break');
                  setTimeLeft(5 * 60);
                }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  pomodoroMode === 'break'
                    ? 'bg-white text-[#233D32] shadow-xs'
                    : 'text-[#5B625A] hover:text-[#252A27]'
                }`}
              >
                5m Break
              </button>
            </div>

            {/* SVG Circular Timer Display */}
            <div className="my-3 flex flex-col items-center justify-center">
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg className="w-44 h-44 -rotate-90" viewBox="0 0 180 180" aria-hidden="true">
                  <circle
                    cx="90"
                    cy="90"
                    r={ringRadius}
                    fill="#FAF8F3"
                    stroke="#E8E6DE"
                    strokeWidth="8"
                  />
                  <circle
                    cx="90"
                    cy="90"
                    r={ringRadius}
                    fill="none"
                    stroke={pomodoroMode === 'study' ? '#233D32' : '#D98C68'}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-[stroke-dashoffset] duration-300 ease-out"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-3xl text-[#233D32] tracking-tight tabular-nums">
                    {formatTime(timeLeft)}
                  </div>
                  <span className="text-[11px] font-semibold text-[#5B625A] mt-1 tracking-wide uppercase">
                    {timerActive ? (pomodoroMode === 'study' ? 'Focusing' : 'Recharging') : 'Ready'}
                  </span>
                  <span className="text-[11px] text-[#5B625A] font-medium mt-0.5 tabular-nums">
                    {timerProgress}% elapsed
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTimer}
                className={
                  timerActive ? 'editorial-btn-secondary flex-1' : 'editorial-btn-primary flex-1'
                }
              >
                {timerActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-white" />}
                <span>{timerActive ? 'Pause Session' : `Start ${pomodoroMode === 'study' ? 'Focus (25m)' : 'Break (5m)'}`}</span>
              </button>

              <button
                type="button"
                onClick={resetTimer}
                aria-label="Reset Pomodoro timer"
                className="editorial-btn-secondary min-w-[42px] px-3"
                title="Reset timer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            <div className="text-xs text-[#5B625A] font-medium flex items-center justify-center gap-1.5">
              <Award className="h-3.5 w-3.5 text-[#A35733]" />
              <span>Earn +50 XP per completed focus block</span>
            </div>
          </div>
        </div>
      </section>

      {/* Two Column Section: Priority Tasks & Upcoming Schedule */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Urgent Study Tasks */}
        <div className="editorial-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--theme-border)]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#233D32]" />
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-base font-bold text-[#252A27]">
                  Priority Study Tasks
                </h2>
              </div>
              <Link
                to="/todo"
                className="text-xs font-semibold text-[#233D32] hover:underline flex items-center gap-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
              >
                <span>View all ({uncompletedTasks.length})</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {urgentTasks.length === 0 ? (
              <div className="py-8 text-center text-[#5B625A] text-sm">
                No pending tasks! Add study goals to stay organized.
              </div>
            ) : (
              <ul className="space-y-2.5">
                {urgentTasks.map((task) => {
                  const isCompleting = completingTaskId === task.id;
                  return (
                  <li
                    key={task.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-all duration-200 ${
                      isCompleting
                        ? 'bg-[#EBF0EC] border-[#91A995] opacity-75'
                        : 'border-[var(--theme-border)] bg-[var(--theme-surface-subtle)] hover:border-[#91A995] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => handleTaskToggle(task)}
                        aria-label={`Mark "${task.title}" complete`}
                        className={`min-w-[40px] min-h-[40px] -ml-1 flex items-center justify-center rounded-lg transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32] ${
                          isCompleting
                            ? 'text-[#233D32] animate-check-pop'
                            : 'text-[#5B625A] hover:text-[#233D32] hover:bg-white'
                        }`}
                        title="Mark complete"
                      >
                        {isCompleting ? (
                          <CheckCircle2 className="h-5 w-5 text-[#233D32]" />
                        ) : (
                          <Circle className="h-5 w-5" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <h3
                          className={`text-sm font-semibold truncate transition-colors ${
                            isCompleting ? 'line-through text-[#5B625A]' : 'text-[#252A27]'
                          }`}
                        >
                          {task.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B625A] mt-0.5">
                          <span className="font-medium text-[#233D32]">{task.subject}</span>
                          <span aria-hidden="true">&middot;</span>
                          <span className="tabular-nums">{task.duration} mins</span>
                          <span aria-hidden="true">&middot;</span>
                          <span>Due {task.dueDate}</span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`editorial-pill shrink-0 ${
                        task.priority === 'High'
                          ? 'editorial-pill-terracotta'
                          : task.priority === 'Medium'
                            ? 'editorial-pill-sand'
                            : 'editorial-pill-sage'
                      }`}
                    >
                      {task.priority}
                    </span>
                  </li>
                );
                })}
              </ul>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-[var(--theme-border)]">
            <Link
              to="/todo"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#233D32] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
            >
              <Plus className="h-4 w-4" />
              <span>Create New Task</span>
            </Link>
          </div>
        </div>

        {/* Upcoming Academic Schedule */}
        <div className="editorial-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--theme-border)]">
              <div className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-[#A35733]" />
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-base font-bold text-[#252A27]">
                  Upcoming Academic Schedule
                </h2>
              </div>
              <Link
                to="/calendar"
                className="text-xs font-semibold text-[#233D32] hover:underline flex items-center gap-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
              >
                <span>Full Calendar</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {upcomingEvents.length === 0 ? (
              <div className="py-8 text-center text-[#5B625A] text-sm">
                No upcoming events scheduled.
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="p-3.5 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-subtle)] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-white border border-[var(--theme-border)] flex flex-col items-center justify-center shrink-0">
                        <span className="text-[10px] font-bold text-[#5B625A] uppercase leading-none">
                          {new Date(evt.date).toLocaleDateString('en-US', { weekday: 'short' })}
                        </span>
                        <span className="text-sm font-extrabold text-[#233D32] leading-tight mt-0.5 tabular-nums">
                          {new Date(evt.date).getDate()}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#252A27] truncate">{evt.title}</h3>
                        <p className="text-xs text-[#5B625A] mt-0.5 truncate">
                          {evt.time} ({evt.duration} mins)
                          {evt.description ? ` · ${evt.description}` : ''}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`editorial-pill capitalize shrink-0 ${
                        evt.type === 'exam'
                          ? 'editorial-pill-terracotta'
                          : evt.type === 'class'
                            ? 'editorial-pill-forest'
                            : 'editorial-pill-sand'
                      }`}
                    >
                      {evt.type}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-4 mt-4 rounded-xl bg-[var(--theme-surface-subtle)] border border-[var(--theme-border)] flex items-start gap-3">
            <div className="p-2 rounded-lg bg-[#EBF0EC] text-[#233D32] shrink-0">
              <Brain className="h-4 w-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#5B625A] block">
                Study Method of the Day &middot; {currentTip.title}
              </span>
              <p className="text-sm text-[#252A27] mt-1 leading-relaxed">
                &ldquo;{currentTip.text}&rdquo;
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
