import React, { useState, useEffect, useRef } from 'react';
import { db } from '../mockFirebase';
import type { ChatSession, ChatMessage } from '../mockFirebase';
import PageHeader from '../components/ui/PageHeader';
import {
  Send,
  Plus,
  Trash2,
  GraduationCap,
  Coffee,
  Brain,
  Sparkles,
  ChevronRight,
  PanelLeft,
  X,
} from 'lucide-react';

function formatInlineMarkdown(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*.*?\*\*|\*.*?\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[#233D32]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-white border border-[#E8E6DE] font-mono text-xs text-[#233D32]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return token;
  });
}

function renderFormattedContent(content: string): React.ReactNode {
  const blocks = content.split(/```/);
  return (
    <div className="space-y-2.5 text-sm leading-relaxed">
      {blocks.map((block, bIdx) => {
        if (bIdx % 2 === 1) {
          const cleanCode = block.replace(/^[a-zA-Z0-9_-]+\n/, '').trim();
          return (
            <pre
              key={bIdx}
              className="my-2 p-3.5 bg-white border border-[#E8E6DE] rounded-xl font-mono text-xs text-[#233D32] overflow-x-auto leading-relaxed"
            >
              <code>{cleanCode}</code>
            </pre>
          );
        }

        const lines = block.split('\n');
        return lines.map((line, lIdx) => {
          const trimmed = line.trim();
          if (!trimmed) return <div key={`${bIdx}-${lIdx}`} className="h-1" />;

          if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
            return (
              <div key={`${bIdx}-${lIdx}`} className="flex items-start gap-2 pl-2">
                <span className="text-[#233D32] font-bold mt-0.5">&bull;</span>
                <span>{formatInlineMarkdown(trimmed.slice(2))}</span>
              </div>
            );
          }

          return <p key={`${bIdx}-${lIdx}`}>{formatInlineMarkdown(line)}</p>;
        });
      })}
    </div>
  );
}

export default function AIChat() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [persona, setPersona] = useState<'coach' | 'buddy' | 'scholar'>('coach');
  const [loading, setLoading] = useState(false);
  const [mobileSessionsOpen, setMobileSessionsOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = db.getChats();
    setSessions(list);
    if (list.length > 0) {
      setActiveSessionId(list[0].id);
      setMessages(list[0].messages);
      setPersona(list[0].persona);
    }
  }, []);

  useEffect(() => {
    if (activeSessionId) {
      const active = sessions.find((s) => s.id === activeSessionId);
      if (active) {
        setMessages(active.messages);
        setPersona(active.persona);
      }
    } else {
      setMessages([]);
    }
  }, [activeSessionId, sessions]);

  useEffect(() => {
    const timer = setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
    return () => clearTimeout(timer);
  }, [messages, loading]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCreateNewChat = () => {
    const titles = {
      coach: 'AI Study Coaching Session',
      buddy: 'Study Buddy Discussion',
      scholar: 'Rigorous Academic Proofs',
    };
    const newChat = db.createChat(titles[persona], persona);
    setSessions(db.getChats());
    setActiveSessionId(newChat.id);
    setMobileSessionsOpen(false);
  };

  const handleDeleteChat = (id: string) => {
    const chats = db.getChats().filter((c) => c.id !== id);
    localStorage.setItem('study_pilot_chats', JSON.stringify(chats));
    setSessions(chats);

    if (activeSessionId === id) {
      if (chats.length > 0) {
        setActiveSessionId(chats[0].id);
      } else {
        setActiveSessionId('');
        setMessages([]);
      }
    }
  };

  const handleSendMessage = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();

    const textToSend = customText || inputText;
    if (!textToSend.trim() || !activeSessionId) return;

    if (!customText) setInputText('');

    const updatedSession = db.addMessage(activeSessionId, textToSend, 'user');
    setSessions(db.getChats());
    setMessages(updatedSession.messages);
    setLoading(true);

    db.updateUserXp(5);
    window.dispatchEvent(new Event('profile-updated'));

    try {
      const aiReply = await db.generateAIResponse(activeSessionId, textToSend, persona);
      const finalSession = db.addMessage(activeSessionId, aiReply, 'assistant');
      setSessions(db.getChats());
      setMessages(finalSession.messages);
    } catch (err) {
      console.error('AI chat error', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChipClick = (prompt: string) => {
    handleSendMessage(undefined, prompt);
  };

  const activeSession = sessions.find((s) => s.id === activeSessionId);

  const personaDetails = {
    coach: {
      title: 'Coach',
      fullName: 'AI Study Coach',
      desc: 'Structured, strategic learning, memory techniques and milestone planning.',
      icon: Brain,
      pillStyle: 'editorial-pill-forest',
    },
    buddy: {
      title: 'Buddy',
      fullName: 'Encouraging Study Buddy',
      desc: 'Approachable, simple explanations, pacing advice and friendly motivation.',
      icon: Coffee,
      pillStyle: 'editorial-pill-terracotta',
    },
    scholar: {
      title: 'Scholar',
      fullName: 'Rigorous Scholar',
      desc: 'Formal definitions, mathematical proofs, system architecture and derivations.',
      icon: GraduationCap,
      pillStyle: 'editorial-pill-sand',
    },
  };

  const presetChips = [
    'Explain recursion with a simple example',
    'What is the difference between SQL JOINs?',
    'How does the Feynman technique work?',
    'ACID properties in database transactions',
    'Best way to avoid procrastination today',
  ];

  const handlePersonaChange = (key: 'coach' | 'buddy' | 'scholar') => {
    setPersona(key);
    if (activeSessionId) {
      const chats = db.getChats().map((c) => {
        if (c.id === activeSessionId) return { ...c, persona: key };
        return c;
      });
      localStorage.setItem('study_pilot_chats', JSON.stringify(chats));
      setSessions(chats);
    }
  };

  const renderSidebarPanel = () => (
    <div className="flex flex-col h-full space-y-5 overflow-hidden">
      {/* Persona Selection */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-bold text-[#5B625A]">Learning Persona</span>
          <span className={`editorial-pill ${personaDetails[persona].pillStyle}`}>Active</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(personaDetails) as Array<keyof typeof personaDetails>).map((key) => {
            const item = personaDetails[key];
            const Icon = item.icon;
            const isSelected = persona === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handlePersonaChange(key)}
                aria-pressed={isSelected}
                className={`flex flex-col items-center justify-center p-2.5 min-h-[58px] rounded-xl border text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32] ${
                  isSelected
                    ? 'bg-[#233D32] text-white border-[#233D32]'
                    : 'bg-[var(--theme-surface-subtle)] border-[var(--theme-border)] text-[#5B625A] hover:text-[#252A27] hover:border-[#91A995]'
                }`}
                title={item.desc}
              >
                <Icon className={`h-4 w-4 mb-1 ${isSelected ? 'text-white' : 'text-[#233D32]'}`} />
                <span className="text-xs font-semibold truncate w-full">{item.title}</span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[#5B625A] mt-2 leading-relaxed">{personaDetails[persona].desc}</p>
      </div>

      {/* New Chat Button */}
      <button type="button" onClick={handleCreateNewChat} className="editorial-btn-primary w-full">
        <Plus className="h-4 w-4" />
        <span>New Discussion</span>
      </button>

      {/* Sessions List */}
      <div className="flex-1 flex flex-col min-h-0 pt-3 border-t border-[var(--theme-border)]">
        <span className="text-xs font-bold text-[#5B625A] mb-2 block">
          Recent Conversations ({sessions.length})
        </span>

        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {sessions.length === 0 ? (
            <div className="text-center py-8 text-[#5B625A] text-xs">
              No previous conversations. Start a new session above.
            </div>
          ) : (
            sessions.map((chat) => {
              const isActive = chat.id === activeSessionId;
              const Icon = personaDetails[chat.persona]?.icon || Brain;

              return (
                <div
                  key={chat.id}
                  className={`group flex items-center gap-1 rounded-xl border transition-colors ${
                    isActive
                      ? 'bg-[var(--theme-surface-subtle)] border-[#233D32]'
                      : 'bg-white border-transparent hover:bg-[var(--theme-surface-subtle)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSessionId(chat.id);
                      setMobileSessionsOpen(false);
                    }}
                    className={`flex-1 flex items-center gap-2.5 p-2.5 min-h-[40px] min-w-0 text-left text-xs cursor-pointer rounded-l-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32] ${
                      isActive ? 'text-[#252A27] font-semibold' : 'text-[#5B625A] hover:text-[#252A27]'
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-[#233D32]' : 'text-[#5B625A]'}`}
                    />
                    <span className="truncate">{chat.title}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteChat(chat.id)}
                    aria-label={`Delete ${chat.title}`}
                    className="min-w-[36px] min-h-[36px] mr-1 flex items-center justify-center rounded-lg text-[#5B625A] hover:text-[#A35733] hover:bg-[#FAF1EC] opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A35733]"
                    title="Delete chat session"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Chat Assist"
        subtitle="Conversational academic coaching tailored to your chosen learning persona."
        badge={<span className="editorial-pill editorial-pill-forest">+5 XP per question</span>}
        actions={
          <button
            type="button"
            onClick={() => setMobileSessionsOpen(!mobileSessionsOpen)}
            className="editorial-btn-secondary lg:hidden"
          >
            <PanelLeft className="h-4 w-4" />
            <span>Sessions ({sessions.length})</span>
          </button>
        }
      />

      {/* Mobile Collapsible Sessions Panel — Selective Glassmorphism */}
      {mobileSessionsOpen && (
        <div className="lg:hidden editorial-glass-surface border rounded-2xl p-4 shadow-lg animate-popover">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-[var(--theme-border)]">
            <span className="text-sm font-bold font-['Plus_Jakarta_Sans',sans-serif] text-[#252A27]">
              Personas &amp; Sessions
            </span>
            <button
              type="button"
              onClick={() => setMobileSessionsOpen(false)}
              aria-label="Close sessions panel"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#5B625A] hover:text-[#252A27] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {renderSidebarPanel()}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:h-[calc(100vh-230px)] lg:min-h-[540px]">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:col-span-1 editorial-card p-4 flex-col justify-between h-full overflow-hidden">
          {renderSidebarPanel()}
        </aside>

        {/* Right Column: Chat Workspace */}
        <div className="lg:col-span-3 editorial-card flex flex-col min-h-[520px] lg:h-full overflow-hidden">
          {/* Chat Top Banner */}
          <div className="p-4 sm:px-6 border-b border-[var(--theme-border)] bg-[var(--theme-surface-subtle)] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#233D32] text-white flex items-center justify-center shrink-0">
                {React.createElement(personaDetails[persona].icon, { className: 'h-4 w-4' })}
              </div>
              <div className="min-w-0">
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-sm text-[#252A27] truncate">
                  {activeSession ? activeSession.title : 'StudyPilot AI Conversation'}
                </h2>
                <p className="text-xs text-[#5B625A] truncate">
                  Persona:{' '}
                  <strong className="text-[#233D32] font-semibold">
                    {personaDetails[persona].fullName}
                  </strong>
                </p>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-[#233D32] bg-[#EBF0EC] px-3 py-1 rounded-full border border-[#D1DFD4] shrink-0">
              <Sparkles className="h-3.5 w-3.5 text-[#233D32]" />
              <span>Active Tutor</span>
            </div>
          </div>

          {/* Message Stream */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-white">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 max-w-lg mx-auto space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[var(--theme-surface-subtle)] border border-[var(--theme-border)] flex items-center justify-center text-[#233D32]">
                  <Brain className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-base text-[#252A27]">
                    How can I help you study today?
                  </h3>
                  <p className="text-sm text-[#5B625A] leading-relaxed">
                    Ask me to break down difficult concepts, run practice quizzes, or advise on
                    time management.
                  </p>
                </div>

                {activeSessionId ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full pt-2">
                    {presetChips.slice(0, 4).map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => handleChipClick(chip)}
                        className="p-3 min-h-[44px] text-left rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-subtle)] hover:border-[#91A995] hover:bg-white text-xs text-[#252A27] transition-colors font-medium flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="truncate">{chip}</span>
                        <ChevronRight className="h-3.5 w-3.5 text-[#5B625A] shrink-0" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleCreateNewChat}
                    className="editorial-btn-primary"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Start New Discussion</span>
                  </button>
                )}
              </div>
            ) : (
              messages.map((msg) => {
                const isAssistant = msg.role === 'assistant';
                const Icon = isAssistant ? personaDetails[persona].icon : null;

                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 animate-fade-in ${isAssistant ? '' : 'flex-row-reverse'}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        isAssistant
                          ? 'bg-[#233D32] text-white'
                          : 'bg-[var(--theme-surface-subtle)] border border-[var(--theme-border)] text-[#252A27] font-bold text-xs'
                      }`}
                    >
                      {isAssistant && Icon ? <Icon className="h-4 w-4" /> : 'You'}
                    </div>

                    <div
                      className={`max-w-[85%] lg:max-w-[75%] rounded-2xl p-4 border ${
                        isAssistant
                          ? 'bg-[var(--theme-surface-subtle)] border-[var(--theme-border)] text-[#252A27]'
                          : 'bg-[#233D32] text-white border-[#233D32]'
                      }`}
                    >
                      <div
                        className={`flex items-center justify-between gap-3 mb-2 pb-1.5 border-b ${
                          isAssistant ? 'border-[#E8E6DE]' : 'border-white/15'
                        }`}
                      >
                        <span
                          className={`text-xs font-semibold ${
                            isAssistant ? 'text-[#5B625A]' : 'text-white/80'
                          }`}
                        >
                          {isAssistant ? personaDetails[persona].fullName : 'You'}
                        </span>
                        <span
                          className={`text-[11px] tabular-nums ${
                            isAssistant ? 'text-[#5B625A]' : 'text-white/75'
                          }`}
                        >
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>

                      {isAssistant ? (
                        renderFormattedContent(msg.content)
                      ) : (
                        <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {loading && (
              <div className="flex items-start gap-3" aria-live="polite">
                <div className="w-8 h-8 rounded-xl bg-[#233D32] text-white flex items-center justify-center shrink-0">
                  <Brain className="h-4 w-4" />
                </div>
                <div className="bg-[var(--theme-surface-subtle)] border border-[var(--theme-border)] rounded-2xl p-4 flex items-center gap-2.5">
                  <span className="w-3.5 h-3.5 border-2 border-[#233D32] border-t-transparent rounded-full animate-spin"></span>
                  <span className="text-sm text-[#5B625A] font-medium">
                    Formulating academic response...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar Area */}
          <div className="p-4 border-t border-[var(--theme-border)] bg-[var(--theme-surface-subtle)]">
            <div className="flex items-center gap-2 overflow-x-auto pb-2.5 mb-2">
              {presetChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleChipClick(chip)}
                  disabled={!activeSessionId || loading}
                  className="whitespace-nowrap px-3 py-1.5 min-h-[34px] rounded-full bg-white border border-[var(--theme-border)] hover:border-[#91A995] text-xs font-medium text-[#5B625A] hover:text-[#252A27] transition-colors shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form onSubmit={handleSendMessage} className="flex items-end gap-2.5">
              <div className="flex-1">
                <label htmlFor="chat-composer" className="sr-only">
                  Ask {personaDetails[persona].fullName} a question
                </label>
                <textarea
                  id="chat-composer"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={`Ask ${personaDetails[persona].fullName} a question (Enter to send, Shift+Enter for new line)...`}
                  rows={2}
                  disabled={!activeSessionId || loading}
                  className="editorial-input resize-none py-2.5"
                />
              </div>

              <button
                type="submit"
                disabled={!inputText.trim() || !activeSessionId || loading}
                className="editorial-btn-primary min-w-[44px] min-h-[44px] px-3.5"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B625A] mt-2 px-0.5">
              <span>StudyPilot Learning Engine</span>
              <span>Educational guidance only &middot; Verify critical formulas</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
