import React, { useState, useEffect } from 'react';
import { db } from '../mockFirebase';
import type { CalendarEvent } from '../mockFirebase';
import PageHeader from '../components/ui/PageHeader';
import ConfirmModal from '../components/ui/ConfirmModal';
import { useToast } from '../components/ui/useToast';
import {
  Calendar as CalendarIcon,
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export default function Calendar() {
  const { showToast } = useToast();
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  // Event creator form state
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'exam' | 'class' | 'study' | 'deadline'>('study');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('12:00');
  const [duration, setDuration] = useState(60);
  const [description, setDescription] = useState('');

  // Calendar display & delete modal state
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [eventToDelete, setEventToDelete] = useState<CalendarEvent | null>(null);

  useEffect(() => {
    setEvents(db.getEvents());
  }, []);

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    db.addEvent({
      title,
      type,
      date,
      time,
      duration,
      description,
    });

    setEvents(db.getEvents());
    setSelectedDateStr(date);
    setTitle('');
    setDescription('');

    window.dispatchEvent(new Event('profile-updated'));
    showToast('Academic event scheduled (+15 XP).', 'success');
  };

  const executeDeleteEvent = () => {
    if (!eventToDelete) return;
    const updated = db.deleteEvent(eventToDelete.id);
    setEvents(updated);
    setEventToDelete(null);
    showToast('Event removed from calendar.', 'info');
  };

  // Calendar Calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();

  const daysPadding = Array(firstDayIndex === 0 ? 6 : firstDayIndex - 1).fill(null);
  const monthDays = Array.from({ length: totalDaysInMonth }, (_, idx) => idx + 1);
  const gridCells = [...daysPadding, ...monthDays];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const getEventsForDate = (dayNum: number) => {
    const formattedDay = dayNum.toString().padStart(2, '0');
    const formattedMonth = (month + 1).toString().padStart(2, '0');
    const checkDateStr = `${year}-${formattedMonth}-${formattedDay}`;
    return events.filter((e) => e.date === checkDateStr);
  };

  const getBadgeStyles = (eventType: CalendarEvent['type']) => {
    switch (eventType) {
      case 'exam':
        return 'editorial-pill-terracotta';
      case 'class':
        return 'editorial-pill-forest';
      case 'deadline':
        return 'editorial-pill-sand';
      case 'study':
      default:
        return 'editorial-pill-sage';
    }
  };

  const getDotColor = (eventType: CalendarEvent['type']) => {
    switch (eventType) {
      case 'exam':
        return 'bg-[#D98C68]';
      case 'class':
        return 'bg-[#233D32]';
      case 'deadline':
        return 'bg-[#5B625A]';
      case 'study':
      default:
        return 'bg-[#91A995]';
    }
  };

  const eventsForSelectedDate = events.filter((e) => e.date === selectedDateStr);

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Academic Calendar"
        subtitle="Manage exams, lectures, assignment deadlines, and dedicated study sessions."
        badge={
          <span className="editorial-pill editorial-pill-forest tabular-nums">
            {events.length} Scheduled
          </span>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Schedule Event Form & Day Agenda */}
        <div className="lg:col-span-1 space-y-6">
          <div className="editorial-card p-6">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--theme-border)]">
              <div className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-[#233D32]" />
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-sm text-[#252A27]">
                  Schedule Academic Event
                </h2>
              </div>
              <span className="editorial-pill editorial-pill-forest tabular-nums">+15 XP</span>
            </div>

            <form onSubmit={handleAddEvent} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="cal-title" className="text-xs font-semibold text-[#5B625A] block">
                  Event Title
                </label>
                <input
                  id="cal-title"
                  type="text"
                  required
                  placeholder="e.g. Physics Midterm Exam, Calculus Lecture"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="editorial-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="cal-type" className="text-xs font-semibold text-[#5B625A] block">
                    Category
                  </label>
                  <select
                    id="cal-type"
                    value={type}
                    onChange={(e) =>
                      setType(e.target.value as 'exam' | 'class' | 'study' | 'deadline')
                    }
                    className="editorial-input cursor-pointer"
                  >
                    <option value="exam">Exam / Quiz</option>
                    <option value="class">Class / Lecture</option>
                    <option value="study">Study Session</option>
                    <option value="deadline">Assignment Deadline</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="cal-duration"
                    className="text-xs font-semibold text-[#5B625A] block"
                  >
                    Duration (Mins)
                  </label>
                  <input
                    id="cal-duration"
                    type="number"
                    min={0}
                    max={480}
                    required
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="editorial-input tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="cal-date" className="text-xs font-semibold text-[#5B625A] block">
                    Date
                  </label>
                  <input
                    id="cal-date"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="editorial-input"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cal-time" className="text-xs font-semibold text-[#5B625A] block">
                    Time
                  </label>
                  <input
                    id="cal-time"
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="editorial-input"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="cal-notes" className="text-xs font-semibold text-[#5B625A] block">
                  Location or Notes (Optional)
                </label>
                <input
                  id="cal-notes"
                  type="text"
                  placeholder="e.g. Hall 4, Prof. Davis"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="editorial-input"
                />
              </div>

              <button type="submit" className="editorial-btn-primary w-full">
                <Plus className="h-4 w-4" />
                <span>Add to Calendar</span>
              </button>
            </form>
          </div>

          {/* Selected Date Agenda Card */}
          <div className="editorial-card p-6 space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-[var(--theme-border)]">
              <div>
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-sm text-[#252A27]">
                  Agenda for {selectedDateStr}
                </h2>
                <span className="text-xs text-[#5B625A] tabular-nums">
                  {eventsForSelectedDate.length} scheduled{' '}
                  {eventsForSelectedDate.length === 1 ? 'session' : 'sessions'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const today = new Date();
                  setCurrentDate(today);
                  setSelectedDateStr(today.toISOString().split('T')[0]);
                }}
                className="text-xs text-[#233D32] hover:underline font-semibold py-1 px-2 rounded cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
              >
                Jump to Today
              </button>
            </div>

            <div className="space-y-2.5">
              {eventsForSelectedDate.length === 0 ? (
                <div className="py-6 text-center text-sm text-[#5B625A]">
                  No events scheduled on this date. Select any date on the calendar to inspect.
                </div>
              ) : (
                eventsForSelectedDate.map((evt) => (
                  <div
                    key={evt.id}
                    className="p-3.5 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-subtle)] flex items-center justify-between gap-3 group"
                  >
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-[#252A27] truncate">{evt.title}</h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B625A] mt-0.5">
                        <span className="tabular-nums">{evt.time}</span>
                        <span aria-hidden="true">&middot;</span>
                        <span className="tabular-nums">{evt.duration}m</span>
                        {evt.description && (
                          <>
                            <span aria-hidden="true">&middot;</span>
                            <span className="truncate">{evt.description}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className={`editorial-pill capitalize ${getBadgeStyles(evt.type)}`}>
                        {evt.type}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEventToDelete(evt)}
                        aria-label={`Delete ${evt.title}`}
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#5B625A] hover:text-[#A35733] hover:bg-[#FAF1EC] opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity cursor-pointer"
                        title="Delete event"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Monthly Calendar Grid */}
        <div className="lg:col-span-2">
          <div className="editorial-card p-5 sm:p-6 lg:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--theme-border)]">
              <div>
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-xl text-[#252A27]">
                  {monthNames[month]} {year}
                </h2>
                <p className="text-xs text-[#5B625A] mt-0.5">
                  Select a date to view details in the agenda panel
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prevMonth}
                  className="editorial-btn-secondary min-w-[40px] px-2.5"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const now = new Date();
                    setCurrentDate(now);
                    setSelectedDateStr(now.toISOString().split('T')[0]);
                  }}
                  className="editorial-btn-secondary"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={nextMonth}
                  className="editorial-btn-secondary min-w-[40px] px-2.5"
                  aria-label="Next month"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Weekday Names */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center text-xs font-bold text-[#5B625A] uppercase tracking-wider">
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun</span>
            </div>

            {/* Responsive Calendar Cells */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {gridCells.map((dayNum, idx) => {
                if (dayNum === null) {
                  return (
                    <div
                      key={`pad-${idx}`}
                      className="min-h-[48px] sm:h-24 rounded-xl bg-[var(--theme-surface-subtle)]/60 border border-transparent"
                      aria-hidden="true"
                    ></div>
                  );
                }

                const formattedDay = dayNum.toString().padStart(2, '0');
                const formattedMonth = (month + 1).toString().padStart(2, '0');
                const cellDateStr = `${year}-${formattedMonth}-${formattedDay}`;
                const isToday =
                  new Date().toDateString() === new Date(year, month, dayNum).toDateString();
                const isSelected = selectedDateStr === cellDateStr;
                const dayEvents = getEventsForDate(dayNum);

                return (
                  <button
                    key={`day-${dayNum}`}
                    type="button"
                    onClick={() => setSelectedDateStr(cellDateStr)}
                    aria-pressed={isSelected}
                    aria-label={`${cellDateStr}, ${dayEvents.length} events`}
                    className={`min-h-[48px] sm:h-24 p-1.5 sm:p-2 rounded-xl border text-left transition-colors flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32] ${
                      isSelected
                        ? 'bg-[var(--theme-surface-subtle)] border-[#233D32] ring-1 ring-[#233D32]'
                        : isToday
                          ? 'bg-white border-[#91A995]'
                          : 'bg-white border-[var(--theme-border)] hover:border-[#91A995]'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`text-xs font-bold leading-none tabular-nums ${
                          isToday
                            ? 'w-6 h-6 rounded-full bg-[#233D32] text-white flex items-center justify-center'
                            : 'text-[#252A27]'
                        }`}
                      >
                        {dayNum}
                      </span>
                    </div>

                    {/* Mobile (< sm): Compact indicator dots */}
                    {dayEvents.length > 0 && (
                      <div className="flex sm:hidden items-center gap-1 pt-1">
                        {dayEvents.slice(0, 3).map((evt) => (
                          <span
                            key={evt.id}
                            className={`w-1.5 h-1.5 rounded-full ${getDotColor(evt.type)}`}
                          ></span>
                        ))}
                      </div>
                    )}

                    {/* Tablet/Desktop (>= sm): Event pills */}
                    <div className="hidden sm:block space-y-1 overflow-hidden w-full">
                      {dayEvents.slice(0, 2).map((evt) => (
                        <div
                          key={evt.id}
                          className={`text-[10px] px-1.5 py-0.5 rounded truncate font-semibold ${
                            evt.type === 'exam'
                              ? 'bg-[#FAF1EC] text-[#A35733] border border-[#F0D5C7]'
                              : evt.type === 'class'
                                ? 'bg-[#EBF0EC] text-[#233D32] border border-[#D1DFD4]'
                                : 'bg-[#F4EFE6] text-[#5B625A] border border-[#E2D7C4]'
                          }`}
                          title={evt.title}
                        >
                          {evt.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <span className="text-[10px] text-[#5B625A] font-medium block leading-none pl-1">
                          +{dayEvents.length - 2} more
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Category Legend */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--theme-border)] text-xs text-[#5B625A]">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="editorial-pill editorial-pill-terracotta">Exam / Quiz</span>
                <span className="editorial-pill editorial-pill-forest">Class / Lecture</span>
                <span className="editorial-pill editorial-pill-sand">Deadline</span>
                <span className="editorial-pill editorial-pill-sage">Study Session</span>
              </div>
              <span>Click any date to inspect its timeline</span>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={eventToDelete !== null}
        title="Delete Calendar Event?"
        description={
          eventToDelete
            ? `Remove "${eventToDelete.title}" (${eventToDelete.date}) from your study calendar?`
            : ''
        }
        confirmLabel="Delete Event"
        onConfirm={executeDeleteEvent}
        onCancel={() => setEventToDelete(null)}
      />
    </div>
  );
}
