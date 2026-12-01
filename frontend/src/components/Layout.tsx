import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { auth, db } from '../mockFirebase';
import type { User, UserProfile } from '../mockFirebase';
import {
  LayoutDashboard,
  MessageSquare,
  Calendar as CalendarIcon,
  ClipboardList,
  BookOpen,
  User as UserIcon,
  Settings as SettingsIcon,
  LogOut,
  Menu,
  X,
  Bell,
  Award,
  ChevronRight,
  CheckCheck,
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

interface NotificationItem {
  id: number;
  text: string;
  time: string;
  read: boolean;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: 1, text: "AI Study Coach: You're close to level 5! Study 30 more minutes to unlock.", time: '10m ago', read: false },
  { id: 2, text: 'Upcoming Exam: Physics Quiz 3 scheduled tomorrow at 14:30.', time: '1h ago', read: false },
  { id: 3, text: 'Streak Alert: 5-day study streak maintained. Great momentum!', time: '4h ago', read: true },
];

export default function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currUser) => {
      setUser(currUser);
      if (currUser) {
        setProfile(db.getProfile());
      } else {
        setProfile(null);
        navigate('/');
      }
    });

    const handleStorageChange = () => {
      if (auth.getCurrentUser()) {
        setProfile(db.getProfile());
      }
    };
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('profile-updated', handleStorageChange);

    return () => {
      unsubscribe();
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('profile-updated', handleStorageChange);
    };
  }, [navigate]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setNotificationsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/');
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  if (!user || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--theme-canvas)]">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#233D32] border-t-transparent"></div>
          <span className="text-xs font-medium text-[#5B625A]">Loading StudyPilot AI...</span>
        </div>
      </div>
    );
  }

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'AI Chat Assist', path: '/chat', icon: MessageSquare },
    { name: 'AI Study Planner', path: '/planner', icon: BookOpen },
    { name: 'Smart To-Do', path: '/todo', icon: ClipboardList },
    { name: 'Calendar', path: '/calendar', icon: CalendarIcon },
    { name: 'Profile & Badges', path: '/profile', icon: UserIcon },
    { name: 'Settings', path: '/settings', icon: SettingsIcon },
  ];

  const xpPercent = Math.min(100, Math.round((profile.xp / profile.targetXp) * 100));
  const currentPageTitle = menuItems.find((item) => item.path === location.pathname)?.name || 'StudyPilot AI';
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen flex bg-[var(--theme-canvas)] text-[#252A27]">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-[var(--theme-border)] shrink-0 sticky top-0 h-screen z-20">
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-[var(--theme-border)] flex items-center">
          <Link
            to="/dashboard"
            className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
          >
            <img
              src="/logo.png"
              alt="StudyPilot"
              className="w-8 h-8 object-contain"
            />
            <div>
              <span className="font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-lg leading-tight tracking-tight text-[#233D32] block">
                Study<span className="text-[#A35733]">Pilot</span>
              </span>
              <span className="text-[11px] text-[#5B625A] font-medium block leading-none mt-0.5">
                Learning Companion
              </span>
            </div>
          </Link>
        </div>

        {/* User Academic Badge Card */}
        <div className="p-3.5 m-3 rounded-2xl bg-[var(--theme-surface-subtle)] border border-[var(--theme-border)]">
          <div className="flex items-center gap-3 mb-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#233D32] text-white flex items-center justify-center font-bold text-sm shrink-0">
              {profile.name.charAt(0)}
            </div>
            <div className="overflow-hidden min-w-0">
              <div className="text-sm font-semibold truncate text-[#252A27]">{profile.name}</div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#A35733]">
                <Award className="h-3.5 w-3.5 shrink-0" />
                <span>Level {profile.level} Scholar</span>
              </div>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-[#5B625A] font-medium tabular-nums">
              <span>{profile.xp} XP</span>
              <span>{xpPercent}% to Lvl {profile.level + 1}</span>
            </div>
            <div className="w-full bg-[#E8E6DE] rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-[#233D32] h-full rounded-full transition-all duration-300 ease-out"
                style={{ width: `${xpPercent}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Primary navigation" className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex items-center justify-between px-3.5 py-2.5 min-h-[42px] rounded-xl text-sm font-medium transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32] ${
                  isActive
                    ? 'bg-[#233D32] text-white font-semibold shadow-sm'
                    : 'text-[#5B625A] hover:text-[#252A27] hover:bg-[var(--theme-surface-subtle)]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-1.5 top-2.5 bottom-2.5 w-1 rounded-full bg-[#D98C68] animate-nav-indicator"
                  />
                )}
                <div className={`flex items-center gap-3 ${isActive ? 'pl-1.5' : ''} transition-[padding] duration-150`}>
                  <Icon className={`h-4 w-4 transition-colors duration-150 ${isActive ? 'text-white' : 'text-[#5B625A]'}`} />
                  <span>{item.name}</span>
                </div>
                {isActive && <ChevronRight className="h-3.5 w-3.5 text-white/75" />}
              </Link>
            );
          })}
        </nav>

        {/* Sign Out Button */}
        <div className="p-3 border-t border-[var(--theme-border)]">
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2.5 w-full px-3.5 py-2.5 min-h-[42px] text-sm font-semibold text-[#5B625A] hover:text-[#A35733] hover:bg-[#FAF1EC] rounded-xl transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
          >
            <LogOut className="h-4 w-4 text-[#A35733]" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Body */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header — Selective Glassmorphism */}
        <header className="h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 border-b editorial-glass-surface sticky top-0 z-30">
          {/* Mobile menu button & brand */}
          <div className="flex items-center gap-2.5 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#5B625A] hover:text-[#252A27] hover:bg-[var(--theme-surface-subtle)] rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/dashboard" className="flex items-center gap-2">
              <img src="/logo.png" alt="StudyPilot" className="w-7 h-7 object-contain" />
              <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-base tracking-tight text-[#233D32]">
                Study<span className="text-[#A35733]">Pilot</span>
              </span>
            </Link>
          </div>

          {/* Page Breadcrumb (Desktop) */}
          <div className="hidden lg:flex items-center gap-2">
            <span className="text-xs text-[#5B625A] font-medium">StudyPilot</span>
            <span className="text-xs text-[#5B625A]" aria-hidden="true">/</span>
            <span className="text-sm font-bold text-[#252A27] font-['Plus_Jakarta_Sans',sans-serif]">
              {currentPageTitle}
            </span>
          </div>

          {/* Topbar Actions */}
          <div className="flex items-center gap-3 ml-auto">
            {/* Level & XP Badge */}
            <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EBF0EC] border border-[#D1DFD4] text-xs text-[#233D32] font-semibold tabular-nums">
              <Award className="h-3.5 w-3.5 text-[#233D32]" />
              <span>Level {profile.level}</span>
              <span className="text-[#5B625A]" aria-hidden="true">&middot;</span>
              <span>{profile.xp} XP</span>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                aria-expanded={notificationsOpen}
                aria-label={`View notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center bg-[var(--theme-surface-subtle)] border border-[var(--theme-border)] hover:border-[#91A995] hover:bg-white rounded-xl text-[#5B625A] hover:text-[#252A27] transition-colors duration-150 relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-[#D98C68] rounded-full" aria-hidden="true"></span>
                )}
              </button>

              {notificationsOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotificationsOpen(false)}></div>
                  <div
                    role="region"
                    aria-label="Notifications"
                    className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] editorial-glass-surface border rounded-2xl p-4 shadow-xl z-50 animate-popover"
                  >
                    <div className="flex justify-between items-center pb-2.5 border-b border-[var(--theme-border)] mb-3">
                      <h3 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-sm text-[#252A27]">
                        Notifications
                      </h3>
                      {unreadCount > 0 ? (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className="inline-flex items-center gap-1 text-xs text-[#233D32] hover:underline font-semibold cursor-pointer"
                        >
                          <CheckCheck className="h-3.5 w-3.5" />
                          <span>Mark all read</span>
                        </button>
                      ) : (
                        <span className="text-xs text-[#5B625A]">All caught up</span>
                      )}
                    </div>
                    <div className="space-y-2">
                      {notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className={`p-3 rounded-xl text-xs border transition-colors ${
                            notif.read
                              ? 'bg-white border-[var(--theme-border)] text-[#5B625A]'
                              : 'bg-[var(--theme-surface-subtle)] border-[#D1DFD4] text-[#252A27]'
                          }`}
                        >
                          <p className="leading-snug font-medium">{notif.text}</p>
                          <span className="text-[11px] text-[#5B625A] block mt-1">{notif.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Header Profile Link */}
            <Link
              to="/profile"
              className="flex items-center gap-2.5 pl-3 border-l border-[var(--theme-border)] rounded-lg hover:opacity-85 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
            >
              <div className="w-8 h-8 rounded-full bg-[#233D32] text-white flex items-center justify-center font-bold text-xs">
                {profile.name.charAt(0)}
              </div>
              <span className="text-sm font-semibold text-[#252A27] hidden md:block">
                {profile.name}
              </span>
            </Link>
          </div>
        </header>

        {/* Page Content Viewport */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <div key={location.pathname} className="max-w-7xl mx-auto animate-page-enter">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Drawer Navigation Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 editorial-glass-backdrop animate-page-enter"
            onClick={() => setMobileMenuOpen(false)}
          ></div>

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="relative flex flex-col w-72 max-w-xs editorial-glass-surface border-r h-full p-4 z-50 animate-slide-right shadow-xl"
          >
            <div className="flex justify-between items-center pb-4 mb-3 border-b border-[var(--theme-border)]">
              <div className="flex items-center gap-2">
                <img src="/logo.png" alt="StudyPilot" className="w-7 h-7 object-contain" />
                <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-base tracking-tight text-[#233D32]">
                  Study<span className="text-[#A35733]">Pilot</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#5B625A] hover:text-[#252A27] rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Mobile User Info */}
            <div className="p-3 mb-4 rounded-xl bg-[var(--theme-surface-subtle)] border border-[var(--theme-border)]">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-8 h-8 rounded-lg bg-[#233D32] text-white flex items-center justify-center font-bold text-xs">
                  {profile.name.charAt(0)}
                </div>
                <div className="overflow-hidden min-w-0">
                  <div className="text-sm font-bold truncate text-[#252A27]">{profile.name}</div>
                  <div className="text-xs text-[#A35733] font-semibold">Level {profile.level} Scholar</div>
                </div>
              </div>
              <div className="w-full bg-[#E8E6DE] rounded-full h-1.5 overflow-hidden">
                <div className="bg-[#233D32] h-full rounded-full" style={{ width: `${xpPercent}%` }}></div>
              </div>
            </div>

            <nav aria-label="Mobile links" className="flex-1 space-y-1 overflow-y-auto">
              {menuItems.map((item) => {
                const isActive = location.pathname === item.path;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#233D32] text-white'
                        : 'text-[#5B625A] hover:bg-[var(--theme-surface-subtle)] hover:text-[#252A27]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-[var(--theme-border)]">
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2.5 w-full px-3.5 py-2.5 min-h-[44px] text-sm font-semibold text-[#A35733] hover:bg-[#FAF1EC] rounded-xl transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
