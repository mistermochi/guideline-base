import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowRight, GitCompare, X } from 'lucide-react';
import { JURISDICTION_LABEL } from '../../guidelines/categories';
import type { GuidelineMeta } from './types';

interface CompareRelatedModalProps {
  open: boolean;
  guideline: GuidelineMeta;
  allGuidelines: GuidelineMeta[];
  initialPeerSlug?: string;
  onClose: () => void;
  onNavigate: (slug: string, sectionId?: string) => void;
}

type CompareTab = 'thresholds' | 'drugs' | 'conflicts';

export function CompareRelatedModal({
  open,
  guideline,
  allGuidelines,
  initialPeerSlug,
  onClose,
  onNavigate,
}: CompareRelatedModalProps) {
  const prov = guideline.provenance;
  const peers = useMemo(() => {
    if (!prov) return [];
    return prov.relatedSlugs
      .map((slug) => allGuidelines.find((g) => g.slug === slug))
      .filter((g): g is GuidelineMeta => Boolean(g));
  }, [prov, allGuidelines]);

  const [selectedPeerSlug, setSelectedPeerSlug] = useState<string>('');
  const [activeTab, setActiveTab] = useState<CompareTab>('thresholds');
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const defaultPeer =
      initialPeerSlug && peers.some((p) => p.slug === initialPeerSlug)
        ? initialPeerSlug
        : peers[0]?.slug ?? '';
    setSelectedPeerSlug(defaultPeer);
    if (prov?.jurisdictionConflicts.length) {
      setActiveTab('conflicts');
    } else {
      setActiveTab('thresholds');
    }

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
  }, [open, initialPeerSlug, peers, prov, onClose]);

  if (!open || !prov || peers.length === 0) return null;

  const peer = peers.find((p) => p.slug === selectedPeerSlug) ?? peers[0];
  const peerProv = peer.provenance;
  const relevantConflicts = prov.jurisdictionConflicts.filter(
    (c) => c.peerSlug === peer.slug
  );

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] bg-white dark:bg-slate-900 rounded-md border border-slate-300 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <GitCompare className="w-3.5 h-3.5" />
              <span>Cross-Guideline Comparison</span>
            </div>
            <h3
              id="compare-modal-title"
              className="text-sm font-bold text-ink-900 dark:text-white mt-0.5"
            >
              {guideline.shortTitle} vs. {peer.shortTitle}
            </h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="p-1 rounded text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-700 transition cursor-pointer"
            aria-label="Close comparison"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Peer Selector + View Tabs */}
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white dark:bg-slate-900">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[9.5px] uppercase tracking-wider text-slate-400 mr-1">
              Compare with:
            </span>
            {peers.map((p) => (
              <button
                key={p.slug}
                type="button"
                aria-pressed={p.slug === peer.slug}
                onClick={() => setSelectedPeerSlug(p.slug)}
                className={`px-2 py-1 rounded-xs text-[11px] font-semibold border transition cursor-pointer ${
                  p.slug === peer.slug
                    ? 'bg-ink-900 text-white border-ink-900 dark:bg-sky-600 dark:border-sky-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                {p.shortTitle}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            {(
              [
                ['conflicts', `Differences (${relevantConflicts.length})`],
                ['thresholds', 'Key Thresholds'],
                ['drugs', 'Key Drugs'],
              ] as Array<[CompareTab, string]>
            ).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                aria-pressed={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={`px-2.5 py-1 rounded-xs text-[11px] font-semibold border transition cursor-pointer ${
                  activeTab === tab
                    ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeTab === 'conflicts' && (
            <div className="space-y-3">
              {relevantConflicts.length === 0 ? (
                <div className="text-xs text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-xs p-5 text-center">
                  No major jurisdiction divergence flagged between{' '}
                  <strong>{guideline.shortTitle}</strong> and{' '}
                  <strong>{peer.shortTitle}</strong>. Switch to Key Thresholds or Key Drugs to inspect side-by-side.
                </div>
              ) : (
                relevantConflicts.map((c) => (
                  <article
                    key={c.topic}
                    className="border border-amber-300 dark:border-amber-800/80 bg-amber-50/40 dark:bg-amber-950/20 rounded-xs p-3 space-y-2"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-950 dark:text-amber-200">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{c.topic}</span>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2.5 text-[11.5px]">
                      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xs p-2.5">
                        <div className="font-mono text-[9.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                          {guideline.shortTitle} ({JURISDICTION_LABEL[prov.jurisdiction]})
                        </div>
                        <p className="text-slate-800 dark:text-slate-100 leading-snug">
                          {c.localStance}
                        </p>
                      </div>
                      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xs p-2.5">
                        <div className="font-mono text-[9.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                          {peer.shortTitle} (
                          {peerProv ? JURISDICTION_LABEL[peerProv.jurisdiction] : 'Peer'})
                        </div>
                        <p className="text-slate-800 dark:text-slate-100 leading-snug">
                          {c.peerStance}
                        </p>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
                      <strong>Clinical takeaway:</strong> {c.implication}
                    </p>
                  </article>
                ))
              )}
            </div>
          )}

          {activeTab === 'thresholds' && (
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { g: guideline, p: prov },
                { g: peer, p: peerProv },
              ].map(({ g, p }) => (
                <div
                  key={g.slug}
                  className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col"
                >
                  <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-ink-900 dark:text-white truncate">
                        {g.shortTitle}
                      </div>
                      <div className="font-mono text-[9.5px] text-slate-500 dark:text-slate-400">
                        {p ? `${p.canonicalId} · ${p.versionLabel}` : g.editionBadge}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate(g.slug);
                      }}
                      className="text-[10.5px] font-semibold text-ink-700 dark:text-sky-400 hover:underline inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                    >
                      Open
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 text-[11.5px]">
                    {(p?.keyThresholds ?? []).map((t) => (
                      <div key={`${t.metric}-${t.context}`} className="px-3 py-2 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-800 dark:text-slate-100">
                            {t.metric}
                          </div>
                          <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                            {t.context}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onNavigate(g.slug, t.sectionId);
                          }}
                          className="font-mono text-[11px] font-bold text-ink-900 dark:text-sky-300 hover:underline shrink-0 cursor-pointer text-right"
                        >
                          {t.value}
                          {t.unit ? ` ${t.unit}` : ''}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'drugs' && (
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { g: guideline, p: prov },
                { g: peer, p: peerProv },
              ].map(({ g, p }) => (
                <div
                  key={g.slug}
                  className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden"
                >
                  <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-ink-900 dark:text-white truncate">
                      {g.shortTitle}
                    </div>
                    <span className="font-mono text-[9.5px] text-slate-500 dark:text-slate-400">
                      {(p?.drugSummary ?? []).length} core agents
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 text-[11.5px]">
                    {(p?.drugSummary ?? []).length === 0 ? (
                      <div className="px-3 py-4 text-slate-500 dark:text-slate-400">
                        Primarily diagnostic or non-pharmacological focus.
                      </div>
                    ) : (
                      (p?.drugSummary ?? []).map((d) => (
                        <div key={d.name} className="px-3 py-2 space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-slate-800 dark:text-slate-100">
                              {d.name}
                            </span>
                            <span className="font-mono text-[9.5px] text-slate-500 dark:text-slate-400">
                              {d.drugClass}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-300">
                            {d.role}
                          </div>
                          {d.keyConstraint && (
                            <div className="font-mono text-[10px] text-amber-800 dark:text-amber-300">
                              {d.keyConstraint}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
