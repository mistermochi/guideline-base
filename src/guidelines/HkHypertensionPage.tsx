import { useState } from 'react';
import {
  AlgorithmFlowchart,
  EvidencePill,
  ReferralTriage,
  SectionCard,
  SpectrumBar,
  TopicOverview,
} from '../components/clinical';
import type { AlgoBranch, CoreParameter } from '../components/clinical';

type DrugFilter = 'all' | 'firstLine' | 'dmCkd' | 'cadHf' | 'elderly' | 'preg';
type CellLevel = 'pref' | 'opt' | 'contra';

interface DrugRow {
  name: string;
  ex: string;
  firstLine: CellLevel;
  dmCkd: CellLevel;
  cadHf: CellLevel;
  elderly: CellLevel;
  preg: CellLevel;
  monitor: string;
  contra: string;
}

const CORE_PARAMS: CoreParameter[] = [
  { label: 'Uncomplicated HTN', value: '<140/90', sublabel: 'aim ≤130/80 if tol. [Gr A]', tone: 'ink' },
  { label: 'DM / CKD Target', value: '<130/80', sublabel: 'albuminuria / proteinuria [Gr A]', tone: 'emerald' },
  { label: 'Clinic / HBPM Dx', value: '≥140/90 · ≥135/85', sublabel: '24h ABPM ≥130/80 [M2]', tone: 'amber' },
  { label: 'CAD Caution Floor', value: 'DBP ≥60', sublabel: 'esp. DM or age >60y', tone: 'sky' },
  { label: 'Salt Target', value: '<5 g/d', sublabel: '~2 g Na⁺ (~1 tsp) [Gr A]', tone: 'emerald' },
  { label: 'BMI (Chinese)', value: '<23.0 kg/m²', sublabel: 'waist <90M / <80F cm [M2]', tone: 'ink' },
];

const LIFESTYLE_BARS = [
  { label: 'Weight Reduction', target: 'Per 10 kg loss (BMI <23)', min: 5, max: 20, txt: '5–20 mmHg' },
  { label: 'DASH Eating Plan', target: '≥5 veg/fruit, low sat. fat', min: 8, max: 14, txt: '8–14 mmHg' },
  { label: 'Aerobic Exercise', target: '≥30 min/d (≥150 min/wk)', min: 4, max: 9, txt: '4–9 mmHg' },
  { label: 'Dietary Salt Restriction', target: '<5 g salt/day (~1 tsp)', min: 2, max: 8, txt: '2–8 mmHg' },
  { label: 'Alcohol Moderation', target: '<2M / <1F std drink (or abstain)', min: 2, max: 4, txt: '2–4 mmHg' },
];

const DRUG_CLASSES: DrugRow[] = [
  {
    name: 'ACE Inhibitor (ACEi)',
    ex: 'Lisinopril, Perindopril, Enalapril',
    firstLine: 'pref',
    dmCkd: 'pref',
    cadHf: 'pref',
    elderly: 'opt',
    preg: 'contra',
    monitor: 'Cr & K⁺ 1–2 wks post-start/Δ. Dry cough (~10%), angioedema.',
    contra: 'Pregnancy, bilateral RAS, hyperkalaemia, angioedema.',
  },
  {
    name: 'ARB',
    ex: 'Losartan, Valsartan, Telmisartan',
    firstLine: 'pref',
    dmCkd: 'pref',
    cadHf: 'pref',
    elderly: 'opt',
    preg: 'contra',
    monitor: 'Cr & K⁺ 1–2 wks post-start/Δ. Minimal cough (ACEi alt).',
    contra: 'Pregnancy, bilateral RAS, hyperkalaemia. Never + ACEi.',
  },
  {
    name: 'DHP-CCB',
    ex: 'Amlodipine, Nifedipine LA, Felodipine',
    firstLine: 'pref',
    dmCkd: 'opt',
    cadHf: 'opt',
    elderly: 'pref',
    preg: 'opt',
    monitor: 'Ankle oedema, flushing, headache. Strong in elderly/ISH.',
    contra: 'Avoid short-acting nifedipine (reflex tachycardia / ischaemia).',
  },
  {
    name: 'Thiazide / Thiazide-like',
    ex: 'Indapamide, Hydrochlorothiazide',
    firstLine: 'pref',
    dmCkd: 'opt',
    cadHf: 'opt',
    elderly: 'pref',
    preg: 'contra',
    monitor: 'Na⁺, K⁺, uric acid, glucose, lipids. Low-dose preferred.',
    contra: 'Gout (strong caution), severe ↓K⁺/↓Na⁺, eGFR <30 (use loop).',
  },
  {
    name: 'Beta-Blocker (BB)',
    ex: 'Bisoprolol, Metoprolol, Atenolol',
    firstLine: 'opt',
    dmCkd: 'opt',
    cadHf: 'pref',
    elderly: 'opt',
    preg: 'opt',
    monitor: 'HR, fatigue, cold extremities, masks hypo symptoms in DM.',
    contra: 'Asthma / bronchospasm, 2nd–3rd° AV block, severe bradycardia.',
  },
  {
    name: 'MRA (4th-Line / HFrEF)',
    ex: 'Spironolactone',
    firstLine: 'opt',
    dmCkd: 'opt',
    cadHf: 'pref',
    elderly: 'opt',
    preg: 'contra',
    monitor: 'K⁺ & Cr closely (esp. with ACEi/ARB). Gynaecomastia.',
    contra: 'K⁺ >5 mmol/L, eGFR <30, pregnancy, Addison disease.',
  },
  {
    name: 'Alpha-Blocker (Add-on)',
    ex: 'Prazosin, Terazosin, Doxazosin',
    firstLine: 'opt',
    dmCkd: 'opt',
    cadHf: 'contra',
    elderly: 'contra',
    preg: 'opt',
    monitor: 'First-dose postural hypotension (give at bedtime). Helpful in BPH.',
    contra: 'Not 1st-line; avoid in heart failure & orthostatic hypotension.',
  },
  {
    name: 'Pregnancy-Safe Agents',
    ex: 'Labetalol, Methyldopa, Nifedipine LA',
    firstLine: 'opt',
    dmCkd: 'opt',
    cadHf: 'opt',
    elderly: 'opt',
    preg: 'pref',
    monitor: 'LFTs / sedation (methyldopa); HR/bronchospasm (labetalol).',
    contra: 'Switch off ACEi/ARB/thiazide prior to conception or ASAP.',
  },
];

const COMBO_LABELS = ['ACEi', 'ARB', 'DHP-CCB', 'Thiazide', 'Beta-Bl'];
const COMBO_MATRIX: Array<Array<{ status: 'self' | 'pref' | 'useful' | 'caution' | 'avoid'; label: string }>> = [
  [
    { status: 'self', label: '—' },
    { status: 'avoid', label: '✕ Avoid (AKI/K⁺)' },
    { status: 'pref', label: '✓✓ Pref' },
    { status: 'pref', label: '✓✓ Pref' },
    { status: 'useful', label: '✓ CAD/HF' },
  ],
  [
    { status: 'avoid', label: '✕ Avoid (AKI/K⁺)' },
    { status: 'self', label: '—' },
    { status: 'pref', label: '✓✓ Pref' },
    { status: 'pref', label: '✓✓ Pref' },
    { status: 'useful', label: '✓ CAD/HF' },
  ],
  [
    { status: 'pref', label: '✓✓ Pref' },
    { status: 'pref', label: '✓✓ Pref' },
    { status: 'self', label: '—' },
    { status: 'pref', label: '✓✓ Pref' },
    { status: 'useful', label: '✓ Angina*' },
  ],
  [
    { status: 'pref', label: '✓✓ Pref' },
    { status: 'pref', label: '✓✓ Pref' },
    { status: 'pref', label: '✓✓ Pref' },
    { status: 'self', label: '—' },
    { status: 'caution', label: '! DM risk' },
  ],
  [
    { status: 'useful', label: '✓ CAD/HF' },
    { status: 'useful', label: '✓ CAD/HF' },
    { status: 'useful', label: '✓ Angina*' },
    { status: 'caution', label: '! DM risk' },
    { status: 'self', label: '—' },
  ],
];

const ALGO_BRANCHES: AlgoBranch[] = [
  {
    id: 'grade1',
    stepTag: 'GRADE 1 · 140–159 / 90–99',
    title: 'Lifestyle First vs Early Drug Rx',
    subtitle: 'Stratify by CV risk & HMOD',
    tone: 'amber',
    body: (
      <div className="space-y-1.5 text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
        <p><strong>Low–Moderate CV risk (no HMOD / DM / CKD):</strong> Trial intensive lifestyle modification (DASH, salt &lt;5 g/d, exercise, weight loss) for <strong>3–6 mo</strong>; start drug if BP remains ≥140/90.</p>
        <p><strong>High CV risk, DM, CKD, CVD, or HMOD:</strong> Start 1st-line monotherapy (or low-dose dual SPC) <strong>immediately</strong> with lifestyle measures.</p>
      </div>
    ),
    footer: 'Reassess in 4 weeks post-initiation [M7]',
  },
  {
    id: 'grade23',
    stepTag: 'GRADE 2–3 · ≥160 / 100',
    title: 'Immediate Dual Therapy',
    subtitle: 'Start promptly alongside lifestyle',
    tone: 'sky',
    highlight: true,
    body: (
      <div className="space-y-1.5 text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
        <p><strong>Single-pill combination preferred</strong> to boost adherence: ACEi/ARB + DHP-CCB or ACEi/ARB + Thiazide-like diuretic (e.g., indapamide).</p>
        <p><strong>Uptitrate to full dual → triple therapy</strong> (ACEi/ARB + CCB + Thiazide-like) at 4-week intervals until BP target achieved.</p>
      </div>
    ),
    footer: 'Never combine ACEi + ARB (AKI / ↑K⁺)',
  },
  {
    id: 'resistant',
    stepTag: 'UNCONTROLLED ON 3 DRUGS',
    title: 'Resistant HTN Pathway',
    subtitle: 'Exclude pseudoresistance first',
    tone: 'red',
    body: (
      <div className="space-y-1.5 text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
        <p><strong>Confirm adherence, cuff size &amp; HBPM/ABPM</strong>; screen secondary causes (PA, RAS, OSA, drugs/NSAIDs, alcohol, herbs).</p>
        <p><strong>4th-line:</strong> Add <strong>Spironolactone 25 mg once daily</strong> (if K⁺ ≤4.5 &amp; eGFR ≥30); alternatives: β-blocker or α-blocker (e.g., doxazosin).</p>
      </div>
    ),
    footer: 'SOPD referral if still uncontrolled [Ch. 8.5]',
  },
];

function StatusDot({ level }: { level: CellLevel }) {
  if (level === 'pref') {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-600 dark:bg-emerald-500" />
        Pref
      </span>
    );
  }
  if (level === 'contra') {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-red-700 dark:text-red-400">
        <span className="h-2.5 w-2.5 rounded-full bg-red-600 dark:bg-red-500" />
        Avoid
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-slate-500 dark:text-slate-400">
      <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-600" />
      Opt
    </span>
  );
}

export function HkHypertensionPage() {
  const [drugFilter, setDrugFilter] = useState<DrugFilter>('all');

  const visibleDrugs = DRUG_CLASSES.filter((row) => {
    if (drugFilter === 'all') return true;
    return row[drugFilter] === 'pref';
  });

  return (
    <div className="space-y-5 sm:space-y-8">
      <TopicOverview
        sourceLine="Hong Kong Reference Framework for Hypertension Care · Revised Ed. 2021 · Health Bureau, HKSAR"
        title="Adult Hypertension"
        audienceTag="Primary Care Clinicians"
        tableHeading="HK RF 2021 Rev."
        parameters={CORE_PARAMS}
        bottomLine={[
          {
            tag: 'DIAGNOSIS',
            tone: 'sky',
            content: (
              <>
                Confirm elevated clinic BP (<strong>≥140/90 mmHg</strong>) with standardized <strong>HBPM (≥135/85)</strong> or 24h ABPM (≥130/80) to exclude white-coat HTN before lifelong therapy.
              </>
            ),
          },
          {
            tag: 'TARGETS',
            tone: 'emerald',
            content: (
              <>
                Aim <strong>&lt;140/90 mmHg</strong> in uncomplicated HTN (≤130/80 if tolerated) and <strong>&lt;130/80 mmHg</strong> in DM, CKD, or albuminuria. Watch standing BP in elderly/DM.
              </>
            ),
          },
          {
            tag: 'LIFESTYLE',
            tone: 'amber',
            content: (
              <>
                Combine <strong>DASH + salt &lt;5 g/d + weight loss + aerobic exercise</strong> — additive SBP drop of ~10–15 mmHg matches single-drug therapy.
              </>
            ),
          },
          {
            tag: 'URGENT A&E',
            tone: 'red',
            content: (
              <>
                Persistent <strong>BP &gt;220/120 mmHg</strong>, acute HMOD (stroke, ACS, LVF, dissection), accelerated HTN (DBP &gt;130 + retinopathy), or pregnancy ≥160/110.
              </>
            ),
          },
        ]}
      />

      {/* SECTION 1: BP DIAGNOSTIC SPECTRUM */}
      <SectionCard
        id="bp-spectrum"
        tag="Fig 1"
        title="Blood Pressure Classification &amp; Out-of-Office Diagnostic Cutoffs (M2)"
        headerRight={<EvidencePill label="Gr A / M2" tone="sky" />}
      >
        <div className="space-y-4">
          <SpectrumBar
            label="Clinic Seated BP"
            sublabel="SBP / DBP mmHg"
            segments={[
              { label: 'Optimal <120/80', widthPct: 24, tone: 'emerald' },
              { label: 'Normal / High-Normal 120–139 / 80–89', widthPct: 26, tone: 'sky', borderLeft: 'white' },
              { label: 'Grade 1: 140–159 / 90–99', widthPct: 20, tone: 'amber', borderLeft: 'white' },
              { label: 'Grade 2: 160–179 / 100–109', widthPct: 16, tone: 'orange', borderLeft: 'white' },
              { label: 'Grade 3 ≥180/110', widthPct: 14, tone: 'red', borderLeft: 'white' },
            ]}
            ticks={[
              { label: '120/80', leftPct: 24, align: 'center' },
              { label: '140/90 Dx', leftPct: 50, align: 'center', tone: 'amber', bold: true },
              { label: '160/100', leftPct: 70, align: 'center', tone: 'orange' },
              { label: '180/110', leftPct: 86, align: 'center', tone: 'red', bold: true },
            ]}
          />

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
            {[
              { method: 'Clinic (2+ visits)', cutoff: '≥140 / 90', note: 'Avg last 2 of 3 readings' },
              { method: 'HBPM (7-day avg)', cutoff: '≥135 / 85', note: 'Discard Day 1' },
              { method: 'ABPM Daytime', cutoff: '≥135 / 85', note: 'Awake hours' },
              { method: 'ABPM 24-hour', cutoff: '≥130 / 80', note: 'Gold standard' },
              { method: 'ABPM Night-time', cutoff: '≥120 / 70', note: 'Asleep (non-dipper)' },
            ].map((item) => (
              <div
                key={item.method}
                className="rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-2.5 text-center"
              >
                <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {item.method}
                </div>
                <div className="num font-mono text-sm font-bold text-ink-900 dark:text-sky-300 mt-0.5">
                  {item.cutoff}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{item.note}</div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            *Single-reading confirmation insufficient unless ≥180/110 with acute HMOD or high CV risk. Rule out white-coat HTN (high clinic, normal HBPM) and masked HTN (normal clinic, high HBPM).
          </p>
        </div>
      </SectionCard>

      {/* SECTION 2: TARGET ZONES & LIFESTYLE SBP IMPACT */}
      <div id="targets-lifestyle" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard
          tag="Fig 2A"
          title="BP Treatment Target Zones (M7)"
          headerRight={<span className="font-mono text-[10px] text-slate-500">Seated clinic mmHg</span>}
        >
          <div className="space-y-3">
            {[
              { label: 'Uncomplicated HTN', note: '<140/90 (≤130/80 tol.)', leftPct: 20, widthPct: 40, barText: '≤130 – <140', tone: 'bg-sky-600' },
              { label: 'Diabetes or CKD / Albuminuria', note: '<130/80 [Gr A]', leftPct: 12, widthPct: 28, barText: '<130/80', tone: 'bg-emerald-600' },
              { label: 'CAD (+ DM or Age >60y)', note: 'Titrate slow · DBP ≥60', leftPct: 20, widthPct: 38, barText: '120–139 (safe window)', tone: 'bg-amber-500' },
              { label: 'Frail / Older Adults (≥80y)', note: 'Individualize (avoid falls)', leftPct: 40, widthPct: 38, barText: '130–149 (check standing BP)', tone: 'bg-slate-600' },
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex items-center justify-between text-[11px] gap-2">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{row.label}</span>
                  <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">{row.note}</span>
                </div>
                <div className="relative h-6 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden">
                  <div
                    className={`absolute top-0 bottom-0 ${row.tone} flex items-center justify-center text-[10px] font-mono font-bold text-white px-1.5 whitespace-nowrap`}
                    style={{ left: `${row.leftPct}%`, width: `${row.widthPct}%` }}
                  >
                    {row.barText}
                  </div>
                </div>
              </div>
            ))}
            <div className="flex justify-between font-mono text-[10px] text-slate-400 pt-1 px-0.5">
              <span>110</span><span>120</span><span>130</span><span>140</span><span>150</span><span>160</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded p-2">
              Always check <strong>standing BP (1–3 min)</strong> in elderly, diabetic, or symptomatic patients to detect postural hypotension before uptitrating.
            </p>
          </div>
        </SectionCard>

        <SectionCard
          tag="Fig 2B"
          title="Lifestyle SBP Reduction Impact (M5–M6)"
          headerRight={<EvidencePill label="Grade A" tone="emerald" />}
        >
          <div className="space-y-3">
            {LIFESTYLE_BARS.map((item) => {
              const leftPct = (item.min / 22) * 100;
              const widthPct = ((item.max - item.min) / 22) * 100;
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {item.label}{' '}
                      <span className="font-normal text-slate-500 dark:text-slate-400">· {item.target}</span>
                    </span>
                    <span className="num font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                      −{item.txt}
                    </span>
                  </div>
                  <div className="relative h-5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div
                      className="absolute top-0 bottom-0 bg-emerald-600/85 dark:bg-emerald-500/85 rounded-sm"
                      style={{ left: `${leftPct}%`, width: `${Math.max(widthPct, 6)}%` }}
                    />
                  </div>
                </div>
              );
            })}
            <div className="flex justify-between font-mono text-[10px] text-slate-400 pt-1 px-0.5">
              <span>0 mmHg</span><span>5</span><span>10</span><span>15</span><span>20 mmHg ↓</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 rounded p-2">
              <strong>Additive Effect:</strong> Combining DASH + salt &lt;5 g/d + weight loss + exercise enhances antihypertensive efficacy and can match monotherapy (~10–15 mmHg ↓). Quit smoking immediately for overall CV risk reduction.
            </p>
          </div>
        </SectionCard>
      </div>

      {/* SECTION 3: TREATMENT ALGORITHM */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 3"
        title="Stepwise Management &amp; Titration Algorithm (M7)"
        rootEyebrow="Confirmed Hypertension (Clinic ≥140/90 &amp; HBPM ≥135/85 or ABPM ≥130/80)"
        rootTitle="Assess global CV risk, screen HMOD (RFT, uACR, ECG, glucose, lipids, fundoscopy) &amp; check secondary clues"
        urgentCallout={
          <>
            <strong className="font-mono uppercase text-[9.5px] mr-1">Urgent A&amp;E:</strong>
            BP &gt;220/120, DBP &gt;130 + retinopathy, acute stroke/ACS/LVF/dissection, or pregnancy ≥160/110
          </>
        }
        branches={ALGO_BRANCHES}
        tabs={[
          { id: 'all', label: 'All Paths' },
          { id: 'grade1', label: 'Grade 1' },
          { id: 'grade23', label: 'Grade 2–3' },
          { id: 'resistant', label: 'Resistant' },
        ]}
        bottomContent={
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xs px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-700 dark:text-slate-300">
            <span>
              <strong>Monitoring Post-Start/Δ:</strong> Review in <strong>4 weeks</strong> for BP &amp; adherence; recheck Cr/eGFR &amp; K⁺ in <strong>1–2 weeks</strong> after ACEi, ARB, diuretic, or MRA changes.
            </span>
            <span className="font-mono text-[10px] font-semibold text-ink-900 dark:text-sky-300">
              Goal: Achieve control within 3 months
            </span>
          </div>
        }
      />

      {/* SECTION 4: DRUG CLASS DOT-MATRIX */}
      <SectionCard
        id="drug-matrix"
        tag="Fig 4"
        title="Antihypertensive Drug Class Selection Dot-Matrix (M7)"
        bodyClassName="p-0"
        headerRight={
          <div className="flex flex-wrap items-center gap-1">
            {(
              [
                ['all', 'All (8)'],
                ['firstLine', '1st-Line'],
                ['dmCkd', 'DM / CKD'],
                ['cadHf', 'CAD / HF'],
                ['elderly', 'Elderly'],
                ['preg', 'Pregnancy'],
              ] as Array<[DrugFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setDrugFilter(key)}
                className={`px-2 py-0.5 text-[10px] font-semibold rounded border transition-colors ${
                  drugFilter === key
                    ? 'bg-ink-900 text-white border-ink-900 dark:bg-sky-600 dark:border-sky-600'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        }
      >
        {/* Mobile flattened cards */}
        <div className="md:hidden print:hidden space-y-2.5 num">
          {visibleDrugs.map((row) => (
            <div
              key={row.name}
              className="p-3 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/30 space-y-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-xs text-slate-900 dark:text-slate-100 leading-snug">{row.name}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">{row.ex}</div>
                </div>
                <div className="shrink-0">
                  <EvidencePill
                    label={row.firstLine === 'pref' ? '1st-Line' : 'Compelling / Add-on'}
                    tone={row.firstLine === 'pref' ? 'emerald' : 'slate'}
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-2.5 py-1.5 rounded-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[10px] font-mono text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1"><StatusDot level={row.dmCkd} />DM/CKD</span>
                <span className="inline-flex items-center gap-1"><StatusDot level={row.cadHf} />CAD/HF</span>
                <span className="inline-flex items-center gap-1"><StatusDot level={row.elderly} />Elderly</span>
                <span className="inline-flex items-center gap-1"><StatusDot level={row.preg} />Preg</span>
              </div>
              <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
                <strong className="text-slate-900 dark:text-slate-100">Monitor / ADR:</strong> {row.monitor}
              </p>
              <p className="text-[10.5px] text-red-700 dark:text-red-400 leading-snug">
                <strong>Avoid:</strong> {row.contra}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop & print table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-[11px] min-w-[780px]">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="py-2 px-3 font-semibold">Drug Class / Examples</th>
                <th className="py-2 px-2 font-semibold text-center">1st-Line</th>
                <th className="py-2 px-2 font-semibold text-center">DM / CKD</th>
                <th className="py-2 px-2 font-semibold text-center">CAD / HF</th>
                <th className="py-2 px-2 font-semibold text-center">Elderly</th>
                <th className="py-2 px-2 font-semibold text-center">Pregnancy</th>
                <th className="py-2 px-3 font-semibold">Monitoring &amp; Cautions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {visibleDrugs.map((row) => (
                <tr key={row.name} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-3 align-top">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">{row.name}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">{row.ex}</div>
                  </td>
                  <td className="py-2.5 px-2 text-center align-top"><StatusDot level={row.firstLine} /></td>
                  <td className="py-2.5 px-2 text-center align-top"><StatusDot level={row.dmCkd} /></td>
                  <td className="py-2.5 px-2 text-center align-top"><StatusDot level={row.cadHf} /></td>
                  <td className="py-2.5 px-2 text-center align-top"><StatusDot level={row.elderly} /></td>
                  <td className="py-2.5 px-2 text-center align-top"><StatusDot level={row.preg} /></td>
                  <td className="py-2.5 px-3 align-top space-y-0.5 max-w-[260px]">
                    <div className="text-slate-700 dark:text-slate-300">{row.monitor}</div>
                    <div className="text-[10px] text-red-700 dark:text-red-400">
                      <strong>Avoid:</strong> {row.contra}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* SECTION 5: COMBINATION COMPATIBILITY MATRIX */}
      <SectionCard
        id="combo-chart"
        tag="Fig 5"
        title="Antihypertensive Combination Compatibility Matrix (M7)"
        headerRight={
          <div className="hidden sm:flex items-center gap-2.5 text-[10px] font-semibold">
            <span className="text-emerald-700 dark:text-emerald-400">✓✓ Preferred</span>
            <span className="text-sky-700 dark:text-sky-400">✓ Useful</span>
            <span className="text-amber-700 dark:text-amber-400">! Caution</span>
            <span className="text-red-700 dark:text-red-400">✕ Avoid</span>
          </div>
        }
      >
        <div>
          <table className="w-full table-fixed border-collapse text-[9.5px] sm:text-[11px] num">
            <thead>
              <tr>
                <th className="py-1.5 px-1 sm:px-2 text-left text-[8.5px] sm:text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 w-[18%]">
                  Class
                </th>
                {COMBO_LABELS.map((col) => (
                  <th
                    key={col}
                    className="py-1.5 px-0.5 sm:px-2 text-center font-semibold text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 leading-tight"
                  >
                    <span className="sm:hidden">{col === 'Thiazide' ? 'THZ' : col === 'Beta-Bl' ? 'BB' : col === 'DHP-CCB' ? 'CCB' : col}</span>
                    <span className="hidden sm:inline">{col}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMBO_LABELS.map((rowLabel, rIdx) => (
                <tr key={rowLabel}>
                  <td className="py-1.5 px-1 sm:px-2.5 font-semibold text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 leading-tight">
                    <span className="sm:hidden">{rowLabel === 'Thiazide' ? 'THZ' : rowLabel === 'Beta-Bl' ? 'BB' : rowLabel === 'DHP-CCB' ? 'CCB' : rowLabel}</span>
                    <span className="hidden sm:inline">{rowLabel}</span>
                  </td>
                  {COMBO_MATRIX[rIdx].map((cell, cIdx) => {
                    const cls =
                      cell.status === 'pref'
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-bold'
                        : cell.status === 'useful'
                        ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 font-semibold'
                        : cell.status === 'caution'
                        ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 font-semibold'
                        : cell.status === 'avoid'
                        ? 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-300 font-bold'
                        : 'bg-slate-50 dark:bg-slate-900 text-slate-400';
                    const mobileLabel =
                      cell.status === 'self'
                        ? '—'
                        : cell.status === 'pref'
                        ? '✓✓'
                        : cell.status === 'useful'
                        ? '✓'
                        : cell.status === 'caution'
                        ? '!'
                        : '✕';
                    return (
                      <td
                        key={`${rowLabel}-${COMBO_LABELS[cIdx]}`}
                        className={`py-2 px-0.5 sm:px-2 text-center border border-slate-200 dark:border-slate-700 font-mono text-[9.5px] sm:text-[10px] leading-tight ${cls}`}
                        title={cell.label}
                      >
                        <span className="sm:hidden font-bold text-[11px]">{mobileLabel}</span>
                        <span className="hidden sm:inline">{cell.label}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 sm:hidden text-[9.5px] font-semibold">
            <span className="text-emerald-700 dark:text-emerald-400">✓✓ Preferred</span>
            <span className="text-sky-700 dark:text-sky-400">✓ Useful (CAD/HF)</span>
            <span className="text-amber-700 dark:text-amber-400">! Caution</span>
            <span className="text-red-700 dark:text-red-400">✕ Avoid (AKI/K⁺ or AV block)</span>
          </div>
        </div>
        <p className="mt-3 text-[11px] text-slate-600 dark:text-slate-400 bg-red-50/60 dark:bg-red-950/25 border border-red-200 dark:border-red-900/50 rounded p-2">
          <strong>*Critical Safety Rule:</strong> Never combine a non-DHP CCB (verapamil / diltiazem) with a Beta-blocker (high-grade AV block / severe bradycardia). Avoid Thiazide + Beta-blocker in metabolic syndrome / prediabetes (higher new-onset DM risk).
        </p>
      </SectionCard>

      {/* SECTION 6: SECONDARY HTN & LIPIDS */}
      <div id="secondary-lipids" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard
          tag="Fig 6A"
          title="Secondary HTN Clues &amp; Screen (M3)"
          headerRight={<span className="font-mono text-[10px] text-slate-500">Suspect if &lt;40y / Resistant</span>}
        >
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-[11px]">
            {[
              { cause: 'Primary Aldosteronism', clue: 'Spontaneous/diuretic ↓K⁺, resistant HTN, adrenal nodule', test: 'Plasma ARR' },
              { cause: 'Renovascular (RAS)', clue: 'Abdo bruit, flash pulm oedema, Cr ↑ >30% post-ACEi', test: 'Renal Doppler/MRA' },
              { cause: 'Obstructive Sleep Apnoea', clue: 'Snoring, daytime somnolence, obesity, non-dipper BP', test: 'Sleep Study (PSG)' },
              { cause: 'Phaeochromocytoma', clue: 'Paroxysmal BP surges, headache, sweating, palpitations', test: '24h/Plasma Metaneph' },
              { cause: 'Endocrine (Cushing / Thyroid)', clue: 'Moon facies/striae; heat/cold intolerance, ↑Ca²⁺', test: 'TSH / Cortisol / Ca' },
              { cause: 'Drug / Substance Induced', clue: 'NSAIDs, steroids, OCP, decongestants, EPO, alcohol, herbs', test: 'Med Review' },
            ].map((item) => (
              <div key={item.cause} className="py-2 flex items-start justify-between gap-3">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{item.cause}:</span>{' '}
                  <span className="text-slate-600 dark:text-slate-400">{item.clue}</span>
                </div>
                <span className="shrink-0 font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-ink-900 dark:text-sky-300 border border-slate-200 dark:border-slate-700">
                  {item.test}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          tag="Fig 6B"
          title="Lipid Risk &amp; Statin Guide in HTN (M9)"
          headerRight={<EvidencePill label="CV Prevention" tone="emerald" />}
        >
          <div className="space-y-2.5 text-[11px]">
            <div className="rounded border border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/25 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-red-900 dark:text-red-300">Very High CV Risk</span>
                <span className="num font-mono font-bold text-red-700 dark:text-red-400">LDL &lt; 1.8 mmol/L</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 mt-1">
                Established CVD (CAD, stroke/TIA, aortic aneurysm, PAD), DM + CKD, or Familial Hypercholesterolaemia → <strong>High-intensity statin</strong>.
              </p>
            </div>
            <div className="rounded border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/25 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-amber-900 dark:text-amber-300">High CV Risk</span>
                <span className="num font-mono font-bold text-amber-700 dark:text-amber-400">LDL &lt; 2.6 mmol/L</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 mt-1">
                CKD (eGFR &lt;60), DM without CVD, or elevated 10-yr CVD risk (≥20%) → <strong>Start statin + lifestyle modification</strong>.
              </p>
            </div>
            <div className="rounded border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/25 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-emerald-900 dark:text-emerald-300">Low–Moderate Risk</span>
                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">Lifestyle 1st</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 mt-1">
                Low-saturated-fat diet, weight control &amp; exercise. Consider statin if LDL remains elevated despite lifestyle or 10-yr risk 10–20% with risk enhancers.
              </p>
            </div>
            <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
              Note: Check baseline ALT before statin; recheck fasting lipids 4–12 wks post-initiation/dose change, then annually.
            </p>
          </div>
        </SectionCard>
      </div>

      {/* SECTION 7: SURVEILLANCE MATRIX */}
      <SectionCard
        id="surveillance"
        tag="Tbl 1"
        title="Initial Evaluation &amp; Annual Assessment Matrix (M4 &amp; M8)"
        bodyClassName="p-0"
      >
        {/* Mobile flattened cards */}
        <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-800 text-[11px] leading-snug num">
          {[
            { dom: 'BP, Pulse, Adherence & ADRs', badges: ['At Dx', 'Every Visit', 'Annually'], note: 'Both arms at Dx; review HBPM log & postural BP in elderly/DM.' },
            { dom: 'RFT & Electrolytes (Na⁺, K⁺, Cr, eGFR)', badges: ['At Dx', '1–2w post Δ', 'Annually'], note: 'Screen CKD & 2° HTN (↓K⁺); monitor after ACEi/ARB/diuretic/MRA changes.' },
            { dom: 'Fasting Glucose & Fasting Lipids', badges: ['At Dx', 'Annually'], note: 'Assess concomitant DM/dyslipidaemia & calculate 10-yr CV risk (M9).' },
            { dom: 'Urinalysis (Micro/Protein & RBC)', badges: ['At Dx', 'Annually'], note: 'Spot uACR for HMOD; persistent haematuria → screen renal parenchymal disease.' },
            { dom: '12-Lead ECG', badges: ['At Dx', 'Annual: PRN'], note: 'Screen LVH, AF, ischaemia, or AV block before Beta-blocker/non-DHP CCB.' },
            { dom: 'BMI, Waist, Smoking & Fundoscopy', badges: ['At Dx', 'Visit: Wt / Smoke', 'Annually'], note: 'Fundoscopy especially in Grade 2–3 HTN, DM, or acute visual symptoms.' },
          ].map((r) => (
            <div key={r.dom} className="px-3.5 py-2.5 space-y-1">
              <div className="font-bold text-slate-900 dark:text-slate-100">{r.dom}</div>
              <div className="flex flex-wrap gap-1">
                {r.badges.map((b) => (
                  <span
                    key={b}
                    className="px-1.5 py-0.5 rounded-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[9.5px] font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {b}
                  </span>
                ))}
              </div>
              <p className="text-slate-600 dark:text-slate-400">{r.note}</p>
            </div>
          ))}
        </div>

        {/* Desktop & print table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-[11px] min-w-[680px]">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="py-2 px-3 font-semibold">Assessment Domain</th>
                <th className="py-2 px-2 text-center font-semibold">At Dx</th>
                <th className="py-2 px-2 text-center font-semibold">Every Visit</th>
                <th className="py-2 px-2 text-center font-semibold">Annually</th>
                <th className="py-2 px-3 font-semibold">Clinical Purpose &amp; Trigger</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {[
                { dom: 'BP, Pulse, Adherence & ADRs', dx: '●', visit: '●', ann: '●', note: 'Both arms at Dx; review HBPM log & postural BP in elderly/DM.' },
                { dom: 'RFT & Electrolytes (Na⁺, K⁺, Cr, eGFR)', dx: '●', visit: '1–2w post Δ', ann: '●', note: 'Screen CKD & 2° HTN (↓K⁺); monitor after ACEi/ARB/diuretic/MRA changes.' },
                { dom: 'Fasting Glucose & Fasting Lipids', dx: '●', visit: '—', ann: '●', note: 'Assess concomitant DM/dyslipidaemia & calculate 10-yr CV risk (M9).' },
                { dom: 'Urinalysis (Micro/Protein & RBC)', dx: '●', visit: '—', ann: '●', note: 'Spot uACR for HMOD; persistent haematuria → screen renal parenchymal disease.' },
                { dom: '12-Lead ECG', dx: '●', visit: '—', ann: 'PRN', note: 'Screen LVH, AF, ischaemia, or AV block before Beta-blocker/non-DHP CCB.' },
                { dom: 'BMI, Waist, Smoking & Fundoscopy', dx: '●', visit: 'Wt / Smoke', ann: '●', note: 'Fundoscopy especially in Grade 2–3 HTN, DM, or acute visual symptoms.' },
              ].map((r) => (
                <tr key={r.dom} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100">{r.dom}</td>
                  <td className="py-2 px-2 text-center font-mono text-ink-900 dark:text-sky-300">{r.dx}</td>
                  <td className="py-2 px-2 text-center font-mono text-slate-600 dark:text-slate-300">{r.visit}</td>
                  <td className="py-2 px-2 text-center font-mono text-emerald-700 dark:text-emerald-400">{r.ann}</td>
                  <td className="py-2 px-3 text-slate-600 dark:text-slate-400">{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-3.5 sm:px-5 border-t border-slate-200 dark:border-slate-800 grid md:grid-cols-2 gap-3 text-[11px] bg-slate-50/60 dark:bg-slate-900/60">
          <div className="space-y-1 text-slate-700 dark:text-slate-300">
            <div className="font-bold text-ink-900 dark:text-sky-300">Standardized BP Measurement Technique (Module 2)</div>
            <p>Rest quietly seated for <strong>5 min</strong> (back supported, feet flat, legs uncrossed, empty bladder; no caffeine/exercise/smoking × 30 min). Validated upper-arm cuff covering <strong>80% of arm circumference</strong> at heart level. Take <strong>3 readings 1–2 min apart</strong> (extra if first 2 differ &gt;10 mmHg); record the <strong>average of the last 2</strong>. HBPM: duplicate AM &amp; PM for 7 days (discard Day 1).</p>
          </div>
          <div className="space-y-1 text-slate-700 dark:text-slate-300">
            <div className="font-bold text-ink-900 dark:text-sky-300">DASH &amp; Salt &lt;5 g/d Counseling Pearls (Modules 5 &amp; 6)</div>
            <p><strong>DASH:</strong> 4–5/d veg, 4–5/d fruit, 6–8/d whole grains, 2–3/d low-fat dairy, nuts/beans 4–5/wk. <strong>Salt &lt;5 g/d (~2000 mg Na):</strong> Cut soy/oyster sauces, siu mei gravies, luncheon meat, preserved veg, instant noodles &amp; canned soups; flavour with ginger, garlic, scallions &amp; herbs. <strong>Exercise:</strong> ≥150 min/wk moderate aerobic; avoid heavy isometric straining if BP ≥180/110.</p>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 8: REFERRALS */}
      <ReferralTriage
        id="referrals"
        tag="Tbl 2"
        title="Hospital &amp; Specialist Referral Triage Matrix (Ch. 8.5)"
        sourceNote="Source: Hong Kong Reference Framework for Hypertension Care for Adults in Primary Care Settings (Revised Edition 2021), Primary Healthcare Commission, Health Bureau, HKSAR. For licensed clinicians — apply independent judgment."
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Immediate Hospital / A&E',
            tone: 'red',
            items: [
              <><strong>Hypertensive Emergency:</strong> Acute stroke, ACS, aortic dissection, acute LVF / pulm oedema, encephalopathy</>,
              <><strong>Accelerated HTN:</strong> DBP &gt;130 mmHg with retinal haemorrhages, exudates, or papilloedema</>,
              <>Persistent <strong>BP &gt; 220/120 mmHg</strong> despite rest or drug therapy</>,
              <><strong>Pregnancy:</strong> Severe hypertension (≥160/110) or suspected pre-eclampsia / eclampsia</>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'Specialist Clinic (SOPD)',
            tone: 'amber',
            items: [
              <><strong>Suspected Secondary HTN:</strong> Young onset (&lt;40y), hypokalaemia, phaeo triad, renal bruit, Cushing&apos;s</>,
              <><strong>Resistant HTN:</strong> Uncontrolled BP despite ≥3 optimal agents (incl. diuretic) &amp; confirmed adherence</>,
              <><strong>Renal / Cardiac Complications:</strong> Rapid eGFR fall, heavy proteinuria, haematuria, symptomatic HF/CAD</>,
              <><strong>Therapeutic Problems:</strong> Multiple drug intolerances, labile BP variability, or pregnancy planning</>,
            ],
          },
          {
            priorityLabel: 'Routine / Shared',
            title: 'Primary Care MDT / DHC',
            tone: 'slate',
            items: [
              <>Enrol in <strong>RAMP-HT (GOPC)</strong> or <strong>CDCC / District Health Centre (DHC)</strong> for nurse risk stratification, HBPM coaching, dietitian DASH counseling, and smoking cessation.</>,
            ],
          },
        ]}
      />
    </div>
  );
}
