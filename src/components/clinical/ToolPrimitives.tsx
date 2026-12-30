import { useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyTextWithFallback } from './copy';

interface ToolCardProps {
  tag: string;
  tagTone?: 'ink' | 'red';
  title: string;
  subtitle?: string;
  onReset: () => void;
  children: ReactNode;
  output: ReactNode;
}

export function ToolCard({
  tag,
  tagTone = 'ink',
  title,
  subtitle,
  onReset,
  children,
  output,
}: ToolCardProps) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden flex flex-col">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span
            className={`font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-xs shrink-0 ${
              tagTone === 'red' ? 'bg-red-700 text-white' : 'bg-ink-900 text-white'
            }`}
          >
            {tag}
          </span>
          <h2 className="text-sm font-bold text-ink-900 dark:text-white truncate min-w-0">
            {title}
            {subtitle && (
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">
                {subtitle}
              </span>
            )}
          </h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="no-print px-2 py-0.5 text-[10.5px] font-mono text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-xs hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 transition cursor-pointer"
        >
          Reset
        </button>
      </div>

      <div className="p-4 space-y-3 text-xs flex-1 flex flex-col justify-between num">
        <div className="space-y-2.5">{children}</div>
        <div>{output}</div>
      </div>
    </div>
  );
}

interface SegmentedOption<T extends string | number> {
  value: T;
  label: string;
  sublabel?: string;
}

export function SegmentedControl<T extends string | number>({
  label,
  options,
  value,
  onChange,
  cols = 3,
  activeTone = 'ink',
}: {
  label?: ReactNode;
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (val: T) => void;
  cols?: 2 | 3 | 4 | 5;
  activeTone?: 'ink' | 'red' | 'emerald' | 'amber';
}) {
  const gridCls =
    cols === 2
      ? 'grid-cols-2'
      : cols === 4
      ? 'grid-cols-4'
      : cols === 5
      ? 'grid-cols-5'
      : 'grid-cols-3';

  const activeCls =
    activeTone === 'red'
      ? 'bg-red-700 text-white border-red-700'
      : activeTone === 'emerald'
      ? 'bg-emerald-700 text-white border-emerald-700'
      : activeTone === 'amber'
      ? 'bg-amber-600 text-white border-amber-600'
      : 'bg-ink-900 text-white border-ink-900 dark:bg-sky-600 dark:border-sky-500';

  return (
    <div>
      {label && (
        <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
          {label}
        </div>
      )}
      <div className={`grid ${gridCls} gap-1.5`}>
        {options.map((opt) => {
          const isActive = opt.value === value;
          return (
            <button
              key={String(opt.value)}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`px-2 py-1.5 rounded-xs border text-center transition cursor-pointer leading-tight ${
                isActive
                  ? activeCls
                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <div className="font-semibold text-[11px]">{opt.label}</div>
              {opt.sublabel && (
                <div
                  className={`font-mono text-[9.5px] mt-0.5 ${
                    isActive ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {opt.sublabel}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function RangeStepper({
  label,
  hint,
  value,
  displayValue,
  min,
  max,
  step = 1,
  onChange,
  marks,
  compact = false,
}: {
  label: string;
  hint?: string;
  value: number;
  displayValue?: string;
  min: number;
  max: number;
  step?: number;
  onChange: (val: number) => void;
  marks?: string[];
  compact?: boolean;
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, Number(v.toFixed(2))));

  return (
    <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className={`font-semibold text-slate-900 dark:text-white leading-tight ${compact ? 'text-[11px]' : ''}`}>
            {label}
          </div>
          {hint && (
            <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate">
              {hint}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {!compact && (
            <button
              type="button"
              onClick={() => onChange(clamp(value - step))}
              aria-label={`Decrease ${label}`}
              className="w-6 h-6 rounded-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono font-bold hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
            >
              &minus;
            </button>
          )}
          <span
            className={`text-center font-mono font-bold text-ink-900 dark:text-sky-300 ${
              compact ? 'text-xs' : 'min-w-[2.5rem] text-sm'
            }`}
          >
            {displayValue ?? value}
          </span>
          {!compact && (
            <button
              type="button"
              onClick={() => onChange(clamp(value + step))}
              aria-label={`Increase ${label}`}
              className="w-6 h-6 rounded-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono font-bold hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
            >
              +
            </button>
          )}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="clinical-range w-full bg-slate-200 dark:bg-slate-700"
      />
      {marks && marks.length > 0 && (
        <div className="flex justify-between font-mono text-[9px] text-slate-400">
          {marks.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
      )}
    </div>
  );
}

export function YesNoRow({
  label,
  sublabel,
  value,
  onToggle,
}: {
  label: ReactNode;
  sublabel?: string;
  value: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="px-2.5 py-2 flex items-center justify-between gap-2 bg-white dark:bg-slate-900">
      <div className="min-w-0 leading-snug">
        <div className="text-[11px] text-slate-800 dark:text-slate-200">{label}</div>
        {sublabel && (
          <div className="text-[10px] text-slate-500 dark:text-slate-400">{sublabel}</div>
        )}
      </div>
      <button
        type="button"
        onClick={onToggle}
        className={`px-2.5 py-1 rounded-xs border font-mono text-[10px] font-bold uppercase shrink-0 transition cursor-pointer ${
          value
            ? 'bg-red-700 text-white border-red-700'
            : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
        }`}
      >
        {value ? 'Yes' : 'No'}
      </button>
    </div>
  );
}

export function FlagToggle({
  label,
  sublabel,
  active,
  tone = 'amber',
  onToggle,
}: {
  label: string;
  sublabel?: string;
  active: boolean;
  tone?: 'amber' | 'red' | 'sky' | 'emerald';
  onToggle: () => void;
}) {
  const activeCls =
    tone === 'red'
      ? 'bg-red-50 dark:bg-red-950/60 border-red-400 dark:border-red-700 text-red-900 dark:text-red-200'
      : tone === 'sky'
      ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-400 dark:border-sky-700 text-sky-900 dark:text-sky-200'
      : tone === 'emerald'
      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
      : 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 dark:border-amber-700 text-amber-950 dark:text-amber-200';

  return (
    <button
      type="button"
      onClick={onToggle}
      className={`text-left px-2 py-1.5 rounded-xs border transition cursor-pointer leading-tight ${
        active
          ? activeCls
          : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
      }`}
    >
      <div className="font-semibold text-[10.5px] flex items-center justify-between gap-1">
        <span>{label}</span>
        <span className="font-mono text-[9px] font-bold">{active ? 'ON' : 'OFF'}</span>
      </div>
      {sublabel && (
        <div className="text-[9.5px] opacity-80 mt-0.5">{sublabel}</div>
      )}
    </button>
  );
}

export function ToolOutputBox({
  tone,
  eyebrow,
  title,
  copyText,
  children,
}: {
  tone: 'emerald' | 'sky' | 'amber' | 'orange' | 'red' | 'slate';
  eyebrow: string;
  title: ReactNode;
  copyText?: string;
  children: ReactNode;
}) {
  const [copied, setCopied] = useState(false);

  const toneCls =
    tone === 'emerald'
      ? 'bg-emerald-50/70 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-800'
      : tone === 'sky'
      ? 'bg-sky-50/70 dark:bg-sky-950/35 border-sky-300 dark:border-sky-800'
      : tone === 'amber'
      ? 'bg-amber-50/75 dark:bg-amber-950/35 border-amber-300 dark:border-amber-800'
      : tone === 'orange'
      ? 'bg-orange-50/75 dark:bg-orange-950/35 border-orange-300 dark:border-orange-800'
      : tone === 'red'
      ? 'bg-red-50/75 dark:bg-red-950/40 border-red-300 dark:border-red-800'
      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-300 dark:border-slate-700';

  const eyeCls =
    tone === 'emerald'
      ? 'text-emerald-700 dark:text-emerald-400'
      : tone === 'sky'
      ? 'text-sky-700 dark:text-sky-400'
      : tone === 'amber'
      ? 'text-amber-800 dark:text-amber-300'
      : tone === 'orange'
      ? 'text-orange-700 dark:text-orange-400'
      : tone === 'red'
      ? 'text-red-700 dark:text-red-400'
      : 'text-slate-600 dark:text-slate-400';

  const handleCopy = async () => {
    if (!copyText) return;
    await copyTextWithFallback(copyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className={`p-3 rounded-xs border transition-colors ${toneCls}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className={`font-mono text-[9.5px] font-bold uppercase tracking-wider ${eyeCls}`}>
            {eyebrow}
          </div>
          <div className="font-bold text-xs text-slate-900 dark:text-white mt-0.5 leading-snug">
            {title}
          </div>
        </div>
        {copyText && (
          <button
            type="button"
            onClick={handleCopy}
            className="no-print inline-flex items-center gap-1 px-2 py-1 rounded-xs border border-slate-300 dark:border-slate-600 bg-white/90 dark:bg-slate-900/90 text-[10px] font-mono font-semibold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 shrink-0 transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                Copy Note
              </>
            )}
          </button>
        )}
      </div>
      <div className="mt-2 text-[11px] text-slate-700 dark:text-slate-300 space-y-1 leading-snug">
        {children}
      </div>
    </div>
  );
}
