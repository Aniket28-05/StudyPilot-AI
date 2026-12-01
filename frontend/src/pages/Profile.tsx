import React, { useState, useEffect } from 'react';
import { db } from '../mockFirebase';
import type { UserProfile } from '../mockFirebase';
import PageHeader from '../components/ui/PageHeader';
import BadgeIcon from '../components/ui/BadgeIcon';
import { useToast } from '../components/ui/useToast';
import {
  BookOpen,
  CheckCircle2,
  Edit3,
  Check,
  MapPin,
  GraduationCap,
  Award,
  Lock,
  Target,
  Flame,
} from 'lucide-react';

export default function Profile() {
  const { showToast } = useToast();
  const [profile, setProfile] = useState<UserProfile>(db.getProfile());
  const [isEditing, setIsEditing] = useState(false);

  // Edit form states
  const [name, setName] = useState(profile.name);
  const [fieldOfStudy, setFieldOfStudy] = useState(profile.fieldOfStudy);
  const [university, setUniversity] = useState(profile.university);
  const [dailyGoal, setDailyGoal] = useState(profile.dailyStudyGoal);

  useEffect(() => {
    const handleProfileUpdate = () => {
      const p = db.getProfile();
      setProfile(p);
      setName(p.name);
      setFieldOfStudy(p.fieldOfStudy);
      setUniversity(p.university);
      setDailyGoal(p.dailyStudyGoal);
    };
    window.addEventListener('profile-updated', handleProfileUpdate);
    return () => {
      window.removeEventListener('profile-updated', handleProfileUpdate);
    };
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = db.updateProfile({
      name,
      fieldOfStudy,
      university,
      dailyStudyGoal: dailyGoal,
    });
    setProfile(updated);
    setIsEditing(false);

    window.dispatchEvent(new Event('profile-updated'));
    showToast('Profile details updated successfully.', 'success');
  };

  const xpPercent = Math.min(100, Math.round((profile.xp / profile.targetXp) * 100));

  const totalTasks = db.getTasks();
  const completedTasksCount = totalTasks.filter((t) => t.completed).length;

  const studyPlans = db.getPlans();
  const completedPlanTopicsCount = studyPlans.reduce(
    (acc, p) => acc + p.topics.filter((t) => t.completed).length,
    0
  );

  const lockedBadges = [
    { id: 'b4', name: 'XP Overlord', description: 'Attain Level 10 Student status' },
    { id: 'b5', name: 'Task Crusher', description: 'Complete 25 academic checklist tasks' },
    { id: 'b6', name: 'Curriculum Master', description: 'Complete 3 subject curricula' },
  ];

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Profile & Badges"
        subtitle="Academic identity, study velocity, and earned honors."
        badge={
          <span className="editorial-pill editorial-pill-forest tabular-nums">
            Level {profile.level} Scholar
          </span>
        }
        actions={
          <button
            type="button"
            onClick={() => setIsEditing(!isEditing)}
            className="editorial-btn-secondary"
          >
            <Edit3 className="h-4 w-4 text-[#233D32]" />
            <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
          </button>
        }
      />

      {/* Profile Identity Card */}
      <section className="editorial-card p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pb-6 border-b border-[var(--theme-border)]">
          <div className="w-20 h-20 rounded-2xl bg-[#233D32] text-white flex items-center justify-center font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-3xl shrink-0">
            {profile.name.charAt(0)}
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl lg:text-2xl font-bold font-['Plus_Jakarta_Sans',sans-serif] text-[#252A27]">
              {profile.name}
            </h2>

            <div className="flex flex-wrap items-center gap-3 text-sm text-[#5B625A]">
              <span className="flex items-center gap-1.5 font-medium text-[#233D32]">
                <GraduationCap className="h-4 w-4" />
                <span>{profile.fieldOfStudy}</span>
              </span>
              <span aria-hidden="true">&middot;</span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                <span>{profile.university}</span>
              </span>
            </div>

            <span className="text-xs text-[#5B625A] block">{profile.email}</span>
          </div>
        </div>

        {/* Inline Edit Form */}
        {isEditing && (
          <form
            onSubmit={handleSave}
            className="pb-6 border-b border-[var(--theme-border)] space-y-4 animate-fade-in"
          >
            <h3 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-sm text-[#252A27]">
              Edit Academic Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="profile-name" className="text-xs font-semibold text-[#5B625A] block">
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="editorial-input"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-field" className="text-xs font-semibold text-[#5B625A] block">
                  Field of Study
                </label>
                <input
                  id="profile-field"
                  type="text"
                  required
                  value={fieldOfStudy}
                  onChange={(e) => setFieldOfStudy(e.target.value)}
                  className="editorial-input"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-uni" className="text-xs font-semibold text-[#5B625A] block">
                  Institution / University
                </label>
                <input
                  id="profile-uni"
                  type="text"
                  required
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="editorial-input"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-goal" className="text-xs font-semibold text-[#5B625A] block">
                  Daily Study Goal (Hours)
                </label>
                <input
                  id="profile-goal"
                  type="number"
                  min={1}
                  max={16}
                  required
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(Number(e.target.value))}
                  className="editorial-input tabular-nums"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="editorial-btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" className="editorial-btn-primary">
                <Check className="h-4 w-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        )}

        {/* Level & XP Status */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <span className="text-xs font-bold text-[#5B625A] block">Experience Points</span>
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-2xl font-bold font-['Plus_Jakarta_Sans',sans-serif] text-[#252A27]">
                {profile.xp}
              </span>
              <span className="text-xs text-[#5B625A]">
                / {profile.targetXp} XP to Level {profile.level + 1}
              </span>
            </div>
            <div className="w-full bg-[#E8E6DE] rounded-full h-2 overflow-hidden">
              <div
                className="bg-[#233D32] h-full rounded-full transition-all duration-300 ease-out"
                style={{ width: `${xpPercent}%` }}
              ></div>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-bold text-[#5B625A] block">Daily Target Commitment</span>
            <div className="text-2xl font-bold font-['Plus_Jakarta_Sans',sans-serif] text-[#252A27] tabular-nums">
              {profile.dailyStudyGoal} Hours
            </div>
            <span className="text-xs text-[#5B625A] block">Focus goal per 24-hour cycle</span>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-bold text-[#5B625A] block">Study Streak Status</span>
            <div className="text-2xl font-bold font-['Plus_Jakarta_Sans',sans-serif] text-[#A35733] flex items-center gap-2 tabular-nums">
              <Flame className="h-5 w-5 text-[#D98C68]" />
              <span>5 Days</span>
            </div>
            <span className="text-xs text-[#5B625A] block">Maintained consistent daily focus</span>
          </div>
        </div>
      </section>

      {/* Academic Milestones Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="editorial-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[var(--theme-surface-subtle)] border border-[var(--theme-border)] flex items-center justify-center text-[#233D32] shrink-0">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold font-['Plus_Jakarta_Sans',sans-serif] text-[#252A27] tabular-nums">
              {completedTasksCount}
            </div>
            <span className="text-xs text-[#5B625A] font-medium">Tasks Completed</span>
          </div>
        </div>

        <div className="editorial-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[var(--theme-surface-subtle)] border border-[var(--theme-border)] flex items-center justify-center text-[#233D32] shrink-0">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold font-['Plus_Jakarta_Sans',sans-serif] text-[#252A27] tabular-nums">
              {completedPlanTopicsCount}
            </div>
            <span className="text-xs text-[#5B625A] font-medium">
              Curriculum Topics Mastered
            </span>
          </div>
        </div>

        <div className="editorial-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[var(--theme-surface-subtle)] border border-[var(--theme-border)] flex items-center justify-center text-[#A35733] shrink-0">
            <Target className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold font-['Plus_Jakarta_Sans',sans-serif] text-[#252A27] tabular-nums">
              {studyPlans.length}
            </div>
            <span className="text-xs text-[#5B625A] font-medium">Active Study Tracks</span>
          </div>
        </div>
      </section>

      {/* Scholastic Badges Showcase */}
      <section className="editorial-card p-6 lg:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--theme-border)]">
          <div>
            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-base text-[#252A27]">
              Academic Badges &amp; Honors
            </h2>
            <p className="text-xs text-[#5B625A] mt-0.5">
              Recognitions awarded for study consistency, milestones, and focus endurance
            </p>
          </div>
          <span className="editorial-pill editorial-pill-forest tabular-nums">
            {profile.badges.length} Unlocked
          </span>
        </div>

        {/* Unlocked Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {profile.badges.map((badge) => (
            <div
              key={badge.id}
              className="editorial-card-interactive p-5 bg-[var(--theme-surface-subtle)] space-y-3"
            >
              <div className="w-11 h-11 rounded-xl bg-white border border-[var(--theme-border)] flex items-center justify-center text-[#233D32]">
                <BadgeIcon badgeId={badge.id} className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-sm text-[#252A27]">
                    {badge.name}
                  </h3>
                  <Award className="h-3.5 w-3.5 text-[#233D32]" />
                </div>
                <p className="text-xs text-[#5B625A] mt-1 leading-relaxed">{badge.description}</p>
              </div>
              <span className="text-xs text-[#233D32] font-semibold block pt-2 border-t border-[var(--theme-border)]">
                Unlocked {badge.unlockedAt}
              </span>
            </div>
          ))}
        </div>

        {/* Upcoming Accreditations */}
        <div className="pt-4 border-t border-[var(--theme-border)] space-y-3">
          <span className="text-xs font-bold text-[#5B625A] block">
            Upcoming Accreditations ({lockedBadges.length})
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {lockedBadges.map((badge) => (
              <div
                key={badge.id}
                className="p-4 rounded-xl border border-[var(--theme-border)] bg-white space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-lg bg-[var(--theme-surface-subtle)] border border-[var(--theme-border)] flex items-center justify-center text-[#5B625A]">
                    <BadgeIcon badgeId={badge.id} className="h-4 w-4" />
                  </div>
                  <Lock className="h-3.5 w-3.5 text-[#5B625A]" aria-label="Locked" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#252A27]">{badge.name}</h4>
                  <p className="text-xs text-[#5B625A] mt-0.5 leading-snug">{badge.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
