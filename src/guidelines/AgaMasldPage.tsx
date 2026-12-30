import { useMemo, useState } from 'react';
import {
  AlgorithmFlowchart,
  CollapsiblePearls,
  EvidencePill,
  FlagToggle,
  RangeStepper,
  ReferralTriage,
  ResponsiveMatrix,
  SectionCard,
  SegmentedControl,
  SeverityTierCards,
  SpectrumBar,
  ToolCard,
  ToolOutputBox,
  TopicOverview,
  type ClinicalTone,
  type MatrixColumn,
} from '../components/clinical';

interface DrugRow {
  name: string;
  examples: string;
  tag: string;
  tone: ClinicalTone;
  histology: string;
  metabolic: string;
  note: string;
}

const DRUG_ROWS: DrugRow[] = [
  {
    name: 'Resmetirom',
    examples: 'THR-β Agonist · <100 kg: 80 mg / ≥100 kg: 100 mg PO once daily (60 mg with moderate CYP2C8 inhibitor)',
    tag: 'FDA MASH F2–F3',
    tone: 'emerald',
    histology: 'MAESTRO-NASH (Ph3): MASH resolution 25.9–29.9% vs 9.7%; fibrosis improved 24–25.9% vs 14.2%',
    metabolic: 'Weight ↔ · HbA1c ↔ · LDL −13–20% · Lp(a) ~−30% · ↓TG · ↑SHBG',
    note: 'Not for cirrhosis. Avoid gemfibrozil; cap rosuvastatin / simvastatin ≤20 mg once daily, atorvastatin / pravastatin ≤40 mg once daily, pioglitazone ≤15 mg once daily. Check baseline TSH/free T4 & LFTs at 0, 3, 6, and 12 mo.',
  },
  {
    name: 'Semaglutide',
    examples: 'GLP-1RA · Start 0.25 mg SC weekly → titrate every 4 wk to 2.4 mg weekly (1.7 mg if not tolerated)',
    tag: 'FDA MASH F2–F3',
    tone: 'emerald',
    histology: 'ESSENCE (Ph3, 72 wk): MASH resolution 63% vs 34%; fibrosis improved 37% vs 22.5%',
    metabolic: 'Weight −9–13% · HbA1c −1.2–1.9% · LDL −1–7% · +Ph3 CV, CKD, HFpEF',
    note: 'Safe in compensated cirrhosis (no proven cirrhosis fibrosis benefit). Monitor GI dehydration / renal function, sarcopenia, and adjust insulin / SU / BP meds.',
  },
  {
    name: 'Tirzepatide',
    examples: 'GLP-1/GIP RA · Start 2.5 mg SC weekly → every 4 wk up to 5–15 mg weekly',
    tag: 'Metabolic / Ph2b',
    tone: 'sky',
    histology: 'SYNERGY-NASH (Ph2b): MASH resolution 44 / 56 / 62% vs 10% + fibrosis improved (Ph3 pending)',
    metabolic: 'Weight −14–19% (−20.2% SURMOUNT-5) · HbA1c −1.9–2.4% · +Ph3 CV, OSA, HFpEF',
    note: 'FDA-approved for T2D, obesity, and mod–severe OSA + obesity. Reasonable to continue if prescribed for another indication instead of switching to semaglutide.',
  },
  {
    name: 'Pioglitazone',
    examples: 'PPAR-γ Agonist · 15–30 mg PO once daily (max 45 mg; max 15 mg with resmetirom)',
    tag: 'Metabolic / T2D',
    tone: 'sky',
    histology: 'Ph3 steatohepatitis improved (with & without T2D); fibrosis ↔ single RCTs (meta-analysis ↑)',
    metabolic: 'Weight ↑ (+2–4%) · HbA1c −0.6–1% · +Ph3 CV · −Worsens HFpEF',
    note: 'Favourable fat distribution, ↓TG / ↑HDL-C, but increases risk of HF hospitalisations, bone fractures, weight gain, and anaemia.',
  },
  {
    name: 'SGLT2 Inhibitors (Dapagliflozin)',
    examples: 'SGLT2i · Dapagliflozin 10 mg PO once daily (T2D / HF / CKD)',
    tag: 'Metabolic / RCT',
    tone: 'sky',
    histology: '2025 BMJ RCT (48 wk): MASH improvement without fibrosis worsening 53% vs 30%; MRI fat −20%',
    metabolic: 'Cardiorenal protection (T2D, HF, CKD) + modest weight / BP reduction',
    note: 'Consider in MASLD / MASH patients who already have a standard indication (T2D, heart failure, or CKD); confirmatory studies ongoing.',
  },
  {
    name: 'Statins (Lipid Control)',
    examples: 'Standard ACC/AHA intensity (cap doses if co-prescribed with resmetirom)',
    tag: 'Metabolic / CVD',
    tone: 'sky',
    histology: 'Safe across MASLD, MASH, mild ↑ALT/AST & Child-Pugh A/B cirrhosis',
    metabolic: 'Primary & secondary ASCVD prevention (#1 mortality cause in MASLD)',
    note: 'Avoid or use cautiously at reduced dose in decompensated (Child-Pugh C) cirrhosis (rhabdomyolysis risk). Ezetimibe / PCSK9i / icosapent ethyl safe.',
  },
  {
    name: 'Vitamin E',
    examples: 'Antioxidant (previously studied 800 IU once daily in non-diabetic MASH)',
    tag: 'Avoid / Caution',
    tone: 'red',
    histology: 'Steatohepatitis improved in non-T2D only; NO fibrosis improvement; ineffective in T2D',
    metabolic: 'No cardiometabolic benefit',
    note: 'NOT recommended if other treatments are available due to risks of prostate cancer (SELECT), haemorrhagic stroke / bleeding (especially on anticoagulants), and all-cause mortality.',
  },
];

interface NitMatrixRow {
  stage: string;
  action: string;
  tone: ClinicalTone;
  vcte: string;
  vcteSub: string;
  mre: string;
  mreSub: string;
  elf: string;
  elfSub: string;
}

const NIT_MATRIX_ROWS: NitMatrixRow[] = [
  {
    stage: 'Low (F0–F1)',
    action: 'Repeat every 1–3 yr',
    tone: 'emerald',
    vcte: '<8',
    vcteSub: 'NPV 98–99% (PC)',
    mre: '<3.1',
    mreSub: 'Low risk',
    elf: '<9.2',
    elfSub: 'Low risk',
  },
  {
    stage: 'Borderline F2',
    action: 'Confirm 2nd test',
    tone: 'amber',
    vcte: '8–9.9',
    vcteSub: 'PPV 64% at 8 kPa',
    mre: '3.1–3.5',
    mreSub: 'AUC 0.92 ≥F2',
    elf: '9.2–9.8',
    elfSub: 'Individualise',
  },
  {
    stage: 'Sig. (F2–F3)',
    action: 'MASH Rx eligible',
    tone: 'sky',
    vcte: '10–19.9*',
    vcteSub: 'Spec >90% ≥10 kPa',
    mre: '3.1–4.9*',
    mreSub: '*Confirm 4.5–4.9',
    elf: '9.8–11.2',
    elfSub: 'PPV 76% ≥9.8',
  },
  {
    stage: 'Cirrhosis (F4)',
    action: 'HCC & CSPH',
    tone: 'red',
    vcte: '≥20',
    vcteSub: 'Spec 95% (20.4)',
    mre: '≥5',
    mreSub: '3 yr HCC 5.25%',
    elf: '≥11.3',
    elfSub: 'High specificity',
  },
];

interface ImplRow {
  domain: string;
  badge: string;
  tone: ClinicalTone;
  constructs: string;
  application: string;
}

const IMPL_ROWS: ImplRow[] = [
  {
    domain: 'Contextual Factors (CFIR)',
    badge: 'Pre-Launch',
    tone: 'ink',
    constructs: 'People · Process · EHR · Financing',
    application: 'Identify clinic champions, assess EHR capabilities & NIT access / reimbursement, and tailor pathway to primary care vs specialty workflows.',
  },
  {
    domain: 'Implementation Strategies',
    badge: 'EHR + PDSA',
    tone: 'sky',
    constructs: 'Auto-FIB-4 · Audit · PDSA',
    application: 'Deploy automated EHR FIB-4 calculation & reminder alerts (proven in RCTs), targeted clinician education, audit-and-feedback, and iterative PDSA tests.',
  },
  {
    domain: 'Pathway & Quality Outcomes',
    badge: 'Proctor',
    tone: 'emerald',
    constructs: 'Safety · Timeliness · Efficiency',
    application: 'Monitor acceptability, adoption, cost, sustainability; reduce unnecessary liver biopsies, shorten time to specialist referral, and increase F2+ treatment initiation.',
  },
  {
    domain: 'Equity & Patient Outcomes',
    badge: 'Priority',
    tone: 'amber',
    constructs: 'Safety-Net · Shared Decisions',
    application: 'Embed equitable access in safety-net clinics (addressing higher MASLD prevalence in Hispanic & worse outcomes in Black patients) with patient-centred care.',
  },
];

const DRUG_COLS: MatrixColumn<DrugRow>[] = [
  {
    key: 'name',
    header: 'Agent / Mechanism / Dose',
    hideOnCardHeader: true,
    className: 'w-56',
    render: (r) => (
      <div>
        <div className="font-semibold text-slate-900 dark:text-white leading-tight">{r.name}</div>
        <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">{r.examples}</div>
        <div className="mt-1">
          <EvidencePill label={r.tag} tone={r.tone} />
        </div>
      </div>
    ),
  },
  {
    key: 'histology',
    header: 'Liver Histology (RCT)',
    className: 'w-44 font-medium text-[11px]',
    render: (r) => r.histology,
  },
  {
    key: 'metabolic',
    header: 'Metabolic & Organ Impact',
    className: 'w-48 text-[10px] text-ink-800 dark:text-sky-300',
    mono: true,
    render: (r) => r.metabolic,
  },
  {
    key: 'note',
    header: 'Clinical Pearls, DDIs & Monitoring',
    className: 'text-[11px]',
    render: (r) => r.note,
  },
];

const NIT_COLS: MatrixColumn<NitMatrixRow>[] = [
  {
    key: 'stage',
    header: 'Stage / Risk',
    hideOnCardHeader: true,
    className: 'w-28',
    render: (r) => (
      <div>
        <div className="font-bold text-slate-900 dark:text-white">{r.stage}</div>
        <div className="mt-0.5">
          <EvidencePill label={r.action} tone={r.tone} />
        </div>
      </div>
    ),
  },
  {
    key: 'vcte',
    header: 'VCTE (kPa)',
    mono: true,
    render: (r) => (
      <div>
        <div className="font-bold">{r.vcte}</div>
        <div className="font-sans text-[9.5px] text-slate-500 dark:text-slate-400">{r.vcteSub}</div>
      </div>
    ),
  },
  {
    key: 'mre',
    header: 'MRE (kPa)',
    mono: true,
    render: (r) => (
      <div>
        <div className="font-bold">{r.mre}</div>
        <div className="font-sans text-[9.5px] text-slate-500 dark:text-slate-400">{r.mreSub}</div>
      </div>
    ),
  },
  {
    key: 'elf',
    header: 'ELF Score',
    mono: true,
    render: (r) => (
      <div>
        <div className="font-bold">{r.elf}</div>
        <div className="font-sans text-[9.5px] text-slate-500 dark:text-slate-400">{r.elfSub}</div>
      </div>
    ),
  },
];

const IMPL_COLS: MatrixColumn<ImplRow>[] = [
  {
    key: 'domain',
    header: 'Framework Domain',
    hideOnCardHeader: true,
    className: 'w-48 font-semibold text-slate-900 dark:text-white',
    render: (r) => (
      <div className="space-y-1">
        <div>{r.domain}</div>
        <EvidencePill label={r.badge} tone={r.tone} />
      </div>
    ),
  },
  {
    key: 'constructs',
    header: 'Core Constructs',
    mono: true,
    className: 'w-44 text-[10.5px] text-ink-800 dark:text-sky-300',
    render: (r) => r.constructs,
  },
  {
    key: 'application',
    header: 'Actionable Health-System Application',
    render: (r) => r.application,
  },
];

type NitMode = 'none' | 'vcte' | 'elf' | 'mre';
type MashStage = 'f0f1' | 'f2f3' | 'f4comp' | 'f4decomp';
type WeightBand = 'lt100' | 'ge100';
type ResponseState = 'init' | 'sig' | 'mod' | 'worse';

export function AgaMasldPage() {
  // Tool 1A: FIB-4, Two-Tier NIT & Baveno VII Stratifier
  const [age, setAge] = useState<number>(54);
  const [ast, setAst] = useState<number>(42);
  const [alt, setAlt] = useState<number>(52);
  const [plt, setPlt] = useState<number>(185);
  const [nitMode, setNitMode] = useState<NitMode>('none');
  const [vcte, setVcte] = useState<number>(9.2);
  const [elf, setElf] = useState<number>(9.5);
  const [mre, setMre] = useState<number>(3.4);

  // Tool 1B: MASH Therapy, Resmetirom DDI & 12-Month Response Selector
  const [stage, setStage] = useState<MashStage>('f2f3');
  const [weightBand, setWeightBand] = useState<WeightBand>('lt100');
  const [resp, setResp] = useState<ResponseState>('init');
  const [metabolic, setMetabolic] = useState(true);
  const [statin, setStatin] = useState(true);
  const [modCyp, setModCyp] = useState(false);
  const [strongCyp, setStrongCyp] = useState(false);
  const [pio, setPio] = useState(false);
  const [thyroid, setThyroid] = useState(false);

  const resetFib4 = () => {
    setAge(54);
    setAst(42);
    setAlt(52);
    setPlt(185);
    setNitMode('none');
    setVcte(9.2);
    setElf(9.5);
    setMre(3.4);
  };

  const resetMash = () => {
    setStage('f2f3');
    setWeightBand('lt100');
    setResp('init');
    setMetabolic(true);
    setStatin(true);
    setModCyp(false);
    setStrongCyp(false);
    setPio(false);
    setThyroid(false);
  };

  const toggleModCyp = () => {
    setModCyp((prev) => {
      const next = !prev;
      if (next) setStrongCyp(false);
      return next;
    });
  };

  const toggleStrongCyp = () => {
    setStrongCyp((prev) => {
      const next = !prev;
      if (next) setModCyp(false);
      return next;
    });
  };

  const handleStageChange = (next: MashStage) => {
    setStage(next);
    if (next !== 'f2f3') setResp('init');
  };

  const handleRespChange = (next: ResponseState) => {
    setResp(next);
    if (next !== 'init') setStage('f2f3');
  };

  const fib4Result = useMemo(() => {
    const safeAlt = Math.max(1, alt);
    const safePlt = Math.max(1, plt);
    const fib4 = (age * ast) / (safePlt * Math.sqrt(safeAlt));
    const fib4Str = fib4.toFixed(2);
    const cutoff = age >= 65 ? 2 : 1.3;
    const alerts: string[] = [];

    let tone: 'emerald' | 'amber' | 'sky' | 'red' = 'emerald';
    let eyebrow = `LOW RISK · FIB-4 ${fib4Str}`;
    let title = 'Low Risk for Clinically Significant Fibrosis (Primary Care / Endocrine)';
    let action =
      'Target ≥5% weight loss, alcohol cessation, statins / CVD control. Repeat FIB-4 every 1–2 years (annual aligns with T2D visits).';

    if (nitMode === 'none') {
      if (fib4 < cutoff) {
        if (age >= 65 && fib4 >= 1.3) {
          alerts.push('Age ≥65 yr with FIB-4 1.3–2: Consider VCTE / ELF if T2D + multiple metabolic risk factors.');
        }
        if (age < 35) {
          alerts.push('Age <35 yr: FIB-4 has suboptimal accuracy; consider imaging NIT if T2D + obesity.');
        }
      } else if (fib4 <= 2.67) {
        tone = 'amber';
        eyebrow = `ELEVATED · FIB-4 ${fib4Str}`;
        title = 'Proceed to Step 4 Second-Tier Test (VCTE LSM or ELF)';
        action =
          'Order VCTE (cutoff ≥8 kPa) or ELF blood test (cutoff ≥9.2). If 2nd test unavailable, consider GI / hepatology referral.';
      } else {
        tone = 'red';
        eyebrow = `HIGH PROBABILITY · FIB-4 ${fib4Str}`;
        title = 'FIB-4 >2.67: Order 2nd Test OR Refer Directly to GI / Hepatology';
        action =
          'High probability of clinically significant fibrosis (annual liver-event risk 2.7%). Direct GI / hepatology referral is appropriate if VCTE / ELF unavailable.';
      }
    } else if (nitMode === 'vcte') {
      if (vcte < 8) {
        eyebrow = `LOW RISK · VCTE ${vcte} kPa`;
        title = `Low Risk for Significant Fibrosis (F0–F1; FIB-4 ${fib4Str})`;
        action = 'Manage in primary care / endocrinology (≥5% weight loss, CVD control). Repeat VCTE every 3 years (or 1–3 yr in specialty).';
      } else if (vcte < 10) {
        tone = 'amber';
        eyebrow = `BORDERLINE F2 · VCTE ${vcte} kPa`;
        title = 'Refer GI / Hepatology — Confirm F2 with 2nd Test (VCTE 8–9.9 kPa)';
        action = 'VCTE 8 kPa has ~64% PPV; confirm stage ≥F2 via MRE, repeat VCTE, ELF, or liver biopsy prior to initiating MASH-directed therapy.';
      } else if (vcte < 20) {
        tone = 'sky';
        eyebrow = `SIGNIFICANT F2–F3 · VCTE ${vcte} kPa`;
        title = 'Confirmed Clinically Significant Fibrosis (F2–F3) — MASH Rx Eligible';
        action = 'Target ≥10% weight loss + initiate resmetirom and/or semaglutide 2.4 mg weekly. Repeat VCTE at ~12 mo (target ≥25%↓).';
        if (vcte >= 15) {
          alerts.push('VCTE 15–<20 kPa (cACLD zone): Confirm stage vs cirrhosis with additional test (MRE / ELF / biopsy).');
          if (plt < 110) {
            alerts.push('BAVENO VII CSPH ALERT: VCTE 15–20 kPa + Plt <110 ×10⁹/L → Consider NSBB or variceal endoscopy.');
          }
        }
      } else {
        tone = 'red';
        eyebrow = `CIRRHOSIS (F4) · VCTE ${vcte} kPa`;
        title = 'Cirrhosis (Stage F4) — Hepatology, HCC Surveillance & Portal HTN';
        action = 'Initiate HCC surveillance. Resmetirom is NOT advised in cirrhosis; GLP-1RA safe in compensated F4 (unproven liver benefit).';
        if (vcte >= 25 || plt < 150) {
          alerts.push('BAVENO VII CSPH ALERT: VCTE ≥25 kPa or VCTE 20–25 kPa + Plt <150 ×10⁹/L → High risk of CSPH; consider NSBB or endoscopy.');
        }
      }
    } else if (nitMode === 'elf') {
      if (elf < 9.2) {
        eyebrow = `LOW RISK · ELF ${elf}`;
        title = `Low Risk for Significant Fibrosis (F0–F1; FIB-4 ${fib4Str})`;
        action = 'Manage in primary care / endocrinology. Repeat ELF or VCTE every 3 years (or 1–3 yr in specialty).';
      } else if (elf <= 9.8) {
        tone = 'amber';
        eyebrow = `BORDERLINE F2 · ELF ${elf}`;
        title = 'Refer GI / Hepatology — Confirm F2 with 2nd Test (ELF 9.2–9.8)';
        action = 'Individualise decision and confirm clinically significant fibrosis with VCTE, MRE, or biopsy before MASH-directed therapy.';
      } else if (elf < 11.3) {
        tone = 'sky';
        eyebrow = `SIGNIFICANT F2–F3 · ELF ${elf}`;
        title = 'Clinically Significant Fibrosis (F2–F3; PPV 76% at ≥9.8)';
        action = 'GI / Hepatology co-management; target ≥10% weight loss + assess for resmetirom and/or semaglutide 2.4 mg weekly.';
      } else {
        tone = 'red';
        eyebrow = `CIRRHOSIS (F4) · ELF ${elf}`;
        title = 'Cirrhosis (Stage F4; High Specificity at ELF ≥11.3)';
        action = 'Refer hepatology for HCC surveillance and portal hypertension evaluation. Do NOT start resmetirom.';
      }
    } else {
      if (mre < 3.1) {
        eyebrow = `LOW RISK · MRE ${mre} kPa`;
        title = `Low Risk for Significant Fibrosis (F0–F1; FIB-4 ${fib4Str})`;
        action = 'Repeat MRE / VCTE / ELF every 1–3 years unless clinical circumstances change.';
      } else if (mre < 5) {
        tone = 'sky';
        eyebrow = `SIGNIFICANT F2–F3 · MRE ${mre} kPa`;
        title = 'Confirmed Significant Fibrosis (F2–F3; AUC 0.92)';
        action = 'Target ≥10% weight loss + MASH-directed therapy (resmetirom and/or semaglutide 2.4 mg weekly). Repeat MRE at ~12 mo (target ≥20%↓).';
        if (mre >= 4.5) {
          alerts.push('MRE 4.5–<5 kPa: Consider additional testing to distinguish F3 vs early cirrhosis (F4).');
        }
      } else {
        tone = 'red';
        eyebrow = `CIRRHOSIS (F4) · MRE ${mre} kPa`;
        title = 'Cirrhosis (Stage F4) — 3-Year HCC Risk 5.25%';
        action = 'Initiate HCC surveillance and evaluate for portal hypertension. Resmetirom not advised in cirrhosis.';
      }
    }

    const copyText = `AGA 2026 MASLD Stratification (Age ${age}, AST ${ast} U/L, ALT ${alt} U/L, Plt ${plt} ×10⁹/L, FIB-4 ${fib4Str}): ${eyebrow}. ${title}. ${action}${
      alerts.length ? ` Alerts: ${alerts.join(' ')}` : ''
    }`;

    return { fib4Str, tone, eyebrow, title, action, alerts, copyText };
  }, [age, alt, ast, elf, mre, nitMode, plt, vcte]);

  const mashResult = useMemo(() => {
    let tone: 'emerald' | 'amber' | 'sky' | 'red' = 'emerald';
    let eyebrow = 'LOW RISK (F0–F1)';
    let title = 'Lifestyle (≥5% Weight Loss) + Metabolic / CVD Therapy (No MASH-Specific Rx)';
    let detail = metabolic
      ? 'Prioritise tirzepatide or semaglutide for obesity / T2D (or pioglitazone / SGLT2i for T2D). Statins safe & recommended.'
      : 'Mediterranean diet, 150–300 min/wk exercise, zero alcohol, CVD risk factor control. Repeat FIB-4 every 1–2 years.';
    const ddis: string[] = [];

    if (stage === 'f4decomp') {
      tone = 'red';
      eyebrow = 'DECOMPENSATED CIRRHOSIS';
      title = 'Hepatology / Transplant Care — NO Resmetirom · NO Bariatric Surgery';
      detail = 'Avoid MASH-directed agents & bariatric surgery. Focus on decompensation management, nutrition / sarcopenia prevention, and HCC surveillance.';
      if (statin) {
        ddis.push('Statin Caution (Child-Pugh C): Avoid or use reduced dose only in selected high-CV-risk cases (rhabdomyolysis risk).');
      }
    } else if (stage === 'f4comp') {
      tone = 'amber';
      eyebrow = 'COMPENSATED CIRRHOSIS (F4)';
      title = 'Hepatology + HCC Surveillance + Baveno VII CSPH — NO Resmetirom';
      detail = metabolic
        ? 'GLP-1RAs (semaglutide / tirzepatide) are safe for T2D / obesity / CVD in compensated F4 (unproven fibrosis regression). Statins safe (Child-Pugh A/B). Bariatric surgery may be considered at experienced centres after portal HTN workup.'
        : 'Target ≥10% weight loss, zero alcohol, statins safe (Child-Pugh A/B), and regular HCC surveillance.';
    } else if (stage === 'f2f3') {
      const resDose = modCyp ? '60 mg PO once daily' : weightBand === 'ge100' ? '100 mg PO once daily' : '80 mg PO once daily';
      eyebrow = resp === 'init' ? 'MASH F2–F3 · RX ELIGIBLE' : `12 MO REVIEW · ${resp.toUpperCase()}`;
      tone = resp === 'worse' ? 'red' : 'sky';

      if (resp === 'init') {
        if (strongCyp) {
          title = 'Semaglutide 2.4 mg SC weekly (titrate every 4 wk) — AVOID Resmetirom';
          detail = 'Strong CYP2C8 inhibitor (gemfibrozil) contraindicates resmetirom. Target ≥10% weight loss; repeat VCTE / MRE at ~12 mo.';
        } else if (metabolic) {
          title = `Semaglutide 2.4 mg SC weekly (preferred if T2D / Obesity / CVD / CKD) AND/OR Resmetirom ${resDose}`;
          detail = 'Sequential start preferred in treatment-naïve patients. Continue tirzepatide if already prescribed for T2D / obesity / OSA. Target ≥10% weight loss.';
        } else {
          title = `Resmetirom ${resDose} OR Semaglutide 2.4 mg SC weekly`;
          detail = 'Baseline TSH / free T4 + LFTs (baseline, 3, 6, 12 mo) for resmetirom. Repeat VCTE / MRE at ~12 mo to assess response.';
        }
      } else if (resp === 'sig') {
        title = 'Significant Improvement (VCTE ≥25% / MRE ≥20%↓): Continue & Monitor Annually';
        detail = 'Continue current MASH regimen. If NIT remains in F2–F3 range despite significant drop, reasonable to consider combination therapy.';
      } else if (resp === 'mod') {
        title = 'Moderate Improvement (<25% VCTE / <20% MRE↓): Consider Combination Therapy';
        detail = `Add complementary agent (e.g., resmetirom ${resDose} + semaglutide 2.4 mg weekly). If NIT already regressed to F0–F1, continue monotherapy.`;
      } else {
        title = 'LSM Unchanged or Worse: Stop, Switch, or Combine Therapy';
        detail = 'Verify adherence & alcohol abstinence. Do NOT stop semaglutide if prescribed for T2D / obesity / CVD / CKD; consider switching or adding resmetirom.';
      }

      if (!strongCyp) {
        if (statin) ddis.push('On Resmetirom → Cap rosuvastatin / simvastatin ≤20 mg once daily & atorvastatin / pravastatin ≤40 mg once daily.');
        if (modCyp) ddis.push('Moderate CYP2C8 inhibitor (clopidogrel) → Reduce resmetirom to 60 mg PO once daily.');
        if (pio) ddis.push('Pioglitazone (CYP2C8 substrate) → Cap at 15 mg PO once daily with resmetirom.');
        if (thyroid) ddis.push('Overt Thyroid Disease → Delay resmetirom until hypo/hyperthyroidism is treated.');
      } else {
        ddis.push('CONTRAINDICATION: Do NOT co-prescribe resmetirom with strong CYP2C8 inhibitors (gemfibrozil).');
      }
    }

    const copyText = `AGA 2026 MASH Selector (${eyebrow}): ${title}. ${detail}${
      ddis.length ? ` Alerts: ${ddis.join(' ')}` : ''
    }`;

    return { tone, eyebrow, title, detail, ddis, copyText };
  }, [metabolic, modCyp, pio, resp, stage, statin, strongCyp, thyroid, weightBand]);

  return (
    <div className="space-y-5 sm:space-y-8">
      {/* SECTION 1: TOPIC OVERVIEW */}
      <TopicOverview
        sourceLine="American Gastroenterological Association (AGA) · Gastroenterology 2026;171:164–183 · Kanwal et al."
        title="MASLD & MASH Risk Stratification and Management — 2026 Clinical Care Pathway"
        audienceTag="Primary Care · Endocrine · GI / Hepatology"
        tableHeading="Pathway Rule"
        parameters={[
          { label: 'Tier-1 FIB-4 Gate', value: '≥1.3 (≥2 if ≥65 yr)', sublabel: 'Repeat every 1–2 yr if low', tone: 'ink' },
          { label: 'Tier-2 VCTE / ELF', value: '≥8 kPa / ≥9.2', sublabel: 'Refer GI / Hep if high', tone: 'amber' },
          { label: 'Cirrhosis (F4)', value: 'VCTE ≥20 / MRE ≥5', sublabel: 'or ELF ≥11.3 → HCC surv.', tone: 'red' },
          { label: "MASH F2–F3 Rx ('26)", value: 'Resmetirom / Sema 2.4', sublabel: 'FDA-approved F2–F3', tone: 'emerald' },
          { label: '12 mo NIT Response', value: 'VCTE ≥25% / MRE ≥20%↓', sublabel: 'Significant improvement', tone: 'slate' },
          { label: 'Weight Target', value: '≥5% (Low) / ≥10% (F2+)', sublabel: '+ Stop alcohol & statins', tone: 'slate' },
        ]}
        bottomLine={[
          {
            tag: '[Step 1]',
            tone: 'ink',
            content: (
              <>
                <strong>Targeted Fibrosis Screening (F2+):</strong> Screen adults with (1) <strong>T2D</strong> (~23% F2–F4), (2) <strong>overweight / obesity + ≥1 additional metabolic RF</strong>, or (3) <strong>incidental steatosis / ↑ALT-AST</strong>. Abdominal ultrasound is <em>not</em> needed before NITs.
              </>
            ),
          },
          {
            tag: '[2026 Δ]',
            tone: 'amber',
            content: (
              <>
                <strong>Simplified 2-Tier NITs &amp; Direct Imaging Option:</strong> Single screening thresholds (<strong>FIB-4 ≥1.3 [≥2 if ≥65 yr]</strong> → <strong>VCTE ≥8 kPa</strong> or <strong>ELF ≥9.2</strong>). Clinicians may skip FIB-4 directly to VCTE / MRE if readily available, especially in T2D.
              </>
            ),
          },
          {
            tag: '[MASH Rx]',
            tone: 'emerald',
            content: (
              <>
                <strong>FDA-Approved F2–F3 Therapies:</strong> Initiate <strong>resmetirom</strong> (80 / 100 mg once daily; 60 mg with moderate CYP2C8 inhibitor) and/or <strong>semaglutide 2.4 mg SC weekly</strong> for non-cirrhotic MASH F2–F3; evaluate response via repeat NIT at ~12 mo.
              </>
            ),
          },
          {
            tag: '[CVD / EtOH]',
            tone: 'red',
            content: (
              <>
                <strong>Cardiometabolic Priority &amp; Alcohol Screening:</strong> CVD is the #1 cause of mortality in MASLD — statins are safe through Child-Pugh B (cap dose on resmetirom). Screen systematically with <strong>AUDIT-C</strong> &amp; advise alcohol cessation.
              </>
            ),
          },
        ]}
      />

      {/* SECTION 2: NIT THRESHOLDS, SCREENING & RULE-OUT WORKUP */}
      <SectionCard
        id="screening-nits"
        tag="Fig 1"
        title="Noninvasive Fibrosis Thresholds, Screening Eligibility & Alcohol / Liver Workup"
        subtitle="(Steps 1–4)"
        headerRight={
          <span className="text-[10.5px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Target: Clinically Significant Fibrosis (≥F2)
          </span>
        }
        bodyClassName="p-4 sm:p-5 space-y-5"
      >
        <div className="space-y-4">
          <SpectrumBar
            label="Tier-1 FIB-4 Index"
            sublabel="Age · AST · ALT · Platelets"
            mobileBadge="≥65 yr Cutoff: 2"
            mobileBadgeTone="sky"
            segments={[
              { label: '<1.3 (<2 if ≥65 yr): Low Risk', widthPct: 34, tone: 'emerald' },
              { label: '1.3–2.67: Order VCTE or ELF', widthPct: 36, tone: 'hatch-amber', borderLeft: 'amber' },
              { label: '>2.67: Direct GI / Hep Ref*', widthPct: 30, tone: 'red', borderLeft: 'white' },
            ]}
            ticks={[
              { label: 'Repeat every 1–2 yr', align: 'left' },
              { label: '1.3 (2 ≥65 yr)', leftPct: 34, tone: 'amber', bold: true },
              { label: '2.67', leftPct: 70, tone: 'red', bold: true },
              { label: '*if 2nd test unavailable', align: 'right' },
            ]}
          />

          <SpectrumBar
            label="VCTE (FibroScan) LSM"
            sublabel="Kilopascals (kPa)"
            segments={[
              { label: '<8: Low (F0–F1)', widthPct: 28, tone: 'emerald' },
              { label: '8–9.9: Confirm', widthPct: 18, tone: 'hatch-amber', borderLeft: 'amber' },
              { label: '10–19.9: F2–F3*', widthPct: 28, tone: 'amber', borderLeft: 'white' },
              { label: '≥20: Cirrhosis (F4)', widthPct: 26, tone: 'red', borderLeft: 'white' },
            ]}
            ticks={[
              { label: 'Every 3 yr (PC)', align: 'left' },
              { label: '8', leftPct: 28, tone: 'amber', bold: true },
              { label: '10', leftPct: 46, tone: 'amber', bold: true },
              { label: '20 kPa', leftPct: 74, tone: 'red', bold: true },
              { label: '*Confirm 15–<20 cACLD', align: 'right' },
            ]}
          />

          <SpectrumBar
            label="MRE (kPa) & ELF Test"
            sublabel="Confirmatory / Blood NIT"
            segments={[
              { label: 'MRE <3.1 · ELF <9.2', widthPct: 30, tone: 'emerald' },
              { label: 'MRE 3.1–4.9* · ELF 9.2–11.2† (F2–F3)', widthPct: 42, tone: 'hatch-amber', borderLeft: 'amber' },
              { label: 'MRE ≥5 · ELF ≥11.3 (F4)', widthPct: 28, tone: 'red', borderLeft: 'white' },
            ]}
            ticks={[
              { label: 'Low Risk', align: 'left' },
              { label: '3.1 / 9.2', leftPct: 30, tone: 'amber', bold: true },
              { label: '5 / 11.3', leftPct: 72, tone: 'red', bold: true },
              { label: '†Confirm ELF 9.2–9.8 · *MRE 4.5–4.9', align: 'right' },
            ]}
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] num">
          <div className="print-keep border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
            <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between gap-2">
              <span>Step 1: Who to Screen for Fibrosis (≥F2)</span>
              <span className="font-mono text-ink-800 dark:text-sky-300 shrink-0">3 High-Risk Groups</span>
            </div>
            <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
              <div className="p-2.5 rounded-xs bg-sky-50/70 dark:bg-sky-950/35 border border-sky-300 dark:border-sky-800">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-xs text-sky-900 dark:text-sky-300">1. Type 2 Diabetes (T2D)</span>
                  <span className="font-mono text-[10px] font-bold text-sky-800 dark:text-sky-300">~65% MASLD · ~23% F2–F4</span>
                </div>
                <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1 leading-snug">
                  May proceed <strong>directly to imaging-based NIT</strong> (skipping FIB-4) if VCTE / MRE readily available; FIB-4 false-negative rate is 21.1% in T2D.
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-xs bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-300 dark:border-emerald-800">
                  <div className="font-mono font-bold text-[10.5px] text-emerald-800 dark:text-emerald-300">2. Overweight / Obesity + ≥1 RF</div>
                  <div className="text-[10px] text-slate-700 dark:text-slate-300 mt-1 leading-snug">
                    ↑Waist, ↑TG, ↓HDL-C, HTN, prediabetes, or IR (11% F2+ vs 0% with obesity alone).
                  </div>
                </div>
                <div className="p-2.5 rounded-xs bg-amber-50/60 dark:bg-amber-950/25 border border-amber-300 dark:border-amber-800">
                  <div className="font-mono font-bold text-[10.5px] text-amber-800 dark:text-amber-300">3. Steatosis / ↑ALT-AST</div>
                  <div className="text-[10px] text-slate-700 dark:text-slate-300 mt-1 leading-snug">
                    Incidental steatosis on any imaging (~11% high risk) or elevated ALT / AST (HK ULN: 35 M / 25 F U/L).
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="print-keep border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Step 2: Alcohol Screening &amp; Secondary Workup (Fig 2)
            </div>
            <ul className="p-3 space-y-1.5 text-slate-700 dark:text-slate-300 leading-snug">
              <li>• <strong>Standardised Alcohol Screen (All):</strong> <strong>AUDIT-C</strong> (≥4 men, ≥3 women = positive) OR <strong>NIAAA single question</strong> (&ldquo;≥4 [women] / ≥5 [men] drinks / day in past year&rdquo;; ≥1 = quantify weekly intake).</li>
              <li>• <strong>MetALD Threshold:</strong> MASLD + moderate alcohol (<strong>≥2 drinks/day [140–350 g/wk] women</strong>; <strong>≥3 drinks/day [210–420 g/wk] men</strong>).</li>
              <li>• <strong>Core Labs:</strong> CBC + LFTs (protein, albumin, bilirubin, ALT, AST, ALP). Review steatogenic drugs (oestrogens, steroids, amiodarone, methotrexate).</li>
              <li>• <strong>If ↑ALT/AST, Rule Out Other Causes:</strong> <strong>HCV Ab</strong> with reflex RNA; consider <strong>HBsAg, HBsAb</strong> (selective HBcAb IgG), <strong>ANA, AMA, ASMA, Ig, ferritin &amp; TSAT, caeruloplasmin, A1AT</strong>.</li>
            </ul>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 3: INTERACTIVE TOOLS */}
      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <ToolCard
          tag="Tool 1A"
          title="FIB-4, Two-Tier NIT & Baveno VII Stratifier"
          subtitle="(Steps 3–4)"
          onReset={resetFib4}
          output={
            <ToolOutputBox
              tone={fib4Result.tone}
              eyebrow={fib4Result.eyebrow}
              title={fib4Result.title}
              copyText={fib4Result.copyText}
            >
              <p>{fib4Result.action}</p>
              {fib4Result.alerts.length > 0 && (
                <div className="pt-1.5 mt-1.5 border-t border-slate-200/70 dark:border-slate-700/70 font-mono text-[10px] text-red-700 dark:text-red-300 leading-snug">
                  {fib4Result.alerts.join(' · ')}
                </div>
              )}
            </ToolOutputBox>
          }
        >
          <RangeStepper
            label="1. Patient Age (years)"
            hint={
              age < 35
                ? 'Age <35 yr: FIB-4 suboptimal; consider imaging NIT if ≥3 RFs'
                : age >= 65
                ? 'Age ≥65 yr: Raised FIB-4 cutoff 2 (reduces false+)'
                : 'Age 35–64 yr: Standard FIB-4 cutoff 1.3'
            }
            value={age}
            min={18}
            max={85}
            step={1}
            onChange={setAge}
            marks={['18', '35', '50', '65', '85']}
          />

          <div className="grid grid-cols-3 gap-2">
            <div className="p-2 rounded-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
              <label htmlFor="masld-ast" className="block text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
                AST (U/L)
              </label>
              <input
                id="masld-ast"
                type="number"
                min={5}
                max={500}
                value={ast}
                onChange={(e) => setAst(Math.max(5, Math.min(500, Number(e.target.value) || 5)))}
                className="mt-0.5 w-full font-mono font-bold text-sm bg-transparent text-ink-900 dark:text-white focus:outline-none"
              />
            </div>
            <div className="p-2 rounded-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
              <label htmlFor="masld-alt" className="block text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
                ALT (U/L)
              </label>
              <input
                id="masld-alt"
                type="number"
                min={5}
                max={500}
                value={alt}
                onChange={(e) => setAlt(Math.max(5, Math.min(500, Number(e.target.value) || 5)))}
                className="mt-0.5 w-full font-mono font-bold text-sm bg-transparent text-ink-900 dark:text-white focus:outline-none"
              />
            </div>
            <div className="p-2 rounded-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
              <label htmlFor="masld-plt" className="block text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
                Plt (×10⁹/L)
              </label>
              <input
                id="masld-plt"
                type="number"
                min={30}
                max={600}
                value={plt}
                onChange={(e) => setPlt(Math.max(30, Math.min(600, Number(e.target.value) || 30)))}
                className="mt-0.5 w-full font-mono font-bold text-sm bg-transparent text-ink-900 dark:text-white focus:outline-none"
              />
            </div>
          </div>

          <SegmentedControl<NitMode>
            label="2. Second-Tier / Confirmatory NIT (Optional)"
            cols={4}
            value={nitMode}
            onChange={setNitMode}
            options={[
              { value: 'none', label: 'FIB-4 Only' },
              { value: 'vcte', label: 'VCTE (kPa)' },
              { value: 'elf', label: 'ELF Score' },
              { value: 'mre', label: 'MRE (kPa)' },
            ]}
          />

          {nitMode === 'vcte' && (
            <RangeStepper label="VCTE LSM (kPa)" value={vcte} displayValue={`${vcte} kPa`} min={2} max={35} step={0.5} onChange={setVcte} marks={['2', '8', '10', '15', '20', '25', '35']} />
          )}
          {nitMode === 'elf' && (
            <RangeStepper label="ELF Score (Blood Biomarker)" value={elf} min={7} max={13} step={0.1} onChange={setElf} marks={['7', '9.2', '9.8', '11.3', '13']} />
          )}
          {nitMode === 'mre' && (
            <RangeStepper label="MRE LSM (kPa)" value={mre} displayValue={`${mre} kPa`} min={1.5} max={8} step={0.1} onChange={setMre} marks={['1.5', '3.1', '4.5', '5', '8']} />
          )}
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          tagTone="red"
          title="MASH Therapy, DDI & 12 mo Response Selector"
          subtitle="(Figs 4–5)"
          onReset={resetMash}
          output={
            <ToolOutputBox
              tone={mashResult.tone}
              eyebrow={mashResult.eyebrow}
              title={mashResult.title}
              copyText={mashResult.copyText}
            >
              <p>{mashResult.detail}</p>
              {mashResult.ddis.length > 0 && (
                <div className="pt-1.5 mt-1.5 border-t border-slate-200/70 dark:border-slate-700/70 font-mono text-[10px] text-red-700 dark:text-red-300 leading-snug">
                  {mashResult.ddis.join(' · ')}
                </div>
              )}
            </ToolOutputBox>
          }
        >
          <SegmentedControl<MashStage>
            label="1. Confirmed Fibrosis Stage"
            cols={4}
            value={stage}
            onChange={handleStageChange}
            activeTone={stage === 'f4decomp' ? 'red' : 'ink'}
            options={[
              { value: 'f0f1', label: 'F0–F1' },
              { value: 'f2f3', label: 'F2–F3' },
              { value: 'f4comp', label: 'F4 Comp' },
              { value: 'f4decomp', label: 'F4 Decomp' },
            ]}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <SegmentedControl<WeightBand>
              label="2. Weight (Resmetirom)"
              cols={2}
              value={weightBand}
              onChange={setWeightBand}
              options={[
                { value: 'lt100', label: '<100 kg' },
                { value: 'ge100', label: '≥100 kg' },
              ]}
            />
            <SegmentedControl<ResponseState>
              label="3. 12 mo Repeat NIT"
              cols={2}
              value={resp}
              onChange={handleRespChange}
              activeTone="amber"
              options={[
                { value: 'init', label: 'Start' },
                { value: 'sig', label: '≥25%/20%↓' },
                { value: 'mod', label: '<25%/20%↓' },
                { value: 'worse', label: 'No ↓ / Worse' },
              ]}
            />
          </div>

          <div className="space-y-1">
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              4. Comorbidities &amp; Concomitant Meds / DDIs
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <FlagToggle label="T2D / Obesity / CVD / CKD" active={metabolic} tone="sky" onToggle={() => setMetabolic((v) => !v)} />
              <FlagToggle label="Taking Statin" sublabel="Dose cap check" active={statin} tone="amber" onToggle={() => setStatin((v) => !v)} />
              <FlagToggle label="Mod CYP2C8i (Clopidogrel)" sublabel="60 mg once daily" active={modCyp} tone="amber" onToggle={toggleModCyp} />
              <FlagToggle label="Strong CYP2C8i (Gemfibrozil)" sublabel="Contraindicated" active={strongCyp} tone="red" onToggle={toggleStrongCyp} />
              <FlagToggle label="Taking Pioglitazone" sublabel="Max 15 mg once daily" active={pio} tone="amber" onToggle={() => setPio((v) => !v)} />
              <FlagToggle label="Overt Thyroid Disease" sublabel="Treat first" active={thyroid} tone="red" onToggle={() => setThyroid((v) => !v)} />
            </div>
          </div>
        </ToolCard>
      </section>

      {/* SECTION 4: END-TO-END FLOWCHART */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="AGA 2026 End-to-End MASLD / MASH Management Flowchart"
        subtitle="(Figs 1 & 4)"
        rootEyebrow="Universal Entry: Steps 1 & 2 (Primary Care · Endocrine · Cardio · Obesity · GI)"
        rootTitle="Identify At-Risk Group → Alcohol Screen (AUDIT-C) + CBC / LFTs (Rule Out Other Liver Disease if ↑ALT/AST) → Lifestyle & CVD Control"
        urgentCallout={
          <>
            <strong className="font-mono uppercase text-[9.5px] mr-1">Direct Imaging (&rsquo;26 Δ):</strong>
            Skip FIB-4 → VCTE / MRE if readily available (especially in T2D).
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'low', label: 'Low Risk' },
          { id: 'confirm', label: 'Confirmatory' },
          { id: 'f2f3', label: 'MASH F2–F3' },
          { id: 'f4', label: 'Cirrhosis F4' },
        ]}
        branches={[
          {
            id: 'low',
            stepTag: 'LOW RISK (F0–F1)',
            title: 'Primary Care / Endocrine',
            tone: 'emerald',
            body: (
              <ul className="space-y-1">
                <li>• FIB-4 &lt;1.3 (&lt;2 if ≥65 yr) OR VCTE &lt;8 / ELF &lt;9.2 / MRE &lt;3.1</li>
                <li>• <strong>Weight Goal:</strong> ≥5% loss + stop alcohol + statins / CVD control</li>
                <li>• <strong>Weight Rx:</strong> Tirzepatide / semaglutide</li>
                <li>• <strong>T2D Rx:</strong> Tirzepatide / semaglutide / pioglitazone / SGLT2i</li>
              </ul>
            ),
            footer: <span className="font-mono text-[10px]">Repeat FIB-4 every 1–2 yr (or NIT every 3 yr)</span>,
          },
          {
            id: 'confirm',
            stepTag: 'GI CONFIRMATORY ZONE',
            title: 'Confirm Borderline F2 / cACLD',
            tone: 'sky',
            body: (
              <ul className="space-y-1">
                <li>• Trigger: VCTE ≥8 kPa or ELF ≥9.2 (or FIB-4 &gt;2.67 if no 2nd test)</li>
                <li>• <strong>VCTE 8–9.9</strong> or <strong>ELF 9.2–9.8:</strong> confirm with 2nd test (MRE, repeat VCTE, ELF, or biopsy)</li>
                <li>• <strong>VCTE 15–&lt;20</strong> or <strong>MRE 4.5–&lt;5:</strong> confirm stage vs cirrhosis</li>
              </ul>
            ),
            footer: <span className="font-mono text-[10px]">Biopsy only if discordant NITs</span>,
          },
          {
            id: 'f2f3',
            stepTag: 'MASH F2–F3 (NON-CIRRHOTIC)',
            title: 'Resmetirom &/or Semaglutide',
            tone: 'amber',
            body: (
              <ul className="space-y-1">
                <li>• Confirmed VCTE 8–19.9 / MRE 3.1–4.9 / ELF 9.2–11.2</li>
                <li>• <strong>Weight Goal:</strong> ≥10% loss + MDT care</li>
                <li>• <strong>MASH Rx:</strong> Resmetirom (80 / 100 mg once daily) &amp;/or semaglutide 2.4 mg weekly</li>
                <li>• Tailor by T2D, CVD, CKD, HFpEF, OSA</li>
              </ul>
            ),
            footer: <span className="font-mono text-[10px]">Repeat NIT at ~12 mo for response</span>,
          },
          {
            id: 'f4',
            stepTag: 'CIRRHOSIS (STAGE F4)',
            title: 'Hepatology + HCC & CSPH',
            tone: 'red',
            body: (
              <ul className="space-y-1">
                <li>• VCTE ≥20 kPa, MRE ≥5 kPa, or ELF ≥11.3</li>
                <li>• <strong>Start HCC surveillance</strong> (3 yr HCC 5.25% if MRE ≥5)</li>
                <li>• <strong>Baveno VII CSPH:</strong> NSBB or endoscopy variceal screen</li>
                <li>• <strong>NO resmetirom</strong>; GLP-1RA safe in compensated F4 (unproven liver benefit)</li>
              </ul>
            ),
            footer: <span className="font-mono text-[10px]">Decomp: NO bariatric / caution statin</span>,
          },
        ]}
        bottomContent={
          <div className="space-y-2">
            <div className="print-keep border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 rounded-xs px-4 py-2.5 text-[11.5px] text-slate-700 dark:text-slate-200">
              <span className="font-mono text-[10px] font-bold uppercase text-ink-900 dark:text-sky-300 mr-1.5">
                12 mo Repeat NIT Decision Rule (MASH F2–F3)
              </span>
              <strong>Significant LSM improvement</strong> (VCTE ≥25% or MRE ≥20%↓) → Continue &amp; monitor annually. <strong>Moderate improvement</strong> (VCTE &lt;25% / MRE &lt;20%↓) → Consider combination therapy. <strong>Unchanged / worse</strong> → Consider stopping (only stop semaglutide if no other indication), switching, or combination therapy.
            </div>
            <div className="print-keep border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/25 rounded-xs px-4 py-2 text-[11px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300 mr-1.5">
                Sequential Combination Strategy
              </span>
              Post-hoc MAESTRO-NASH data show ≥5% weight loss and resmetirom confer <strong>independent, complementary</strong> histological benefits. In treatment-naïve patients, prefer a <strong>sequential approach</strong> tailored to T2D, obesity, CVD, CKD, HFpEF, cost, and access.
            </div>
          </div>
        }
      />

      {/* SECTION 5: PHARMACOTHERAPY MATRIX */}
      <SectionCard
        id="pharmacology"
        tag="Fig 3"
        title="MASLD / MASH & Cardiometabolic Pharmacotherapy Matrix"
        subtitle="(Fig 5 & Text)"
        headerRight={
          <div className="flex items-center gap-2.5 text-[10.5px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs" />FDA MASH F2–F3</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 bg-sky-600 rounded-xs" />Metabolic / Off-Label</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 bg-red-600 rounded-xs" />Avoid / Caution</span>
          </div>
        }
        bodyClassName="p-4 sm:p-5 space-y-4"
      >
        <ResponsiveMatrix
          rows={DRUG_ROWS}
          columns={DRUG_COLS}
          getRowKey={(r) => r.name}
          renderCardTitle={(r) => r.name}
          renderCardBadge={(r) => ({ label: r.tag, tone: r.tone })}
          renderCardMeta={(r) => <span className="font-mono text-[10px]">{r.examples}</span>}
          caption="AGA 2026 MASLD and MASH pharmacotherapy matrix"
        />

        <div className="grid sm:grid-cols-2 gap-3 text-[11px] num">
          <div className="print-keep p-2.5 rounded-xs bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900">
            <div className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">
              Resmetirom Drug-Drug Interaction Caps
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              <strong>Avoid strong CYP2C8 inhibitors</strong> (gemfibrozil). With moderate CYP2C8 inhibitors (clopidogrel) → <strong>60 mg once daily</strong>. Cap statins: <strong>rosuvastatin / simvastatin ≤20 mg once daily</strong>; <strong>atorvastatin / pravastatin ≤40 mg once daily</strong>. Cap <strong>pioglitazone ≤15 mg once daily</strong>.
            </p>
          </div>
          <div className="print-keep p-2.5 rounded-xs bg-sky-50/40 dark:bg-sky-950/20 border border-sky-200 dark:border-sky-900">
            <div className="font-mono text-[10px] font-bold uppercase text-sky-800 dark:text-sky-300">
              Incretin Safety &amp; Non-Beneficial T2D Drugs
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              Titrate semaglutide / tirzepatide every 4 wk; watch <strong>sarcopenia</strong>, GI dehydration (renal check), and adjust insulin / SU. <strong>Metformin, sulfonylureas, insulin, and DPP-4i</strong> have <em>no</em> proven histological benefit on steatohepatitis in RCTs.
            </p>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 6: CARDIOMETABOLIC, LIFESTYLE & CONFIRMATORY NIT MATRIX */}
      <section id="cardiometabolic" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard
          tag="Fig 4A"
          title="Lifestyle, CVD Control & Bariatric Surgery"
          subtitle="(Fig 3)"
          headerRight={<span className="font-mono text-[10.5px] font-bold text-ink-800 dark:text-sky-300">All Risk Tiers</span>}
          bodyClassName="p-4 space-y-2.5 text-xs flex flex-col justify-between"
        >
          <div className="space-y-2">
            <div className="print-keep p-2.5 rounded-xs border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-emerald-800 dark:text-emerald-300 mt-0.5 shrink-0">01</span>
              <div><strong className="text-slate-900 dark:text-white">Dose-Response Weight Loss:</strong> <strong>≥5%</strong> reduces steatosis &amp; improves metabolism (low-risk goal); <strong>≥7%</strong> resolves MASH; <strong>≥10%</strong> improves liver fibrosis (high-risk F2+ goal).</div>
            </div>
            <div className="print-keep p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 mt-0.5 shrink-0">02</span>
              <div><strong className="text-slate-900 dark:text-white">Diet, Exercise &amp; Alcohol Cessation:</strong> Mediterranean diet + <strong>150–300 min/wk moderate</strong> (3–6 METs) or <strong>75–150 min/wk vigorous</strong> exercise (even in lean MASLD). <strong>Discourage ALL alcohol</strong> (even low intake raises cirrhosis &amp; cancer risk).</div>
            </div>
            <div className="print-keep p-2.5 rounded-xs border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-sky-800 dark:text-sky-300 mt-0.5 shrink-0">03</span>
              <div><strong className="text-slate-900 dark:text-white">Bariatric / Metabolic Surgery:</strong> BRAVES RCT showed 3.6× (RYGB) &amp; 3.7× (SG) MASH resolution vs lifestyle. In <strong>compensated MASH cirrhosis</strong>, reduces MALO by 72% &amp; decompensation by 80% (experienced centres + portal HTN workup + pre / post alcohol monitoring). <strong>Contraindicated in decompensated cirrhosis.</strong></div>
            </div>
            <div className="print-keep p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 mt-0.5 shrink-0">04</span>
              <div><strong className="text-slate-900 dark:text-white">Statins &amp; Lipid Safety:</strong> Safe &amp; recommended across MASLD, MASH, mild ↑ALT/AST, and <strong>Child-Pugh A/B cirrhosis</strong>. Avoid or use reduced dose in <strong>decompensated (Child-Pugh C) cirrhosis</strong>. Ezetimibe, PCSK9i, icosapent ethyl safe.</div>
            </div>
          </div>
          <div className="px-3 py-2 rounded-xs bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-[10.5px] text-amber-900 dark:text-amber-200 leading-snug">
            <strong>Cardiovascular Mandate:</strong> CVD drives mortality in MASLD prior to cirrhosis — control LDL-C, BP, and HbA1c aggressively at every visit.
          </div>
        </SectionCard>

        <SectionCard
          tag="Fig 4B"
          title="GI / Hepatology Confirmatory NIT Matrix"
          subtitle="(Fig 1)"
          headerRight={<span className="font-mono text-[10.5px] font-bold text-ink-800 dark:text-sky-300">VCTE · MRE · ELF</span>}
          bodyClassName="p-3 sm:p-4 space-y-2.5"
        >
          <ResponsiveMatrix
            rows={NIT_MATRIX_ROWS}
            columns={NIT_COLS}
            getRowKey={(r) => r.stage}
            renderCardTitle={(r) => r.stage}
            renderCardBadge={(r) => ({ label: r.action, tone: r.tone })}
            caption="GI and hepatology confirmatory noninvasive test matrix"
          />
          <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-snug">
            <strong>Specialty NITs &amp; Operator Caveat:</strong> 2D-SWE, pSWE, FAST, Agile scores, and MRI cT1 may assist in specialty clinics. Consider repeating elevated primary care VCTE due to operator / machine variability. *Confirm fibrosis stage vs cirrhosis in VCTE 15–&lt;20 kPa or MRE 4.5–&lt;5 kPa.
          </p>
        </SectionCard>
      </section>

      {/* SECTION 7: 12-MONTH RESPONSE & CIRRHOSIS / CSPH */}
      <SectionCard
        id="response-cirrhosis"
        tag="Fig 5"
        tagTone="red"
        title="12-Month MASH Therapy Response & Cirrhosis / CSPH Monitoring"
        subtitle="(Fig 4 & Baveno VII)"
        headerRight={
          <span className="font-mono text-[10.5px] font-bold text-amber-800 dark:text-amber-300">
            Repeat Imaging NIT at ~12 mo
          </span>
        }
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'sig',
              badge: 'Significant Improvement',
              subtitle: 'Continue',
              title: 'VCTE LSM ≥25%↓ OR MRE LSM ≥20%↓',
              tone: 'emerald',
              items: [
                <>Validated noninvasive surrogate of histological improvement.</>,
                <><strong>Action:</strong> Continue current MASH therapy and monitor annually.</>,
                <><em>Exception:</em> If NIT remains consistent with F2–F3 despite significant drop, reasonable to consider combination therapy.</>,
              ],
              footer: <span className="font-mono text-[10px]">Annual imaging NIT + LFT / metabolic check</span>,
            },
            {
              id: 'mod',
              badge: 'Moderate Improvement',
              subtitle: 'Add / Combo',
              title: 'VCTE LSM <25%↓ OR MRE LSM <20%↓',
              tone: 'amber',
              items: [
                <>Partial response while remaining in high-risk fibrosis range.</>,
                <><strong>Action:</strong> Consider <strong>combination therapy</strong> (e.g., adding resmetirom to GLP-1RA or vice versa) + intensify weight loss.</>,
                <><em>Exception:</em> If NIT already regressed to F0–F1, continue monotherapy &amp; monitor annually.</>,
              ],
              footer: <span className="font-mono text-[10px]">Assess adherence &amp; GLP-1 weight confounding</span>,
            },
            {
              id: 'worse',
              badge: 'Unchanged or Worse',
              subtitle: 'Stop / Switch',
              title: 'No LSM Drop or Progression Toward F4',
              tone: 'red',
              items: [
                <>Re-check adherence, alcohol intake, and metabolic control.</>,
                <><strong>Action:</strong> Consider stopping, switching agent, or adding combination therapy.</>,
                <><em>Rule:</em> Only stop <strong>semaglutide</strong> if patient has <strong>no other indication</strong> (T2D, obesity, CVD, CKD).</>,
              ],
              footer: <span className="font-mono text-[10px]">Evaluate for cirrhosis / HCC if progressing</span>,
            },
          ]}
          bundleTitle="Resmetirom Lab Safety & Baveno VII Cirrhosis Surveillance Bundle"
          bundleTone="ink"
          bundleItems={[
            <><strong>Resmetirom Baseline Thyroid:</strong> Check TSH / free T4 before starting; treat overt hypo/hyperthyroidism first. No routine repeat unless symptomatic (central FT4 suppression expected).</>,
            <><strong>Resmetirom LFT Schedule:</strong> Check liver panel at <strong>baseline, 3, 6, and 12 mo</strong> (transient month-1 ALT/AST elevation can occur, especially with statins).</>,
            <><strong>HCC Surveillance Threshold:</strong> Initiate regular HCC surveillance once cirrhosis confirmed: <strong>VCTE ≥20 kPa</strong>, <strong>MRE ≥5 kPa</strong> (3 yr HCC 5.25% vs 0.35%), or <strong>ELF ≥11.3</strong>. In HK CHB co-management, follow 6-monthly AFP + USG.</>,
            <><strong>Baveno VII CSPH Criteria:</strong> High risk if <strong>VCTE 20–25 kPa + Plt &lt;150 ×10⁹/L</strong> or <strong>VCTE 15–20 kPa + Plt &lt;110 ×10⁹/L</strong> (or VCTE ≥25 kPa) → consider <strong>NSBB</strong> or variceal endoscopy.</>,
          ]}
        />
      </SectionCard>

      {/* SECTION 8: IMPLEMENTATION FRAMEWORK & PEARLS */}
      <SectionCard
        id="implementation"
        tag="Tbl 1"
        title="Pragmatic Implementation Framework & Equity Roadmap"
        subtitle="(Fig 6 · CFIR + Proctor)"
        bodyClassName="p-4 sm:p-5 space-y-4"
      >
        <ResponsiveMatrix
          rows={IMPL_ROWS}
          columns={IMPL_COLS}
          getRowKey={(r) => r.domain}
          renderCardTitle={(r) => r.domain}
          renderCardBadge={(r) => ({ label: r.badge, tone: r.tone })}
          caption="AGA 2026 MASLD health-system implementation framework"
        />

        <CollapsiblePearls
          items={[
            {
              title: 'FIB-4 Age Nuances (<35 yr & ≥65 yr) & Emerging Primary-Care Scores',
              badge: 'Interpretation',
              tone: 'sky',
              content: (
                <>
                  In adults <strong>≥65 yr</strong>, raising the FIB-4 cutoff from 1.3 to <strong>2</strong> drops the false-positive rate from 52% to 15% (false-negative 13%) — however, clinical judgment still justifies VCTE / ELF case-finding in older patients with FIB-4 1.3–2 plus T2D and multiple metabolic risk factors. Conversely, FIB-4 performs suboptimally in adults <strong>&lt;35 yr</strong>; young adults with both T2D and obesity (≥3 risk factors) have ~15.7% fibrosis prevalence and may merit direct imaging NIT. Serial FIB-4 testing boosts cirrhosis / HCC sensitivity from 60.6% to 80.7%. Emerging scores (LiverPRO, SAFE, LiverRisk) may supplement FIB-4 as validation matures.
                </>
              ),
            },
            {
              title: 'Why Vitamin E Is Deprioritised & Interpreting LSM After Rapid Weight Loss',
              badge: 'Safety',
              tone: 'amber',
              content: (
                <>
                  <strong>Vitamin E</strong> improved steatohepatitis only in non-diabetic MASH without fibrosis benefit and failed in T2D RCTs; given potential risks of prostate cancer (SELECT), haemorrhagic stroke / bleeding (especially on anticoagulants), and all-cause mortality, it is <strong>not recommended</strong> when other therapies are available. When monitoring patients on <strong>GLP-1RAs</strong> at 12 mo, interpret VCTE / MRE cautiously because substantial weight loss itself can confound liver stiffness measurements; also monitor muscle mass to prevent <strong>sarcopenia</strong>.
                </>
              ),
            },
            {
              title: 'HK Cross-Reference: Local ALT ULN, T2D & CHB Alignment',
              badge: 'HK Local',
              tone: 'teal',
              content: (
                <>
                  <strong>AGA 2026-07</strong> provides detailed MASLD / MASH fibrosis screening (FIB-4 → VCTE / ELF), MASH F2–F3 pharmacotherapy, and resmetirom statin dose caps alongside Hong Kong diabetes care (HKRF DM 2023). In Hong Kong co-management with chronic hepatitis B (HK PHCC Jan 2026), retain sex-specific HK ALT ULN (<strong>35 U/L male / 25 U/L female</strong>) and <strong>6-monthly AFP + ultrasound</strong> HCC surveillance.
                </>
              ),
            },
          ]}
        />
      </SectionCard>

      {/* SECTION 9: REFERRAL & CSPH TRIAGE */}
      <ReferralTriage
        tag="Tbl 2"
        title="GI / Hepatology Referral, Cirrhosis & Multidisciplinary Triage Matrix"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Urgent Hepatology / Cirrhosis',
            tone: 'red',
            items: [
              <><strong>Suspected Cirrhosis (F4):</strong> VCTE ≥20 kPa, MRE ≥5 kPa, ELF ≥11.3, or clinical signs of decompensation</>,
              <><strong>Baveno VII CSPH Risk:</strong> VCTE 20–25 kPa + Plt &lt;150 ×10⁹/L, VCTE 15–20 kPa + Plt &lt;110 ×10⁹/L, or VCTE ≥25 kPa (NSBB / endoscopy)</>,
              <><strong>Other Liver Diseases:</strong> Positive viral hepatitis (HCV RNA+, HBsAg+), autoimmune, haemochromatosis, Wilson, or A1AT</>,
              <><strong>MetALD / Heavy Alcohol:</strong> Positive AUDIT-C with advanced fibrosis or cirrhosis — co-manage with hepatology &amp; addiction care</>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'GI / Hepatology Specialty',
            tone: 'amber',
            items: [
              <><strong>High-Risk 2nd-Tier NIT:</strong> VCTE LSM ≥8 kPa or ELF ≥9.2 for confirmatory fibrosis staging</>,
              <><strong>High FIB-4 Without 2nd Test:</strong> FIB-4 &gt;2.67 (direct referral) or FIB-4 ≥1.3 (≥2 if ≥65 yr) when VCTE / ELF unavailable</>,
              <><strong>MASH-Directed Therapy:</strong> Confirmed F2–F3 candidates for resmetirom, semaglutide 2.4 mg weekly, or combination therapy</>,
              <><strong>Discordant NITs / Biopsy:</strong> Conflicting VCTE / ELF / MRE results or uncertainty between F3 and compensated F4</>,
            ],
          },
          {
            priorityLabel: 'Routine / MDT',
            title: 'Primary Care, Endo & Cardio',
            tone: 'slate',
            items: [
              <>Manage low-risk MASLD (FIB-4 &lt;1.3 [&lt;2 if ≥65 yr] or VCTE &lt;8 kPa / ELF &lt;9.2) longitudinally with dietitians, endocrinologists, obesity specialists, and cardiologists.</>,
              <>Repeat FIB-4 every 1–2 years (or VCTE / ELF every 3 years), target ≥5% weight loss, and optimise T2D / lipids / BP.</>,
              <>Reinforce zero alcohol and document AUDIT-C systematically.</>,
            ],
          },
        ]}
        sourceNote={
          <>
            Source: <em>Kanwal F, Bril F, Wong VWS, et al. AGA Clinical Care Pathway for MASLD. Gastroenterology 2026;171:164–183</em> (gastro.org/MASLD).
          </>
        }
      />
    </div>
  );
}
