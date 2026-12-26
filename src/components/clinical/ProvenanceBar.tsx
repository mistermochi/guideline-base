import {
  AlertCircle,
  ArrowLeftRight,
  CalendarCheck,
  FileCode2,
  GitCompare,
  History,
} from 'lucide-react';
import {
  JURISDICTION_LABEL,
  STATUS_META,
} from '../../guidelines/categories';
import type { GuidelineMeta } from './types';
import { toneBadgeClass } from './SectionCard';

interface ProvenanceBarProps {
  guideline: GuidelineMeta;
  allGuidelines: GuidelineMeta[];
  onOpenChangeLog: () => void;
  onOpenCompare: (peerSlug?: string) => void;
  onNavigate: (slug: string) => void;
}

export function ProvenanceBar({
  guideline,
  allGuidelines,
  onOpenChangeLog,
  onOpenCompare,
  onNavigate,
}: ProvenanceBarProps) {
  const prov = guideline.provenance;
  if (!prov) return null;

  const statusMeta = STATUS_META[prov.status];
  const related = prov.relatedSlugs
    .map((slug) => allGuidelines.find((g) => g.slug === slug))
    .filter((g): g is GuidelineMeta => Boolean(g));
  const conflictCount = prov.jurisdictionConflicts.length;

  return (
    <div
      className="no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md px-3.5 py-2.5 flex flex-col gap-2"
      aria-label="Guideline provenance and related references"
    >
      {/* Row 1: Identity, Status, Dates, Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
          <span className="font-mono font-bold px-1.5 py-0.5 rounded-xs bg-ink-900 text-white dark:bg-sky-700">
            {prov.canonicalId}
          </span>
          <span
            className={`font-mono font-semibold px-1.5 py-0.5 rounded-xs border ${toneBadgeClass(
              statusMeta.tone
            )}`}
          >
            {statusMeta.label}
          </span>
          <span className="font-mono text-slate-600 dark:text-slate-300 px-1.5 py-0.5 rounded-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            {JURISDICTION_LABEL[prov.jurisdiction]}
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 font-mono text-[10px] pl-1">
            <CalendarCheck className="w-3 h-3 shrink-0" />
            Updated {prov.lastUpdatedDate} · Verified {prov.lastVerifiedDate}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <button
            type="button"
            onClick={onOpenChangeLog}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium transition cursor-pointer"
          >
            <History className="w-3 h-3" />
            <span>What Changed ({prov.changeLog.length})</span>
          </button>

          {related.length > 0 && (
            <button
              type="button"
              onClick={() => onOpenCompare(related[0].slug)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-xs border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-950/70 text-sky-800 dark:text-sky-300 font-medium transition cursor-pointer"
            >
              <GitCompare className="w-3 h-3" />
              <span>
                Compare Related
                {conflictCount > 0 ? ` (${conflictCount} diff)` : ''}
              </span>
            </button>
          )}

          <a
            href={prov.sourceAttachment}
            download
            className="inline-flex items-center gap-1 px-2 py-1 rounded-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium transition"
            title="Download preserved original source HTML attachment"
          >
            <FileCode2 className="w-3 h-3" />
            <span className="hidden sm:inline">Source HTML</span>
          </a>
        </div>
      </div>

      {/* Row 2: Mobile dates + Related cross-links + Review warning */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-slate-800/80 text-[10.5px]">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <span className="sm:hidden font-mono text-[9.5px] text-slate-500 dark:text-slate-400">
            Upd {prov.lastUpdatedDate} · Ver {prov.lastVerifiedDate}
          </span>
          {prov.status === 'review-due' && (
            <span className="inline-flex items-center gap-1 text-amber-800 dark:text-amber-300 font-medium">
              <AlertCircle className="w-3 h-3 shrink-0" />
              Older edition — verify local updates before prescribing
            </span>
          )}
          {related.length > 0 && (
            <div className="flex flex-wrap items-center gap-1">
              <span className="font-mono text-[9.5px] uppercase tracking-wider text-slate-400 mr-0.5 inline-flex items-center gap-1">
                <ArrowLeftRight className="w-2.5 h-2.5" />
                Related:
              </span>
              {related.map((r) => (
                <button
                  key={r.slug}
                  type="button"
                  onClick={() => onNavigate(r.slug)}
                  className="px-1.5 py-0.5 rounded-xs border border-slate-200 dark:border-slate-700 hover:border-ink-700 dark:hover:border-sky-500 text-slate-700 dark:text-slate-300 hover:text-ink-900 dark:hover:text-sky-300 font-medium transition cursor-pointer"
                >
                  {r.shortTitle}
                </button>
              ))}
            </div>
          )}
        </div>
        <span className="font-mono text-[9.5px] text-slate-400 truncate max-w-full">
          {prov.issuer} · {prov.versionLabel}
        </span>
      </div>
    </div>
  );
}
