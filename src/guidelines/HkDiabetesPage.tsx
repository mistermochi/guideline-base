import {
  AlgorithmFlowchart,
  EvidencePill,
  ReferralTriage,
  SectionCard,
  SpectrumBar,
  TopicOverview,
} from '../components/clinical';
import type { AlgoBranch, CoreParameter } from '../components/clinical';

const CORE_PARAMS: CoreParameter[] = [
  { label: 'HbA1c Target', value: '<7.0%', sublabel: 'individualize 6.5–8.5% [Gr A]', tone: 'ink' },
  { label: 'FPG / 2hPP', value: '4–7 / 5–10', sublabel: 'mmol/L capillary / plasma', tone: 'sky' },
  { label: 'BP Target', value: '<130/80', sublabel: 'mmHg in T2DM [Gr A]', tone: 'emerald' },
  { label: 'LDL-C Target', value: '<2.6 mmol/L', sublabel: '<1.8 if CHD / CVD [M9]', tone: 'amber' },
  { label: 'TG / HDL-C', value: '<1.7 / >1.0M', sublabel: 'HDL >1.3F mmol/L', tone: 'ink' },
  { label: 'BMI / Waist (CN)', value: '<23.0 kg/m²', sublabel: '<90M / <80F cm', tone: 'emerald' },
];

const DRUG_PROFILE_DATA = [
  { name: 'Insulin', effMin: 1.5, effMax: 3.5, effTxt: '1.5–3.5%', wtMin: 1.5, wtMax: 4.0, wtTxt: '+1.5 to +4 kg', note: 'Hypo ↑ · Highest efficacy' },
  { name: 'GLP-1 RA', effMin: 0.8, effMax: 1.5, effTxt: '0.8–1.5%', wtMin: -4.5, wtMax: -1.5, wtTxt: '−1.5 to −4.5 kg', note: 'CV/renal benefit · GI SE' },
  { name: 'SU (Gliclazide MR)', effMin: 1.0, effMax: 1.5, effTxt: '1.0–1.5%', wtMin: 1.0, wtMax: 2.5, wtTxt: '+1 to +2.5 kg', note: 'Hypo risk · Low cost' },
  { name: 'Metformin', effMin: 0.9, effMax: 1.1, effTxt: '~1.0%', wtMin: -1.0, wtMax: 0.0, wtTxt: '0 to −1 kg', note: '1st-line · GI / B12' },
  { name: 'TZD (Pioglitazone)', effMin: 0.8, effMax: 1.2, effTxt: '0.8–1.2%', wtMin: 1.5, wtMax: 3.5, wtTxt: '+1.5 to +3.5 kg', note: 'Oedema / HF / fracture' },
  { name: 'DPP-4i', effMin: 0.5, effMax: 0.8, effTxt: '0.5–0.8%', wtMin: -0.2, wtMax: 0.2, wtTxt: 'Neutral', note: 'Low hypo · Weight neutral' },
  { name: 'SGLT2i (Empa/Dapa)', effMin: 0.4, effMax: 0.7, effTxt: '0.4–0.7%', wtMin: -3.0, wtMax: -1.5, wtTxt: '−1.5 to −3 kg', note: 'HF / CKD / CV benefit' },
  { name: 'Acarbose (AGI)', effMin: 0.5, effMax: 0.8, effTxt: '0.5–0.8%', wtMin: -0.2, wtMax: 0.2, wtTxt: 'Neutral', note: 'Post-prandial · GI gas' },
];

interface RenalSeg {
  span: number;
  cls: 'g' | 'a' | 'r';
  txt: string;
}

const RENAL_DATA: Array<{ drug: string; segs: RenalSeg[] }> = [
  {
    drug: 'Metformin',
    segs: [
      { span: 2, cls: 'g', txt: 'Standard (max 2 g/d) · Monitor every 6 months' },
      { span: 1, cls: 'a', txt: 'Max 1 g/d · No init' },
      { span: 2, cls: 'r', txt: 'STOP (Contraindicated)' },
    ],
  },
  {
    drug: 'SGLT2i (Empa/Dapa)',
    segs: [
      { span: 2, cls: 'g', txt: 'Standard (glycaemic + CV/renal)' },
      { span: 1, cls: 'a', txt: 'CV/renal* (↓ glycaemic)' },
      { span: 1, cls: 'a', txt: 'Empa ≥20 / Dapa ≥25*' },
      { span: 1, cls: 'r', txt: 'Avoid init / Dialysis' },
    ],
  },
  {
    drug: 'GLP-1 RA (Lira/Dula/Sema)',
    segs: [
      { span: 4, cls: 'g', txt: 'No dose adj. (watch GI / AKI dehydration)' },
      { span: 1, cls: 'a', txt: 'Limited data' },
    ],
  },
  {
    drug: 'DPP-4i: Linagliptin',
    segs: [{ span: 5, cls: 'g', txt: '5 mg once daily — No renal dose adjustment' }],
  },
  {
    drug: 'DPP-4i: Sitagliptin',
    segs: [
      { span: 2, cls: 'g', txt: '100 mg once daily' },
      { span: 1, cls: 'a', txt: '50 mg once daily' },
      { span: 2, cls: 'a', txt: '25 mg once daily' },
    ],
  },
  {
    drug: 'DPP-4i: Vildagliptin',
    segs: [
      { span: 1, cls: 'g', txt: '50 mg BD' },
      { span: 1, cls: 'a', txt: '50 mg once daily if <50' },
      { span: 3, cls: 'a', txt: '50 mg once daily (caution ESKD)' },
    ],
  },
  {
    drug: 'Gliclazide MR (SU)',
    segs: [
      { span: 2, cls: 'g', txt: 'Standard (avoid glibenclamide)' },
      { span: 1, cls: 'a', txt: 'Low dose · Hypo risk' },
      { span: 2, cls: 'r', txt: 'Avoid (prolonged hypo risk)' },
    ],
  },
  {
    drug: 'Acarbose (AGI)',
    segs: [
      { span: 3, cls: 'g', txt: 'Standard (50–100 mg TDS)' },
      { span: 2, cls: 'r', txt: 'Avoid (Cr >177 µmol/L / eGFR <25)' },
    ],
  },
  {
    drug: 'Pioglitazone (TZD)',
    segs: [
      { span: 3, cls: 'g', txt: 'No adj. (watch oedema / HF)' },
      { span: 2, cls: 'a', txt: 'Caution: fluid retention & fracture' },
    ],
  },
  {
    drug: 'Insulin',
    segs: [
      { span: 3, cls: 'g', txt: 'No fixed cutoff · Titrate to BG' },
      { span: 2, cls: 'a', txt: 'Reduce dose (↓ clearance · hypo risk)' },
    ],
  },
];

const EGFR_LABELS = ['≥60', '45–59', '30–44', '15–29', '<15'];
const EGFR_LOW = [60, 45, 30, 15, 0];
const EGFR_HIGH = [null, 59, 44, 29, 14];

function getEgfrRangeLabel(startIdx: number, span: number): string {
  const endIdx = startIdx + span - 1;
  if (startIdx === 0 && endIdx === 4) return 'All eGFR';
  if (span === 1) return EGFR_LABELS[startIdx];
  if (startIdx === 0) return `≥${EGFR_LOW[endIdx]}`;
  if (endIdx === 4) return `<${(EGFR_HIGH[startIdx] ?? 14) + 1}`;
  return `${EGFR_LOW[endIdx]}–${EGFR_HIGH[startIdx]}`;
}

const DKD_ROWS = [
  { grade: 'G1 ≥90', a1: 'low', a2: 'mod', a3: 'high', a1t: '1×/yr', a2t: '1×/yr', a3t: '2×/yr' },
  { grade: 'G2 60–89', a1: 'low', a2: 'mod', a3: 'high', a1t: '1×/yr', a2t: '1×/yr', a3t: '2×/yr' },
  { grade: 'G3a 45–59', a1: 'mod', a2: 'high', a3: 'vhigh', a1t: '1×/yr', a2t: '2×/yr', a3t: '3×/yr' },
  { grade: 'G3b 30–44', a1: 'high', a2: 'vhigh', a3: 'vhigh', a1t: '2×/yr', a2t: '3×/yr', a3t: '3×/yr' },
  { grade: 'G4 15–29', a1: 'vhigh', a2: 'vhigh', a3: 'vhigh', a1t: '3×/yr', a2t: '3×/yr', a3t: '4×/yr*' },
  { grade: 'G5 <15', a1: 'vhigh', a2: 'vhigh', a3: 'vhigh', a1t: '4×/yr*', a2t: '4×/yr*', a3t: '4×/yr*' },
] as const;

const ALGO_BRANCHES: AlgoBranch[] = [
  {
    id: 'lifestyle-met',
    stepTag: 'STEP 1 · MONOTHERAPY',
    title: 'Metformin + Lifestyle',
    subtitle: 'Foundational first-line [Gr A]',
    tone: 'emerald',
    body: (
      <div className="space-y-1.5 text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
        <p>Start <strong>Metformin</strong> (titrate gradually up to 2 g/d with meals) alongside Carb Exchange diet, Na &lt;5 g/d, and ≥150 min/wk exercise.</p>
        <p><strong>Organ-protection override:</strong> Add <strong>SGLT2i or GLP-1 RA</strong> early if ASCVD, HF, or CKD/albuminuria regardless of HbA1c.</p>
      </div>
    ),
    footer: 'Recheck HbA1c in 3 months',
  },
  {
    id: 'dual-triple',
    stepTag: 'STEP 2 · DUAL / TRIPLE',
    title: 'Individualized Add-On',
    subtitle: 'Match drug to comorbidity & hypo risk',
    tone: 'sky',
    highlight: true,
    body: (
      <div className="space-y-1.5 text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
        <p><strong>ASCVD / high CV risk:</strong> GLP-1 RA or SGLT2i. <strong>HF / CKD:</strong> SGLT2i first-line (Empa/Dapa).</p>
        <p><strong>Hypo risk / weight neutral:</strong> DPP-4i, SGLT2i, GLP-1 RA, or Acarbose. <strong>Cost priority:</strong> Gliclazide MR (avoid glibenclamide).</p>
      </div>
    ),
    footer: 'Never combine DPP-4i + GLP-1 RA',
  },
  {
    id: 'injectable',
    stepTag: 'STEP 3 · INJECTABLE / SEVERE',
    title: 'GLP-1 RA or Basal Insulin',
    subtitle: 'If HbA1c ≥10% or catabolic sx',
    tone: 'amber',
    body: (
      <div className="space-y-1.5 text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
        <p>Prefer <strong>GLP-1 RA</strong> before insulin when injectable needed (unless catabolic weight loss, ketonuria, or severe hyperglycaemia ≥25 mmol/L / HbA1c ≥10%).</p>
        <p>Start <strong>basal insulin 10 units once daily</strong> (or 0.1–0.2 units/kg) and titrate +2 units every 3 days to FPG 4–7 mmol/L.</p>
      </div>
    ),
    footer: 'Review SMBG & hypo log closely',
  },
];

function heatCellClass(risk: string) {
  if (risk === 'low') return 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300';
  if (risk === 'mod') return 'bg-amber-100 dark:bg-amber-950/55 text-amber-900 dark:text-amber-300';
  if (risk === 'high') return 'bg-orange-100 dark:bg-orange-950/60 text-orange-900 dark:text-orange-300';
  return 'bg-red-100 dark:bg-red-950/65 text-red-900 dark:text-red-300 font-bold';
}

export function HkDiabetesPage() {
  return (
    <div className="space-y-5 sm:space-y-8">
      <TopicOverview
        sourceLine="Hong Kong Reference Framework for Diabetes Care · Revised Ed. 2023 · Health Bureau, HKSAR"
        title="Type 2 Diabetes Mellitus"
        audienceTag="Primary Care Clinicians"
        tableHeading="HK RF 2023 Rev."
        parameters={CORE_PARAMS}
        bottomLine={[
          {
            tag: 'CARDIORENAL',
            tone: 'emerald',
            content: (
              <>
                Prioritize <strong>SGLT2i</strong> (HF / CKD / albuminuria) or <strong>GLP-1 RA</strong> (ASCVD / weight) early alongside Metformin for organ protection beyond HbA1c.
              </>
            ),
          },
          {
            tag: 'INDIVIDUALIZE',
            tone: 'sky',
            content: (
              <>
                Default <strong>HbA1c &lt;7.0%</strong> (~6.5% if young/fit/low hypo risk; 7.0–8.5% if frail, limited life expectancy, or recurrent severe hypoglycaemia).
              </>
            ),
          },
          {
            tag: 'SICK-DAY RULES',
            tone: 'amber',
            content: (
              <>
                Apply <strong>SADMANS</strong> holds during dehydration, vomiting, or sepsis (SGLT2i 3d pre-major surgery). Never abruptly stop basal insulin.
              </>
            ),
          },
          {
            tag: 'URGENT A&E',
            tone: 'red',
            content: (
              <>
                Refer immediately if acutely ill/unstable, <strong>BG ≥25 mmol/L</strong>, suspected <strong>DKA / HHS</strong>, or pregnancy with new/uncontrolled hyperglycaemia.
              </>
            ),
          },
        ]}
      />

      {/* SECTION 1: DIAGNOSTIC SPECTRUM */}
      <SectionCard
        id="diagnosis-chart"
        tag="Fig 1"
        title="Diagnostic Criteria &amp; Dysglycaemia Spectrum (M3)"
        headerRight={<EvidencePill label="Gr A / M3" tone="sky" />}
      >
        <div className="space-y-4">
          <SpectrumBar
            label="Fasting Plasma Glucose"
            sublabel="mmol/L"
            segments={[
              { label: 'Normal <5.6', widthPct: 35, tone: 'emerald' },
              { label: 'ADA IFG 5.6–6.0', widthPct: 12, tone: 'hatch-amber', borderLeft: 'white' },
              { label: 'WHO IFG 6.1–6.9', widthPct: 18, tone: 'amber', borderLeft: 'white' },
              { label: 'Diabetes ≥7.0', widthPct: 35, tone: 'red', borderLeft: 'white' },
            ]}
            ticks={[
              { label: '5.6', leftPct: 35, align: 'center' },
              { label: '6.1', leftPct: 47, align: 'center', tone: 'amber' },
              { label: '7.0 Dx', leftPct: 65, align: 'center', tone: 'red', bold: true },
            ]}
          />
          <SpectrumBar
            label="2-Hour 75g OGTT"
            sublabel="mmol/L"
            segments={[
              { label: 'Normal <7.8', widthPct: 42, tone: 'emerald' },
              { label: 'IGT 7.8–11.0', widthPct: 26, tone: 'amber', borderLeft: 'white' },
              { label: 'Diabetes ≥11.1', widthPct: 32, tone: 'red', borderLeft: 'white' },
            ]}
            ticks={[
              { label: '7.8', leftPct: 42, align: 'center', tone: 'amber' },
              { label: '11.1 Dx', leftPct: 68, align: 'center', tone: 'red', bold: true },
            ]}
          />
          <SpectrumBar
            label="HbA1c (NGSP / DCCT)"
            sublabel="% (repeat if asympt.)"
            segments={[
              { label: 'Normal <5.7%', widthPct: 40, tone: 'emerald' },
              { label: 'Prediabetes 5.7–6.4%', widthPct: 25, tone: 'amber', borderLeft: 'white' },
              { label: 'Diabetes ≥6.5%', widthPct: 35, tone: 'red', borderLeft: 'white' },
            ]}
            ticks={[
              { label: '5.7%', leftPct: 40, align: 'center', tone: 'amber' },
              { label: '6.5% Dx', leftPct: 65, align: 'center', tone: 'red', bold: true },
            ]}
          />
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            In asymptomatic individuals, confirm with a second abnormal test (same or different method). Avoid HbA1c alone in haemoglobinopathies, severe anaemia, CKD G4–5, or pregnancy.
          </p>
        </div>
      </SectionCard>

      {/* SECTION 2: INDIVIDUALIZED HBA1C CONTINUUM */}
      <SectionCard
        id="hba1c-chart"
        tag="Fig 2"
        title="Individualized HbA1c Target Continuum (M6)"
        headerRight={
          <div className="flex items-center gap-2 font-mono text-[10px]">
            <span className="text-emerald-700 dark:text-emerald-400 font-bold">More Stringent (~6.5%)</span>
            <span className="text-slate-400">→</span>
            <span className="text-red-700 dark:text-red-400 font-bold">Less Stringent (7–8.5%)</span>
          </div>
        }
      >
        <div className="space-y-2.5 text-[11px]">
          {[
            { domain: 'Hypoglycaemia Risk', left: 'Low risk', right: 'High risk / unawareness' },
            { domain: 'Disease Duration', left: 'Newly diagnosed', right: 'Long-standing T2DM' },
            { domain: 'Life Expectancy / Frailty', left: 'Long / robust', right: 'Short / frail / elderly' },
            { domain: 'Important Comorbidities', left: 'Absent / minimal', right: 'Severe / multiple' },
            { domain: 'Vascular Complications', left: 'Absent / early', right: 'Established advanced' },
            { domain: 'Patient Attitude & Support', left: 'Highly motivated / resourced', right: 'Limited support / high burden' },
          ].map((row) => (
            <div key={row.domain} className="grid grid-cols-12 gap-2 items-center">
              <div className="col-span-12 sm:col-span-3 font-semibold text-slate-800 dark:text-slate-200">
                {row.domain}
              </div>
              <div className="col-span-12 sm:col-span-9">
                <div className="flex items-center justify-between text-[10px] font-medium mb-0.5">
                  <span className="text-emerald-700 dark:text-emerald-400">{row.left}</span>
                  <span className="text-red-700 dark:text-red-400">{row.right}</span>
                </div>
                <div className="h-2.5 rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-red-500 relative">
                  <span
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3.5 w-1 bg-ink-900 dark:bg-white rounded-full"
                    style={{ left: '38%' }}
                    title="Default <7.0%"
                  />
                </div>
              </div>
            </div>
          ))}
          <div className="text-[10.5px] text-slate-500 dark:text-slate-400 pt-1">
            Vertical marker indicates standard <strong>&lt;7.0% [Gr A]</strong> adult target. Reassess target annually as frailty, comorbidities, and hypoglycaemia risk evolve.
          </div>
        </div>
      </SectionCard>

      {/* SECTION 3: TREATMENT ALGORITHM */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 3"
        title="Glycaemic &amp; Cardiorenal Treatment Algorithm (M7)"
        rootEyebrow="Newly Diagnosed or Uncontrolled T2DM (HbA1c ≥7.0% or above individual target)"
        rootTitle="Always reinforce M4 Diet (Carb Exchange) + M5 Exercise + Smoking cessation · Screen ASCVD, HF, CKD &amp; hypo risk first"
        urgentCallout={
          <>
            <strong className="font-mono uppercase text-[9.5px] mr-1">Urgent A&amp;E:</strong>
            BG ≥25 mmol/L, suspected DKA / HHS, acute sepsis/instability, or pregnancy hyperglycaemia
          </>
        }
        branches={ALGO_BRANCHES}
        tabs={[
          { id: 'all', label: 'All Steps' },
          { id: 'lifestyle-met', label: 'Step 1' },
          { id: 'dual-triple', label: 'Step 2' },
          { id: 'injectable', label: 'Step 3' },
        ]}
        bottomContent={
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xs px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-700 dark:text-slate-300">
            <span>
              <strong>Co-prescribing Check:</strong> Do <strong>not</strong> combine DPP-4i with GLP-1 RA. Stop/reduce SU when starting prandial insulin to prevent hypoglycaemia.
            </span>
            <span className="font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
              Monitor HbA1c q3–6 mo
            </span>
          </div>
        }
      />

      {/* SECTION 4: DRUG EFFICACY & WEIGHT DIVERGING CHART */}
      <SectionCard
        id="drug-profile-chart"
        tag="Fig 4"
        title="Antihyperglycaemic Efficacy (HbA1c ↓) &amp; Weight Impact Profile (M7)"
        headerRight={<span className="font-mono text-[10px] text-slate-500">HbA1c 0→3.5% · Wt −5 to +4 kg</span>}
      >
        {/* Mobile flattened cards */}
        <div className="md:hidden print:hidden space-y-2.5 num">
          {DRUG_PROFILE_DATA.map((d) => {
            const effLeft = (d.effMin / 3.6) * 100;
            const effW = Math.max(((d.effMax - d.effMin) / 3.6) * 100, 6);
            const zeroPct = 55.6;
            const wLeft = zeroPct + (d.wtMin / 9) * 100;
            const wW = Math.max(((d.wtMax - d.wtMin) / 9) * 100, 4);
            const isLoss = d.wtMax <= 0 && d.wtMin < 0;
            const isGain = d.wtMin > 0;
            return (
              <div
                key={d.name}
                className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/30 space-y-1.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div className="font-bold text-xs text-slate-900 dark:text-slate-100">{d.name}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 text-right">{d.note}</div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[9.5px] font-mono">
                      <span className="uppercase text-slate-500 dark:text-slate-400">HbA1c ↓</span>
                      <span className="font-bold text-ink-900 dark:text-sky-300">{d.effTxt}</span>
                    </div>
                    <div className="relative h-2.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <div
                        className="absolute top-0 bottom-0 bg-ink-900 dark:bg-sky-500 rounded-sm"
                        style={{ left: `${effLeft}%`, width: `${effW}%` }}
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[9.5px] font-mono">
                      <span className="uppercase text-slate-500 dark:text-slate-400">Weight</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{d.wtTxt}</span>
                    </div>
                    <div className="relative h-2.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <div
                        className="absolute top-0 bottom-0 w-px bg-slate-400 dark:bg-slate-500"
                        style={{ left: `${zeroPct}%` }}
                      />
                      <div
                        className={`absolute top-0 bottom-0 rounded-sm ${
                          isLoss ? 'bg-emerald-600' : isGain ? 'bg-amber-500' : 'bg-slate-400'
                        }`}
                        style={{ left: `${wLeft}%`, width: `${wW}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop & print chart */}
        <div className="hidden md:block print:block overflow-x-auto">
          <div className="min-w-[640px] space-y-2.5">
            <div className="grid grid-cols-12 gap-3 text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700 pb-1.5">
              <div className="col-span-3">Class</div>
              <div className="col-span-4">HbA1c Reduction (%)</div>
              <div className="col-span-3">Weight Change (kg)</div>
              <div className="col-span-2">Key Profile</div>
            </div>
            {DRUG_PROFILE_DATA.map((d) => {
              const effLeft = (d.effMin / 3.6) * 100;
              const effW = Math.max(((d.effMax - d.effMin) / 3.6) * 100, 6);
              const zeroPct = 55.6; // (-5 to +4 span = 9 kg; 5/9 = 55.6%)
              const wLeft = zeroPct + (d.wtMin / 9) * 100;
              const wW = Math.max(((d.wtMax - d.wtMin) / 9) * 100, 4);
              const isLoss = d.wtMax <= 0 && d.wtMin < 0;
              const isGain = d.wtMin > 0;
              return (
                <div key={d.name} className="grid grid-cols-12 gap-3 items-center text-[11px]">
                  <div className="col-span-3 font-semibold text-slate-900 dark:text-slate-100">{d.name}</div>
                  <div className="col-span-4 flex items-center gap-2">
                    <div className="relative flex-1 h-4 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <div
                        className="absolute top-0 bottom-0 bg-ink-900 dark:bg-sky-500 rounded-sm"
                        style={{ left: `${effLeft}%`, width: `${effW}%` }}
                      />
                    </div>
                    <span className="num font-mono text-[10px] font-bold text-ink-900 dark:text-sky-300 w-14 text-right shrink-0">
                      {d.effTxt}
                    </span>
                  </div>
                  <div className="col-span-3 flex items-center gap-2">
                    <div className="relative flex-1 h-4 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <div
                        className="absolute top-0 bottom-0 w-px bg-slate-400 dark:bg-slate-500"
                        style={{ left: `${zeroPct}%` }}
                      />
                      <div
                        className={`absolute top-0.5 bottom-0.5 rounded-sm ${
                          isLoss ? 'bg-emerald-600' : isGain ? 'bg-amber-500' : 'bg-slate-400'
                        }`}
                        style={{ left: `${wLeft}%`, width: `${wW}%` }}
                      />
                    </div>
                    <span className="num font-mono text-[9.5px] text-slate-600 dark:text-slate-300 w-20 text-right shrink-0">
                      {d.wtTxt}
                    </span>
                  </div>
                  <div className="col-span-2 text-[10px] text-slate-500 dark:text-slate-400">{d.note}</div>
                </div>
              );
            })}
          </div>
        </div>
      </SectionCard>

      {/* SECTION 5: 5-BAND eGFR RENAL DOSING CHART */}
      <SectionCard
        id="renal-dosing-chart"
        tag="Fig 5"
        title="eGFR-Stratified Renal Safety &amp; Dosing Band Chart (mL/min/1.73m²)"
        bodyClassName="p-0"
      >
        {/* Mobile flattened cards */}
        <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-800 num">
          <div className="px-3.5 py-2 bg-slate-50 dark:bg-slate-800/70 grid grid-cols-5 gap-1 text-[9.5px] font-mono font-bold text-center text-slate-600 dark:text-slate-300">
            <div>≥60</div>
            <div>45–59</div>
            <div>30–44</div>
            <div>15–29</div>
            <div>&lt;15</div>
          </div>
          {RENAL_DATA.map((row) => {
            let cursor = 0;
            const segsWithRange = row.segs.map((seg) => {
              const label = getEgfrRangeLabel(cursor, seg.span);
              cursor += seg.span;
              return { ...seg, label };
            });
            return (
              <div key={row.drug} className="px-3.5 py-3 space-y-1.5">
                <div className="font-bold text-xs text-slate-900 dark:text-slate-100">{row.drug}</div>
                <div className="grid grid-cols-5 gap-1 h-2">
                  {segsWithRange.map((seg, i) => {
                    const spanCls =
                      seg.span === 2
                        ? 'col-span-2'
                        : seg.span === 3
                        ? 'col-span-3'
                        : seg.span === 4
                        ? 'col-span-4'
                        : seg.span === 5
                        ? 'col-span-5'
                        : 'col-span-1';
                    const barCls =
                      seg.cls === 'g'
                        ? 'bg-emerald-500'
                        : seg.cls === 'a'
                        ? 'bg-amber-500'
                        : 'bg-red-500';
                    return <div key={`${row.drug}-bar-${i}`} className={`${spanCls} ${barCls} rounded-xs`} />;
                  })}
                </div>
                <div className="space-y-1 text-[10.5px] leading-snug">
                  {segsWithRange.map((seg, i) => {
                    const dotCls =
                      seg.cls === 'g'
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : seg.cls === 'a'
                        ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                        : 'bg-red-50 dark:bg-red-950/60 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800';
                    return (
                      <div key={`${row.drug}-txt-${i}`} className="flex items-start gap-2">
                        <span className={`shrink-0 px-1.5 py-0.5 rounded-xs border font-mono text-[9.5px] font-bold min-w-[46px] text-center ${dotCls}`}>
                          {seg.label}
                        </span>
                        <span className="text-slate-700 dark:text-slate-300">{seg.txt}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
          <p className="px-3.5 py-2.5 text-[10px] text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-900/50">
            *SGLT2i may be <strong>continued</strong> below initiation eGFR threshold for cardiorenal protection until dialysis (check local product labels for Empagliflozin / Dapagliflozin).
          </p>
        </div>

        {/* Desktop & print band chart */}
        <div className="hidden md:block print:block overflow-x-auto">
          <div className="min-w-[720px] p-3.5 sm:p-4 space-y-1.5">
            <div className="grid grid-cols-6 gap-1 text-[10px] font-mono font-bold text-center text-slate-600 dark:text-slate-300 pb-1">
              <div className="text-left font-sans font-semibold">Drug / Class</div>
              <div className="bg-slate-100 dark:bg-slate-800 rounded py-1">≥60</div>
              <div className="bg-slate-100 dark:bg-slate-800 rounded py-1">45–59</div>
              <div className="bg-slate-100 dark:bg-slate-800 rounded py-1">30–44</div>
              <div className="bg-slate-100 dark:bg-slate-800 rounded py-1">15–29</div>
              <div className="bg-slate-100 dark:bg-slate-800 rounded py-1">&lt;15</div>
            </div>
            {RENAL_DATA.map((row) => (
              <div key={row.drug} className="grid grid-cols-6 gap-1 items-stretch text-[10.5px]">
                <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center pr-2">
                  {row.drug}
                </div>
                {row.segs.map((seg, i) => {
                  const spanCls =
                    seg.span === 2
                      ? 'col-span-2'
                      : seg.span === 3
                      ? 'col-span-3'
                      : seg.span === 4
                      ? 'col-span-4'
                      : seg.span === 5
                      ? 'col-span-5'
                      : 'col-span-1';
                  const toneCls =
                    seg.cls === 'g'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : seg.cls === 'a'
                      ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                      : 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800 text-red-900 dark:text-red-200 font-semibold';
                  return (
                    <div
                      key={`${row.drug}-${i}`}
                      className={`${spanCls} ${toneCls} border rounded px-2 py-1.5 flex items-center justify-center text-center leading-tight`}
                    >
                      {seg.txt}
                    </div>
                  );
                })}
              </div>
            ))}
            <p className="text-[10px] text-slate-500 dark:text-slate-400 pt-2">
              *SGLT2i may be <strong>continued</strong> below initiation eGFR threshold for cardiorenal protection until dialysis (check local product labels for Empagliflozin / Dapagliflozin).
            </p>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 6: BP STEP CHART & LDL-C THRESHOLDS */}
      <div id="bp-lipids" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard
          tag="Fig 6A"
          title="BP Control Step Chart (M8)"
          headerRight={<EvidencePill label="<130/80 mmHg [A]" tone="emerald" />}
        >
          <div className="space-y-2.5 text-[11px]">
            {[
              { step: 'STEP 1', text: 'ACEi or ARB (1st-line if albuminuria / proteinuria / HTN). Check serum K⁺ & Cr 1–2 wks after start / uptitration.', tone: 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/30' },
              { step: 'STEP 2', text: '+ DHP-CCB (e.g., amlodipine) or Thiazide-like diuretic (e.g., indapamide).', tone: 'border-sky-300 bg-sky-50/50 dark:border-sky-800 dark:bg-sky-950/30' },
              { step: 'STEP 3', text: 'Triple therapy (ACEi/ARB + CCB + Diuretic); exclude secondary causes / non-adherence.', tone: 'border-amber-300 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-950/30' },
            ].map((s) => (
              <div key={s.step} className={`rounded border ${s.tone} p-2.5 flex gap-3 items-start`}>
                <span className="font-mono text-[10px] font-bold text-ink-900 dark:text-sky-300 shrink-0 mt-0.5">
                  {s.step}
                </span>
                <span className="text-slate-700 dark:text-slate-300">{s.text}</span>
              </div>
            ))}
            <p className="text-[10.5px] text-red-700 dark:text-red-400 bg-red-50/60 dark:bg-red-950/25 border border-red-200 dark:border-red-900/50 rounded p-2">
              <strong>Contraindicated Combination:</strong> Never co-prescribe ACEi + ARB (hyperkalaemia &amp; AKI risk). Measure BP every clinic visit; encourage validated HBPM.
            </p>
          </div>
        </SectionCard>

        <SectionCard
          tag="Fig 6B"
          title="LDL-C Target Threshold Chart (M9)"
          headerRight={<EvidencePill label="Statin 1st-Line [A]" tone="sky" />}
        >
          <div className="space-y-4 text-[11px]">
            <SpectrumBar
              label="Secondary Prevention"
              sublabel="CHD / CVD"
              segments={[
                { label: 'At Goal <1.8', widthPct: 40, tone: 'emerald' },
                { label: 'Above Goal ≥1.8', widthPct: 60, tone: 'amber', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '1.8 mmol/L', leftPct: 40, align: 'center', tone: 'emerald', bold: true },
                { label: '4.5', leftPct: 100, align: 'right' },
              ]}
            />
            <SpectrumBar
              label="Primary Prevention"
              sublabel="DM without CHD"
              segments={[
                { label: 'Goal <2.6', widthPct: 58, tone: 'emerald' },
                { label: '2.6–3.3', widthPct: 18, tone: 'amber', borderLeft: 'white' },
                { label: '≥3.4 High', widthPct: 24, tone: 'red', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '2.6 mmol/L', leftPct: 58, align: 'center', tone: 'emerald', bold: true },
                { label: '3.4', leftPct: 76, align: 'center', tone: 'red' },
              ]}
            />
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-2 text-center">
                <div className="text-[10px] text-slate-500 uppercase font-semibold">Triglycerides Goal</div>
                <div className="num font-mono font-bold text-ink-900 dark:text-sky-300">&lt; 1.7 mmol/L</div>
              </div>
              <div className="rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-2 text-center">
                <div className="text-[10px] text-slate-500 uppercase font-semibold">HDL-C Goal (M / F)</div>
                <div className="num font-mono font-bold text-ink-900 dark:text-sky-300">&gt;1.0 / &gt;1.3 mmol/L</div>
              </div>
            </div>
            <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
              Fibrates are not recommended as routine add-on to statins for CV reduction. Check lipid profile at diagnosis, 4–12 wks post-change, and annually.
            </p>
          </div>
        </SectionCard>
      </div>

      {/* SECTION 7: KDIGO DKD HEATMAP */}
      <SectionCard
        id="dkd-heatmap"
        tag="Fig 7"
        title="KDIGO DKD Risk Stratification &amp; Monitoring Frequency Heatmap (M10)"
        headerRight={<span className="font-mono text-[10px] text-slate-500">HK A2: &gt;2.5M / &gt;3.5F mg/mmol</span>}
      >
        <div>
          <table className="w-full table-fixed border-collapse text-[10px] sm:text-[11px] num">
            <thead>
              <tr>
                <th className="py-2 px-1.5 sm:px-3 text-left font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 w-[28%]">
                  <span className="sm:hidden">GFR</span>
                  <span className="hidden sm:inline">GFR Category (mL/min/1.73m²)</span>
                </th>
                <th className="py-2 px-1 sm:px-3 text-center font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <span className="sm:hidden">A1<br /><span className="font-mono font-normal text-[8.5px] text-slate-500">Norm</span></span>
                  <span className="hidden sm:inline">A1 Normal (&lt;2.5M / &lt;3.5F)</span>
                </th>
                <th className="py-2 px-1 sm:px-3 text-center font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <span className="sm:hidden">A2<br /><span className="font-mono font-normal text-[8.5px] text-slate-500">Micro</span></span>
                  <span className="hidden sm:inline">A2 Micro (2.5–25M / 3.5–35F)</span>
                </th>
                <th className="py-2 px-1 sm:px-3 text-center font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <span className="sm:hidden">A3<br /><span className="font-mono font-normal text-[8.5px] text-slate-500">Macro</span></span>
                  <span className="hidden sm:inline">A3 Macro (&gt;25M / &gt;35F)</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {DKD_ROWS.map((row) => (
                <tr key={row.grade}>
                  <td className="py-2 px-1.5 sm:px-3 font-mono font-bold text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 leading-tight">
                    {row.grade}
                  </td>
                  <td className={`py-2 px-1 sm:px-3 text-center font-mono border border-white dark:border-slate-900 ${heatCellClass(row.a1)}`}>
                    {row.a1t}
                  </td>
                  <td className={`py-2 px-1 sm:px-3 text-center font-mono border border-white dark:border-slate-900 ${heatCellClass(row.a2)}`}>
                    {row.a2t}
                  </td>
                  <td className={`py-2 px-1 sm:px-3 text-center font-mono border border-white dark:border-slate-900 ${heatCellClass(row.a3)}`}>
                    {row.a3t}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2.5 text-[10.5px] text-slate-500 dark:text-slate-400">
          Numbers indicate minimum annual eGFR + uACR monitoring frequency. *G4–G5: co-manage with Nephrology (see Ch. 8.1 referral triggers).
        </p>
      </SectionCard>

      {/* SECTION 8: SURVEILLANCE MATRIX */}
      <SectionCard
        id="surveillance"
        tag="Tbl 1"
        title="Ongoing Surveillance Matrix (M6, M10–12)"
        bodyClassName="p-0"
      >
        {/* Mobile flattened cards */}
        <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-800 text-[11px] leading-snug num">
          {[
            { dom: 'BP, Weight, BMI, Adherence', badges: ['Every Visit', 'Annual: Waist'], note: 'Review hypoglycaemia, smoking cessation, diet & exercise barriers.' },
            { dom: 'HbA1c (Module 6)', badges: ['q3–6 mo'], note: 'every 6 months if stable at target; every 3–6 months if therapy altered or above target.' },
            { dom: 'Fasting Lipids (Module 9)', badges: ['4–12w post Δ', 'Annually'], note: 'Target LDL <2.6 (<1.8 if CHD). Adjust statin intensity.' },
            { dom: 'Renal: uACR + Cr/eGFR (M10)', badges: ['q3–6 mo if G3b–G5', 'Annually'], note: 'More often per Fig 7. Also K⁺/Cr 1–2 wks after ACEi/ARB change.' },
            { dom: 'Eye: Retinal Screen (M11)', badges: ['Annually'], note: 'VA + dilated fundoscopy/digital photo. Urgent Ophthal if sight-threatening DR.' },
            { dom: 'Foot Assessment (M12)', badges: ['Visit: High risk', 'Annually'], note: 'Skin/callus/deformity + 10g monofilament + 128Hz fork + DP/PT pulses.' },
            { dom: 'Vitamin B12', badges: ['Periodic'], note: 'If long-term Metformin (>1.5 g/d) or unexplained anaemia/neuropathy.' },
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
                <th className="py-2 px-3 font-semibold">Domain</th>
                <th className="py-2 px-2 text-center font-semibold">Every Visit</th>
                <th className="py-2 px-2 text-center font-semibold">q3–6 mo</th>
                <th className="py-2 px-2 text-center font-semibold">Annually</th>
                <th className="py-2 px-3 font-semibold">Clinical Action / Trigger</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {[
                { dom: 'BP, Weight, BMI, Adherence', v: '●', q: '—', a: 'Waist', note: 'Review hypoglycaemia, smoking cessation, diet & exercise barriers.' },
                { dom: 'HbA1c (Module 6)', v: '—', q: '●', a: '—', note: 'every 6 months if stable at target; every 3–6 months if therapy altered or above target.' },
                { dom: 'Fasting Lipids (Module 9)', v: '—', q: '4–12w post Δ', a: '●', note: 'Target LDL <2.6 (<1.8 if CHD). Adjust statin intensity.' },
                { dom: 'Renal: uACR + Cr/eGFR (M10)', v: '—', q: 'If G3b–G5', a: '●', note: 'More often per Fig 7. Also K⁺/Cr 1–2 wks after ACEi/ARB change.' },
                { dom: 'Eye: Retinal Screen (M11)', v: '—', q: '—', a: '●', note: 'VA + dilated fundoscopy/digital photo. Urgent Ophthal if sight-threatening DR.' },
                { dom: 'Foot Assessment (M12)', v: 'High risk', q: '—', a: '●', note: 'Skin/callus/deformity + 10g monofilament + 128Hz fork + DP/PT pulses.' },
                { dom: 'Vitamin B12', v: '—', q: '—', a: 'Periodic', note: 'If long-term Metformin (>1.5 g/d) or unexplained anaemia/neuropathy.' },
              ].map((r) => (
                <tr key={r.dom} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100">{r.dom}</td>
                  <td className="py-2 px-2 text-center font-mono text-ink-900 dark:text-sky-300">{r.v}</td>
                  <td className="py-2 px-2 text-center font-mono text-slate-600 dark:text-slate-300">{r.q}</td>
                  <td className="py-2 px-2 text-center font-mono text-emerald-700 dark:text-emerald-400">{r.a}</td>
                  <td className="py-2 px-3 text-slate-600 dark:text-slate-400">{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-3.5 sm:px-5 border-t border-slate-200 dark:border-slate-800 grid md:grid-cols-2 gap-3 text-[11px] bg-slate-50/60 dark:bg-slate-900/60">
          <div className="space-y-1 text-slate-700 dark:text-slate-300">
            <div className="font-bold text-amber-800 dark:text-amber-300">Sick-Day Rules &amp; Peri-Procedural Holds (SADMANS)</div>
            <p>Temporarily withhold <strong>SGLT2i</strong> (euglycaemic DKA risk — hold 3 days pre-major surgery), <strong>Metformin</strong> (lactic acidosis in AKI/dehydration), <strong>ACEi/ARB</strong>, and <strong>Diuretics</strong> during acute dehydrating illness, vomiting/diarrhoea, or sepsis. Restart once eating/drinking normally and renal function is stable. Never abruptly stop basal insulin.</p>
          </div>
          <div className="space-y-1 text-slate-700 dark:text-slate-300">
            <div className="font-bold text-ink-900 dark:text-sky-300">Lifestyle Prescription Summary (Modules 4 &amp; 5)</div>
            <p><strong>Diet (M4):</strong> Carbohydrate Exchange System distributed evenly; high fibre, low GI, avoid cornstarch gravies/refined sugars, Na &lt;2 g/d (salt &lt;5 g/d), target 5–10% weight loss if BMI ≥23. <strong>Exercise (M5):</strong> ≥150 min/wk moderate-to-vigorous aerobic (≥3 d/wk, no &gt;2 consecutive days off) + ≥2 sessions/wk resistance training.</p>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 9: REFERRALS */}
      <ReferralTriage
        id="referrals"
        tag="Tbl 2"
        title="Hospital &amp; Specialist Referral Triage Matrix (Ch. 8.1)"
        sourceNote="Source: Hong Kong Reference Framework for Diabetes Care for Adults in Primary Care Settings (Revised Edition 2023), Primary Healthcare Commission, Health Bureau, HKSAR. For licensed clinicians — apply independent judgment."
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Immediate Hospital / A&E',
            tone: 'red',
            items: [
              <>Acutely ill or haemodynamically unstable</>,
              <>Blood glucose <strong>≥ 25 mmol/L</strong></>,
              <>Suspected <strong>DKA</strong> or <strong>HHS / HONK</strong></>,
              <>Pregnancy with new or uncontrolled hyperglycaemia</>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'Specialist Clinic (SOPD)',
            tone: 'amber',
            items: [
              <><strong>Endocrine:</strong> Age &lt;30 (suspected T1DM/MODY), Cushing&apos;s, refractory control, recurrent severe hypo</>,
              <><strong>Nephrology:</strong> Cr &gt;300 µmol/L, rapid eGFR ↓, heavy proteinuria, haematuria, atypical DKD</>,
              <><strong>Ophthalmology:</strong> Pre-/proliferative DR, maculopathy, acute vision loss, vitreous bleed</>,
              <><strong>Podiatry / Vascular / Ortho:</strong> Active foot ulcer (broad-spectrum abx if infected), deformity, severe ischaemia</>,
            ],
          },
          {
            priorityLabel: 'Routine / Shared',
            title: 'Primary Care MDT / DHC',
            tone: 'slate',
            items: [
              <>Enrol in <strong>RAMP-DM (GOPC)</strong> or <strong>CDCC / DHC</strong> shared-care programme with nurse educator, dietitian, optometrist, and podiatrist.</>,
            ],
          },
        ]}
      />
    </div>
  );
}
