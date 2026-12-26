import type { ReactNode } from 'react';
import type { SeverityTierCardData } from './types';

interface SeverityTierCardsProps {
  tiers: SeverityTierCardData[];
  bundleTitle?: string;
  bundleItems?: ReactNode[];
  bundleTone?: 'ink' | 'slate' | 'amber' | 'sky';
}

const TIER_STYLES: Record<
  SeverityTierCardData['tone'],
  { card: string; header: string; badge: string }
> = {
  emerald: {
    card: 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20',
    header: 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-100/70 dark:bg-emerald-950/60',
    badge: 'bg-emerald-700 text-white',
  },
  amber: {
    card: 'border-amber-300 dark:border-amber-800 bg-amber-50/40 dark:bg-amber-950/20',
    header: 'border-amber-200 dark:border-amber-800/70 bg-amber-100/70 dark:bg-amber-950/60',
    badge: 'bg-amber-700 text-white',
  },
  orange: {
    card: 'border-orange-300 dark:border-orange-800 bg-orange-50/40 dark:bg-orange-950/20',
    header: 'border-orange-200 dark:border-orange-800/70 bg-orange-100/70 dark:bg-orange-950/60',
    badge: 'bg-orange-700 text-white',
  },
  red: {
    card: 'border-red-300 dark:border-red-800 bg-red-50/40 dark:bg-red-950/20',
    header: 'border-red-200 dark:border-red-800/70 bg-red-100/70 dark:bg-red-950/60',
    badge: 'bg-red-700 text-white',
  },
  sky: {
    card: 'border-sky-300 dark:border-sky-800 bg-sky-50/40 dark:bg-sky-950/20',
    header: 'border-sky-200 dark:border-sky-800/70 bg-sky-100/70 dark:bg-sky-950/60',
    badge: 'bg-sky-700 text-white',
  },
  slate: {
    card: 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40',
    header: 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800',
    badge: 'bg-slate-700 text-white',
  },
};

export function SeverityTierCards({
  tiers,
  bundleTitle,
  bundleItems,
  bundleTone = 'ink',
}: SeverityTierCardsProps) {
  const bundleCls =
    bundleTone === 'amber'
      ? 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30'
      : bundleTone === 'sky'
      ? 'border-sky-300 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30'
      : bundleTone === 'slate'
      ? 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60'
      : 'border-ink-700/30 dark:border-sky-900 bg-ink-50/70 dark:bg-slate-800/70';

  return (
    <div className="space-y-4">
      <div
        className={`grid gap-3 ${
          tiers.length === 2
            ? 'md:grid-cols-2'
            : tiers.length === 4
            ? 'md:grid-cols-2 xl:grid-cols-4'
            : 'md:grid-cols-3'
        }`}
      >
        {tiers.map((tier) => {
          const s = TIER_STYLES[tier.tone];
          return (
            <div
              key={tier.id}
              className={`border rounded-xs overflow-hidden flex flex-col num ${s.card}`}
            >
              <div className={`px-3 py-2 border-b ${s.header}`}>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded-xs ${s.badge}`}
                  >
                    {tier.badge}
                  </span>
                  {tier.subtitle && (
                    <span className="font-mono text-[10px] text-slate-600 dark:text-slate-300">
                      {tier.subtitle}
                    </span>
                  )}
                </div>
                <div className="font-bold text-xs text-slate-900 dark:text-white mt-1.5 leading-snug">
                  {tier.title}
                </div>
              </div>
              <div className="p-3 space-y-2 text-[11px] text-slate-700 dark:text-slate-300 flex-1 leading-snug">
                {tier.criteria && (
                  <div className="p-2 rounded-xs bg-white/75 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/80 text-[10.5px]">
                    {tier.criteria}
                  </div>
                )}
                <ul className="space-y-1.5">
                  {tier.items.map((item, idx) => (
                    <li key={idx} className="flex gap-1.5">
                      <span className="text-slate-400 shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {tier.footer && (
                <div className="px-3 py-2 border-t border-slate-200/80 dark:border-slate-700/80 bg-white/70 dark:bg-slate-900/50 text-[10.5px] text-slate-700 dark:text-slate-300">
                  {tier.footer}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {bundleTitle && bundleItems && bundleItems.length > 0 && (
        <div className={`border rounded-xs p-3.5 ${bundleCls}`}>
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-900 dark:text-sky-300 mb-2">
            {bundleTitle}
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-1.5 text-[11px] text-slate-700 dark:text-slate-300 num">
            {bundleItems.map((item, idx) => (
              <div key={idx} className="flex gap-1.5 leading-snug">
                <span className="font-mono font-bold text-ink-900 dark:text-sky-400 shrink-0">
                  {idx + 1}.
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
