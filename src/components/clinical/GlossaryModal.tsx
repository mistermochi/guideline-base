import { useEffect, useMemo, useRef, useState } from 'react';
import { BookMarked, Search, X } from 'lucide-react';
import { toneBadgeClass } from './SectionCard';
import type { ClinicalTone } from './types';

interface GlossaryModalProps {
  open: boolean;
  onClose: () => void;
}

type GlossaryTab = 'safety' | 'si-units' | 'abbreviations';

interface SafetyRuleItem {
  avoid: string;
  use: string;
  reason: string;
  tone: ClinicalTone;
}

interface SiConversionItem {
  analyte: string;
  hkUnit: string;
  refRange: string;
  usConversion: string;
  note: string;
}

interface AbbreviationItem {
  term: string;
  expansion: string;
  context: string;
}

const SAFETY_RULES: SafetyRuleItem[] = [
  {
    avoid: 'OD / QD',
    use: 'once daily',
    reason: 'OD collides with oculus dexter (right eye); QD can be misread as QID. Always write "once daily".',
    tone: 'red',
  },
  {
    avoid: 'QDS',
    use: 'QID',
    reason: 'Suite standardizes on BD (twice daily), TDS (three times daily), and QID (four times daily).',
    tone: 'amber',
  },
  {
    avoid: 'Bare U (e.g., 0.2 U/kg)',
    use: 'units (e.g., 0.2 units/kg)',
    reason: 'Bare "U" is easily misread as digit "0" or "4" (10× dosing error). Enzyme rates retain "U/L".',
    tone: 'red',
  },
  {
    avoid: 'Trailing .0 (e.g., 2.0 mcg, 1.0 mg)',
    use: 'Whole number (2 mcg, 1 mg)',
    reason: 'Trailing zeros create classic 10× overdose misreads when the decimal point is missed.',
    tone: 'red',
  },
  {
    avoid: 'µg',
    use: 'mcg',
    reason: 'Standardized microgram notation prevents glyph rendering errors and mg confusion.',
    tone: 'amber',
  },
  {
    avoid: 'ml / mM',
    use: 'mL / mmol/L',
    reason: 'Capital L prevents confusion with digit "1"; full SI unit mmol/L avoids lab-context ambiguity.',
    tone: 'sky',
  },
  {
    avoid: 'US Drug Names',
    use: 'paracetamol, adrenaline, salbutamol, co-trimoxazole',
    reason: 'Aligned to Hong Kong / UK Hospital Authority naming across all 28 guidelines.',
    tone: 'emerald',
  },
];

const SI_REFERENCE_RANGES: SiConversionItem[] = [
  {
    analyte: 'CRP / hsCRP',
    hkUnit: 'mg/L',
    refRange: '<5 mg/L (Boolean 2.0 ≤10 mg/L)',
    usConversion: 'mg/dL × 10 = mg/L',
    note: 'EULAR RA SDAI divides mg/L input by 10 internally.',
  },
  {
    analyte: 'Urine UPCR',
    hkUnit: 'mg/mmol',
    refRange: '<15 mg/mmol (LN biopsy ≥57 mg/mmol)',
    usConversion: 'mg/g ÷ 8.84 ≈ mg/mmol',
    note: '500 mg/g ≈ 57 mg/mmol (0.5 g/24h); 700 mg/g ≈ 79 mg/mmol.',
  },
  {
    analyte: 'Urine ACR',
    hkUnit: 'mg/mmol',
    refRange: 'HK A2: >2.5 (M) / >3.5 (F)',
    usConversion: 'mg/g ÷ 8.84 ≈ mg/mmol',
    note: '30 mg/g ≈ 3.4 mg/mmol; 300 mg/g ≈ 34 mg/mmol.',
  },
  {
    analyte: 'LDL-Cholesterol',
    hkUnit: 'mmol/L',
    refRange: 'CHD goal <1.8 · General <2.6',
    usConversion: 'mg/dL ÷ 38.67 = mmol/L',
    note: '160–189 mg/dL ≈ 4.1–4.9 mmol/L.',
  },
  {
    analyte: 'Triglycerides',
    hkUnit: 'mmol/L',
    refRange: 'Fast <1.7 · Non-fast <2.0',
    usConversion: 'mg/dL ÷ 88.57 = mmol/L',
    note: '150 mg/dL ≈ 1.7 mmol/L; 175 mg/dL ≈ 2.0 mmol/L.',
  },
  {
    analyte: 'ApoB / Lp(a)',
    hkUnit: 'g/L · nmol/L',
    refRange: 'ApoB ≥1.2 g/L · Lp(a) ≥125 nmol/L',
    usConversion: 'ApoB mg/dL ÷ 100 = g/L',
    note: 'Lp(a) reported directly in molar nmol/L.',
  },
  {
    analyte: 'Glucose',
    hkUnit: 'mmol/L',
    refRange: 'FPG 3.9–5.5 mmol/L',
    usConversion: 'mg/dL ÷ 18.02 = mmol/L',
    note: 'Emergency hyperglycaemia cutoff ≥25 mmol/L.',
  },
  {
    analyte: 'Calcium (adjusted)',
    hkUnit: 'mmol/L',
    refRange: '2.15–2.55 (HypoPT target ~2.0–2.2)',
    usConversion: 'mg/dL ÷ 4.0 = mmol/L',
    note: '24h urine Ca upper cutoff: >7.5 mmol/24h (M), >6.25 (F).',
  },
  {
    analyte: 'Serum Urate (SUA)',
    hkUnit: 'mmol/L',
    refRange: 'ULT target <0.36 mmol/L',
    usConversion: 'mg/dL × 0.0595 = mmol/L',
    note: 'Tophaceous gout target <0.30 mmol/L.',
  },
  {
    analyte: 'Haemoglobin (Hb)',
    hkUnit: 'g/dL',
    refRange: 'M 13–17 · F 11.5–15.5 (HK HA)',
    usConversion: 'g/L ÷ 10 = g/dL',
    note: 'HK Hospital Authority reports Hb in g/dL.',
  },
  {
    analyte: 'Platelets (Plt)',
    hkUnit: '×10⁹/L',
    refRange: '150–400 ×10⁹/L',
    usConversion: 'Same numerically as K/µL',
    note: 'Used in APRI and FIB-4 fibrosis calculators.',
  },
  {
    analyte: 'ALT / AST',
    hkUnit: 'U/L',
    refRange: 'HK ALT ULN: 35 (M) / 25 (F) · AST ULN: 40',
    usConversion: 'Standardized enzyme units',
    note: 'Sex-specific ALT ULN applies to HK CHB gating.',
  },
  {
    analyte: 'eGFR / CrCl',
    hkUnit: 'mL/min/1.73 m² · mL/min',
    refRange: 'Inline cutoffs omit repeated units',
    usConversion: 'eGFR ≠ Cockcroft-Gault CrCl',
    note: 'Use CrCl (mL/min) for DOAC dosing; eGFR for CKD staging.',
  },
];

const ABBREVIATIONS: AbbreviationItem[] = [
  { term: 'BD / TDS / QID', expansion: 'Twice / three times / four times daily', context: 'Standard oral dosing frequencies retained across the suite (OD/QD replaced with "once daily").' },
  { term: 'Abx', expansion: 'Antibiotic(s)', context: 'Antimicrobial prescribing matrices and stewardship rules.' },
  { term: 'BDR', expansion: 'Bronchodilator responsiveness', context: 'GINA asthma diagnostic spirometry criterion.' },
  { term: 'Cr / CrCl', expansion: 'Serum creatinine / Creatinine clearance', context: 'Cockcroft-Gault CrCl (mL/min) is distinct from eGFR (mL/min/1.73 m²).' },
  { term: 'GC', expansion: 'Glucocorticoid', context: 'Rheumatology / asthma steroid tapering and maintenance caps.' },
  { term: 'LN', expansion: 'Lupus nephritis', context: 'EULAR 2023/2025 SLE renal management.' },
  { term: 'PF', expansion: 'Pharmacy First (UK NHS)', context: 'NICE NG182 / sore throat / sinusitis / AOM eligibility notes.' },
  { term: 'SUA', expansion: 'Serum uric acid (urate)', context: 'HKSR gout treat-to-target threshold (<0.36 mmol/L).' },
  { term: 'Tx / Rx / Dx / Hx / Ix / Sx', expansion: 'Treatment / Prescription / Diagnosis / History / Investigation / Symptom', context: 'Compact clinical shorthand retained in dense overview strips.' },
  { term: 'Δ', expansion: 'Updated / changed since prior edition', context: 'Highlights revised recommendations inside edition badges and overview cards.' },
  { term: 'nT badge (e.g., 2T)', expansion: 'Number of interactive calculators / tools', context: 'Shown on hub cards and sidebar entries containing live decision tools.' },
  { term: 'COR / LoE', expansion: 'Class of Recommendation / Level of Evidence', context: 'ACC/AHA and ESC evidence grading notation.' },
  { term: 'ULN', expansion: 'Upper limit of normal', context: 'Lab-specific ceiling (note HK sex-specific ALT: 35 M / 25 F U/L).' },
];

export function GlossaryModal({ open, onClose }: GlossaryModalProps) {
  const [tab, setTab] = useState<GlossaryTab>('si-units');
  const [query, setQuery] = useState('');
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

  const tokens = useMemo(
    () => query.trim().toLowerCase().split(/\s+/).filter(Boolean),
    [query]
  );

  const filteredSafety = useMemo(
    () =>
      SAFETY_RULES.filter((r) => {
        if (!tokens.length) return true;
        const hay = `${r.avoid} ${r.use} ${r.reason}`.toLowerCase();
        return tokens.every((t) => hay.includes(t));
      }),
    [tokens]
  );

  const filteredUnits = useMemo(
    () =>
      SI_REFERENCE_RANGES.filter((u) => {
        if (!tokens.length) return true;
        const hay = `${u.analyte} ${u.hkUnit} ${u.refRange} ${u.usConversion} ${u.note}`.toLowerCase();
        return tokens.every((t) => hay.includes(t));
      }),
    [tokens]
  );

  const filteredAbbr = useMemo(
    () =>
      ABBREVIATIONS.filter((a) => {
        if (!tokens.length) return true;
        const hay = `${a.term} ${a.expansion} ${a.context}`.toLowerCase();
        return tokens.every((t) => hay.includes(t));
      }),
    [tokens]
  );

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="glossary-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] bg-white dark:bg-slate-900 rounded-md border border-slate-300 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <BookMarked className="w-3.5 h-3.5" />
              <span>HK / UK SI & Safety Standard</span>
            </div>
            <h3
              id="glossary-modal-title"
              className="text-sm font-bold text-ink-900 dark:text-white mt-0.5"
            >
              Abbreviations, Reference Ranges & Unit Conversions
            </h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="p-1 rounded text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-700 transition cursor-pointer"
            aria-label="Close glossary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs + Search */}
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white dark:bg-slate-900">
          <div className="flex flex-wrap items-center gap-1">
            {(
              [
                ['si-units', `HK SI Units (${filteredUnits.length})`],
                ['safety', `Safety Rules (${filteredSafety.length})`],
                ['abbreviations', `Abbreviations (${filteredAbbr.length})`],
              ] as Array<[GlossaryTab, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                onClick={() => setTab(id)}
                className={`px-2.5 py-1 rounded-xs text-[11px] font-semibold border transition cursor-pointer ${
                  tab === id
                    ? 'bg-ink-900 text-white border-ink-900 dark:bg-sky-600 dark:border-sky-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search CRP, UPCR, OD..."
              aria-label="Filter glossary"
              className="w-full pl-8 pr-3 py-1 text-xs rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-ink-700"
            />
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 text-xs">
          {tab === 'si-units' && (
            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-x-auto">
              <table className="w-full text-left border-collapse text-[11.5px] num">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800 text-[10px] font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                    <th className="px-3 py-2 font-bold">Analyte</th>
                    <th className="px-3 py-2 font-bold">HK Unit</th>
                    <th className="px-3 py-2 font-bold">Reference / Cutoff</th>
                    <th className="px-3 py-2 font-bold">US → SI Conversion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredUnits.map((u) => (
                    <tr key={u.analyte} className="align-top">
                      <td className="px-3 py-2 font-semibold text-ink-900 dark:text-white whitespace-nowrap">
                        {u.analyte}
                      </td>
                      <td className="px-3 py-2 font-mono font-bold text-sky-700 dark:text-sky-400 whitespace-nowrap">
                        {u.hkUnit}
                      </td>
                      <td className="px-3 py-2 text-slate-700 dark:text-slate-200">
                        <div>{u.refRange}</div>
                        <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {u.note}
                        </div>
                      </td>
                      <td className="px-3 py-2 font-mono text-[10.5px] text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {u.usConversion}
                      </td>
                    </tr>
                  ))}
                  {filteredUnits.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-3 py-6 text-center text-slate-500">
                        No matching analytes or conversions.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'safety' && (
            <div className="space-y-2.5">
              {filteredSafety.map((r) => (
                <article
                  key={r.avoid}
                  className="border border-slate-200 dark:border-slate-700 rounded-xs p-3 space-y-1.5 bg-slate-50/40 dark:bg-slate-800/30"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-xs border ${toneBadgeClass('red')}`}>
                      Avoid: {r.avoid}
                    </span>
                    <span className="text-slate-400">→</span>
                    <span className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-xs border ${toneBadgeClass(r.tone)}`}>
                      Use: {r.use}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-slate-700 dark:text-slate-300 leading-snug">
                    {r.reason}
                  </p>
                </article>
              ))}
              {filteredSafety.length === 0 && (
                <p className="py-6 text-center text-slate-500">No matching safety rules.</p>
              )}
            </div>
          )}

          {tab === 'abbreviations' && (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs">
              {filteredAbbr.map((a) => (
                <div key={a.term} className="px-3 py-2.5 grid sm:grid-cols-[150px_1fr] gap-1 sm:gap-3 items-baseline">
                  <div className="font-mono font-bold text-ink-900 dark:text-sky-300">
                    {a.term}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-100">
                      {a.expansion}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {a.context}
                    </div>
                  </div>
                </div>
              ))}
              {filteredAbbr.length === 0 && (
                <p className="py-6 text-center text-slate-500">No matching abbreviations.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
