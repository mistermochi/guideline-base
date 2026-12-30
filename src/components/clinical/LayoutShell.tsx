import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  BookMarked,
  BookOpen,
  Bot,
  ChevronDown,
  GitCompare,
  Home,
  KeyRound,
  Layers,
  Menu,
  Moon,
  Printer,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  JURISDICTION_LABEL,
  SPECIALTY_META,
  SPECIALTY_ORDER,
} from '../../guidelines/categories';
import type { GuidelineCategory, GuidelineMeta } from './types';
import { EvidenceKeyModal } from './EvidenceKeyModal';
import { GlossaryModal } from './GlossaryModal';
import { ProvenanceBar } from './ProvenanceBar';
import { ChangeLogDrawer } from './ChangeLogDrawer';
import { CompareRelatedModal } from './CompareRelatedModal';

interface LayoutShellProps {
  guidelines: GuidelineMeta[];
  activeGuideline: GuidelineMeta | null;
  activeRoute: string;
  onNavigate: (route: string, sectionId?: string) => void;
  darkMode: boolean;
  onToggleTheme: () => void;
  children: ReactNode;
}

interface SearchResultItem {
  slug: string;
  guidelineLabel: string;
  canonicalId?: string;
  label: string;
  sublabel?: string;
  sectionId: string;
  matchTag?: string;
}

function buildGuidelineFallbackHay(g: GuidelineMeta): string {
  const p = g.provenance;
  return [
    g.slug,
    g.shortTitle,
    g.title,
    g.category,
    g.editionBadge,
    g.sourceLine,
    p?.canonicalId ?? '',
    p?.issuer ?? '',
    p ? JURISDICTION_LABEL[p.jurisdiction] : '',
  ]
    .join(' ')
    .toLowerCase();
}

export function LayoutShell({
  guidelines,
  activeGuideline,
  activeRoute,
  onNavigate,
  darkMode,
  onToggleTheme,
  children,
}: LayoutShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const [sidebarFilter, setSidebarFilter] = useState('');
  const [expandedGroups, setExpandedGroups] = useState<Partial<Record<GuidelineCategory, boolean>>>({});
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [changeLogOpen, setChangeLogOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [comparePeerSlug, setComparePeerSlug] = useState<string | undefined>(undefined);
  const [activeSectionId, setActiveSectionId] = useState<string>('');

  const desktopSearchContainerRef = useRef<HTMLDivElement>(null);
  const mobileSearchContainerRef = useRef<HTMLDivElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const closeDrawerBtnRef = useRef<HTMLButtonElement>(null);
  const sectionChipBarRef = useRef<HTMLElement>(null);

  // Keep the active section chip visible in the mobile chip bar
  useEffect(() => {
    const bar = sectionChipBarRef.current;
    if (!bar || !activeSectionId) return;
    const chip = bar.querySelector<HTMLElement>(`[data-section-chip="${activeSectionId}"]`);
    if (chip) {
      bar.scrollTo({ left: chip.offsetLeft - (bar.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' });
    }
  }, [activeSectionId]);

  // Sync drawer/search/overlays and auto-expand the active guideline's specialty
  useEffect(() => {
    setMobileNavOpen(false);
    setMobileSearchOpen(false);
    setSearchQuery('');
    setSearchFocused(false);
    setHighlightedIdx(0);
    setChangeLogOpen(false);
    setCompareOpen(false);
    setEvidenceOpen(false);

    if (activeGuideline) {
      setActiveSectionId(activeGuideline.toc[0]?.id ?? '');
      setExpandedGroups((prev) => ({
        ...prev,
        [activeGuideline.category]: true,
      }));
    } else {
      setActiveSectionId('');
      if (activeRoute === 'home') {
        setExpandedGroups({ [SPECIALTY_ORDER[0]]: true });
      }
    }
  }, [activeRoute, activeGuideline]);

  // Restore focus cleanly when mobile navigation drawer opens/closes
  useEffect(() => {
    if (mobileNavOpen) {
      closeDrawerBtnRef.current?.focus();
    }
  }, [mobileNavOpen]);

  // Click-outside handler replaces fragile onBlur timeout
  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      const inDesktop = desktopSearchContainerRef.current?.contains(target);
      const inMobile = mobileSearchContainerRef.current?.contains(target);
      if (!inDesktop && !inMobile) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  // Global keyboard shortcuts: '/' focuses search, 'Escape' closes panels
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.key === '/' && !isInput) {
        e.preventDefault();
        if (window.innerWidth >= 768) {
          desktopInputRef.current?.focus();
        } else {
          setMobileSearchOpen(true);
          window.setTimeout(() => mobileInputRef.current?.focus(), 40);
        }
      } else if (e.key === 'Escape') {
        setSearchFocused(false);
        setSearchQuery('');
        setMobileSearchOpen(false);
        if (mobileNavOpen) {
          setMobileNavOpen(false);
          menuBtnRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileNavOpen]);

  // Scrollspy for active guideline TOC
  useEffect(() => {
    if (!activeGuideline || activeGuideline.toc.length === 0) return;
    const ids = activeGuideline.toc.map((t) => t.id);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0 && visible[0].target.id) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      { rootMargin: '-12% 0px -70% 0px', threshold: [0, 0.25] }
    );

    // Guideline pages are lazy-loaded, so sections may not exist yet on first
    // run; poll briefly until they mount, then observe.
    let timer = 0;
    let attempts = 0;
    const attach = () => {
      const els = ids
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => Boolean(el));
      if (els.length === 0 && attempts < 20) {
        attempts += 1;
        timer = window.setTimeout(attach, 150);
        return;
      }
      els.forEach((el) => observer.observe(el));
    };
    attach();
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [activeGuideline]);

  // Tokenized multi-word search across curated entries + derived provenance metadata
  const searchResults = useMemo(() => {
    const tokens = searchQuery
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    if (tokens.length === 0) {
      return {
        current: [] as SearchResultItem[],
        other: [] as SearchResultItem[],
        currentTotal: 0,
        otherTotal: 0,
      };
    }

    const current: SearchResultItem[] = [];
    const other: SearchResultItem[] = [];

    for (const g of guidelines) {
      const baseHay = buildGuidelineFallbackHay(g);
      const seenKeys = new Set<string>();
      const push = (item: SearchResultItem) => {
        const key = `${item.slug}::${item.sectionId}::${item.label}`;
        if (seenKeys.has(key)) return;
        seenKeys.add(key);
        if (activeGuideline && g.slug === activeGuideline.slug) {
          current.push(item);
        } else {
          other.push(item);
        }
      };

      // Curated section search entries
      for (const entry of g.searchEntries) {
        const hay = `${baseHay} ${entry.label} ${entry.sublabel ?? ''} ${entry.keywords}`.toLowerCase();
        if (tokens.every((tok) => hay.includes(tok))) {
          push({
            slug: g.slug,
            guidelineLabel: g.shortTitle,
            canonicalId: g.provenance?.canonicalId,
            label: entry.label,
            sublabel: entry.sublabel,
            sectionId: entry.sectionId,
          });
        }
      }

      // Derived structured metadata: drugs, thresholds, change log
      const prov = g.provenance;
      if (prov) {
        for (const t of prov.keyThresholds) {
          const hay = `${baseHay} ${t.metric} ${t.context} ${t.value} ${t.unit ?? ''}`.toLowerCase();
          if (tokens.every((tok) => hay.includes(tok))) {
            push({
              slug: g.slug,
              guidelineLabel: g.shortTitle,
              canonicalId: prov.canonicalId,
              label: `${t.metric}: ${t.value}${t.unit ? ` ${t.unit}` : ''}`,
              sublabel: t.context,
              sectionId: t.sectionId,
              matchTag: 'Cutoff',
            });
          }
        }
        for (const d of prov.drugSummary) {
          const hay = `${baseHay} ${d.name} ${d.drugClass} ${d.role} ${d.keyConstraint ?? ''}`.toLowerCase();
          if (tokens.every((tok) => hay.includes(tok))) {
            push({
              slug: g.slug,
              guidelineLabel: g.shortTitle,
              canonicalId: prov.canonicalId,
              label: d.name,
              sublabel: `${d.drugClass} · ${d.role}`,
              sectionId: d.sectionId,
              matchTag: 'Drug',
            });
          }
        }
        for (const c of prov.changeLog) {
          const hay = `${baseHay} ${c.summary} ${c.previousValue ?? ''} ${c.currentValue ?? ''} ${c.date}`.toLowerCase();
          if (tokens.every((tok) => hay.includes(tok))) {
            push({
              slug: g.slug,
              guidelineLabel: g.shortTitle,
              canonicalId: prov.canonicalId,
              label: c.summary,
              sublabel: c.currentValue ? `Updated ${c.date} · ${c.currentValue}` : `Updated ${c.date}`,
              sectionId: c.sectionId,
              matchTag: 'Update',
            });
          }
        }
      }
    }

    return {
      current: current.slice(0, 8),
      other: other.slice(0, 10),
      currentTotal: current.length,
      otherTotal: other.length,
    };
  }, [searchQuery, guidelines, activeGuideline]);

  const flatResults = useMemo(
    () => [...searchResults.current, ...searchResults.other],
    [searchResults]
  );

  useEffect(() => {
    setHighlightedIdx(0);
  }, [searchQuery]);

  const groupedGuidelines = useMemo(() => {
    const tokens = sidebarFilter
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    return SPECIALTY_ORDER.map((cat) => {
      const items = guidelines.filter((g) => {
        if (g.category !== cat) return false;
        if (tokens.length === 0) return true;
        const hay = buildGuidelineFallbackHay(g);
        return tokens.every((tok) => hay.includes(tok));
      });
      return {
        category: cat,
        short: SPECIALTY_META[cat].shortLabel,
        items,
      };
    }).filter((grp) => grp.items.length > 0);
  }, [guidelines, sidebarFilter]);

  const handleJump = (slug: string, sectionId?: string) => {
    setSearchQuery('');
    setSearchFocused(false);
    setMobileSearchOpen(false);
    setMobileNavOpen(false);
    onNavigate(slug, sectionId);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!searchFocused || flatResults.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev + 1) % flatResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev - 1 + flatResults.length) % flatResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = flatResults[highlightedIdx];
      if (target) {
        handleJump(target.slug, target.sectionId);
      }
    }
  };

  const toggleGroup = (cat: GuidelineCategory) => {
    setExpandedGroups((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const renderSearchDropdown = () => {
    if (!searchFocused || !searchQuery.trim()) return null;
    const totalMatches = searchResults.currentTotal + searchResults.otherTotal;

    return (
      <div
        role="listbox"
        aria-label="Search results"
        className="absolute left-0 right-0 mt-1 bg-white dark:bg-slate-900 rounded border border-slate-300 dark:border-slate-700 shadow-lg max-h-96 overflow-y-auto z-50 divide-y divide-slate-100 dark:divide-slate-800"
      >
        {totalMatches === 0 ? (
          <div className="px-3 py-3 text-xs text-slate-500 dark:text-slate-400">
            No matches for &ldquo;{searchQuery}&rdquo;. Try combining short terms like &ldquo;ng143 fever&rdquo; or &ldquo;egfr anemia&rdquo;.
          </div>
        ) : (
          <>
            <div className="px-3 py-1.5 bg-slate-50/90 dark:bg-slate-800/90 flex items-center justify-between text-[9.5px] font-mono text-slate-500 dark:text-slate-400">
              <span>{totalMatches} total match{totalMatches === 1 ? '' : 'es'}</span>
              <span className="hidden sm:inline">↑↓ navigate · Enter jump · Esc close</span>
            </div>
            {searchResults.current.length > 0 && (
              <div>
                <div className="px-3 py-1 bg-slate-50 dark:bg-slate-800/80 text-[9.5px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  In {activeGuideline?.shortTitle} ({searchResults.currentTotal})
                </div>
                {searchResults.current.map((r, idx) => {
                  const active = idx === highlightedIdx;
                  return (
                    <button
                      key={`${r.slug}-${r.sectionId}-${idx}`}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onMouseEnter={() => setHighlightedIdx(idx)}
                      onClick={() => handleJump(r.slug, r.sectionId)}
                      className={`w-full text-left px-3 py-2 transition flex items-center justify-between gap-2 cursor-pointer ${
                        active
                          ? 'bg-ink-50 dark:bg-sky-950/60'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-slate-900 dark:text-white truncate">
                          {r.label}
                        </div>
                        {r.sublabel && (
                          <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                            {r.sublabel}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {r.matchTag && (
                          <span className="font-mono text-[8.5px] uppercase px-1 py-px rounded-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                            {r.matchTag}
                          </span>
                        )}
                        <span className="font-mono text-[9.5px] text-ink-700 dark:text-sky-400">
                          #{r.sectionId}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
            {searchResults.other.length > 0 && (
              <div>
                <div className="px-3 py-1 bg-slate-50 dark:bg-slate-800/80 text-[9.5px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Across All Guidelines ({searchResults.otherTotal})
                </div>
                {searchResults.other.map((r, idx) => {
                  const globalIdx = searchResults.current.length + idx;
                  const active = globalIdx === highlightedIdx;
                  return (
                    <button
                      key={`${r.slug}-${r.sectionId}-${idx}`}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onMouseEnter={() => setHighlightedIdx(globalIdx)}
                      onClick={() => handleJump(r.slug, r.sectionId)}
                      className={`w-full text-left px-3 py-2 transition flex items-center justify-between gap-2 cursor-pointer ${
                        active
                          ? 'bg-ink-50 dark:bg-sky-950/60'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-slate-900 dark:text-white truncate">
                          {r.label}
                        </div>
                        {r.sublabel && (
                          <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                            {r.sublabel}
                          </div>
                        )}
                      </div>
                      <span className="font-mono text-[9.5px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shrink-0">
                        {r.guidelineLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0b1120] dark:text-slate-100">
      {/* Global Glossary Modal */}
      <GlossaryModal open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />

      {/* Guideline-Scoped Modals & Drawers */}
      {activeGuideline && (
        <>
          <EvidenceKeyModal
            open={evidenceOpen}
            title={activeGuideline.evidenceModalTitle}
            items={activeGuideline.evidenceItems}
            onClose={() => setEvidenceOpen(false)}
          />
          <ChangeLogDrawer
            open={changeLogOpen}
            guideline={activeGuideline}
            onClose={() => setChangeLogOpen(false)}
            onJumpToSection={(secId) => handleJump(activeGuideline.slug, secId)}
          />
          <CompareRelatedModal
            open={compareOpen}
            guideline={activeGuideline}
            allGuidelines={guidelines}
            initialPeerSlug={comparePeerSlug}
            onClose={() => setCompareOpen(false)}
            onNavigate={handleJump}
          />
        </>
      )}

      {/* STICKY EDITORIAL HEADER */}
      <header className="no-print sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 h-12 flex items-center justify-between gap-3">
          {/* Left: Mobile Drawer Button + Brand / Guideline Title */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="lg:hidden p-2.5 -ml-2.5 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Open navigation"
              aria-expanded={mobileNavOpen}
              aria-controls="suite-sidebar-nav"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleJump('home')}
              className="flex items-center gap-2 min-w-0 hover:opacity-85 transition cursor-pointer text-left"
              title="Back to Guideline Library"
            >
              <span className="inline-block w-2 h-5 bg-ink-900 dark:bg-sky-400 rounded-xs shrink-0" />
              <span className="font-semibold text-sm text-ink-900 dark:text-white tracking-tight truncate">
                {activeGuideline
                  ? activeGuideline.headerBrand
                  : activeRoute === 'design-system'
                  ? 'Design System Kit'
                  : activeRoute === 'agent-guide'
                  ? 'Agent Guide'
                  : activeRoute === 'updates'
                  ? 'Updates & Reviews'
                  : 'Clinical Reference Suite'}
              </span>
            </button>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>
            <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 truncate">
              {activeGuideline
                ? activeGuideline.headerSubtitle
                : activeRoute === 'design-system'
                ? 'Reusable Infographic Primitives'
                : activeRoute === 'agent-guide'
                ? 'Canonical AGENTS.md (Raw Source)'
                : activeRoute === 'updates'
                ? 'Change Logs & Review Queue'
                : `${guidelines.length} Guidelines · ${SPECIALTY_ORDER.length} Specialties`}
            </span>
          </div>

          {/* Center: Tokenized Jump Search */}
          <div ref={desktopSearchContainerRef} className="flex-1 max-w-sm hidden md:block relative">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={desktopInputRef}
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onKeyDown={handleSearchKeyDown}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder={
                  activeGuideline
                    ? activeGuideline.searchPlaceholder
                    : `Search ${guidelines.length} guidelines, IDs, drugs, cutoffs... (/)`
                }
                aria-label="Search guidelines, drugs, and thresholds"
                className="w-full pl-8 pr-7 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-ink-700 focus:bg-white dark:focus:bg-slate-900 transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    desktopInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-white absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {renderSearchDropdown()}
          </div>

          {/* Right: Utility Actions */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((v) => !v);
                window.setTimeout(() => mobileInputRef.current?.focus(), 40);
              }}
              className="md:hidden p-2.5 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              aria-label="Toggle search"
              aria-expanded={mobileSearchOpen}
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setGlossaryOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-2.5 sm:px-2 sm:py-1 text-[11px] sm:text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition cursor-pointer"
              title="Abbreviations, HK SI Reference Ranges & Conversions"
              aria-label="Open glossary"
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Glossary</span>
            </button>

            {activeGuideline && (
              <button
                type="button"
                onClick={() => setEvidenceOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-2.5 sm:px-2.5 sm:py-1 text-[11px] sm:text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition cursor-pointer"
                aria-label={activeGuideline.evidenceButtonLabel}
                title={activeGuideline.evidenceButtonLabel}
              >
                <KeyRound className="w-4 h-4 sm:hidden" />
                <span className="hidden sm:inline">{activeGuideline.evidenceButtonLabel}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition cursor-pointer"
              title="Print A4 Sheet"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="p-2.5 sm:p-1.5 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle dark mode"
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Mobile Jump Search Bar */}
        {mobileSearchOpen && (
          <div
            ref={mobileSearchContainerRef}
            className="md:hidden px-3 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 relative"
          >
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={mobileInputRef}
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onKeyDown={handleSearchKeyDown}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder={`Search current or all ${guidelines.length} guidelines...`}
                className="w-full pl-8 pr-8 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-ink-700"
              />
              <button
                type="button"
                onClick={() => {
                  setMobileSearchOpen(false);
                  setSearchQuery('');
                }}
                className="p-1 absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                aria-label="Close search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="relative">{renderSearchDropdown()}</div>
          </div>
        )}

        {/* Mobile Section Chip Bar (guideline pages) */}
        {activeGuideline && activeGuideline.toc.length > 0 && (
          <nav
            ref={sectionChipBarRef}
            aria-label="On this page"
            className="lg:hidden flex items-center gap-1.5 overflow-x-auto px-3 py-1.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          >
            {activeGuideline.toc.map((item) => {
              const isActive = activeSectionId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-section-chip={item.id}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => handleJump(activeGuideline.slug, item.id)}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1.5 text-[11px] font-semibold rounded-xs border transition cursor-pointer ${
                    isActive
                      ? 'bg-ink-900 text-white border-ink-900 dark:bg-sky-600 dark:border-sky-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Mobile Backdrop */}
      {mobileNavOpen && (
        <div
          onClick={() => {
            setMobileNavOpen(false);
            menuBtnRef.current?.focus();
          }}
          className="no-print fixed inset-0 bg-slate-950/40 z-40 lg:hidden"
        />
      )}

      {/* MAIN EDITORIAL LAYOUT */}
      <div className="max-w-[1440px] mx-auto flex items-start">
        {/* LEFT STICKY RAIL */}
        <aside
          id="suite-sidebar-nav"
          className={`no-print fixed lg:sticky top-0 lg:top-12 left-0 z-50 lg:z-30 h-screen lg:h-[calc(100vh-3rem)] w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transform transition-transform duration-150 flex flex-col ${
            mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 lg:hidden">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Navigation
            </span>
            <button
              ref={closeDrawerBtnRef}
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                menuBtnRef.current?.focus();
              }}
              className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav
            className="flex-1 overflow-y-auto py-3 px-2 space-y-4 text-[12px]"
            aria-label="Suite & Contents"
          >
            {/* Suite Primary Nav */}
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => handleJump('home')}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xs text-left font-medium transition cursor-pointer ${
                  activeRoute === 'home'
                    ? 'bg-ink-50 dark:bg-sky-950/50 text-ink-900 dark:text-sky-300 border-l-2 border-ink-900 dark:border-sky-400'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/70 hover:text-ink-900 dark:hover:text-white'
                }`}
              >
                <Home className="w-3.5 h-3.5 shrink-0" />
                <span>Guideline Hub ({guidelines.length})</span>
              </button>
              <button
                type="button"
                onClick={() => handleJump('design-system')}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xs text-left font-medium transition cursor-pointer ${
                  activeRoute === 'design-system'
                    ? 'bg-ink-50 dark:bg-sky-950/50 text-ink-900 dark:text-sky-300 border-l-2 border-ink-900 dark:border-sky-400'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/70 hover:text-ink-900 dark:hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5 shrink-0" />
                <span>Component Kit</span>
              </button>
              <button
                type="button"
                onClick={() => handleJump('updates')}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xs text-left font-medium transition cursor-pointer ${
                  activeRoute === 'updates'
                    ? 'bg-ink-50 dark:bg-sky-950/50 text-ink-900 dark:text-sky-300 border-l-2 border-ink-900 dark:border-sky-400'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/70 hover:text-ink-900 dark:hover:text-white'
                }`}
              >
                <GitCompare className="w-3.5 h-3.5 shrink-0" />
                <span>Updates &amp; Reviews</span>
              </button>
              <button
                type="button"
                onClick={() => handleJump('agent-guide')}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xs text-left font-medium transition cursor-pointer ${
                  activeRoute === 'agent-guide'
                    ? 'bg-ink-50 dark:bg-sky-950/50 text-ink-900 dark:text-sky-300 border-l-2 border-ink-900 dark:border-sky-400'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/70 hover:text-ink-900 dark:hover:text-white'
                }`}
              >
                <Bot className="w-3.5 h-3.5 shrink-0" />
                <span>Agent Guide</span>
              </button>
            </div>

            {/* Active Guideline TOC */}
            {activeGuideline && (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-0.5">
                <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                  <BookOpen className="w-3 h-3" />
                  <span>On This Page</span>
                </div>
                {activeGuideline.toc.map((item) => {
                  const isActive = activeSectionId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleJump(activeGuideline.slug, item.id)}
                      className={`w-full text-left block px-2.5 py-1.5 border-l-2 text-[12px] transition cursor-pointer leading-snug ${
                        isActive
                          ? 'border-ink-900 dark:border-sky-400 text-ink-900 dark:text-sky-300 font-semibold bg-ink-50/70 dark:bg-sky-950/30'
                          : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-ink-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Compact Suite Index for Active Guideline */}
            {activeGuideline && activeGuideline.suiteIndexItems.length > 0 && (
              <div className="mx-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-1.5 px-0.5">
                  {activeGuideline.suiteIndexTitle}
                </div>
                <div className="grid grid-cols-2 gap-y-1 gap-x-1 text-[10px] font-mono text-slate-500 dark:text-slate-400 px-0.5">
                  {activeGuideline.suiteIndexItems.map((it) => (
                    <span key={it} className="truncate">
                      {it}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Collapsible Specialty Accordion Switcher */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="px-2.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                Specialties ({SPECIALTY_ORDER.length})
              </div>
              <div className="px-1.5">
                <input
                  type="text"
                  value={sidebarFilter}
                  onChange={(e) => setSidebarFilter(e.target.value)}
                  placeholder="Quick filter titles or IDs..."
                  aria-label="Filter guideline switcher"
                  className="w-full px-2 py-1 text-[11px] rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-ink-700"
                />
              </div>

              <div className="space-y-1">
                {groupedGuidelines.map((group) => {
                  const isSearching = sidebarFilter.trim().length > 0;
                  const isExpanded = isSearching || Boolean(expandedGroups[group.category]);
                  const hasActive = group.items.some((g) => g.slug === activeGuideline?.slug);

                  return (
                    <div key={group.category} className="space-y-0.5">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => toggleGroup(group.category)}
                        className={`w-full px-2 py-1.5 rounded-xs flex items-center justify-between gap-1 text-left transition cursor-pointer ${
                          hasActive
                            ? 'text-ink-900 dark:text-sky-300 font-semibold'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <span className="font-mono text-[9.5px] uppercase tracking-wider truncate">
                          {group.short}
                        </span>
                        <span className="flex items-center gap-1 shrink-0">
                          <span className="font-mono text-[9px] text-slate-400">
                            {group.items.length}
                          </span>
                          <ChevronDown
                            className={`w-3 h-3 text-slate-400 transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="space-y-0.5 pl-1.5">
                          {group.items.map((g) => {
                            const isCurrent = activeGuideline?.slug === g.slug;
                            return (
                              <button
                                key={g.slug}
                                type="button"
                                onClick={() => handleJump(g.slug)}
                                className={`w-full text-left px-2 py-1 rounded-xs flex items-center justify-between gap-1.5 text-[11.5px] transition cursor-pointer ${
                                  isCurrent
                                    ? 'bg-ink-900 text-white font-semibold dark:bg-sky-600'
                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-ink-900 dark:hover:text-white'
                                }`}
                              >
                                <span className="truncate">{g.shortTitle}</span>
                                {g.hasInteractiveTools && (
                                  <span
                                    className={`font-mono text-[8.5px] px-1 py-px rounded-xs shrink-0 ${
                                      isCurrent
                                        ? 'bg-white/20 text-white'
                                        : 'bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800'
                                    }`}
                                  >
                                    {g.toolCount}T
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
                {groupedGuidelines.length === 0 && (
                  <p className="px-2.5 py-2 text-[11px] text-slate-400">
                    No matching guidelines.
                  </p>
                )}
              </div>
            </div>
          </nav>
        </aside>

        {/* MAIN CLINICAL DOCUMENT COLUMN */}
        <main className="flex-1 min-w-0 max-w-5xl px-3 sm:px-7 lg:px-10 py-4 sm:py-6 space-y-5 sm:space-y-7">
          {activeGuideline && (
            <ProvenanceBar
              guideline={activeGuideline}
              allGuidelines={guidelines}
              onOpenChangeLog={() => setChangeLogOpen(true)}
              onOpenCompare={(peerSlug) => {
                setComparePeerSlug(peerSlug);
                setCompareOpen(true);
              }}
              onNavigate={(slug) => handleJump(slug)}
            />
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
