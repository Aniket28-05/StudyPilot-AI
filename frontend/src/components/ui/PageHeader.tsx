import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
}

/**
 * Consistent editorial header for authenticated StudyPilot workspace pages.
 */
export default function PageHeader({ title, subtitle, badge, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E8E6DE]">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-['Plus_Jakarta_Sans',sans-serif] text-2xl font-bold text-[#252A27] tracking-tight">
            {title}
          </h1>
          {badge}
        </div>
        <p className="text-sm text-[#5B625A] leading-relaxed">
          {subtitle}
        </p>
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}
