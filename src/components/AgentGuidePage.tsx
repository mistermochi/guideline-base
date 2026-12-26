import { useMemo, useState, type ReactNode } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Bot,
  Check,
  Code2,
  Copy,
  Download,
  FileText,
  GitCompare,
} from 'lucide-react';
import agentsMarkdown from '../../AGENTS.md?raw';
import { SPECIALTY_ORDER } from '../guidelines/categories';
import type { GuidelineMeta } from './clinical';

interface AgentGuidePageProps {
  guidelines: GuidelineMeta[];
  onNavigate: (route: string, sectionId?: string) => void;
}

type MdBlock =
  | { type: 'h1' | 'h2' | 'h3'; text: string; id: string }
  | { type: 'hr' }
  | { type: 'blockquote'; lines: string[] }
  | { type: 'code'; lang: string; code: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'ul'; items: Array<{ text: string; checked?: boolean }> }
  | { type: 'ol'; items: string[] }
  | { type: 'p'; text: string };

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function parseMarkdown(md: string): MdBlock[] {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const blocks: MdBlock[] = [];
  let i = 0;

  const isTableSep = (line: string) =>
    /^\s*\|?(?:\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?\s*$/.test(line);

  const splitTableRow = (line: string) =>
    line
      .trim()
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((cell) => cell.trim());

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    const fence = trimmed.match(/^```(\w*)/);
    if (fence) {
      const lang = fence[1] || 'text';
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        buf.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push({ type: 'code', lang, code: buf.join('\n') });
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }

    // Headings
    const hMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const text = hMatch[2].trim();
      blocks.push({
        type: level === 1 ? 'h1' : level === 2 ? 'h2' : 'h3',
        text,
        id: slugifyHeading(text),
      });
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const qLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        qLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({ type: 'blockquote', lines: qLines });
      continue;
    }

    // GFM Table
    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      isTableSep(lines[i + 1])
    ) {
      const headers = splitTableRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Unordered / Checklist
    if (/^[-*]\s+/.test(trimmed)) {
      const items: Array<{ text: string; checked?: boolean }> = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const raw = lines[i].trim().replace(/^[-*]\s+/, '');
        const checkMatch = raw.match(/^\[([ xX])\]\s+(.*)$/);
        if (checkMatch) {
          items.push({
            checked: checkMatch[1].toLowerCase() === 'x',
            text: checkMatch[2],
          });
        } else {
          items.push({ text: raw });
        }
        i++;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Paragraph (join consecutive plain lines)
    const pLines: string[] = [trimmed];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,3}\s|```|---+$|>|[-*]\s|\d+\.\s)/.test(lines[i].trim())
    ) {
      pLines.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: 'p', text: pLines.join(' ') });
  }

  return blocks;
}

function renderInline(text: string): ReactNode[] {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean);
  return tokens.map((tok, idx) => {
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
      return (
        <code
          key={idx}
          className="font-mono text-[11px] px-1 py-px rounded-xs bg-slate-100 dark:bg-slate-800 text-ink-900 dark:text-sky-300 border border-slate-200 dark:border-slate-700"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
          {renderInline(tok.slice(2, -2))}
        </strong>
      );
    }
    if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
      return (
        <em key={idx} className="italic text-slate-700 dark:text-slate-300">
          {renderInline(tok.slice(1, -1))}
        </em>
      );
    }
    return <span key={idx}>{tok}</span>;
  });
}

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="border border-slate-300 dark:border-slate-700 rounded-xs overflow-hidden bg-slate-950 text-slate-100 print-keep">
      <div className="px-3 py-1.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2 text-[10px] font-mono">
        <span className="uppercase tracking-wider text-slate-400">{lang}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="no-print inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs border border-slate-700 hover:bg-slate-800 text-slate-300 hover:text-white transition cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-[11px] font-mono leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function AgentGuidePage({ guidelines, onNavigate }: AgentGuidePageProps) {
  const [viewMode, setViewMode] = useState<'formatted' | 'raw'>('formatted');
  const [copiedAll, setCopiedAll] = useState(false);

  const blocks = useMemo(() => parseMarkdown(agentsMarkdown), []);
  const sectionHeadings = useMemo(
    () => blocks.filter((b): b is { type: 'h2'; text: string; id: string } => b.type === 'h2'),
    [blocks]
  );

  const stats = useMemo(() => {
    const reviewDue = guidelines.filter((g) => g.provenance?.status === 'review-due');
    const updated = guidelines.filter((g) => g.provenance?.status === 'updated');
    const superseded = guidelines.filter((g) => g.provenance?.status === 'superseded');
    const conflictCount = guidelines.reduce(
      (sum, g) => sum + (g.provenance?.jurisdictionConflicts.length ?? 0),
      0
    );
    const conflictingGuidelines = guidelines.filter(
      (g) => (g.provenance?.jurisdictionConflicts.length ?? 0) > 0
    );
    return {
      total: guidelines.length,
      specialties: SPECIALTY_ORDER.length,
      reviewDue,
      updatedCount: updated.length,
      supersededCount: superseded.length,
      conflictCount,
      conflictingGuidelines,
    };
  }, [guidelines]);

  const handleCopyAll = () => {
    navigator.clipboard?.writeText(agentsMarkdown).catch(() => {});
    setCopiedAll(true);
    window.setTimeout(() => setCopiedAll(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([agentsMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'AGENTS.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(`agent-doc-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-5">
      {/* Prominent Agent-Facing Notice Banner */}
      <section
        role="note"
        aria-label="Canonical AGENTS.md source notice"
        className="bg-amber-50/80 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 rounded-md px-4 py-3.5 space-y-2.5"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertTriangle className="w-4 h-4 text-amber-800 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <div className="font-bold text-amber-950 dark:text-amber-200 flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5 shrink-0" />
                <span>Agent-Facing Notice: Single Source of Truth</span>
              </div>
              <p className="text-amber-900/90 dark:text-amber-100/90 leading-relaxed">
                This page is rendered live from the raw repository file{' '}
                <code className="font-mono font-bold px-1 py-px rounded-xs bg-white/80 dark:bg-slate-900 border border-amber-300 dark:border-amber-700">
                  AGENTS.md
                </code>
                . When updating workflows, clinical safety standards, or conflict rules,{' '}
                <strong>read and edit root <code>AGENTS.md</code> directly</strong>—never create duplicate instruction copies inside UI components.
              </p>
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyAll}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xs bg-ink-900 hover:bg-ink-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-[11px] font-semibold transition cursor-pointer"
            >
              {copiedAll ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
              {copiedAll ? 'Copied' : 'Copy Raw'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xs border border-amber-400 dark:border-amber-700 bg-white dark:bg-slate-900 hover:bg-amber-100/60 dark:hover:bg-slate-800 text-amber-950 dark:text-amber-200 text-[11px] font-semibold transition cursor-pointer"
            >
              <Download className="w-3 h-3" />
              AGENTS.md
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'raw'}
              onClick={() => setViewMode((m) => (m === 'formatted' ? 'raw' : 'formatted'))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-semibold transition cursor-pointer"
            >
              {viewMode === 'formatted' ? <Code2 className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
              {viewMode === 'formatted' ? 'Raw MD' : 'Formatted'}
            </button>
          </div>
        </div>
      </section>

      {/* Live Suite Snapshot Strip (Dynamic — Never Duplicated in AGENTS.md) */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-wrap items-center justify-between gap-2">
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Live Repository Snapshot (Auto-Derived)
          </div>
          <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
            {stats.total} guidelines · {stats.specialties} specialties · {stats.updatedCount} updated · {stats.reviewDue.length} review-due · {stats.supersededCount} superseded
          </div>
        </div>
        {(stats.reviewDue.length > 0 || stats.conflictingGuidelines.length > 0) && (
          <div className="px-4 py-3 grid md:grid-cols-2 gap-3 text-[11.5px]">
            {stats.reviewDue.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                  <AlertCircle className="w-3 h-3" />
                  <span>Review-Due Queue ({stats.reviewDue.length})</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {stats.reviewDue.map((g) => (
                    <button
                      key={g.slug}
                      type="button"
                      onClick={() => onNavigate(g.slug)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-950/60 font-medium transition cursor-pointer"
                    >
                      <span>{g.shortTitle}</span>
                      <span className="font-mono text-[9.5px] opacity-75">
                        {g.provenance?.lastUpdatedDate}
                      </span>
                      <ArrowRight className="w-2.5 h-2.5" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {stats.conflictingGuidelines.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-sky-800 dark:text-sky-400">
                  <GitCompare className="w-3 h-3" />
                  <span>Logged Overlaps / Diffs ({stats.conflictCount})</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {stats.conflictingGuidelines.map((g) => (
                    <button
                      key={g.slug}
                      type="button"
                      onClick={() => onNavigate(g.slug)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 text-sky-900 dark:text-sky-200 hover:bg-sky-100 dark:hover:bg-sky-950/60 font-medium transition cursor-pointer"
                    >
                      <span>{g.shortTitle}</span>
                      <span className="font-mono text-[9.5px] opacity-75">
                        ({g.provenance?.jurisdictionConflicts.length})
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Quick Section Jump Strip (Formatted Mode) */}
      {viewMode === 'formatted' && sectionHeadings.length > 0 && (
        <div className="no-print flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[9.5px] uppercase tracking-wider text-slate-400 mr-1">
            Jump:
          </span>
          {sectionHeadings.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => scrollToHeading(h.id)}
              className="px-2 py-1 rounded-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-ink-700 dark:hover:border-sky-500 text-[11px] font-medium text-slate-700 dark:text-slate-200 transition cursor-pointer"
            >
              {h.text}
            </button>
          ))}
        </div>
      )}

      {/* Raw Markdown Mode vs. Safe Formatted React View */}
      {viewMode === 'raw' ? (
        <section className="bg-slate-950 text-slate-100 border border-slate-800 rounded-md overflow-hidden">
          <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-400">
            <span>AGENTS.md (raw · {agentsMarkdown.split('\n').length} lines)</span>
            <span>Read-only preview</span>
          </div>
          <pre className="p-4 overflow-x-auto text-[11.5px] font-mono leading-relaxed whitespace-pre">
            {agentsMarkdown}
          </pre>
        </section>
      ) : (
        <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-5 sm:p-7 space-y-4 text-[12.5px] leading-relaxed text-slate-700 dark:text-slate-200">
          {blocks.map((block, idx) => {
            switch (block.type) {
              case 'h1':
                return (
                  <h1
                    key={idx}
                    id={`agent-doc-${block.id}`}
                    className="text-xl sm:text-2xl font-bold tracking-tight text-ink-900 dark:text-white leading-tight pb-2 border-b border-slate-200 dark:border-slate-800"
                  >
                    {block.text}
                  </h1>
                );
              case 'h2':
                return (
                  <h2
                    key={idx}
                    id={`agent-doc-${block.id}`}
                    className="text-base sm:text-[17px] font-bold text-ink-900 dark:text-white pt-4 pb-1 border-b border-slate-100 dark:border-slate-800 scroll-mt-16"
                  >
                    {block.text}
                  </h2>
                );
              case 'h3':
                return (
                  <h3
                    key={idx}
                    id={`agent-doc-${block.id}`}
                    className="text-[13px] font-bold text-ink-800 dark:text-sky-300 pt-2"
                  >
                    {block.text}
                  </h3>
                );
              case 'hr':
                return (
                  <hr
                    key={idx}
                    className="border-slate-200 dark:border-slate-800 my-2"
                  />
                );
              case 'blockquote':
                return (
                  <blockquote
                    key={idx}
                    className="border-l-4 border-ink-900 dark:border-sky-500 bg-ink-50/70 dark:bg-sky-950/30 px-4 py-2.5 rounded-r-xs text-[12px] text-slate-700 dark:text-slate-200 space-y-1 print-keep"
                  >
                    {block.lines.map((l, j) => (
                      <p key={j}>{renderInline(l)}</p>
                    ))}
                  </blockquote>
                );
              case 'code':
                return <CodeBlock key={idx} lang={block.lang} code={block.code} />;
              case 'table':
                return (
                  <div
                    key={idx}
                    className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xs"
                  >
                    <table className="w-full text-left border-collapse text-[11.5px] num">
                      <thead>
                        <tr className="bg-slate-100 dark:bg-slate-800 text-[10px] font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                          {block.headers.map((h, hi) => (
                            <th key={hi} className="px-3 py-2 font-bold">
                              {renderInline(h)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {block.rows.map((row, ri) => (
                          <tr key={ri} className="align-top print-keep">
                            {row.map((cell, ci) => (
                              <td key={ci} className="px-3 py-2 leading-snug">
                                {renderInline(cell)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              case 'ul':
                return (
                  <ul key={idx} className="space-y-1.5 pl-1">
                    {block.items.map((item, ii) => (
                      <li key={ii} className="flex items-start gap-2">
                        {typeof item.checked === 'boolean' ? (
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 w-3.5 h-3.5 rounded-xs border shrink-0 flex items-center justify-center ${
                              item.checked
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'border-slate-400 dark:border-slate-600 bg-white dark:bg-slate-900'
                            }`}
                          >
                            {item.checked && <Check className="w-2.5 h-2.5" />}
                          </span>
                        ) : (
                          <span
                            aria-hidden="true"
                            className="mt-2 w-1.5 h-1.5 rounded-full bg-ink-700 dark:bg-sky-400 shrink-0"
                          />
                        )}
                        <span className="min-w-0 flex-1">{renderInline(item.text)}</span>
                      </li>
                    ))}
                  </ul>
                );
              case 'ol':
                return (
                  <ol key={idx} className="list-decimal list-inside space-y-1.5 pl-1">
                    {block.items.map((item, ii) => (
                      <li key={ii} className="leading-snug">
                        {renderInline(item)}
                      </li>
                    ))}
                  </ol>
                );
              case 'p':
              default:
                return <p key={idx}>{renderInline(block.text)}</p>;
            }
          })}
        </article>
      )}
    </div>
  );
}
