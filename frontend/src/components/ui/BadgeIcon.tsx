import {
  Moon,
  Clock,
  CalendarCheck,
  Trophy,
  Zap,
  ShieldCheck,
  Award,
} from 'lucide-react';

interface BadgeIconProps {
  badgeId: string;
  className?: string;
}

/**
 * Maps badge identifiers to consistent Lucide vector icons (no emojis).
 */
export default function BadgeIcon({ badgeId, className = 'h-5 w-5' }: BadgeIconProps) {
  switch (badgeId) {
    case '1':
      return <Moon className={className} />;
    case '2':
      return <Clock className={className} />;
    case '3':
      return <CalendarCheck className={className} />;
    case 'b4':
      return <Trophy className={className} />;
    case 'b5':
      return <Zap className={className} />;
    case 'b6':
      return <ShieldCheck className={className} />;
    default:
      return <Award className={className} />;
  }
}
