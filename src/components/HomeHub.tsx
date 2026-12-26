import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  ArrowRight,
  Calculator,
  Clock,
  Layers,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  JURISDICTION_FILTER_GROUPS,
  JURISDICTION_LABEL,
  matchesJurisdictionFilter,
  SPECIALTY_META,
  SPECIALTY_ORDER,
  STATUS_META,
  type JurisdictionFilter,
} from '../guidelines/categories';
import { toneBadgeClass, toneTextClass } from './clinical';
import type { GuidelineCategory, GuidelineMeta } from './clinical';

interface HomeHubProps {
  guidelines: GuidelineMeta[];
  recentSlugs: string[];
  onNavigate: (route: string, sectionId?: string) => void;
}

type StatusFilter = 'all' | 'updated' | 'review-due';

export function HomeHub({ guidelines, recentSlugs, onNavigate }: HomeHubProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | GuidelineCategory>('All');
  const [jurisdictionFilter, setJurisdictionFilter] = useState<JurisdictionFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [toolsOnly, setToolsOnly] = useState(false);
  const [filterText, setFilterText] = useState('');

  const recentGuidelines = useMemo(() => {
    return recentSlugs
      .map((slug) => guidelines.find((g) => g.slug === slug))
      .filter((g): g is GuidelineMeta => Boolean(g))
      .slice(0, 4);
  }, [recentSlugs, guidelines]);

  const filtered = useMemo(() => {
    const tokens = filterText
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    return guidelines.filter((g) => {
      if (selectedCategory !== 'All' && g.category !== selectedCategory) return false;
      if (!matchesJurisdictionFilter(g.provenance?.jurisdiction, jurisdictionFilter)) return false;
      if (toolsOnly && !g.hasInteractiveTools) return false;
      if (statusFilter === 'updated' && g.provenance?.status !== 'updated') return false;
      if (statusFilter === 'review-due' && g.provenance?.status !== 'review-due') return false;
      if (tokens.length === 0) return true;

      const hay = [
        g.title,
        g.shortTitle,
        g.category,
        g.summary,
        g.editionBadge,
        g.provenance?.canonicalId ?? '',
        g.provenance?.issuer ?? '',
        g.provenance ? JURISDICTION_LABEL[g.provenance.jurisdiction] : '',
        ...(g.provenance?.overlapTopics ?? []),
        ...(g.provenance?.drugSummary.map((d) => d.name) ?? []),
        ...g.suiteIndexItems,
      ]
        .join(' ')
        .toLowerCase();

      return tokens.every((tok) => hay.includes(tok));
    });
  }, [guidelines, selectedCategory, jurisdictionFilter, statusFilter, toolsOnly, filterText]);

  const totalTools = useMemo(
    () => guidelines.reduce((sum, g) => sum + (g.toolCount ?? 0), 0),
    [guidelines]
  );
  const updatedCount = useMemo(
    () => guidelines.filter((g) => g.provenance?.status === 'updated').length,
    [guidelines]
  );
  const reviewDueCount = useMemo(
    () => guidelines.filter((g) => g.provenance?.status === 'review-due').length,
    [guidelines]
  );

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    jurisdictionFilter !== 'all' ||
    statusFilter !== 'all' ||
    toolsOnly ||
    filterText.trim().length > 0;

  const resetFilters = () => {
    setSelectedCategory('All');
    setJurisdictionFilter('all');
    setStatusFilter('all');
    setToolsOnly(false);
    setFilterText('');
  };

  return (
    <div className="space-y-6">
      {/* Editorial Library Masthead */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
        <div className="px-5 py-5 sm:px-6 sm:py-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              <span className="inline-block w-2 h-2 bg-ink-900 dark:bg-sky-400 rounded-xs" />
              <span>Unified Point-of-Care Desk Reference</span>
            </div>
            <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-ink-900 dark:text-white leading-tight">
              Clinical Reference Suite
            </h1>
            <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {guidelines.length} condensed international and Hong Kong clinical guidelines organized into {SPECIALTY_ORDER.length} focused specialties with versioned provenance, change logs, and cross-guideline comparisons. Press{' '}
              <kbd className="px-1.5 py-0.5 rounded-xs border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 font-mono text-[10px]">
                /
              </kbd>{' '}
              anywhere for tokenized search across IDs, drugs, cutoffs, and updates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('design-system')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-ink-900 dark:text-slate-100 transition cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              Component Kit
            </button>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-slate-200 dark:border-slate-800 divide-x divide-y sm:divide-y-0 divide-slate-200 dark:divide-slate-800 bg-slate-50/70 dark:bg-slate-800/40 num">
          <div className="px-4 py-2.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Guidelines
            </div>
            <div className="text-base font-bold font-mono text-ink-900 dark:text-white">
              {guidelines.length}
            </div>
          </div>
          <div className="px-4 py-2.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Specialties
            </div>
            <div className="text-base font-bold font-mono text-emerald-700 dark:text-emerald-400">
              {SPECIALTY_ORDER.length}
            </div>
          </div>
          <div className="px-4 py-2.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Interactive Tools
            </div>
            <div className="text-base font-bold font-mono text-sky-700 dark:text-sky-400">
              {totalTools}
            </div>
          </div>
          <div className="px-4 py-2.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Updated / Review
            </div>
            <div className="text-base font-bold font-mono text-slate-800 dark:text-slate-100">
              <span className="text-emerald-700 dark:text-emerald-400">{updatedCount}</span>
              <span className="text-slate-400 font-normal mx-1">/</span>
              <span className="text-amber-700 dark:text-amber-400">{reviewDueCount}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Recently Viewed Strip */}
      {recentGuidelines.length > 0 && (
        <section className="space-y-2">
          <div className="flex items-center gap-1.5 text-[10.5px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-0.5">
            <Clock className="w-3.5 h-3.5" />
            <span>Recently Viewed</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
            {recentGuidelines.map((g) => (
              <button
                key={g.slug}
                type="button"
                onClick={() => onNavigate(g.slug)}
                className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-ink-700 dark:hover:border-sky-500 rounded-md px-3 py-2.5 transition cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11.5px] font-bold text-ink-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-300 truncate">
                    {g.shortTitle}
                  </span>
                  <ArrowRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition shrink-0" />
                </div>
                <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {g.provenance?.canonicalId ?? g.editionBadge} · {SPECIALTY_META[g.category].shortLabel}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Multi-Facet Filter Bar */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-3.5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-pressed={selectedCategory === 'All'}
              onClick={() => setSelectedCategory('All')}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-xs border transition cursor-pointer ${
                selectedCategory === 'All'
                  ? 'bg-ink-900 text-white border-ink-900 dark:bg-sky-600 dark:border-sky-600'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              All ({guidelines.length})
            </button>
            {SPECIALTY_ORDER.map((cat) => {
              const active = selectedCategory === cat;
              const count = guidelines.filter((g) => g.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2 py-1 text-[11px] font-semibold rounded-xs border transition cursor-pointer ${
                    active
                      ? 'bg-ink-900 text-white border-ink-900 dark:bg-sky-600 dark:border-sky-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {SPECIALTY_META[cat].shortLabel} ({count})
                </button>
              );
            })}
          </div>
          <div className="relative w-full sm:w-64 shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter title, ID, drug, issuer..."
              aria-label="Filter guidelines"
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-ink-700"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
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

            <span className="text-slate-300 dark:text-slate-700 mx-0.5">|</span>

            <button
              type="button"
              aria-pressed={toolsOnly}
              onClick={() => setToolsOnly((v) => !v)}
              className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] font-mono font-semibold rounded-xs border transition cursor-pointer ${
                toolsOnly
                  ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Calculator className="w-3 h-3" />
              With Tools
            </button>

            <button
              type="button"
              aria-pressed={statusFilter === 'updated'}
              onClick={() => setStatusFilter((s) => (s === 'updated' ? 'all' : 'updated'))}
              className={`px-2 py-0.5 text-[10.5px] font-mono font-semibold rounded-xs border transition cursor-pointer ${
                statusFilter === 'updated'
                  ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Updated ({updatedCount})
            </button>

            <button
              type="button"
              aria-pressed={statusFilter === 'review-due'}
              onClick={() => setStatusFilter((s) => (s === 'review-due' ? 'all' : 'review-due'))}
              className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] font-mono font-semibold rounded-xs border transition cursor-pointer ${
                statusFilter === 'review-due'
                  ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/50 text-amber-950 dark:text-amber-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <AlertCircle className="w-3 h-3" />
              Review Due ({reviewDueCount})
            </button>
          </div>

          <div className="flex items-center gap-2 text-[10.5px] font-mono text-slate-500 dark:text-slate-400">
            <span>Showing {filtered.length} of {guidelines.length}</span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-ink-700 dark:text-sky-400 hover:underline font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Guideline Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-8 text-center space-y-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No guidelines match your current filter selection.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-ink-900 dark:text-slate-100 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Filters
          </button>
        </div>
      ) : (
        <section className="grid md:grid-cols-2 gap-4">
          {filtered.map((g) => {
            const prov = g.provenance;
            const statusMeta = prov ? STATUS_META[prov.status] : null;
            return (
              <article
                key={g.slug}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-ink-700/70 dark:hover:border-sky-600 rounded-md overflow-hidden flex flex-col transition group"
              >
                {/* Card Header */}
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-2 bg-slate-50/50 dark:bg-slate-800/30">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      {prov && (
                        <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-xs bg-ink-900 text-white dark:bg-sky-700">
                          {prov.canonicalId}
                        </span>
                      )}
                      <span
                        className={`font-mono text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded-xs border ${toneBadgeClass(
                          g.accentTone
                        )}`}
                      >
                        {g.editionBadge}
                      </span>
                      {prov && (
                        <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 rounded-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          {JURISDICTION_LABEL[prov.jurisdiction]}
                        </span>
                      )}
                    </div>
                    <h2 className="text-base font-bold text-ink-900 dark:text-white leading-snug">
                      <button
                        type="button"
                        onClick={() => onNavigate(g.slug)}
                        className="text-left hover:text-sky-700 dark:hover:text-sky-300 transition cursor-pointer"
                      >
                        {g.title}
                      </button>
                    </h2>
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                      {g.category}
                    </div>
                  </div>
                  {g.hasInteractiveTools && (
                    <span
                      className="inline-flex items-center gap-1 font-mono text-[9.5px] font-bold px-1.5 py-0.5 rounded-xs bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 shrink-0"
                      title={g.toolNames?.join(' · ')}
                    >
                      <Calculator className="w-3 h-3" />
                      {g.toolCount}T
                    </span>
                  )}
                </div>

                {/* Card Body */}
                <div className="px-4 py-3 flex-1 flex flex-col gap-3">
                  <p className="text-[12px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {g.summary}
                  </p>

                  {/* Key Numeric Strip */}
                  <div className="grid grid-cols-3 gap-2 pt-1 num">
                    {g.keyStats.map((s) => (
                      <div
                        key={s.label}
                        className="rounded-xs border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/50 px-2 py-1.5"
                      >
                        <div className="text-[9px] font-mono uppercase text-slate-500 dark:text-slate-400 truncate">
                          {s.label}
                        </div>
                        <div
                          className={`font-mono text-[11px] font-bold truncate ${toneTextClass(
                            s.tone
                          )}`}
                        >
                          {s.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card Footer */}
                <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/40 dark:bg-slate-900/60">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-slate-500 dark:text-slate-400 min-w-0">
                    <span>{g.toc.length} sec</span>
                    {prov && <span>· Upd {prov.lastUpdatedDate}</span>}
                    {prov && prov.relatedSlugs.length > 0 && (
                      <span className="inline-flex items-center gap-0.5 text-sky-700 dark:text-sky-400">
                        <ArrowLeftRight className="w-2.5 h-2.5" />
                        {prov.relatedSlugs.length} linked
                      </span>
                    )}
                    {statusMeta && prov?.status === 'review-due' && (
                      <span
                        className={`px-1 py-px rounded-xs border text-[9px] font-bold uppercase ${toneBadgeClass(
                          statusMeta.tone
                        )}`}
                      >
                        Review Due
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(g.slug)}
                    className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-ink-900 dark:text-sky-300 hover:underline cursor-pointer shrink-0"
                  >
                    Open Reference
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
