import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  History,
  Search,
} from 'lucide-react';
import {
  JURISDICTION_FILTER_GROUPS,
  JURISDICTION_LABEL,
  matchesJurisdictionFilter,
  SPECIALTY_META,
  STATUS_META,
  type JurisdictionFilter,
} from '../guidelines/categories';
import { toneBadgeClass } from './clinical';
import type { ChangeLogEntry, ClinicalTone, GuidelineMeta } from './clinical';

interface UpdatesConflictsPageProps {
  guidelines: GuidelineMeta[];
  onNavigate: (route: string, sectionId?: string) => void;
}

type DigestTab = 'updates' | 'reviews';

const CHANGE_TYPE_META: Record<ChangeLogEntry['type'], { label: string; tone: ClinicalTone }> = {
  new: { label: 'New', tone: 'emerald' },
  threshold: { label: 'Threshold', tone: 'amber' },
  drug: { label: 'Drug / Tx', tone: 'sky' },
  removal: { label: 'Removed', tone: 'red' },
  editorial: { label: 'Editorial', tone: 'slate' },
};

interface FlattenedUpdate {
  guideline: GuidelineMeta;
  entry: ChangeLogEntry;
  sortKey: string;
}

function dateSortValue(raw?: string): string {
  if (!raw) return '0000-00';
  if (/^\d{4}-\d{2}$/.test(raw)) return raw;
  if (/^\d{4}$/.test(raw)) return `${raw}-00`;
  return raw;
}

export function UpdatesConflictsPage({ guidelines, onNavigate }: UpdatesConflictsPageProps) {
  const [activeTab, setActiveTab] = useState<DigestTab>('updates');
  const [jurisdictionFilter, setJurisdictionFilter] = useState<JurisdictionFilter>('all');
  const [query, setQuery] = useState('');

  const tokens = useMemo(
    () =>
      query
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean),
    [query]
  );

  const allUpdates = useMemo<FlattenedUpdate[]>(() => {
    const items: FlattenedUpdate[] = [];
    for (const g of guidelines) {
      if (!g.provenance) continue;
      for (const entry of g.provenance.changeLog) {
        items.push({
          guideline: g,
          entry,
          sortKey: dateSortValue(entry.date),
        });
      }
    }
    return items.sort((a, b) => b.sortKey.localeCompare(a.sortKey));
  }, [guidelines]);

  const reviewQueue = useMemo(() => {
    return [...guidelines]
      .filter((g) => Boolean(g.provenance))
      .sort((a, b) => {
        const aDue = a.provenance?.status === 'review-due' ? 0 : 1;
        const bDue = b.provenance?.status === 'review-due' ? 0 : 1;
        if (aDue !== bDue) return aDue - bDue;
        return dateSortValue(a.provenance?.nextReviewDate).localeCompare(
          dateSortValue(b.provenance?.nextReviewDate)
        );
      });
  }, [guidelines]);

  const filteredUpdates = useMemo(() => {
    return allUpdates.filter(({ guideline, entry }) => {
      if (!matchesJurisdictionFilter(guideline.provenance?.jurisdiction, jurisdictionFilter)) {
        return false;
      }
      if (tokens.length === 0) return true;
      const hay = [
        guideline.title,
        guideline.shortTitle,
        guideline.provenance?.canonicalId ?? '',
        guideline.category,
        entry.summary,
        entry.previousValue ?? '',
        entry.currentValue ?? '',
        entry.type,
        entry.date,
      ]
        .join(' ')
        .toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
  }, [allUpdates, jurisdictionFilter, tokens]);

  const filteredReviews = useMemo(() => {
    return reviewQueue.filter((g) => {
      if (!matchesJurisdictionFilter(g.provenance?.jurisdiction, jurisdictionFilter)) {
        return false;
      }
      if (tokens.length === 0) return true;
      const hay = [
        g.title,
        g.shortTitle,
        g.category,
        g.provenance?.canonicalId ?? '',
        g.provenance?.issuer ?? '',
        g.provenance?.status ?? '',
        g.provenance?.nextReviewDate ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
  }, [reviewQueue, jurisdictionFilter, tokens]);

  const updatedCount = useMemo(
    () => guidelines.filter((g) => g.provenance?.status === 'updated').length,
    [guidelines]
  );
  const reviewDueCount = useMemo(
    () => guidelines.filter((g) => g.provenance?.status === 'review-due').length,
    [guidelines]
  );

  return (
    <div className="space-y-5">
      {/* Masthead */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
        <div className="px-5 py-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              <History className="w-3.5 h-3.5 text-ink-900 dark:text-sky-400" />
              <span>Suite Change Logs &amp; Review Schedule</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-900 dark:text-white leading-tight">
              What&apos;s New &amp; Review Queue
            </h1>
            <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
              Live digest derived directly from each guideline&apos;s provenance record across {guidelines.length} guidelines, covering recent clinical updates and upcoming review dates.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-ink-900 dark:text-slate-100 transition cursor-pointer self-start md:self-auto"
          >
            Back to Library
          </button>
        </div>

        {/* Metrics Strip */}
        <div className="grid grid-cols-3 border-t border-slate-200 dark:border-slate-800 divide-x divide-slate-200 dark:divide-slate-800 bg-slate-50/70 dark:bg-slate-800/40 num">
          <div className="px-4 py-2.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Change Log Entries
            </div>
            <div className="text-base font-bold font-mono text-ink-900 dark:text-white">
              {allUpdates.length}
            </div>
          </div>
          <div className="px-4 py-2.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Recently Updated
            </div>
            <div className="text-base font-bold font-mono text-emerald-700 dark:text-emerald-400">
              {updatedCount}
            </div>
          </div>
          <div className="px-4 py-2.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Review Due Now
            </div>
            <div className="text-base font-bold font-mono text-amber-700 dark:text-amber-400">
              {reviewDueCount}
            </div>
          </div>
        </div>
      </section>

      {/* Tabs + Filters */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-3.5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Digest views">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'updates'}
              onClick={() => setActiveTab('updates')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xs border transition cursor-pointer ${
                activeTab === 'updates'
                  ? 'bg-ink-900 text-white border-ink-900 dark:bg-sky-600 dark:border-sky-600'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Recent Updates ({filteredUpdates.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reviews'}
              onClick={() => setActiveTab('reviews')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xs border transition cursor-pointer ${
                activeTab === 'reviews'
                  ? 'bg-ink-900 text-white border-ink-900 dark:bg-sky-600 dark:border-sky-600'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <CalendarClock className="w-3.5 h-3.5" />
              Review Queue ({filteredReviews.length})
            </button>
          </div>

          <div className="relative w-full sm:w-64 shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter topic, drug, ID, date..."
              aria-label="Filter updates and review queue"
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-ink-700"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          {JURISDICTION_FILTER_GROUPS.map((jf) => {
            const active = jurisdictionFilter === jf.id;
            return (
              <button
                key={jf.id}
                type="button"
                aria-pressed={active}
                onClick={() => setJurisdictionFilter(jf.id)}
                className={`px-2 py-0.5 text-[10.5px] font-mono font-semibold rounded-xs border transition cursor-pointer ${
                  active
                    ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {jf.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Tab Content */}
      {activeTab === 'updates' && (
        <section className="space-y-2.5">
          {filteredUpdates.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No change log entries match your current filters.
            </div>
          ) : (
            filteredUpdates.map(({ guideline, entry }) => {
              const typeMeta = CHANGE_TYPE_META[entry.type];
              return (
                <article
                  key={`${guideline.slug}-${entry.id}`}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-xs bg-ink-900 text-white dark:bg-sky-700">
                        {entry.date}
                      </span>
                      <span
                        className={`font-mono text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded-xs border ${toneBadgeClass(
                          typeMeta.tone
                        )}`}
                      >
                        {typeMeta.label}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        {guideline.provenance?.canonicalId} · {SPECIALTY_META[guideline.category].shortLabel}
                      </span>
                    </div>
                    <h2 className="text-sm font-bold text-ink-900 dark:text-white leading-snug">
                      {guideline.shortTitle}:{' '}
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {entry.summary}
                      </span>
                    </h2>
                    {(entry.previousValue || entry.currentValue) && (
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono pt-0.5">
                        {entry.previousValue && (
                          <span className="px-1.5 py-0.5 rounded-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 line-through">
                            {entry.previousValue}
                          </span>
                        )}
                        {entry.previousValue && entry.currentValue && (
                          <span className="text-slate-400">→</span>
                        )}
                        {entry.currentValue && (
                          <span className="px-1.5 py-0.5 rounded-xs bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-semibold">
                            {entry.currentValue}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(guideline.slug, entry.sectionId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-ink-700 dark:hover:border-sky-500 text-xs font-semibold text-ink-900 dark:text-sky-300 shrink-0 transition cursor-pointer"
                  >
                    Open Section
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </article>
              );
            })
          )}
        </section>
      )}

      {activeTab === 'reviews' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-3">Guideline</th>
                  <th className="py-2.5 px-3">Region</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Last Updated</th>
                  <th className="py-2.5 px-3">Verified</th>
                  <th className="py-2.5 px-3">Next Review</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredReviews.map((g) => {
                  const prov = g.provenance;
                  const statusMeta = prov ? STATUS_META[prov.status] : null;
                  return (
                    <tr
                      key={g.slug}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition"
                    >
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[9.5px] font-bold px-1.5 py-0.5 rounded-xs bg-ink-900 text-white dark:bg-sky-700 shrink-0">
                            {prov?.canonicalId}
                          </span>
                          <span className="font-semibold text-ink-900 dark:text-white">
                            {g.shortTitle}
                          </span>
                        </div>
                        <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {SPECIALTY_META[g.category].shortLabel}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[10.5px] text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {prov ? JURISDICTION_LABEL[prov.jurisdiction] : '—'}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        {statusMeta && (
                          <span
                            className={`font-mono text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded-xs border ${toneBadgeClass(
                              statusMeta.tone
                            )}`}
                          >
                            {statusMeta.label}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {prov?.lastUpdatedDate ?? '—'}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {prov?.lastVerifiedDate ?? '—'}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] font-semibold text-ink-900 dark:text-white whitespace-nowrap">
                        {prov?.nextReviewDate ?? '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onNavigate(g.slug)}
                          className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-ink-900 dark:text-sky-300 hover:underline cursor-pointer"
                        >
                          Open <ArrowRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
