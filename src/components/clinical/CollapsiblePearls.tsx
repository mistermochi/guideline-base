import { ChevronRight } from 'lucide-react';
import type { PearlItem } from './types';
import { EvidencePill } from './SectionCard';

interface CollapsiblePearlsProps {
  items: PearlItem[];
  defaultOpenFirst?: boolean;
}

export function CollapsiblePearls({
  items,
  defaultOpenFirst = false,
}: CollapsiblePearlsProps) {
  return (
    <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
      {items.map((item, idx) => (
        <details
          key={item.title}
          open={defaultOpenFirst && idx === 0 ? true : undefined}
          className="group bg-white dark:bg-slate-900"
        >
          <summary className="px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60 transition select-none">
            <div className="flex items-center gap-2 min-w-0">
              <ChevronRight className="summary-chevron w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-150" />
              <span className="text-xs font-semibold text-slate-900 dark:text-white leading-snug">
                {item.title}
              </span>
            </div>
            {item.badge && (
              <EvidencePill label={item.badge} tone={item.tone ?? 'slate'} />
            )}
          </summary>
          <div className="px-4 pb-3 pt-1 text-[11.5px] text-slate-700 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/70 bg-slate-50/40 dark:bg-slate-800/20 num">
            {item.content}
          </div>
        </details>
      ))}
    </div>
  );
}
