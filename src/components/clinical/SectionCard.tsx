import type { ReactNode } from 'react';
import type { ClinicalTone } from './types';

interface SectionCardProps {
  id?: string;
  tag: string;
  tagTone?: 'ink' | 'red' | 'amber' | 'emerald' | 'sky' | 'teal' | 'slate';
  title: ReactNode;
  subtitle?: ReactNode;
  headerRight?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

const TAG_STYLES: Record<NonNullable<SectionCardProps['tagTone']>, string> = {
  ink: 'bg-ink-900 text-white',
  red: 'bg-red-700 text-white',
  amber: 'bg-amber-700 text-white',
  emerald: 'bg-emerald-700 text-white',
  sky: 'bg-sky-700 text-white',
  teal: 'bg-teal-700 text-white',
  slate: 'bg-slate-700 text-white',
};

export function SectionCard({
  id,
  tag,
  tagTone = 'ink',
  title,
  subtitle,
  headerRight,
  children,
  className = '',
  bodyClassName = 'p-4 sm:p-5',
}: SectionCardProps) {
  return (
    <section
      id={id}
      className={`scroll-mt-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden ${className}`}
    >
      <div className="px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-800/40">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <span
            className={`font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-xs shrink-0 ${TAG_STYLES[tagTone]}`}
          >
            {tag}
          </span>
          <h2 className="text-sm font-bold min-w-0 text-ink-900 dark:text-white leading-snug">
            {title}
            {subtitle && (
              <span className="font-normal text-slate-500 dark:text-slate-400 text-xs ml-1.5">
                {subtitle}
              </span>
            )}
          </h2>
        </div>
        {headerRight && <div className="min-w-0 max-w-full">{headerRight}</div>}
      </div>
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

export function toneTextClass(tone: ClinicalTone = 'slate'): string {
  switch (tone) {
    case 'ink':
      return 'text-ink-900 dark:text-sky-300';
    case 'emerald':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'sky':
      return 'text-sky-700 dark:text-sky-400';
    case 'amber':
      return 'text-amber-800 dark:text-amber-300';
    case 'orange':
      return 'text-orange-700 dark:text-orange-400';
    case 'red':
      return 'text-red-700 dark:text-red-400';
    case 'teal':
      return 'text-teal-700 dark:text-teal-400';
    default:
      return 'text-slate-800 dark:text-slate-200';
  }
}

export function toneBadgeClass(tone: ClinicalTone = 'slate'): string {
  switch (tone) {
    case 'ink':
      return 'bg-ink-50 dark:bg-sky-950/70 text-ink-900 dark:text-sky-300 border-ink-700/30 dark:border-sky-800';
    case 'emerald':
      return 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800';
    case 'sky':
      return 'bg-sky-50 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 border-sky-300 dark:border-sky-800';
    case 'amber':
      return 'bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800';
    case 'orange':
      return 'bg-orange-50 dark:bg-orange-950/70 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-800';
    case 'red':
      return 'bg-red-50 dark:bg-red-950/70 text-red-800 dark:text-red-300 border-red-300 dark:border-red-800';
    case 'teal':
      return 'bg-teal-50 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 border-teal-300 dark:border-teal-800';
    default:
      return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600';
  }
}

export function EvidencePill({
  label,
  tone = 'slate',
}: {
  label: string;
  tone?: ClinicalTone;
}) {
  return (
    <span
      className={`inline-block font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded border whitespace-nowrap ${toneBadgeClass(tone)}`}
    >
      {label}
    </span>
  );
}
