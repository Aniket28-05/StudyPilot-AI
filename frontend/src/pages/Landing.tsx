import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { requestAIChatReply } from '../utils/aiChatApi';
import { renderFormattedContent } from '../utils/markdownFormat';
import {
  Brain,
  Calendar,
  CheckSquare,
  Award,
  ArrowRight,
  Flame,
  BookOpen,
  Clock,
  CheckCircle2,
  Send,
  AlertTriangle,
  X,
} from 'lucide-react';

interface PreviewMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

function useOnceInView(threshold = 0.12) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, visible };
}

export default function Landing() {
  const navigate = useNavigate();
  const agentsInView = useOnceInView(0.12);
  const featuresInView = useOnceInView(0.12);
  const ctaInView = useOnceInView(0.15);

  const [previewActive, setPreviewActive] = useState(false);
  const [previewInput, setPreviewInput] = useState('');
  const [previewMessages, setPreviewMessages] = useState<PreviewMessage[]>([]);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const previewInputRef = useRef<HTMLInputElement>(null);
  const previewStreamRef = useRef<HTMLDivElement>(null);
  const previewSendingRef = useRef(false);

  useEffect(() => {
    if (previewActive) {
      previewInputRef.current?.focus();
    }
  }, [previewActive]);

  useEffect(() => {
    const container = previewStreamRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [previewMessages, previewLoading, previewError]);

  const activatePreviewCoach = () => {
    setPreviewActive(true);
    window.requestAnimationFrame(() => {
      previewInputRef.current?.focus();
    });
  };

  const handlePreviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (previewLoading || previewSendingRef.current) return;

    const trimmed = previewInput.trim();
    if (!trimmed) return;

    previewSendingRef.current = true;
    setPreviewError(null);
    setPreviewInput('');

    const userMsg: PreviewMessage = {
      id: `pv_u_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      content: trimmed,
    };

    const nextMessages = [...previewMessages, userMsg];
    setPreviewMessages(nextMessages);
    setPreviewLoading(true);

    try {
      const reply = await requestAIChatReply({
        message: trimmed,
        history: previewMessages.map((msg) => ({
          role: msg.role,
          content: msg.content,
        })),
        persona: 'coach',
      });

      const assistantMsg: PreviewMessage = {
        id: `pv_a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        role: 'assistant',
        content: reply,
      };
      setPreviewMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const msg =
        err instanceof Error && err.message.trim()
          ? err.message.trim()
          : 'Unable to reach AI Study Coach right now. Please try again.';
      setPreviewError(msg);
    } finally {
      previewSendingRef.current = false;
      setPreviewLoading(false);
      window.requestAnimationFrame(() => {
        previewInputRef.current?.focus();
      });
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const agents = [
    {
      icon: Brain,
      title: 'Planner Agent',
      desc: 'Formulates structured, multi-week academic syllabi tailored to exam dates and daily hours.',
    },
    {
      icon: Calendar,
      title: 'Scheduler Agent',
      desc: 'Coordinates lectures, assignment deadlines, and balanced study blocks on an intuitive calendar.',
    },
    {
      icon: BookOpen,
      title: 'Learning Agent',
      desc: 'Provides pedagogical guidance, code explanations, and memory retrieval coaching on demand.',
    },
    {
      icon: Award,
      title: 'Productivity Agent',
      desc: 'Tracks milestone velocities, Pomodoro focus cycles, experience points, and study streaks.',
    },
  ];

  const features = [
    {
      icon: Brain,
      title: 'Adaptive AI Study Coach',
      desc: 'Interact with specialized personas—Coach, Buddy, or Scholar—to master difficult coursework and proofs.',
      pill: 'Socratic Dialogue',
    },
    {
      icon: Calendar,
      title: 'Curriculum Roadmap Generator',
      desc: 'Choose your subject and duration. StudyPilot compiles weekly milestones with daily actionable topics.',
      pill: 'Custom Syllabi',
    },
    {
      icon: CheckSquare,
      title: 'Intelligent Priority Checklist',
      desc: 'Organize study tasks by urgency, deadline proximity, and estimated duration with AI priority sorting.',
      pill: 'Smart Prioritization',
    },
    {
      icon: Award,
      title: 'Academic Milestone Rewards',
      desc: 'Earn experience points for checking off topics and completing focus blocks. Earn badges as you advance.',
      pill: 'Scholastic Honors',
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--theme-canvas)] text-[#252A27] flex flex-col justify-between animate-page-enter overflow-x-hidden">
      {/* Top Navbar — Selective Frosted Glass */}
      <header className="w-full border-b editorial-glass-surface sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center gap-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 text-left rounded-xl py-1 pr-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
          >
            <img src="/logo.png" alt="StudyPilot" className="w-8 h-8 object-contain shrink-0" />
            <div>
              <span className="font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-lg leading-none tracking-tight text-[#233D32] block">
                Study<span className="text-[#A35733]">Pilot</span>
              </span>
              <span className="text-[11px] text-[#5B625A] font-medium block leading-none mt-1">
                AI Learning Companion
              </span>
            </div>
          </button>

          {/* Clean Center Links (Desktop) */}
          <nav aria-label="Landing sections" className="hidden md:flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollToSection('live-preview')}
              className="px-3.5 py-2 text-sm font-medium text-[#5B625A] hover:text-[#233D32] hover:bg-[#FAF8F3]/80 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
            >
              Preview
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('agents-section')}
              className="px-3.5 py-2 text-sm font-medium text-[#5B625A] hover:text-[#233D32] hover:bg-[#FAF8F3]/80 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
            >
              AI Agents
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features-section')}
              className="px-3.5 py-2 text-sm font-medium text-[#5B625A] hover:text-[#233D32] hover:bg-[#FAF8F3]/80 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
            >
              Features
            </button>
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="editorial-btn-secondary px-3.5 sm:px-4"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="editorial-btn-primary px-3.5 sm:px-4"
            >
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full">
        {/* Hero Section with Modern SaaS Mesh Gradient & Slow Luminous Orbs */}
        <section className="hero-editorial-backdrop border-b border-[var(--theme-border)]/70">
          {/* Ambient Luminous Orbs (Forest, Sage, Muted Terracotta) */}
          <div
            aria-hidden="true"
            className="hero-orb-terracotta animate-orb-drift-slow absolute -top-24 -left-20 w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] rounded-full pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="hero-orb-sage animate-orb-drift-reverse absolute top-10 right-[-80px] w-[360px] h-[360px] sm:w-[500px] sm:h-[500px] rounded-full pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="hero-orb-forest animate-orb-drift-slow absolute -bottom-28 left-1/3 w-[320px] h-[320px] rounded-full pointer-events-none"
          />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
              {/* Left Column: Refined Editorial Messaging */}
              <div className="lg:col-span-6 text-center lg:text-left space-y-5 max-w-2xl mx-auto lg:mx-0">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 backdrop-blur-sm border border-[#F0D5C7] text-xs font-semibold text-[#A35733] shadow-[0_1px_2px_rgba(35,61,50,0.03)]">
                  <Flame className="h-3.5 w-3.5" />
                  <span>Intelligent Academic Pacing</span>
                </div>

                <h1 className="font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl lg:text-[2.75rem] xl:text-5xl font-extrabold tracking-tight text-[#252A27] leading-[1.12]">
                  The smart study companion for students who take their{' '}
                  <span className="text-[#233D32] underline decoration-[#91A995] decoration-4 underline-offset-4">
                    learning seriously
                  </span>
                  .
                </h1>

                <p className="text-sm sm:text-base text-[#5B625A] leading-relaxed max-w-xl mx-auto lg:mx-0">
                  Stop juggling disjointed to-do apps, spreadsheets, and notes. StudyPilot AI
                  combines intelligent syllabus generation, focused Pomodoro sessions, and an
                  academic AI tutor in one calm workspace.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="editorial-btn-primary px-6 py-3 min-h-[44px] w-full sm:w-auto"
                  >
                    <span>Start Learning Free</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('features-section')}
                    className="editorial-btn-secondary editorial-glass-surface px-6 py-3 min-h-[44px] w-full sm:w-auto"
                  >
                    <span>Explore Features</span>
                  </button>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-5 text-xs text-[#5B625A] font-medium">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#233D32]" />
                    <span>Zero configuration required</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#233D32]" />
                    <span>Local private persistence</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Prominent Frosted White Glass Live Session Preview */}
              <div id="live-preview" className="lg:col-span-6 w-full max-w-xl mx-auto relative">
                {/* Ambient multi-tone gradient lighting behind frosted glass card */}
                <div
                  aria-hidden="true"
                  className="absolute -inset-5 rounded-3xl bg-gradient-to-tr from-[#233D32]/14 via-[#91A995]/28 to-[#D98C68]/18 blur-2xl pointer-events-none"
                />

                <div className="preview-glass-card relative p-5 sm:p-7 space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[#E8E6DE]/80">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#5B625A]">
                      <BookOpen className="h-4 w-4 text-[#233D32]" />
                      <span>Live Session Preview</span>
                    </div>
                    <button
                      type="button"
                      onClick={activatePreviewCoach}
                      aria-expanded={previewActive}
                      aria-label="Ask AI Study Coach"
                      className={`editorial-pill transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32] ${
                        previewActive
                          ? 'bg-[#233D32] text-white border-[#233D32]'
                          : 'editorial-pill-forest hover:bg-[#DCE7DF]'
                      }`}
                    >
                      AI Study Coach
                    </button>
                  </div>

                  {/* Conversational Area: Static Editorial Sample -> Live Gemini Conversation */}
                  {previewMessages.length === 0 && !previewLoading ? (
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={activatePreviewCoach}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          activatePreviewCoach();
                        }
                      }}
                      aria-label="Open interactive AI Study Coach input"
                      className="space-y-3 rounded-2xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
                    >
                      <div className="p-3.5 bg-[#FAF8F3]/95 border border-[#E8E6DE]/90 rounded-2xl max-w-[90%] text-sm text-[#252A27] ml-auto shadow-[0_1px_2px_rgba(35,61,50,0.03)]">
                        How do I evaluate lim(x → ∞) (2x² + 5) / (3x² − 1)?
                      </div>

                      <div className="preview-coach-panel p-4 sm:p-4.5 rounded-2xl text-sm text-[#233D32] space-y-2.5 animate-coach-reveal">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wide">
                            <Brain className="h-3.5 w-3.5" />
                            <span>StudyCoach AI</span>
                          </div>
                          {!previewActive && (
                            <span className="text-[11px] font-medium text-[#233D32]/80">
                              Click to ask a question
                            </span>
                          )}
                        </div>
                        <p className="leading-relaxed">
                          Compare the highest powers in numerator and denominator: both are x².
                          Dividing through by x², lower-order terms vanish as x → ∞, leaving the
                          ratio of leading coefficients:
                        </p>
                        <div className="p-3 bg-white/95 border border-[#D1DFD4] rounded-xl font-mono text-xs sm:text-[13px] text-[#233D32] shadow-[0_1px_2px_rgba(35,61,50,0.03)] animate-formula-reveal">
                          lim(x → ∞) (2x² + 5) / (3x² − 1) = 2 / 3
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      ref={previewStreamRef}
                      className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1"
                    >
                      {previewMessages.map((msg) =>
                        msg.role === 'user' ? (
                          <div
                            key={msg.id}
                            className="p-3.5 bg-[#FAF8F3]/95 border border-[#E8E6DE]/90 rounded-2xl max-w-[90%] text-sm text-[#252A27] ml-auto shadow-[0_1px_2px_rgba(35,61,50,0.03)] animate-fade-in"
                          >
                            <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                          </div>
                        ) : (
                          <div
                            key={msg.id}
                            className="preview-coach-panel p-4 rounded-2xl text-sm text-[#233D32] space-y-2 animate-fade-in"
                          >
                            <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wide">
                              <Brain className="h-3.5 w-3.5" />
                              <span>StudyCoach AI</span>
                            </div>
                            <div className="text-[#233D32]">{renderFormattedContent(msg.content)}</div>
                          </div>
                        )
                      )}

                      {previewLoading && (
                        <div
                          aria-live="polite"
                          className="preview-coach-panel p-3.5 rounded-2xl flex items-center gap-2.5 text-sm text-[#233D32]"
                        >
                          <span className="w-3.5 h-3.5 border-2 border-[#233D32] border-t-transparent rounded-full animate-spin shrink-0" />
                          <span className="text-xs font-medium">
                            StudyCoach AI is formulating your answer...
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {previewError && (
                    <div
                      role="alert"
                      className="flex items-start justify-between gap-2.5 p-3 rounded-xl border border-[#F0D5C7] bg-[#FAF1EC] text-[#A35733]"
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                        <p className="text-xs font-medium leading-snug">{previewError}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPreviewError(null)}
                        aria-label="Dismiss coach error"
                        className="p-1 -m-1 rounded-lg text-[#A35733] hover:bg-white/60 transition-colors cursor-pointer shrink-0"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  {previewActive && (
                    <form onSubmit={handlePreviewSubmit} className="flex items-center gap-2 pt-1">
                      <label htmlFor="landing-coach-input" className="sr-only">
                        Ask AI Study Coach a question
                      </label>
                      <input
                        ref={previewInputRef}
                        id="landing-coach-input"
                        type="text"
                        value={previewInput}
                        onChange={(e) => setPreviewInput(e.target.value)}
                        placeholder="Ask AI Study Coach a study question..."
                        disabled={previewLoading}
                        className="editorial-input flex-1 min-h-[40px] py-2 bg-white/95"
                      />
                      <button
                        type="submit"
                        disabled={!previewInput.trim() || previewLoading}
                        aria-label="Send question to AI Study Coach"
                        className="editorial-btn-primary min-w-[40px] min-h-[40px] px-3.5 shrink-0"
                      >
                        <Send className="h-4 w-4" />
                        <span className="hidden sm:inline text-xs">Send</span>
                      </button>
                    </form>
                  )}

                  {/* Priority Preview */}
                  <div className="pt-3 border-t border-[#E8E6DE]/80 space-y-2">
                    <span className="text-xs font-semibold text-[#5B625A] block">
                      Today&apos;s Academic Priority
                    </span>

                    <div className="preview-priority-row flex items-center justify-between gap-2 p-3 rounded-xl bg-[#FAF8F3]/90 border border-[#E8E6DE] text-sm">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CheckCircle2 className="h-4 w-4 text-[#233D32] shrink-0" />
                        <span className="font-semibold text-[#252A27] truncate">
                          Calculus Chapter 4 Exercises
                        </span>
                      </div>
                      <span className="editorial-pill editorial-pill-terracotta shrink-0">High</span>
                    </div>

                    <div className="preview-priority-row flex items-center justify-between gap-2 p-3 rounded-xl bg-[#FAF8F3]/75 border border-[#E8E6DE] text-sm text-[#5B625A]">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Clock className="h-4 w-4 text-[#5B625A] shrink-0" />
                        <span className="truncate">Pomodoro: 25m Focus Block</span>
                      </div>
                      <span className="editorial-pill editorial-pill-forest shrink-0 tabular-nums">
                        +50 XP
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Specialized AI Agents */}
        <section id="agents-section" ref={agentsInView.ref} className="section-gradient-soft">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 space-y-8">
          <div
            className={`text-center space-y-2 max-w-xl mx-auto transition-[opacity,transform] duration-300 ease-out ${
              agentsInView.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
            }`}
          >
            <span className="editorial-pill editorial-pill-forest">Autonomous Systems</span>
            <h2 className="text-2xl lg:text-3xl font-extrabold font-['Plus_Jakarta_Sans',sans-serif] text-[#252A27]">
              Engineered Around Specialized Agents
            </h2>
            <p className="text-sm text-[#5B625A] leading-relaxed">
              Four coordinated intelligences work quietly behind the scenes to structure your
              academic workload.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {agents.map((agent, idx) => {
              const Icon = agent.icon;
              return (
                <div
                  key={agent.title}
                  className={`editorial-card-interactive p-6 space-y-3 transition-[opacity,transform,border-color,box-shadow,background-color] duration-300 ease-out ${
                    agentsInView.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
                  }`}
                  style={{ transitionDelay: `${idx * 60}ms` }}
                >
                  <div className="w-10 h-10 rounded-xl bg-[#EBF0EC] border border-[#D1DFD4] flex items-center justify-center text-[#233D32]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-base font-['Plus_Jakarta_Sans',sans-serif] text-[#252A27]">
                    {agent.title}
                  </h3>
                  <p className="text-sm text-[#5B625A] leading-relaxed">{agent.desc}</p>
                </div>
              );
            })}
          </div>
          </div>
        </section>

        {/* Core Capabilities — Four Feature Cards */}
        <section id="features-section" ref={featuresInView.ref} className="section-gradient-sage">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
          <div
            className={`text-center space-y-2 max-w-xl mx-auto transition-[opacity,transform] duration-300 ease-out ${
              featuresInView.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
            }`}
          >
            <span className="editorial-pill editorial-pill-sand">Complete Toolkit</span>
            <h2 className="text-2xl lg:text-3xl font-extrabold font-['Plus_Jakarta_Sans',sans-serif] text-[#252A27]">
              Every Tool Tuned for Academic Growth
            </h2>
            <p className="text-sm text-[#5B625A] leading-relaxed">
              A unified learning workspace built to help you retain more in less time.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feat, idx) => {
              const Icon = feat.icon;
              const highlightClass =
                idx === 0
                  ? 'feature-card-luminous-sage'
                  : idx === 3
                    ? 'feature-card-luminous-terracotta'
                    : '';
              return (
                <div
                  key={feat.title}
                  className={`editorial-card-interactive ${highlightClass} p-6 lg:p-7 flex items-start gap-4 transition-[opacity,transform,border-color,box-shadow,background-color] duration-300 ease-out ${
                    featuresInView.visible
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-3'
                  }`}
                  style={{ transitionDelay: `${idx * 65}ms` }}
                >
                  <div className="w-11 h-11 rounded-xl bg-[#EBF0EC] border border-[#D1DFD4] flex items-center justify-center text-[#233D32] shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-base font-['Plus_Jakarta_Sans',sans-serif] text-[#252A27]">
                        {feat.title}
                      </h3>
                      <span className="editorial-pill editorial-pill-forest">{feat.pill}</span>
                    </div>
                    <p className="text-sm text-[#5B625A] leading-relaxed">{feat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
          </div>
        </section>

        {/* Call to Action Banner */}
        <section
          ref={ctaInView.ref}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14"
        >
          <div
            className={`cta-forest-gradient p-8 lg:p-12 text-center space-y-4 max-w-4xl mx-auto transition-[opacity,transform] duration-300 ease-out ${
              ctaInView.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
            }`}
          >
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[#E9DFC9] text-xs font-semibold">
              Start Your First Session
            </span>
            <h2 className="text-2xl lg:text-3xl font-extrabold font-['Plus_Jakarta_Sans',sans-serif] text-white">
              Ready to elevate your study productivity?
            </h2>
            <p className="text-sm text-white/85 max-w-xl mx-auto leading-relaxed">
              Organize coursework, exams, and daily focus blocks inside StudyPilot AI.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-xl bg-white text-[#233D32] hover:bg-[#FAF8F3] active:scale-[0.98] font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold transition-[background-color,transform] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Launch Your Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-[var(--theme-border)] bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5B625A]">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#233D32]">StudyPilot AI</span>
            <span aria-hidden="true">&middot;</span>
            <span>Smart Learning Companion for Students</span>
          </div>
          <div>Scholarly Editorial Workspace &middot; Student Productivity Platform</div>
        </div>
      </footer>
    </div>
  );
}
