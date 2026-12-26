import type { BottomLineItem, CoreParameter } from './types';
import { toneTextClass } from './SectionCard';

interface TopicOverviewProps {
  id?: string;
  sourceLine: string;
  title: string;
  audienceTag: string;
  tableHeading?: string;
  parameters: CoreParameter[];
  bottomLine: BottomLineItem[];
}

export function TopicOverview({
  id = 'overview',
  sourceLine,
  title,
  audienceTag,
  tableHeading = 'Standard Rule',
  parameters,
  bottomLine,
}: TopicOverviewProps) {
  return (
    <section
      id={id}
      className="scroll-mt-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden"
    >
      {/* Editorial Header */}
      <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <div className="text-[10.5px] sm:text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {sourceLine}
          </div>
          <h1 className="text-lg sm:text-2xl font-bold text-ink-900 dark:text-white tracking-tight mt-0.5 leading-snug">
            {title}
          </h1>
        </div>
        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
          {audienceTag}
        </span>
      </div>

      {/* Mobile-First Core Numbers Grid (Zero horizontal scroll) */}
      <div className="md:hidden print:hidden grid grid-cols-2 text-xs num border-b border-slate-200 dark:border-slate-800 bg-slate-200/70 dark:bg-slate-800 gap-px">
        {parameters.map((p) => (
          <div key={p.label} className="bg-white dark:bg-slate-900 px-3 py-2.5">
            <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
              {p.label}
            </div>
            <div
              className={`font-mono font-bold text-xs sm:text-sm mt-0.5 ${toneTextClass(p.tone)}`}
            >
              {p.value}
            </div>
            {p.sublabel && (
              <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                {p.sublabel}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Desktop Core Parameters Table */}
      <div className="hidden md:block print:block overflow-x-auto border-b border-slate-200 dark:border-slate-800">
        <table className="w-full text-xs text-left border-collapse num">
          <thead className="bg-slate-50 dark:bg-slate-800/70 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th className="py-2 px-4 font-semibold">Core Target</th>
              {parameters.map((p, i) => (
                <th
                  key={p.label}
                  className={`py-2 font-semibold ${
                    i === parameters.length - 1 ? 'px-4' : 'px-3'
                  }`}
                >
                  {p.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-x divide-slate-100 dark:divide-slate-800 font-mono">
            <tr className="bg-white dark:bg-slate-900">
              <td className="py-2.5 px-4 font-sans font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                {tableHeading}
              </td>
              {parameters.map((p, i) => (
                <td
                  key={p.label}
                  className={`py-2.5 font-bold ${
                    i === parameters.length - 1 ? 'px-4' : 'px-3'
                  } ${toneTextClass(p.tone)}`}
                >
                  {p.value}
                  {p.sublabel && (
                    <span className="block font-sans font-normal text-[10px] text-slate-500 dark:text-slate-400">
                      {p.sublabel}
                    </span>
                  )}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Bottom-Line Clinical Summary */}
      <div className="px-4 sm:px-5 py-3.5 grid sm:grid-cols-2 gap-x-8 gap-y-2.5 text-[12.5px] text-slate-700 dark:text-slate-300">
        {bottomLine.map((item, idx) => (
          <div key={idx} className="flex gap-2">
            <span
              className={`font-mono text-[10px] font-semibold mt-0.5 shrink-0 ${toneTextClass(item.tone)}`}
            >
              {item.tag}
            </span>
            <span className="leading-snug">{item.content}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
