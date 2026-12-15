import React from 'react';
import { ArrowLeftRight, Sparkles } from 'lucide-react';
import { Member, SkillCategory, SkillLevel } from '../types';

export const BrandLogo: React.FC<{ compact?: boolean; lightText?: boolean }> = ({
  compact = false,
  lightText = false,
}) => (
  <div className="inline-flex items-center gap-2.5 select-none group">
    <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-[#33205D] text-white shadow-glow transition-transform duration-300 group-hover:scale-105">
      <div className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full bg-[#C7F36B] ring-2 ring-white dark:ring-[#130E24]" />
      <ArrowLeftRight className="h-5 w-5 text-[#C7F36B]" strokeWidth={2.4} />
    </div>
    {!compact && (
      <div className="flex flex-col leading-none">
        <span
          className={`text-xl font-extrabold tracking-tight ${
            lightText ? 'text-white' : 'text-[#252039] dark:text-white'
          }`}
        >
          Skill<span className="text-[#7955E8] dark:text-[#C7F36B]">Swap</span>
        </span>
        <span
          className={`text-[10px] font-bold uppercase tracking-[0.18em] ${
            lightText ? 'text-white/70' : 'text-[#77738A] dark:text-slate-400'
          }`}
        >
          Teach · Exchange · Grow
        </span>
      </div>
    )}
  </div>
);

export const MemberAvatar: React.FC<{
  member: Pick<Member, 'name' | 'initials' | 'avatarBg' | 'avatarAccent'>;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}> = ({ member, size = 'md' }) => {
  const dims =
    size === 'sm'
      ? 'h-8 w-8 text-xs rounded-xl'
      : size === 'lg'
      ? 'h-12 w-12 text-base rounded-2xl'
      : size === 'xl'
      ? 'h-16 w-16 text-xl rounded-2xl'
      : 'h-10 w-10 text-sm rounded-xl';

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center font-extrabold text-white shadow-sm ${dims}`}
      style={{ backgroundColor: member.avatarBg }}
      title={member.name}
    >
      <span>{member.initials}</span>
      <span
        className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-[#1B1530]"
        style={{ backgroundColor: member.avatarAccent }}
      />
    </div>
  );
};

const CATEGORY_STYLES: Record<
  SkillCategory,
  { bg: string; text: string; dot: string }
> = {
  Programming: {
    bg: 'bg-[#F0EAFE] dark:bg-[#7955E8]/20',
    text: 'text-[#6340D4] dark:text-[#C9B8FF]',
    dot: 'bg-[#7955E8]',
  },
  'Design & UI/UX': {
    bg: 'bg-[#FFF0ED] dark:bg-[#FF806B]/20',
    text: 'text-[#D8533E] dark:text-[#FFA596]',
    dot: 'bg-[#FF806B]',
  },
  'Data & AI': {
    bg: 'bg-[#ECFCCB] dark:bg-[#C7F36B]/20',
    text: 'text-[#3F6212] dark:text-[#C7F36B]',
    dot: 'bg-[#84CC16]',
  },
  Communication: {
    bg: 'bg-amber-50 dark:bg-amber-500/15',
    text: 'text-amber-800 dark:text-amber-300',
    dot: 'bg-amber-500',
  },
  'Creative Media': {
    bg: 'bg-rose-50 dark:bg-rose-500/15',
    text: 'text-rose-700 dark:text-rose-300',
    dot: 'bg-rose-500',
  },
  'Music & Languages': {
    bg: 'bg-teal-50 dark:bg-teal-500/15',
    text: 'text-teal-800 dark:text-teal-300',
    dot: 'bg-teal-500',
  },
  'Product & Career': {
    bg: 'bg-indigo-50 dark:bg-indigo-500/15',
    text: 'text-indigo-800 dark:text-indigo-300',
    dot: 'bg-indigo-500',
  },
};

export const CategoryPill: React.FC<{ category: SkillCategory }> = ({ category }) => {
  const st = CATEGORY_STYLES[category];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${st.bg} ${st.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
      {category}
    </span>
  );
};

export const LevelBadge: React.FC<{ level: SkillLevel }> = ({ level }) => {
  const styles =
    level === 'Beginner'
      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
      : level === 'Intermediate'
      ? 'border-[#7955E8]/25 bg-[#F0EAFE]/70 text-[#33205D] dark:border-[#7955E8]/40 dark:bg-[#7955E8]/15 dark:text-[#DDD2FF]'
      : 'border-[#FF806B]/40 bg-[#FFF0ED] text-[#B93824] dark:border-[#FF806B]/40 dark:bg-[#FF806B]/15 dark:text-[#FFB2A5]';

  return (
    <span className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[11px] font-bold ${styles}`}>
      {level}
    </span>
  );
};

export const CreditChip: React.FC<{ credits: number; size?: 'sm' | 'md' }> = ({
  credits,
  size = 'md',
}) => (
  <span
    className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full bg-[#33205D] font-extrabold text-white shadow-sm dark:bg-[#C7F36B] dark:text-[#252039] ${
      size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'
    }`}
  >
    <Sparkles className="h-3 w-3 shrink-0 text-[#C7F36B] dark:text-[#33205D]" />
    {credits} {credits === 1 ? 'Credit' : 'Credits'}
  </span>
);
