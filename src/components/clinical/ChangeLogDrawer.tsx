import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, History, X } from 'lucide-react';
import { CHANGE_TYPE_META } from '../../guidelines/categories';
import type { ChangeType, GuidelineMeta } from './types';
import { toneBadgeClass } from './SectionCard';

interface ChangeLogDrawerProps {
  open: boolean;
  guideline: GuidelineMeta;
  onClose: () => void;
  onJumpToSection: (sectionId: string) => void;
}

const FILTER_OPTIONS: Array<'all' | ChangeType> = [
  'all',
  'threshold',
  'drug',
  'new',
  'removal',
  'editorial',
];

export function ChangeLogDrawer({
  open,
  guideline,
  onClose,
  onJumpToSection,
}: ChangeLogDrawerProps) {
  const [filterType, setFilterType] = useState<'all' | ChangeType>('all');
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    lastFocusRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      lastFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  const prov = guideline.provenance;
  const entries = useMemo(() => {
    if (!prov) return [];
    if (filterType === 'all') return prov.changeLog;
    return prov.changeLog.filter((c) => c.type === filterType);
  }, [prov, filterType]);

  if (!open || !prov) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-slate-950/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="changelog-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-slate-900 h-full border-l border-slate-300 dark:border-slate-700 shadow-xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <History className="w-3.5 h-3.5" />
              <span>{prov.canonicalId} · {prov.versionLabel}</span>
            </div>
            <h3
              id="changelog-drawer-title"
              className="text-sm font-bold text-ink-900 dark:text-white mt-0.5"
            >
              Provenance & Change Log
            </h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="p-1 rounded text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-700 transition cursor-pointer"
            aria-label="Close change log"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Metadata Summary */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2 text-[11px] bg-white dark:bg-slate-900">
          <div>
            <div className="font-mono text-[9.5px] uppercase text-slate-400">Published</div>
            <div className="font-mono font-semibold text-slate-800 dark:text-slate-200">{prov.publishedDate}</div>
          </div>
          <div>
            <div className="font-mono text-[9.5px] uppercase text-slate-400">Last Updated</div>
            <div className="font-mono font-semibold text-slate-800 dark:text-slate-200">{prov.lastUpdatedDate}</div>
          </div>
          <div>
            <div className="font-mono text-[9.5px] uppercase text-slate-400">Last Verified</div>
            <div className="font-mono font-semibold text-slate-800 dark:text-slate-200">{prov.lastVerifiedDate}</div>
          </div>
          <div>
            <div className="font-mono text-[9.5px] uppercase text-slate-400">Next Review</div>
            <div className="font-mono font-semibold text-slate-800 dark:text-slate-200">{prov.nextReviewDate ?? 'Scheduled'}</div>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-1.5 bg-slate-50/60 dark:bg-slate-800/30">
          {FILTER_OPTIONS.map((type) => {
            const active = filterType === type;
            const count =
              type === 'all'
                ? prov.changeLog.length
                : prov.changeLog.filter((c) => c.type === type).length;
            if (type !== 'all' && count === 0) return null;
            return (
              <button
                key={type}
                type="button"
                aria-pressed={active}
                onClick={() => setFilterType(type)}
                className={`px-2 py-0.5 rounded-xs text-[10.5px] font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-ink-900 text-white border-ink-900 dark:bg-sky-600 dark:border-sky-600'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {type === 'all' ? 'All' : CHANGE_TYPE_META[type].label} ({count})
              </button>
            );
          })}
        </div>

        {/* Entries */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {entries.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-6">
              No changes match the selected filter.
            </p>
          ) : (
            entries.map((entry) => {
              const meta = CHANGE_TYPE_META[entry.type];
              return (
                <article
                  key={entry.id}
                  className="border border-slate-200 dark:border-slate-700/80 rounded-xs p-3 space-y-2 bg-slate-50/40 dark:bg-slate-800/30"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded-xs border ${toneBadgeClass(
                        meta.tone
                      )}`}
                    >
                      {meta.label}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      {entry.date}
                    </span>
                  </div>
                  <p className="text-xs text-slate-800 dark:text-slate-100 leading-snug font-medium">
                    {entry.summary}
                  </p>
                  {(entry.previousValue || entry.currentValue) && (
                    <div className="font-mono text-[10.5px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xs px-2.5 py-1.5 flex flex-wrap items-center gap-1.5">
                      {entry.previousValue && (
                        <span className="text-slate-500 line-through">
                          {entry.previousValue}
                        </span>
                      )}
                      {entry.previousValue && entry.currentValue && (
                        <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                      )}
                      {entry.currentValue && (
                        <span className="font-bold text-ink-900 dark:text-sky-300">
                          {entry.currentValue}
                        </span>
                      )}
                    </div>
                  )}
                  {entry.rationale && (
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                      {entry.rationale}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onJumpToSection(entry.sectionId);
                    }}
                    className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-ink-700 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    Jump to #{entry.sectionId}
                    <ArrowRight className="w-2.5 h-2.5" />
                  </button>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
