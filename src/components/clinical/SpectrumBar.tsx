import type { SpectrumSegment, SpectrumTick, ClinicalTone } from './types';
import { toneBadgeClass, toneTextClass } from './SectionCard';

interface SpectrumBarProps {
  label: string;
  sublabel?: string;
  mobileBadge?: string;
  mobileBadgeTone?: ClinicalTone;
  segments: SpectrumSegment[];
  ticks: SpectrumTick[];
  heightClass?: string;
}

const SEGMENT_CLASSES: Record<SpectrumSegment['tone'], string> = {
  red: 'bg-red-700/90 text-white',
  orange: 'bg-orange-600/90 text-white',
  amber: 'bg-amber-500/90 text-amber-950',
  'hatch-amber': 'bg-hatch-amber text-amber-950 dark:text-amber-200',
  'hatch-red': 'bg-hatch-red text-red-900 dark:text-red-200',
  emerald: 'bg-emerald-600/90 text-white',
  sky: 'bg-sky-600/90 text-white',
  teal: 'bg-teal-600/90 text-white',
  slate: 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
  'dark-slate': 'bg-slate-700 dark:bg-slate-600 text-white',
  ink: 'bg-ink-900 text-white',
};

const BORDER_LEFT_CLASSES: Record<NonNullable<SpectrumSegment['borderLeft']>, string> = {
  white: 'border-l-2 border-white',
  amber: 'border-l-2 border-amber-600',
  emerald: 'border-l-2 border-emerald-600',
  none: '',
};

export function SpectrumBar({
  label,
  sublabel,
  mobileBadge,
  mobileBadgeTone = 'emerald',
  segments,
  ticks,
  heightClass = 'h-7',
}: SpectrumBarProps) {
  return (
    <div className="flex flex-col sm:grid sm:grid-cols-12 gap-1 sm:gap-3 sm:items-center num">
      <div className="sm:col-span-3 flex items-baseline justify-between sm:block gap-2">
        <div>
          <div className="font-semibold text-slate-900 dark:text-white leading-tight text-xs">
            {label}
          </div>
          {sublabel && (
            <div className="text-[10px] sm:text-[10.5px] text-slate-500 dark:text-slate-400 font-mono">
              {sublabel}
            </div>
          )}
        </div>
        {mobileBadge && (
          <span
            className={`sm:hidden font-mono text-[9.5px] font-bold px-1.5 py-0.5 rounded-xs border shrink-0 ${toneBadgeClass(mobileBadgeTone)}`}
          >
            {mobileBadge}
          </span>
        )}
      </div>
      <div className="sm:col-span-9">
        <div
          className={`relative ${heightClass} flex rounded-xs overflow-hidden border border-slate-300 dark:border-slate-700 font-mono text-[9px] sm:text-[10px] font-bold`}
        >
          {segments.map((seg, i) => (
            <div
              key={i}
              title={seg.title}
              style={{ width: `${seg.widthPct}%` }}
              className={`h-full flex items-center justify-center px-1 text-center leading-tight ${
                SEGMENT_CLASSES[seg.tone]
              } ${
                seg.borderLeft
                  ? BORDER_LEFT_CLASSES[seg.borderLeft]
                  : i > 0
                  ? 'border-l border-white/60 dark:border-slate-900/60'
                  : ''
              }`}
            >
              {seg.label}
            </div>
          ))}
        </div>
        {ticks.length > 0 && (
          <div className="relative h-4 mt-0.5 text-[9.5px] sm:text-[10px] font-mono text-slate-500 dark:text-slate-400">
            {ticks.map((t, i) => {
              const cls = `absolute whitespace-nowrap ${
                t.bold ? 'font-bold' : ''
              } ${t.tone ? toneTextClass(t.tone) : ''} ${
                t.align === 'left'
                  ? 'left-0'
                  : t.align === 'right'
                  ? 'right-0'
                  : '-translate-x-1/2'
              }`;
              return (
                <span
                  key={i}
                  className={cls}
                  style={
                    t.align === 'left' || t.align === 'right' || t.leftPct === undefined
                      ? undefined
                      : { left: `${t.leftPct}%` }
                  }
                >
                  {t.label}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
