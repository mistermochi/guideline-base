import type { ReactNode } from 'react';
import type { ReferralPriorityColumn } from './types';
import { SectionCard } from './SectionCard';

interface ReferralTriageProps {
  id?: string;
  tag?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  columns: ReferralPriorityColumn[];
  sourceNote: ReactNode;
}

const COL_STYLES: Record<
  ReferralPriorityColumn['tone'],
  { card: string; header: string; badge: string }
> = {
  red: {
    card: 'border-red-300 dark:border-red-800 bg-red-50/45 dark:bg-red-950/25',
    header: 'border-red-200 dark:border-red-800/70 bg-red-100/70 dark:bg-red-950/60',
    badge: 'bg-red-700 text-white',
  },
  amber: {
    card: 'border-amber-300 dark:border-amber-800 bg-amber-50/45 dark:bg-amber-950/25',
    header: 'border-amber-200 dark:border-amber-800/70 bg-amber-100/70 dark:bg-amber-950/60',
    badge: 'bg-amber-700 text-white',
  },
  sky: {
    card: 'border-sky-300 dark:border-sky-800 bg-sky-50/45 dark:bg-sky-950/25',
    header: 'border-sky-200 dark:border-sky-800/70 bg-sky-100/70 dark:bg-sky-950/60',
    badge: 'bg-sky-700 text-white',
  },
  slate: {
    card: 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40',
    header: 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800',
    badge: 'bg-slate-700 text-white',
  },
};

export function ReferralTriage({
  id = 'referrals',
  tag = 'Triage',
  title,
  subtitle,
  columns,
  sourceNote,
}: ReferralTriageProps) {
  return (
    <SectionCard id={id} tag={tag} tagTone="red" title={title} subtitle={subtitle}>
      <div className="grid md:grid-cols-3 gap-3">
        {columns.map((col) => {
          const s = COL_STYLES[col.tone];
          return (
            <div
              key={col.priorityLabel}
              className={`border rounded-xs overflow-hidden flex flex-col ${s.card}`}
            >
              <div className={`px-3 py-2 border-b ${s.header}`}>
                <span
                  className={`inline-block font-mono text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded-xs ${s.badge}`}
                >
                  {col.priorityLabel}
                </span>
                <div className="font-bold text-xs text-slate-900 dark:text-white mt-1 leading-snug">
                  {col.title}
                </div>
              </div>
              <ul className="p-3 space-y-1.5 text-[11px] text-slate-700 dark:text-slate-300 flex-1 leading-snug num">
                {col.items.map((item, idx) => (
                  <li key={idx} className="flex gap-1.5">
                    <span className="text-slate-400 shrink-0">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[10.5px] text-slate-500 dark:text-slate-400 leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>{sourceNote}</div>
        <span className="font-mono text-[9.5px] text-slate-400 shrink-0">
          For qualified clinicians · Verify local formulary &amp; renal dosing
        </span>
      </div>
    </SectionCard>
  );
}
