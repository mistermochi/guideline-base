import { useMemo, useState } from 'react';
import {
  AlgorithmFlowchart,
  CollapsiblePearls,
  EvidencePill,
  FlagToggle,
  RangeStepper,
  ReferralTriage,
  SectionCard,
  SegmentedControl,
  SeverityTierCards,
  SpectrumBar,
  ToolCard,
  ToolOutputBox,
  TopicOverview,
  YesNoRow,
} from '../components/clinical';
import type { ClinicalTone } from '../components/clinical';

type FlareMode = 'acute' | 'proph';
type FlareJoints = 'large12' | 'mono' | 'poly';

interface DrugRow {
  name: string;
  regimen: string;
  tag: string;
  tagTone: ClinicalTone;
  role: string;
  gate: string;
  note: string;
}

const DRUG_DATA: DrugRow[] = [
  {
    name: 'Colchicine',
    regimen: 'Flare: 1 mg + 0.5 mg 1h, then 0.5 mg BD–TDS · Proph: 0.5 mg once daily–BD × 3–6m',
    tag: '1st-Line',
    tagTone: 'emerald',
    role: 'Acute (1B) & Proph (2B)',
    gate: 'Avoid eGFR <30 / CYP3A4i',
    note: 'Most effective within 12h of flare onset. Reduce dose in CKD 3; avoid with clarithromycin/ciclosporin; watch statin myopathy.',
  },
  {
    name: 'NSAIDs / COX-2 Inhibitors',
    regimen: 'High-dose shortest course (typically 3–5d) · Proph: Low-dose alt',
    tag: '1st-Line',
    tagTone: 'emerald',
    role: 'Acute (1B) & 2nd Proph (2B)',
    gate: 'Avoid in CKD / GI / High CV',
    note: 'No single NSAID/COX-2i proven superior; choose by prior response & GI/CV/renal profile. Analgesia begins before inflammation resolves.',
  },
  {
    name: 'Glucocorticoids (PO / IA / IM)',
    regimen: 'Prednisolone 30 mg/d (0.5 mg/kg) × 5d or taper 7–14d · IA / IM',
    tag: '1st-Line',
    tagTone: 'emerald',
    role: 'Acute Flare (1B · 88%)',
    gate: 'Safe in CKD · Rule Out Sepsis',
    note: 'Preferred in severe/polyarticular flares or CKD. IA injection ideal for 1–2 large joints (aspirate first); single IM dose for rapid onset.',
  },
  {
    name: 'IL-1 Inhibitors (Anakinra / Canakinumab)',
    regimen: 'Specialist refractory flare protocol',
    tag: 'ULT / 2nd-Line',
    tagTone: 'sky',
    role: 'Refractory Flare (1B · 82%)',
    gate: 'CI in Active Infection',
    note: 'Reserve for inadequate response or contraindication to colchicine, NSAIDs & steroids. Not 1st-line for prophylaxis (cost/infection).',
  },
  {
    name: 'Allopurinol',
    regimen: 'Start low (≤100 mg; ≤50 mg CKD ≥4) · Titrate by CrCl to SUA target',
    tag: '1st-Line',
    tagTone: 'emerald',
    role: '1st-Line XOI ULT (1A · 100%)',
    gate: 'Avoid if HLA-B*5801 (+)',
    note: 'Preferred 1st-line XOI esp. in major CVD; HA-subsidised in HK. Screen HLA-B*5801 in Han Chinese / ≥60y / CKD ≥3 to prevent fatal SCAR.',
  },
  {
    name: 'Febuxostat',
    regimen: '40–80 mg PO once daily (titrate to SUA target)',
    tag: 'ULT / 2nd-Line',
    tagTone: 'sky',
    role: '1st/2nd-Line XOI (1A · 93–100%)',
    gate: 'No Renal Adj (eGFR ≥30) · CV Caution',
    note: 'Non-purine XOI; preferred if HLA-B*5801+, allopurinol SCAR/intolerance, or target unmet on allopurinol. Note CARES signal vs FAST non-inferiority.',
  },
  {
    name: 'Uricosurics (Probenecid / Benzbromarone)',
    regimen: 'Combination with XOI when monotherapy fails target',
    tag: 'ULT / 2nd-Line',
    tagTone: 'sky',
    role: 'Combo Escalation (1A · 93%)',
    gate: 'Avoid eGFR <30 / Urolithiasis',
    note: 'Add to XOI if target unmet and eGFR ≥30. Encourage hydration; monitor LFTs closely with benzbromarone (rare hepatotoxicity).',
  },
  {
    name: 'Topical Ice Therapy',
    regimen: 'Local cold pack over inflamed joint',
    tag: 'Adjuvant / Caution',
    tagTone: 'amber',
    role: 'Flare Adjuvant (1B · 80%)',
    gate: 'Zero Systemic Toxicity',
    note: 'RCT evidence shows greater acute gout pain reduction when combined with systemic anti-inflammatory therapy (prednisolone + colchicine).',
  },
  {
    name: 'Losartan / CCBs & Low-Dose Aspirin',
    regimen: 'Comorbidity management alongside ULT',
    tag: 'Adjuvant / Caution',
    tagTone: 'amber',
    role: 'Co-Meds (Non-Consensus*)',
    gate: 'Prioritise CV Protection',
    note: 'Losartan & CCBs are urate-favourable; avoid non-essential diuretics where feasible. Never stop CV-indicated aspirin; titrate ULT to target.',
  },
];

interface LifestyleRow {
  domain: string;
  loe: string;
  direction: string;
  directionTone: ClinicalTone;
  guidance: string;
}

const LIFESTYLE_ROWS: LifestyleRow[] = [
  {
    domain: 'Alcohol (Beer / Spirits)',
    loe: 'S19 · 2B (88%)',
    direction: 'Avoid / Limit',
    directionTone: 'red',
    guidance:
      'Avoid alcohol (especially beer and spirits); ethanol accelerates ATP breakdown, impairs renal urate excretion, and triggers acute flares.',
  },
  {
    domain: 'Fructose & Sugar-Sweetened Beverages',
    loe: 'S19 · 2B (88%)',
    direction: 'Avoid',
    directionTone: 'red',
    guidance:
      'Eliminate high-fructose corn syrup drinks, sodas, and sweetened juices; fructose directly stimulates hepatic urate synthesis & metabolic syndrome.',
  },
  {
    domain: 'Red Meat, Organ Meats & Seafood',
    loe: 'S19 · 2B (88%)',
    direction: 'Decrease',
    directionTone: 'amber',
    guidance:
      'Reduce purine-rich animal protein (red meat, offal, shellfish/seafood); substitute with low-fat dairy and plant proteins. Purine-rich vegetables do not trigger flares.',
  },
  {
    domain: 'Weight Reduction (BMI >25 kg/m²)',
    loe: 'S20 · 2B',
    direction: 'BMI ≤25',
    directionTone: 'emerald',
    guidance:
      'Gradual, sustainable weight reduction recommended if BMI >25 kg/m²; avoid crash dieting or ketosis which acutely elevates SUA.',
  },
  {
    domain: 'Physical Activity & Hydration',
    loe: 'OP2 · 100%',
    direction: 'Encourage',
    directionTone: 'sky',
    guidance:
      'Moderate-to-heavy regular exercise lowers gout incidence and CV risk; maintain generous fluid intake (esp. if urolithiasis or on uricosurics).',
  },
];

export function HkGoutPage() {
  // Tool 1A: Acute Gout Flare & Prophylaxis Selector (S1–S7)
  const [flareMode, setFlareMode] = useState<FlareMode>('acute');
  const [flareJoints, setFlareJoints] = useState<FlareJoints>('mono');
  const [flareEgfr, setFlareEgfr] = useState(75);
  const [cyp3a4, setCyp3a4] = useState(false);
  const [giCv, setGiCv] = useState(false);
  const [dmHtn, setDmHtn] = useState(false);
  const [infection, setInfection] = useState(false);

  const resetFlare = () => {
    setFlareMode('acute');
    setFlareJoints('mono');
    setFlareEgfr(75);
    setCyp3a4(false);
    setGiCv(false);
    setDmHtn(false);
    setInfection(false);
  };

  const flareEgfrHint =
    flareEgfr < 30
      ? '<30: AVOID Colchicine & NSAIDs'
      : flareEgfr < 60
      ? '30–59 (CKD 3): ↓Colchicine; avoid NSAIDs'
      : '≥60: Standard acute & prophylaxis options';

  const flareOut = useMemo(() => {
    const colchOk = flareEgfr >= 30 && !cyp3a4;
    const nsaidOk = flareEgfr >= 60 && !giCv;
    const steroidOk = !infection;

    let tone: 'emerald' | 'sky' | 'amber' | 'red' = 'emerald';
    let eyebrow = '';
    let primary = '';
    let secondary = '';
    const alerts: string[] = [];

    if (flareMode === 'proph') {
      eyebrow = 'ULT PROPHYLAXIS (S6–S7 · 2B)';
      if (colchOk) {
        const dose = flareEgfr < 60 ? '0.5 mg once daily (renal-adjusted)' : '0.5 mg once daily or BD';
        primary = `Colchicine ${dose} for 3–6 months during ULT initiation / up-titration (2B · 90%)`;
        secondary = nsaidOk
          ? 'Alternative if colchicine intolerant: low-dose NSAID + gastroprotection (2B · 84%).'
          : 'Avoid NSAID prophylaxis due to renal / GI / CV risk.';
        tone = 'sky';
      } else if (nsaidOk) {
        primary = 'Low-Dose NSAID for 3–6 months (after weighing GI/CV/renal risk · 2B · 84%)';
        secondary = 'Colchicine avoided due to eGFR <30 or strong CYP3A4 / P-gp inhibitor.';
        tone = 'amber';
      } else {
        primary =
          'Avoid Colchicine & NSAIDs — Consider Low-Dose Prednisolone (Specialist Guided) & Ultra-Slow ULT Titration';
        secondary =
          'IL-1 inhibitor prophylaxis did not reach HKSR consensus (cost & infection risk; contraindicated in active infection).';
        tone = 'red';
      }
      if (cyp3a4) {
        alerts.push(
          'Avoid colchicine with strong P-gp / CYP3A4 inhibitors (clarithromycin, ciclosporin); watch statin myopathy.'
        );
      }
    } else {
      if (infection) {
        eyebrow = 'EXCLUDE SEPTIC ARTHRITIS FIRST';
        tone = 'red';
        primary = 'Aspirate Joint (MSU Crystals + Gram/Culture) · Avoid IA Steroids & IL-1 Inhibitors';
        secondary = colchOk
          ? 'Once infection addressed / crystal gout confirmed: Low-dose Colchicine + Topical Ice adjuvant.'
          : nsaidOk
          ? 'Once sepsis excluded: Short-course NSAID (3–5d) + Topical Ice.'
          : 'Discuss inpatient Rheumatology / Infectious Diseases before systemic steroids.';
        alerts.push('IL-1 inhibitors are strictly contraindicated in active infection (S5 · 1B · 82%).');
      } else if (flareJoints === 'large12' && steroidOk) {
        eyebrow = 'IA STEROID / 1ST-LINE FLARE (1B)';
        tone = 'sky';
        primary = 'Joint Aspiration + Intra-Articular Glucocorticoid Injection + Topical Ice (1B)';
        secondary = colchOk
          ? `Or oral Colchicine (1 mg + 0.5 mg 1h later${
              flareEgfr < 60 ? '; reduce subsequent dose in CKD 3' : ', then 0.5 mg BD–TDS'
            })${nsaidOk ? ' / short-course NSAID (3–5d)' : ''}.`
          : 'Oral Prednisolone 30 mg/d (0.5 mg/kg) × 5d if IA injection unavailable.';
      } else if (flareJoints === 'poly' || (!colchOk && !nsaidOk)) {
        eyebrow = 'SYSTEMIC GLUCOCORTICOID (1B)';
        tone = dmHtn ? 'amber' : 'sky';
        primary =
          'Oral Prednisolone 30 mg/day (or 0.5 mg/kg) × 5 days (or taper 7–14d) · Single IM dose if rapid effect needed';
        secondary =
          'Add Topical Ice adjuvant (1B · 80%). If refractory or steroids strictly contraindicated → Rheumatology for IL-1 inhibitor (S5).';
        if (dmHtn) {
          alerts.push('Uncontrolled DM/HTN: monitor capillary glucose & BP closely during steroid course.');
        }
      } else {
        eyebrow = '1ST-LINE EARLY FLARE ≤12h (1B)';
        tone = 'emerald';
        const opts: string[] = [];
        if (colchOk) {
          opts.push(
            `Colchicine 1 mg + 0.5 mg 1h later${
              flareEgfr < 60 ? ' (reduce maint in CKD 3)' : ', then 0.5 mg BD–TDS'
            }`
          );
        }
        if (nsaidOk) opts.push('High-dose NSAID / COX-2i × 3–5 days');
        if (steroidOk && !dmHtn) opts.push('Oral Prednisolone 30 mg/d × 5d');
        primary = opts.join(' OR ');
        secondary =
          'Self-initiate within 12h of warning symptoms (95%) + Topical Ice adjuvant (80%). Continue established ULT without interruption.';
      }
      if (flareEgfr < 30) alerts.push('eGFR <30: Colchicine & NSAIDs contraindicated.');
      if (cyp3a4) alerts.push('Strong CYP3A4 / P-gp inhibitor: AVOID Colchicine.');
      if (giCv) alerts.push('GI bleed / high CV risk: AVOID NSAIDs.');
    }

    const copyText = `HKSR Gout ${
      flareMode === 'proph' ? 'Prophylaxis' : 'Acute Flare'
    } Selector (eGFR ${flareEgfr}): ${primary}. ${secondary}${
      alerts.length ? ` Alerts: ${alerts.join(' ')}` : ''
    }`;

    return { tone, eyebrow, primary, secondary, alerts, copyText };
  }, [flareMode, flareJoints, flareEgfr, cyp3a4, giCv, dmHtn, infection]);

  // Tool 1B: ULT Eligibility, SUA Target & HLA-B*5801 Decision Tool (S8–S18)
  const [suaHundredths, setSuaHundredths] = useState(48);
  const [strongInd, setStrongInd] = useState(true);
  const [tophi, setTophi] = useState(false);
  const [ckdStone, setCkdStone] = useState(false);
  const [youngOrElder, setYoungOrElder] = useState(false);
  const [hlaPos, setHlaPos] = useState(false);

  const resetUlt = () => {
    setSuaHundredths(48);
    setStrongInd(true);
    setTophi(false);
    setCkdStone(false);
    setYoungOrElder(false);
    setHlaPos(false);
  };

  const suaMmol = suaHundredths / 100;
  const suaMg = (suaMmol / 0.05948).toFixed(1);
  const suaHint =
    suaMmol > 0.54
      ? `${suaMg} mg/dL — Very High (>0.54): ULT even after 1st flare (S12)`
      : suaMmol >= 0.36
      ? `${suaMg} mg/dL — Above standard target (<0.36 mmol/L)`
      : suaMmol >= 0.3
      ? `${suaMg} mg/dL — At standard target (<0.36); above tophi target (<0.30)`
      : `${suaMg} mg/dL — At intensive tophaceous target (<0.30 mmol/L)`;

  const ultOut = useMemo(() => {
    const highSua = suaMmol > 0.54;
    let tone: 'emerald' | 'amber' | 'red' = 'emerald';
    let eyebrow = '';
    let headline = '';
    const targetStr = tophi
      ? '<0.30 mmol/L (5 mg/dL) until tophi resolve, then 0.30–0.36'
      : '<0.36 mmol/L (6 mg/dL)';
    const notes: string[] = [];

    if (strongInd || tophi) {
      eyebrow = 'START ULT — RECOMMENDED (1B · 100%)';
      tone = 'red';
      headline = `Initiate Treat-to-Target XOI · Target SUA: ${targetStr}`;
    } else if (ckdStone || highSua || youngOrElder) {
      eyebrow = 'CONSIDER ULT (1B · 92–97%)';
      tone = 'amber';
      headline = `Discuss & Consider ULT · Target SUA: ${targetStr}`;
    } else {
      eyebrow = 'DEFER ROUTINE 1ST FLARE ULT (5 · 87%)';
      tone = 'emerald';
      headline = 'Educate on ULT (S8), treat flares ≤12h, optimise lifestyle & screen CV/metabolic risks.';
    }

    const agentStr = hlaPos
      ? 'AVOID ALLOPURINOL (HLA-B*5801+ · 97%) → Use Febuxostat (preferred non-purine XOI).'
      : '1st-Line XOI (1A · 100%): Allopurinol (preferred if major CVD; adjust start/max by CrCl) OR Febuxostat.';

    if (!hlaPos) {
      if (ckdStone || youngOrElder) {
        notes.push(
          'Screen HLA-B*5801 before allopurinol (Han Chinese / age ≥60y / CKD stage ≥3 · 2B · 92%).'
        );
      } else {
        notes.push(
          'Consider HLA-B*5801 screening in Han Chinese / Asian patients prior to starting allopurinol.'
        );
      }
    }

    const ultConsidered = strongInd || tophi || ckdStone || highSua || youngOrElder;
    if (ultConsidered) {
      notes.push('Co-prescribe Colchicine 0.5 mg once daily–BD × 3–6m prophylaxis (adjust/avoid in CKD).');
      if (suaMmol < (tophi ? 0.3 : 0.36)) {
        notes.push('Current SUA is ALREADY AT TARGET — maintain current ULT lifelong.');
      }
    }

    const copyText = `HKSR ULT Decision (SUA ${suaMmol.toFixed(2)} mmol/L [${suaMg} mg/dL]): ${eyebrow}. ${headline}. ${agentStr}${
      notes.length ? ` Notes: ${notes.join(' ')}` : ''
    }`;

    return { tone, eyebrow, headline, agentStr, notes, copyText };
  }, [suaMmol, suaMg, strongInd, tophi, ckdStone, youngOrElder, hlaPos]);

  return (
    <div className="space-y-5 sm:space-y-7">
      {/* SECTION 1: OVERVIEW */}
      <TopicOverview
        id="overview"
        sourceLine="Hong Kong Society of Rheumatology (HKSR) · Yip et al., Clin Rheumatol 2023;42:2013–2027"
        title="Consensus Recommendations for the Management of Gout — Clinical Reference Guide"
        audienceTag="4 Principles · 20 Statements · ≥80% Delphi"
        tableHeading="2023 Consensus"
        parameters={[
          { label: 'Acute Flare Rx', value: '≤12h Self-Init', sublabel: 'Level 1B (95%)', tone: 'ink' },
          { label: 'SUA Target', value: '<0.36 mmol/L', sublabel: '<0.30 if tophi · 3 (95%)', tone: 'emerald' },
          { label: 'ULT Prophylaxis', value: 'Colch 0.5 once daily/BD', sublabel: '3–6 months · 2B (90%)', tone: 'slate' },
          { label: 'HLA-B*5801 Gate', value: 'Avoid Allo if (+)', sublabel: 'Screen Han ≥60y / CKD≥3', tone: 'red' },
          { label: '1st-Line ULT', value: 'Allo / Febux (XOI)', sublabel: '1A (100% agreement)', tone: 'amber' },
          { label: 'HK Care Gap', value: '25.6% ULT', sublabel: '2.92% prev · 35.8% tgt', tone: 'slate' },
        ]}
        bottomLine={[
          {
            tag: '[1A · 100%]',
            tone: 'emerald',
            content: (
              <>
                <strong>Treat-to-Target XOI Strategy:</strong> A xanthine oxidase inhibitor (
                <strong>allopurinol or febuxostat</strong>) is preferred for all gout patients needing ULT; titrate to{' '}
                <strong>SUA &lt;0.36 mmol/L (6 mg/dL)</strong> or <strong>&lt;0.30 mmol/L (5 mg/dL)</strong> in tophaceous gout.
              </>
            ),
          },
          {
            tag: '[2B · 92–97%]',
            tone: 'red',
            content: (
              <>
                <strong>HLA-B*5801 &amp; SCAR Prevention:</strong> <strong>Avoid allopurinol</strong> if HLA-B*5801 positive (97%).
                Consider screening Han Chinese / Asian / African American patients and those with SCAR risk factors (
                <strong>age ≥60y</strong> or <strong>CKD stage ≥3</strong>).
              </>
            ),
          },
          {
            tag: '[1B · 95%]',
            tone: 'sky',
            content: (
              <>
                <strong>Early Flare Control (≤12h):</strong> Educate patients to self-medicate at first warning symptoms using{' '}
                <strong>colchicine, NSAIDs, or glucocorticoids</strong> (PO/IA/IM) tailored to comorbidities, plus{' '}
                <strong>topical ice</strong> adjuvant (1B · 80%).
              </>
            ),
          },
          {
            tag: '[HK Burden]',
            tone: 'amber',
            content: (
              <>
                <strong>Closing the Local Treatment Gap:</strong> HK gout prevalence nearly doubled (
                <strong>1.56% → 2.92%</strong>, 2006–2016), yet only <strong>25.55%</strong> receive ULT and{' '}
                <strong>35.8%</strong> reach target. Primary care &amp; internists share core management with rheumatology.
              </>
            ),
          },
        ]}
      />

      {/* SECTION 2: FIG 1 — SUA TARGETS, CKD SAFETY & HLA-B*5801 MATRIX */}
      <SectionCard
        id="targets-screening"
        tag="Fig 1"
        title="Serum Urate Targets, Renal Safety Gates & HLA-B*5801 Matrix"
        subtitle="(S12–S18)"
        headerRight={
          <span className="text-[10.5px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400">
            1 mg/dL ≈ 0.0595 mmol/L · Treat-to-Target
          </span>
        }
      >
        <div className="space-y-5">
          <div className="space-y-4">
            <SpectrumBar
              label="Serum Urate (SUA) Targets"
              sublabel="mmol/L (mg/dL)"
              mobileBadge="<0.36 Goal"
              mobileBadgeTone="emerald"
              segments={[
                { label: '<0.30: Tophi Goal', widthPct: 28, tone: 'emerald' },
                { label: '0.30–0.36: Std', widthPct: 24, tone: 'teal', borderLeft: 'white' },
                { label: '0.36–0.54: High', widthPct: 26, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '>0.54: ULT 1st', widthPct: 22, tone: 'red', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '0.20', align: 'left' },
                { label: '0.30 (5)', leftPct: 28, bold: true, tone: 'emerald' },
                { label: '0.36 (6)', leftPct: 52, bold: true, tone: 'emerald' },
                { label: '0.54 (9 mg/dL)', leftPct: 78, bold: true, tone: 'red' },
                { label: 'Supersaturated', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="eGFR Prescribing Gates"
              sublabel="mL/min/1.73m²"
              segments={[
                { label: '<30: No Colch/NSAID/Urico', widthPct: 30, tone: 'red' },
                { label: '30–59 (CKD 3): HLA · ↓Colch', widthPct: 32, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '≥60: Standard Acute & ULT', widthPct: 38, tone: 'emerald', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '0', align: 'left' },
                { label: '30 (CKD 4)', leftPct: 30, bold: true, tone: 'red' },
                { label: '60 (CKD 3)', leftPct: 62, bold: true, tone: 'amber' },
                { label: 'Adjust Allo start by CrCl', align: 'right' },
              ]}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] num">
            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between">
                <span>HLA-B*5801 &amp; SCAR Prevention (S15–S16)</span>
                <span className="font-mono text-red-700 dark:text-red-400">2B · 92–97%</span>
              </div>
              <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                <div className="p-2.5 rounded-xs bg-red-50/70 dark:bg-red-950/35 border border-red-300 dark:border-red-800">
                  <div className="font-mono font-bold text-xs text-red-800 dark:text-red-300">
                    HLA-B*5801 POSITIVE → AVOID ALLOPURINOL (97%)
                  </div>
                  <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">
                    High odds ratio for fatal SJS / TEN / DRESS in Han Chinese. Prescribe <strong>febuxostat</strong> or alternative ULT instead.
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-xs bg-amber-50/60 dark:bg-amber-950/25 border border-amber-300 dark:border-amber-800">
                    <div className="font-mono font-bold text-xs text-amber-800 dark:text-amber-300">
                      Who to Screen (92%)
                    </div>
                    <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">
                      Han Chinese, Korean, Thai, African American &amp; SCAR risks: <strong>age ≥60y</strong> or <strong>CKD stage ≥3</strong>.
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700">
                    <div className="font-mono font-bold text-xs text-slate-800 dark:text-slate-200">
                      Desensitization (72%)
                    </div>
                    <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">
                      <em>Non-consensus:</em> only consider if mild prior rash, no other ULT &amp; <strong>HLA-B*5801 negative</strong>.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
                4 HKSR Overarching Principles (95–100% Agreement)
              </div>
              <ul className="p-3 space-y-1.5 text-slate-700 dark:text-slate-300 leading-snug">
                <li>
                  • <strong>OP1 Patient Education (97%):</strong> Educate every patient on gout pathophysiology, flare &amp; ULT options, comorbidities, and the curable nature of crystal deposition.
                </li>
                <li>
                  • <strong>OP2 Lifestyle Modification (100%):</strong> Counsel every patient on diet, alcohol, sugary drinks, weight reduction (BMI &gt;25), and exercise alongside pharmacotherapy.
                </li>
                <li>
                  • <strong>OP3 Shared Specialist / GP Care (95%):</strong> GPs &amp; non-rheumatologists manage routine gout; refer to rheumatologists if refractory or failing SUA target despite appropriate ULT.
                </li>
                <li>
                  • <strong>OP4 Systematic Comorbidity Screening (97%):</strong> Actively screen every patient for HTN, diabetes, dyslipidaemia, obesity, CKD, urolithiasis, and cardiovascular risk.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 3: INTERACTIVE CALCULATORS */}
      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <ToolCard
          tag="Tool 1A"
          title="Acute Flare & Prophylaxis Selector"
          subtitle="(S1–S7)"
          onReset={resetFlare}
          output={
            <ToolOutputBox
              tone={flareOut.tone}
              eyebrow={flareOut.eyebrow}
              title={flareOut.primary}
              copyText={flareOut.copyText}
            >
              <p>{flareOut.secondary}</p>
              {flareOut.alerts.length > 0 && (
                <p className="pt-1.5 mt-1.5 border-t border-slate-200/70 dark:border-slate-700/70 font-mono text-[10px] text-red-700 dark:text-red-300">
                  {flareOut.alerts.join(' · ')}
                </p>
              )}
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="1. Clinical Indication"
            cols={2}
            value={flareMode}
            onChange={setFlareMode}
            options={[
              { value: 'acute', label: 'Acute Flare (≤12h)', sublabel: 'S1–S5' },
              { value: 'proph', label: 'ULT Prophylaxis (3–6m)', sublabel: 'S6–S7' },
            ]}
          />

          <div className={flareMode === 'proph' ? 'opacity-45 pointer-events-none' : ''}>
            <SegmentedControl
              label="2. Flare Joint Involvement"
              cols={3}
              value={flareJoints}
              onChange={setFlareJoints}
              options={[
                { value: 'large12', label: '1–2 Large Jts' },
                { value: 'mono', label: 'Mono / Oligo' },
                { value: 'poly', label: 'Poly / Severe' },
              ]}
            />
          </div>

          <RangeStepper
            label="3. eGFR (mL/min/1.73m²)"
            hint={flareEgfrHint}
            value={flareEgfr}
            displayValue={`${flareEgfr}`}
            min={15}
            max={100}
            step={5}
            onChange={setFlareEgfr}
            marks={['15', '30 (CKD 4)', '60 (CKD 3)', '100']}
          />

          <div>
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              4. Comorbidities &amp; Interactions
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <FlagToggle
                label="CYP3A4 / P-gp Inhibitor"
                active={cyp3a4}
                tone="amber"
                onToggle={() => setCyp3a4((v) => !v)}
              />
              <FlagToggle
                label="GI Bleed / High CV Risk"
                active={giCv}
                tone="amber"
                onToggle={() => setGiCv((v) => !v)}
              />
              <FlagToggle
                label="Uncontrolled DM / HTN"
                active={dmHtn}
                tone="amber"
                onToggle={() => setDmHtn((v) => !v)}
              />
              <FlagToggle
                label="Active Infection / Sepsis?"
                active={infection}
                tone="red"
                onToggle={() => setInfection((v) => !v)}
              />
            </div>
          </div>
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          tagTone="red"
          title="ULT Eligibility, Target & HLA-B*5801 Tool"
          subtitle="(S8–S18)"
          onReset={resetUlt}
          output={
            <ToolOutputBox
              tone={ultOut.tone}
              eyebrow={ultOut.eyebrow}
              title={ultOut.headline}
              copyText={ultOut.copyText}
            >
              <p>{ultOut.agentStr}</p>
              {ultOut.notes.length > 0 && (
                <p className="pt-1.5 mt-1.5 border-t border-slate-200/70 dark:border-slate-700/70 font-mono text-[10px] text-ink-800 dark:text-sky-300">
                  {ultOut.notes.join(' · ')}
                </p>
              )}
            </ToolOutputBox>
          }
        >
          <RangeStepper
            label="Baseline / Current Serum Urate (SUA)"
            hint={suaHint}
            value={suaHundredths}
            displayValue={`${suaMmol.toFixed(2)} mmol/L`}
            min={25}
            max={70}
            step={1}
            onChange={setSuaHundredths}
            marks={['0.25', '0.30', '0.36', '0.54', '0.70']}
          />

          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            <YesNoRow
              label={
                <>
                  <span className="font-mono text-ink-700 dark:text-sky-400 mr-1">1.</span>
                  <strong>Tophi, Radiographic Damage, OR ≥2 Flares/yr</strong>
                </>
              }
              sublabel="Mandatory ULT indication (S10 · 1B · 100%)"
              value={strongInd}
              onToggle={() => setStrongInd((v) => !v)}
            />
            <YesNoRow
              label={
                <>
                  <span className="font-mono text-ink-700 dark:text-sky-400 mr-1">2.</span>
                  <strong>Clinical Tophi Present (Tophaceous Gout)</strong>
                </>
              }
              sublabel="Lowers SUA target to <0.30 mmol/L (5 mg/dL)"
              value={tophi}
              onToggle={() => {
                setTophi((prev) => {
                  const next = !prev;
                  if (next) setStrongInd(true);
                  return next;
                });
              }}
            />
            <YesNoRow
              label={
                <>
                  <span className="font-mono text-ink-700 dark:text-sky-400 mr-1">3.</span>
                  <strong>CKD (eGFR &lt;60) / Urolithiasis / &gt;1 Infreq Flare</strong>
                </>
              }
              sublabel="Consider ULT (S11 · 97%) + screen HLA if CKD ≥3"
              value={ckdStone}
              onToggle={() => setCkdStone((v) => !v)}
            />
            <YesNoRow
              label={
                <>
                  <span className="font-mono text-ink-700 dark:text-sky-400 mr-1">4.</span>
                  <strong>Age &lt;40y Onset OR Age ≥60y (SCAR Risk)</strong>
                </>
              }
              sublabel="<40y favours ULT (S12); ≥60y flags HLA screen"
              value={youngOrElder}
              onToggle={() => setYoungOrElder((v) => !v)}
            />
            <YesNoRow
              label={
                <>
                  <span className="font-mono text-ink-700 dark:text-sky-400 mr-1">5.</span>
                  <strong>HLA-B*5801 Positive (or Prior Allo SCAR)</strong>
                </>
              }
              sublabel="Avoid allopurinol strictly (S15 · 2B · 97%)"
              value={hlaPos}
              onToggle={() => setHlaPos((v) => !v)}
            />
          </div>
        </ToolCard>
      </section>

      {/* SECTION 4: FIG 2 — TREAT-TO-TARGET FLOWCHART */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="HKSR Gout Acute & Treat-to-Target Management Flowchart"
        subtitle="(S1–S18)"
        rootEyebrow="Overarching Care Cycle (All Patients with Gout · 95–100%)"
        rootTitle="Educate on Gout & ULT · Advise Diet/Weight (BMI ≤25) · Screen CV, Renal & Metabolic Comorbidities · Discuss ULT"
        urgentCallout={
          <>
            <strong>Suspected Septic Arthritis / Active Infection?</strong> → Aspirate Joint First; Avoid IA Steroid &amp; IL-1 Inhibitors
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'acute', label: 'Acute Flare' },
          { id: 'proph', label: 'Prophylaxis' },
          { id: 'ult', label: 'XOI Target' },
          { id: 'refract', label: 'Refractory / Combo' },
        ]}
        branches={[
          {
            id: 'acute',
            stepTag: 'Acute Flare (S1–S4 · 1B)',
            title: 'Treat ≤12h + Topical Ice',
            tone: 'emerald',
            body: (
              <ul className="space-y-1">
                <li>• <strong>Colchicine:</strong> 1 mg + 0.5 mg 1h later, then 0.5 mg BD–TDS</li>
                <li>• <strong>NSAIDs:</strong> High-dose shortest course (3–5d; avoid CKD)</li>
                <li>• <strong>Steroid:</strong> Pred 30 mg/d (0.5 mg/kg) × 5d or IA/IM</li>
                <li>• Self-medicate at first warning Sx</li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">
                Avoid Colch if eGFR &lt;30 / CYP3A4i
              </span>
            ),
          },
          {
            id: 'proph',
            stepTag: 'Prophylaxis (S6–S7 · 2B)',
            title: 'Colchicine 3–6 Months',
            tone: 'sky',
            body: (
              <ul className="space-y-1">
                <li>• Cover <strong>ULT initiation &amp; up-titration</strong></li>
                <li>• <strong>1st-Line:</strong> Colchicine 0.5 mg once daily or BD × 3–6m (90%)</li>
                <li>• <strong>Alt:</strong> Low-dose NSAID if intolerant &amp; no GI/renal CI (84%)</li>
                <li>• Prevents mobilisation flares</li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-sky-800 dark:text-sky-300">
                Watch statin + colchicine myopathy
              </span>
            ),
          },
          {
            id: 'ult',
            stepTag: 'XOI Treat-to-Target (S13–S17)',
            title: 'Allopurinol / Febuxostat',
            tone: 'amber',
            body: (
              <ul className="space-y-1">
                <li>• <strong>XOI Preferred</strong> for all ULT patients (1A · 100%)</li>
                <li>• Screen <strong>HLA-B*5801</strong> in Han / ≥60y / CKD ≥3</li>
                <li>• Adjust Allopurinol start &amp; max by CrCl</li>
                <li>• Goal: <strong>&lt;0.36</strong> (&lt;0.30 if tophi)</li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">
                Allopurinol 1st in major CVD
              </span>
            ),
          },
          {
            id: 'refract',
            stepTag: 'Escalation (S5, S18 · 1A/1B)',
            title: 'Switch / Combo / IL-1i',
            tone: 'red',
            body: (
              <ul className="space-y-1">
                <li>• <strong>SUA not met on Allo:</strong> Switch to <strong>Febuxostat</strong> (1A · 93%)</li>
                <li>• <strong>Or Combine:</strong> XOI + Uricosuric (Probenecid/Benzbromarone) if <strong>eGFR ≥30</strong></li>
                <li>• <strong>Refractory Flare:</strong> IL-1 inhibitor (no active infection · 82%)</li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-red-700 dark:text-red-400">
                Refer Rheumatology (OP3 · 95%)
              </span>
            ),
          },
        ]}
        bottomContent={
          <div className="space-y-2">
            <div className="border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 rounded-xs px-4 py-2.5 text-[11.5px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-red-700 dark:text-red-400 mr-1.5">
                Allopurinol vs Febuxostat in Cardiovascular Disease (CARES / FAST)
              </span>
              <strong>Allopurinol should be considered first-line especially in patients with pre-existing major cardiovascular disease</strong> (following CARES CV mortality signal), while noting the later <strong>FAST trial</strong> showed non-inferiority of febuxostat vs allopurinol for MACE. Febuxostat is preferred if HLA-B*5801 positive or allopurinol-intolerant.
            </div>
            <div className="border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/25 rounded-xs px-4 py-2 text-[11px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300 mr-1.5">
                Post-Tophi Resolution Maintenance (S14 · Level 3 · 87%)
              </span>
              Once clinical tophi have completely resolved under intensive lowering (<strong>&lt;0.30 mmol/L</strong>), serum urate may be maintained long-term between <strong>0.30 mmol/L (5 mg/dL)</strong> and <strong>0.36 mmol/L (6 mg/dL)</strong> without stopping ULT.
            </div>
          </div>
        }
      />

      {/* SECTION 5: FIG 3 — PHARMACOTHERAPY & DOSING MATRIX */}
      <SectionCard
        id="pharmacology"
        tag="Fig 3"
        title="HKSR Gout Pharmacotherapy & Dosing Matrix"
        subtitle="(Acute · Prophylaxis · ULT)"
        bodyClassName="p-0"
        headerRight={
          <div className="flex items-center gap-2.5 text-[10.5px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs" />1st-Line
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-sky-600 rounded-xs" />ULT / 2nd-Line
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-amber-500 rounded-xs" />Adjuvant / Caution
            </span>
          </div>
        }
      >
        {/* Mobile Flattened Cards */}
        <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-800">
          {DRUG_DATA.map((item) => (
            <div key={item.name} className="px-4 py-3 space-y-1.5 text-xs num">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white leading-tight">
                    {item.name}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    {item.regimen}
                  </div>
                </div>
                <EvidencePill label={item.tag} tone={item.tagTone} />
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                <span className="px-1.5 py-0.5 rounded-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                  <strong>Role:</strong> {item.role}
                </span>
                <span className="px-1.5 py-0.5 rounded-xs bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300">
                  <strong>Gate:</strong> {item.gate}
                </span>
              </div>
              <p className="text-[10.5px] text-slate-600 dark:text-slate-300 leading-snug">
                {item.note}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop & Print Table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse num min-w-[740px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-4 font-semibold w-56">Agent / HKSR Regimen</th>
                <th className="py-2.5 px-3 font-semibold w-36">HKSR Role &amp; LoE</th>
                <th className="py-2.5 px-3 font-semibold w-40">Renal / Safety Gate</th>
                <th className="py-2.5 px-3 font-semibold">Clinical Pearls &amp; Monitoring</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {DRUG_DATA.map((item) => (
                <tr key={item.name} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-4 align-top">
                    <div className="font-semibold text-slate-900 dark:text-white leading-tight">
                      {item.name}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.regimen}
                    </div>
                    <div className="mt-1">
                      <EvidencePill label={item.tag} tone={item.tagTone} />
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200 align-top">
                    {item.role}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[10.5px] text-ink-800 dark:text-sky-300 align-top">
                    {item.gate}
                  </td>
                  <td className="py-2.5 px-3 text-[11px] text-slate-600 dark:text-slate-300 leading-snug align-top">
                    {item.note}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-4 sm:px-5 py-3 bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 grid sm:grid-cols-2 gap-3 text-[11px] num">
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-900">
            <div className="font-mono text-[10px] font-bold uppercase text-sky-800 dark:text-sky-300">
              Allopurinol Start-Low, Go-Slow Renal Rule
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              Adjust starting and maximum allopurinol dose according to <strong>creatinine clearance</strong> in CKD (e.g., start ≤100 mg/d, or ≤50 mg/d in CKD ≥4) and titrate gradually with close rash/LFT monitoring to reach SUA target.
            </p>
          </div>
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900">
            <div className="font-mono text-[10px] font-bold uppercase text-red-800 dark:text-red-300">
              Critical Drug–Drug Interactions
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              <strong>Colchicine:</strong> Avoid with strong P-gp / CYP3A4 inhibitors (clarithromycin, ciclosporin); watch <strong>statin myopathy/rhabdomyolysis</strong>. <strong>Allopurinol / Febuxostat:</strong> Avoid or drastically reduce <strong>azathioprine / 6-MP</strong> (severe myelosuppression).
            </p>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 6: FIG 4A & 4B — ULT INDICATIONS & CO-MEDICATION MATRIX */}
      <section id="ult-indications" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard
          tag="Fig 4A"
          title="Stratified ULT Indications"
          subtitle="(S8–S12)"
          headerRight={
            <span className="font-mono text-[10.5px] font-bold text-ink-800 dark:text-sky-300">
              When to Start
            </span>
          }
          bodyClassName="p-4 space-y-2.5 text-xs flex-1 flex flex-col justify-between num"
        >
          <div className="space-y-2">
            <div className="p-2.5 rounded-xs border border-red-200 dark:border-red-900 bg-red-50/40 dark:bg-red-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-red-700 dark:text-red-400 mt-0.5 shrink-0">
                S10
              </span>
              <div>
                <strong className="text-slate-900 dark:text-white">
                  Strongly Recommended (1B · 100%):
                </strong>{' '}
                ALL gout patients with <strong>tophi</strong>, <strong>radiographic gouty damage</strong>, OR <strong>recurrent flares (≥2/year)</strong>.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-amber-200 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-amber-800 dark:text-amber-300 mt-0.5 shrink-0">
                S11
              </span>
              <div>
                <strong className="text-slate-900 dark:text-white">
                  Can Be Considered (1B · 97%):
                </strong>{' '}
                After 1st attack with <strong>urolithiasis</strong> or <strong>renal impairment (CKD)</strong>, OR &gt;1 flare with infrequent annual attacks.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-sky-800 dark:text-sky-300 mt-0.5 shrink-0">
                S12
              </span>
              <div>
                <strong className="text-slate-900 dark:text-white">
                  May Be Considered (1B · 92%):
                </strong>{' '}
                After 1st attack with <strong>very high SUA (&gt;0.54 mmol/L [9 mg/dL])</strong> OR <strong>young-onset gout (age &lt;40 years)</strong>.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 mt-0.5 shrink-0">
                S8–9
              </span>
              <div>
                <strong className="text-slate-900 dark:text-white">
                  Discuss With All · Defer Routine 1st Flare (5 · 87%):
                </strong>{' '}
                Discuss ULT with <em>every</em> diagnosed patient (S8), but do <strong>not</strong> routinely start on an uncomplicated 1st flare without comorbidities (S9).
              </div>
            </div>
          </div>
          <div className="px-3 py-2 rounded-xs bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-[10.5px] text-emerald-900 dark:text-emerald-200">
            <strong>Asymptomatic Hyperuricaemia:</strong> Do <strong>not</strong> routinely initiate ULT solely for asymptomatic hyperuricaemia; prioritise lifestyle &amp; CV/metabolic risk management.
          </div>
        </SectionCard>

        <SectionCard
          tag="Fig 4B"
          title="Non-Gout Medications & Comorbidity Notes"
          subtitle="(OP4 / Delphi)"
          headerRight={
            <span className="font-mono text-[10.5px] font-bold text-ink-800 dark:text-sky-300">
              CV &amp; Renal Care
            </span>
          }
          bodyClassName="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2.5"
        >
          {/* Mobile Flattened Cards */}
          <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden text-[11px] num">
            <div className="p-2.5 bg-emerald-50/30 dark:bg-emerald-950/15 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white">HTN Drugs</span>
                <EvidencePill label="77% Delphi*" tone="amber" />
              </div>
              <p className="text-slate-700 dark:text-slate-300">
                <strong>Losartan</strong> (uricosuric) &amp; <strong>CCBs</strong> lower/neutralise SUA; thiazide/loop diuretics, BB, ACEi &amp; other ARBs raise SUA.
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <strong>Approach:</strong> Consider switching diuretics to CCB/losartan if feasible without compromising HF/BP control.
              </p>
            </div>
            <div className="p-2.5 bg-sky-50/30 dark:bg-sky-950/15 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white">Low-Dose Aspirin</span>
                <EvidencePill label="67% Delphi*" tone="amber" />
              </div>
              <p className="text-slate-700 dark:text-slate-300">
                Low-dose aspirin (&lt;300 mg/d) &amp; ticagrelor mildly inhibit renal urate excretion.
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <strong>Approach:</strong> <strong>Never stop</strong> CV-indicated aspirin; monitor SUA and adjust ULT dose to maintain target.
              </p>
            </div>
            <div className="p-2.5 bg-amber-50/30 dark:bg-amber-950/15 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white">Lipids / Statins</span>
                <EvidencePill label="CV Risk" tone="slate" />
              </div>
              <p className="text-slate-700 dark:text-slate-300">
                Fenofibrate has mild uricosuric effect; statins reduce CV risk but interact with colchicine.
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <strong>Approach:</strong> Monitor CK / muscle symptoms when combining <strong>statins + colchicine</strong> (esp. in CKD).
              </p>
            </div>
          </div>

          {/* Desktop & Print Table */}
          <div className="hidden md:block print:block overflow-x-auto">
            <table className="w-full table-fixed text-[10.5px] border-collapse text-left num">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 font-mono font-bold text-slate-700 dark:text-slate-200">
                  <th className="w-[104px] border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">
                    Drug / Domain
                  </th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">
                    Urate / Gout Effect
                  </th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">
                    HKSR Practical Approach
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-emerald-50/40 dark:bg-emerald-950/25 px-1.5 py-2 align-top">
                    <div className="font-bold text-slate-900 dark:text-white">HTN Drugs</div>
                    <div className="font-mono text-[9.5px] text-amber-800 dark:text-amber-300">
                      77% Delphi*
                    </div>
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-700 dark:text-slate-300">
                    <strong>Losartan</strong> (uricosuric) &amp; <strong>CCBs</strong> lower/neutralise SUA; thiazide/loop diuretics, BB, ACEi &amp; other ARBs raise SUA.
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-600 dark:text-slate-300">
                    Consider switching diuretics to CCB/losartan if feasible without compromising HF/BP control.
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-sky-50/40 dark:bg-sky-950/25 px-1.5 py-2 align-top">
                    <div className="font-bold text-slate-900 dark:text-white">Low-Dose Aspirin</div>
                    <div className="font-mono text-[9.5px] text-amber-800 dark:text-amber-300">
                      67% Delphi*
                    </div>
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-700 dark:text-slate-300">
                    Low-dose aspirin (&lt;300 mg/d) &amp; ticagrelor mildly inhibit renal urate excretion.
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-600 dark:text-slate-300">
                    <strong>Never stop</strong> CV-indicated aspirin; monitor SUA and adjust ULT dose to maintain target.
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-amber-50/40 dark:bg-amber-950/25 px-1.5 py-2 align-top">
                    <div className="font-bold text-slate-900 dark:text-white">Lipids / Statins</div>
                    <div className="font-mono text-[9.5px] text-slate-500">CV Risk</div>
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-700 dark:text-slate-300">
                    Fenofibrate has mild uricosuric effect; statins reduce CV risk but interact with colchicine.
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-600 dark:text-slate-300">
                    Monitor CK / muscle symptoms when combining <strong>statins + colchicine</strong> (esp. in CKD).
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
            *Statements on CCB/losartan preference (77%) and aspirin SUA monitoring (67%) fell just short of the 80% HKSR consensus threshold because clinicians prioritised CV/cardioprotective indications first while adjusting ULT accordingly.
          </p>
        </SectionCard>
      </section>

      {/* SECTION 7: FIG 5 — ACUTE FLARE ESCALATION & TITRATION BUNDLE */}
      <SectionCard
        id="acute-flare"
        tag="Fig 5"
        tagTone="red"
        title="Acute Gout Flare Escalation & ULT Titration Pathway"
        subtitle="(S1–S7, S13–S18)"
        headerRight={
          <span className="font-mono text-[10.5px] font-bold text-amber-800 dark:text-amber-300">
            Treat Early (≤12h) · Prompt Control May Curb CV Spike
          </span>
        }
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'early',
              badge: 'Early Flare (≤12h)',
              subtitle: 'Self-Initiated',
              title: 'Mild–Moderate / Mono-Oligoarticular',
              tone: 'emerald',
              criteria:
                'Normal renal function; prompt therapy reduces pain & post-flare CV risk.',
              items: [
                <>
                  <strong>Colchicine:</strong> 1 mg stat + 0.5 mg 1h later, then 0.5 mg BD–TDS until resolved.
                </>,
                <>
                  <strong>NSAID / COX-2i:</strong> High-dose shortest duration (typically 3–5 days).
                </>,
                <>
                  <strong>Topical Ice (1B · 80%):</strong> Adjuvant analgesia alongside oral meds.
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">
                  Do NOT stop established ULT during flare
                </span>
              ),
            },
            {
              id: 'severe',
              badge: 'Severe / CKD',
              subtitle: 'Steroid 1st-Line',
              title: 'Polyarticular / Large Joint / eGFR <30',
              tone: 'amber',
              criteria:
                'Multi-joint attack, large weight-bearing joint, or eGFR <30 (colchicine & NSAIDs contraindicated).',
              items: [
                <>
                  <strong>Oral Glucocorticoid:</strong> Prednisolone <strong>30 mg/d</strong> or <strong>0.5 mg/kg × 5 days</strong> (or taper over 7–14d).
                </>,
                <>
                  <strong>1–2 Large Joints:</strong> Aspirate (rule out sepsis) + <strong>intra-articular steroid</strong>.
                </>,
                <>
                  <strong>Rapid Effect / NPO:</strong> Single-dose <strong>IM glucocorticoid</strong>.
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">
                  Monitor glucose &amp; BP on systemic steroids
                </span>
              ),
            },
            {
              id: 'refractory',
              badge: 'Refractory / CI',
              subtitle: 'S5 · 1B (82%)',
              title: 'All Standard Therapies Contraindicated',
              tone: 'red',
              criteria:
                'Inadequate response or contraindication to colchicine, NSAIDs, and glucocorticoids.',
              items: [
                <>
                  <strong>IL-1 Inhibitors:</strong> Anakinra or canakinumab (specialist-guided).
                </>,
                <>
                  <strong>Absolute Rule:</strong> <strong>Contraindicated in active infection</strong> — exclude septic arthritis first!
                </>,
                <>
                  <strong>Not 1st-Line Prophylaxis:</strong> Cost &amp; infection risk preclude routine prophylactic use.
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-red-800 dark:text-red-300">
                  Refer Rheumatology for biologic flare Rx
                </span>
              ),
            },
          ]}
          bundleTitle="HKSR Treat-to-Target ULT Initiation & Monitoring Bundle"
          bundleTone="ink"
          bundleItems={[
            <>
              <strong>Screen Before Allopurinol:</strong> Test <strong>HLA-B*5801</strong> in at-risk Asian / Han Chinese patients (esp. ≥60y or CKD ≥3); avoid allopurinol if positive.
            </>,
            <>
              <strong>Start Low &amp; Titrate:</strong> Adjust allopurinol starting &amp; max dose to CrCl; check SUA every 2–4 weeks during titration until target achieved.
            </>,
            <>
              <strong>Cover With 3–6m Prophylaxis:</strong> Co-prescribe colchicine <strong>0.5 mg once daily–BD × 3–6 months</strong> (or low-dose NSAID if intolerant) to prevent initiation flares.
            </>,
            <>
              <strong>Maintain Lifelong Target:</strong> Keep SUA <strong>&lt;0.36 mmol/L</strong> (or <strong>&lt;0.30</strong> until clinical tophi resolve); switch to febuxostat or add uricosuric if target unmet.
            </>,
          ]}
        />
      </SectionCard>

      {/* SECTION 8: TABLE 1 — LIFESTYLE MODIFICATION & CONTROVERSIES */}
      <SectionCard
        id="lifestyle"
        tag="Tbl 1"
        title="Lifestyle Modification, Diet & Weight Targets"
        subtitle="(OP2, S19–S20)"
        bodyClassName="p-0"
      >
        {/* Mobile Flattened List */}
        <div className="md:hidden print:hidden divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {LIFESTYLE_ROWS.map((row) => (
            <div key={row.domain} className="px-4 py-2.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-white">{row.domain}</span>
                <EvidencePill label={row.loe} tone={row.directionTone} />
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                {row.guidance}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop & Print Table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse min-w-[600px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2 px-4 font-semibold w-56">Lifestyle Domain</th>
                <th className="py-2 px-3 font-semibold text-center w-28">LoE / Agree</th>
                <th className="py-2 px-3 font-semibold text-center w-24">Direction</th>
                <th className="py-2 px-4 font-semibold">Actionable HKSR Clinical Guidance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11.5px]">
              {LIFESTYLE_ROWS.map((row) => (
                <tr key={row.domain}>
                  <td className="py-2 px-4 font-semibold text-slate-900 dark:text-white">
                    {row.domain}
                  </td>
                  <td className="py-2 px-3 text-center font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300">
                    {row.loe}
                  </td>
                  <td className="py-2 px-3 text-center">
                    <EvidencePill label={row.direction} tone={row.directionTone} />
                  </td>
                  <td className="py-2 px-4 text-slate-600 dark:text-slate-300">{row.guidance}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800">
          <CollapsiblePearls
            items={[
              {
                title:
                  'Hong Kong Real-World Care Gap: Why 74% Lack ULT & Treat-to-Target Imperative',
                badge: 'HK Data',
                tone: 'amber',
                content: (
                  <>
                    Hong Kong population-based data cited by HKSR show gout prevalence rose from{' '}
                    <strong>1.56% (2006)</strong> to <strong>2.92% (2016)</strong> (incidence 113.05 → 211.62/100,000 person-years), yet only <strong>25.55%</strong> received ULT and only <strong>35.8%</strong> of treated patients achieved SUA &lt;0.36 mmol/L. Almost all patients received government-subsidised allopurinol, while unsubsidised febuxostat accounted for <strong>&lt;1%</strong>. Key barriers include &ldquo;flare-only&rdquo; prescribing, clinical inertia in titrating allopurinol, fear of allopurinol SCAR without HLA-B*5801 guidance, and patient non-adherence during early mobilisation flares.
                  </>
                ),
              },
              {
                title: 'Understanding the 4 Statements That Did Not Reach 80% HKSR Consensus',
                badge: 'Delphi <80%',
                tone: 'slate',
                content: (
                  <>
                    Four of 24 draft statements fell below the 80% Delphi consensus cut-off: (1){' '}
                    <strong>IL-1 inhibitors for prophylaxis</strong> (prohibitive local cost &amp; infection risk), (2){' '}
                    <strong>allopurinol desensitization (72%)</strong> (febuxostat preferred over desensitization when available; reserve only if mild rash, no alternative ULT &amp; HLA-B*5801 negative), (3){' '}
                    <strong>preferring CCB/losartan over other antihypertensives (77%)</strong> (should not override compelling cardiac/renal indications for ACEi/ARB/diuretics), and (4){' '}
                    <strong>routine SUA monitoring/ULT adjustment solely for low-dose aspirin (67%)</strong>.
                  </>
                ),
              },
            ]}
          />
        </div>
      </SectionCard>

      {/* SECTION 9: REFERRAL TRIAGE */}
      <ReferralTriage
        id="referrals"
        tag="Tbl 2"
        title="Emergency Escalation, Rheumatology & Shared Care Triage Matrix"
        subtitle="(OP3 · 95%)"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Immediate ED / Hospital',
            tone: 'red',
            items: [
              <>
                <strong>Suspected Septic Arthritis:</strong> Fever, rigors, monoarthritis or overlying cellulitis — urgent arthrocentesis (MSU + Gram/culture)
              </>,
              <>
                <strong>Allopurinol SCAR (SJS / TEN / DRESS):</strong> Stop allopurinol immediately if rash, mucosal lesions, fever, eosinophilia, or transaminitis
              </>,
              <>
                <strong>Severe Colchicine Toxicity:</strong> Refractory diarrhoea/dehydration, cytopenia, rhabdomyolysis, or acute renal failure
              </>,
              <>
                <strong>Infected / Ulcerating Tophus or Obstructive Urolithiasis:</strong> Urgent surgical / urological / inpatient infection management
              </>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'Rheumatology Specialist',
            tone: 'amber',
            items: [
              <>
                <strong>Failure to Reach SUA Target:</strong> Persistent SUA ≥0.36 (or ≥0.30 tophi) despite appropriate XOI titration (OP3 · 95%)
              </>,
              <>
                <strong>Refractory Flares:</strong> Inadequate response or contraindication to colchicine, NSAIDs &amp; steroids (consider IL-1 inhibitors)
              </>,
              <>
                <strong>Complex Multi-Organ / CKD 4–5 / Transplant:</strong> High drug-interaction risk (ciclosporin, azathioprine) or HLA-B*5801+ intolerance
              </>,
              <>
                <strong>Uncertain Diagnosis or Extensive Tophaceous/Erosive Disease:</strong> Polarised microscopy, DECT/MSUS, or combination ULT planning
              </>,
            ],
          },
          {
            priorityLabel: 'Routine / Shared',
            title: 'Primary Care & Internists',
            tone: 'slate',
            items: [
              <>
                Core responsibility (OP3 · 95%) for uncomplicated acute flare self-management education (≤12h).
              </>,
              <>
                Routine ULT initiation &amp; dose titration with 3–6m colchicine/NSAID prophylaxis.
              </>,
              <>
                Periodic SUA and renal monitoring toward target &lt;0.36 (&lt;0.30 if tophi).
              </>,
              <>
                Lifestyle coaching, weight reduction (BMI ≤25), and CV/metabolic comorbidity care.
              </>,
            ],
          },
        ]}
        sourceNote={
          <>
            Source:{' '}
            <em>
              Yip RML, Cheung TT, So H, et al. The Hong Kong Society of Rheumatology consensus recommendations for the management of gout. Clin Rheumatol 2023;42(8):2013–2027
            </em>{' '}
            (PMCID: PMC10345000).
          </>
        }
      />
    </div>
  );
}
