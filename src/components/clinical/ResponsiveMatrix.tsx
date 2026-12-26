import type { ReactNode } from 'react';
import type { ClinicalTone } from './types';
import { toneBadgeClass } from './SectionCard';

export interface MatrixColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
  mono?: boolean;
  hideOnCardHeader?: boolean;
  render: (row: T) => ReactNode;
}

export interface ResponsiveMatrixProps<T> {
  rows: T[];
  columns: MatrixColumn<T>[];
  getRowKey: (row: T, index: number) => string;
  renderCardTitle: (row: T) => ReactNode;
  renderCardBadge?: (row: T) => { label: string; tone?: ClinicalTone } | null;
  renderCardMeta?: (row: T) => ReactNode;
  getRowToneClass?: (row: T) => string;
  emptyLabel?: string;
  caption?: string;
}

export function ResponsiveMatrix<T>({
  rows,
  columns,
  getRowKey,
  renderCardTitle,
  renderCardBadge,
  renderCardMeta,
  getRowToneClass,
  emptyLabel = 'No rows to display.',
  caption,
}: ResponsiveMatrixProps<T>) {
  if (rows.length === 0) {
    return (
      <div className="px-4 py-6 text-center text-xs text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-xs">
        {emptyLabel}
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Mobile-first flattened cards (hidden on md+ and print) */}
      <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xs overflow-hidden">
        {rows.map((row, idx) => {
          const badge = renderCardBadge?.(row);
          const toneClass = getRowToneClass?.(row) ?? 'bg-white dark:bg-slate-900';
          return (
            <div key={getRowKey(row, idx)} className={`p-3 space-y-2 ${toneClass}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 text-xs font-semibold text-ink-900 dark:text-white leading-snug">
                  {renderCardTitle(row)}
                </div>
                {badge && (
                  <span
                    className={`font-mono text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded-xs border shrink-0 ${toneBadgeClass(
                      badge.tone ?? 'slate'
                    )}`}
                  >
                    {badge.label}
                  </span>
                )}
              </div>
              {renderCardMeta && (
                <div className="text-[11px] text-slate-600 dark:text-slate-300">
                  {renderCardMeta(row)}
                </div>
              )}
              <dl className="grid grid-cols-1 gap-1.5 text-[11px] pt-1 border-t border-slate-100 dark:border-slate-800/80">
                {columns
                  .filter((col) => !col.hideOnCardHeader)
                  .map((col) => (
                    <div key={col.key} className="grid grid-cols-[110px_1fr] gap-2 items-baseline">
                      <dt className="font-mono text-[9.5px] uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        {col.header}
                      </dt>
                      <dd
                        className={`text-slate-700 dark:text-slate-200 leading-snug ${
                          col.mono ? 'font-mono num' : ''
                        }`}
                      >
                        {col.render(row)}
                      </dd>
                    </div>
                  ))}
              </dl>
            </div>
          );
        })}
      </div>

      {/* Desktop & A4 Print Table (single source of truth with mobile cards) */}
      <div className="hidden md:block print:block overflow-x-auto border border-slate-200 dark:border-slate-700/80 rounded-xs">
        <table className="w-full text-left border-collapse text-[11.5px] num">
          {caption && (
            <caption className="sr-only">{caption}</caption>
          )}
          <thead>
            <tr className="bg-slate-100/90 dark:bg-slate-800 text-[10px] font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`px-3 py-2 font-bold whitespace-nowrap ${
                    col.align === 'center'
                      ? 'text-center'
                      : col.align === 'right'
                      ? 'text-right'
                      : 'text-left'
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
            {rows.map((row, idx) => (
              <tr
                key={getRowKey(row, idx)}
                className={`print-keep align-top ${
                  getRowToneClass?.(row) ?? 'bg-white dark:bg-slate-900 hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-3 py-2 text-slate-700 dark:text-slate-200 leading-snug ${
                      col.mono ? 'font-mono' : ''
                    } ${
                      col.align === 'center'
                        ? 'text-center'
                        : col.align === 'right'
                        ? 'text-right'
                        : 'text-left'
                    } ${col.className ?? ''}`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
