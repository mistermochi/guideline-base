import { useState, type ReactNode } from 'react';
import type { AlgoBranch } from './types';
import { SectionCard } from './SectionCard';

interface AlgorithmFlowchartProps {
  id: string;
  tag?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  rootEyebrow: string;
  rootTitle: ReactNode;
  urgentCallout?: ReactNode;
  branches: AlgoBranch[];
  tabs: Array<{ id: string; label: string }>;
  bottomContent?: ReactNode;
  footnote?: ReactNode;
}

const BRANCH_THEME: Record<
  AlgoBranch['tone'],
  { card: string; header: string; step: string }
> = {
  emerald: {
    card: 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20',
    header: 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-100/70 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200',
    step: 'text-emerald-700 dark:text-emerald-400',
  },
  sky: {
    card: 'border-sky-300 dark:border-sky-800 bg-sky-50/40 dark:bg-sky-950/20',
    header: 'border-sky-200 dark:border-sky-800/70 bg-sky-100/70 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200',
    step: 'text-sky-700 dark:text-sky-400',
  },
  amber: {
    card: 'border-amber-300 dark:border-amber-800 bg-amber-50/40 dark:bg-amber-950/20',
    header: 'border-amber-200 dark:border-amber-800/70 bg-amber-100/70 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200',
    step: 'text-amber-700 dark:text-amber-400',
  },
  orange: {
    card: 'border-orange-300 dark:border-orange-800 bg-orange-50/40 dark:bg-orange-950/20',
    header: 'border-orange-200 dark:border-orange-800/70 bg-orange-100/70 dark:bg-orange-950/60 text-orange-950 dark:text-orange-200',
    step: 'text-orange-700 dark:text-orange-400',
  },
  red: {
    card: 'border-red-300 dark:border-red-800 bg-red-50/40 dark:bg-red-950/20',
    header: 'border-red-200 dark:border-red-800/70 bg-red-100/70 dark:bg-red-950/60 text-red-900 dark:text-red-200',
    step: 'text-red-700 dark:text-red-400',
  },
  teal: {
    card: 'border-teal-300 dark:border-teal-800 bg-teal-50/40 dark:bg-teal-950/20',
    header: 'border-teal-200 dark:border-teal-800/70 bg-teal-100/70 dark:bg-teal-950/60 text-teal-900 dark:text-teal-200',
    step: 'text-teal-700 dark:text-teal-400',
  },
  slate: {
    card: 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40',
    header: 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100',
    step: 'text-slate-600 dark:text-slate-400',
  },
  ink: {
    card: 'border-ink-700/40 dark:border-sky-800 bg-ink-50/70 dark:bg-sky-950/20',
    header: 'border-ink-700/20 dark:border-sky-800/70 bg-ink-900 text-white',
    step: 'text-sky-200',
  },
};

export function AlgorithmFlowchart({
  id,
  tag = 'Fig 2',
  title,
  subtitle,
  rootEyebrow,
  rootTitle,
  urgentCallout,
  branches,
  tabs,
  bottomContent,
  footnote,
}: AlgorithmFlowchartProps) {
  const [activePath, setActivePath] = useState<string>('all');

  return (
    <SectionCard
      id={id}
      tag={tag}
      title={title}
      subtitle={subtitle}
      headerRight={
        <div className="no-print flex flex-wrap items-center gap-1 text-[11px]">
          <span className="text-slate-400 mr-1 hidden sm:inline">Highlight:</span>
          {tabs.map((tab) => {
            const isActive = activePath === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActivePath(tab.id)}
                className={`px-2.5 py-1 sm:px-2 sm:py-0.5 rounded-xs border transition font-medium ${
                  isActive
                    ? 'border-ink-900 bg-ink-900 text-white dark:border-sky-500 dark:bg-sky-600'
                    : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      }
    >
      <div className="flex flex-col items-center gap-0">
        {/* Step 1: Root Node */}
        <div className="w-full md:max-w-2xl bg-ink-900 text-white rounded-xs px-4 sm:px-5 py-2.5 text-center">
          <div className="text-[10px] font-mono uppercase tracking-wider text-sky-200">
            {rootEyebrow}
          </div>
          <div className="text-xs font-semibold mt-0.5 leading-snug">{rootTitle}</div>
        </div>

        {/* Vertical Connector + Optional Urgent Side Callout */}
        <div className="w-full md:max-w-3xl flex flex-col md:flex-row items-center justify-center relative py-2 gap-1.5">
          <div className="w-px h-4 md:h-6 bg-slate-400 dark:bg-slate-600" />
          {urgentCallout && (
            <div className="w-full md:w-auto md:max-w-[270px] md:absolute md:right-0 md:top-1/2 md:-translate-y-1/2 bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-800 px-2.5 py-1.5 md:py-1 rounded-xs text-[10.5px] text-center md:text-left text-red-900 dark:text-red-200 leading-snug">
              {urgentCallout}
            </div>
          )}
        </div>

        {/* Desktop Distribution Bracket */}
        <div className="hidden md:block w-[76%] border-t-2 border-x-2 border-slate-300 dark:border-slate-600 h-3 rounded-t-xs" />

        {/* Parallel Branch Cards */}
        <div
          className={`w-full grid gap-3 ${
            branches.length === 3
              ? 'md:grid-cols-3'
              : branches.length === 2
              ? 'md:grid-cols-2'
              : 'md:grid-cols-2 xl:grid-cols-4'
          }`}
        >
          {branches.map((branch) => {
            const theme = BRANCH_THEME[branch.tone];
            const isDimmed = activePath !== 'all' && activePath !== branch.id;
            const isFocused = activePath === branch.id;
            return (
              <div
                key={branch.id}
                onClick={() =>
                  setActivePath((prev) => (prev === branch.id ? 'all' : branch.id))
                }
                role="button"
                aria-pressed={isFocused}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActivePath((prev) => (prev === branch.id ? 'all' : branch.id));
                  }
                }}
                className={`cursor-pointer border rounded-xs overflow-hidden flex flex-col transition-all duration-150 ${
                  theme.card
                } ${
                  isDimmed
                    ? 'opacity-35 scale-[0.99]'
                    : isFocused
                    ? 'ring-2 ring-ink-900 dark:ring-sky-400 shadow-sm'
                    : 'hover:border-slate-400 dark:hover:border-slate-500'
                }`}
              >
                <div className={`px-3 py-2 border-b ${theme.header}`}>
                  <div className={`font-mono text-[9.5px] font-bold uppercase tracking-wider ${theme.step}`}>
                    {branch.stepTag}
                  </div>
                  <div className="font-bold text-xs mt-0.5 leading-snug">{branch.title}</div>
                  {branch.subtitle && (
                    <div className="text-[10px] opacity-80 mt-0.5 leading-tight">
                      {branch.subtitle}
                    </div>
                  )}
                </div>
                <div className="p-3 text-[11px] text-slate-700 dark:text-slate-300 space-y-1.5 flex-1 leading-snug num">
                  {branch.body}
                </div>
                {branch.footer && (
                  <div className="px-3 py-2 border-t border-slate-200/80 dark:border-slate-700/80 bg-white/70 dark:bg-slate-900/50 text-[10.5px] text-slate-700 dark:text-slate-300">
                    {branch.footer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Converging Bracket + Bottom Strip */}
        {bottomContent && (
          <>
            <div className="hidden md:block w-[76%] border-b-2 border-x-2 border-slate-300 dark:border-slate-600 h-3 rounded-b-xs" />
            <div className="w-px h-3 bg-slate-400 dark:bg-slate-600 md:hidden" />
            <div className="w-full mt-2">{bottomContent}</div>
          </>
        )}

        {footnote && (
          <p className="w-full text-[10.5px] text-slate-500 dark:text-slate-400 mt-3 leading-snug">
            {footnote}
          </p>
        )}
      </div>
    </SectionCard>
  );
}
