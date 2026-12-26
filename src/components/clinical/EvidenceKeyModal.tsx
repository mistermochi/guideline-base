import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { EvidenceKeyItem } from './types';
import { toneBadgeClass } from './SectionCard';

interface EvidenceKeyModalProps {
  open: boolean;
  title: string;
  items: EvidenceKeyItem[];
  onClose: () => void;
}

export function EvidenceKeyModal({
  open,
  title,
  items,
  onClose,
}: EvidenceKeyModalProps) {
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

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="evidence-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-md border border-slate-300 dark:border-slate-700 shadow-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70">
          <h3
            id="evidence-modal-title"
            className="text-sm font-semibold text-slate-900 dark:text-white"
          >
            {title}
          </h3>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="p-1 rounded text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-700 transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 divide-y divide-slate-100 dark:divide-slate-800 text-xs max-h-[75vh] overflow-y-auto">
          {items.map((item, idx) => (
            <div
              key={item.badge}
              className={`flex items-start gap-3 ${
                idx === 0
                  ? 'pb-3'
                  : idx === items.length - 1
                  ? 'pt-3'
                  : 'py-3'
              }`}
            >
              <span
                className={`px-1.5 py-0.5 font-mono text-[11px] font-semibold border rounded shrink-0 whitespace-nowrap ${toneBadgeClass(item.tone)}`}
              >
                {item.badge}
              </span>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                <strong>{item.title}:</strong> {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
