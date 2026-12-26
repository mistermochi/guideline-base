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

type AgeCat = 'lt65' | '65_74' | 'ge75';

interface DrugRow {
  name: string;
  examples: string;
  tag: string;
  tagTone: ClinicalTone;
  role: string;
  target: string;
  note: string;
}

const DRUG_DATA: DrugRow[] = [
  {
    name: 'Apixaban',
    examples: '5 mg PO BD (Reduce: 2.5 mg BD)',
    tag: 'DOAC [I A]',
    tagTone: 'emerald',
    role: '1st-Line OAC',
    target: '≥2 of: ≥80y, ≤60kg, Cr ≥133 · OR CrCl 15–29',
    note: 'Lowest major GI bleed profile; avoid if CrCl <15. Never reduce to 2.5 mg BD unless strict ≥2 ABC criteria or CrCl 15–29 met.',
  },
  {
    name: 'Rivaroxaban',
    examples: '20 mg PO once daily w/ food (Reduce: 15 mg once daily)',
    tag: 'DOAC [I A]',
    tagTone: 'emerald',
    role: '1st-Line OAC',
    target: '15 mg once daily if CrCl 15–49 · Avoid <15',
    note: 'MUST take with food for full bioavailability. Once-daily dosing aids adherence; avoid with strong dual CYP3A4/P-gp inhibitors.',
  },
  {
    name: 'Edoxaban',
    examples: '60 mg PO once daily (Reduce: 30 mg once daily)',
    tag: 'DOAC [I A]',
    tagTone: 'emerald',
    role: '1st-Line OAC',
    target: '30 mg if CrCl 15–50, ≤60kg, or P-gp inh.',
    note: 'Caution if CrCl >95 mL/min (reduced efficacy vs warfarin). Avoid if CrCl <15.',
  },
  {
    name: 'Dabigatran',
    examples: '150 mg PO BD (110 mg BD if ≥80y/verapamil)',
    tag: 'DOAC [I A]',
    tagTone: 'emerald',
    role: '1st-Line OAC',
    target: 'CONTRAINDICATED if CrCl <30',
    note: '110 mg BD if ≥80y, concomitant verapamil, or high GI bleed risk. Specific reversal agent: idarucizumab. Watch dyspepsia.',
  },
  {
    name: 'Warfarin / VKA',
    examples: 'Target INR 2.0–3.0 (TTR ≥70%)',
    tag: 'DOAC [I A]',
    tagTone: 'emerald',
    role: 'Mech Valve / MS / ESRD',
    target: 'ONLY option if Mech Valve, Mod–Sev MS, CrCl <15',
    note: 'Keep stable frail ≥75y VKA patients on VKA if TTR ≥70% (FRAIL-AF [IIb]). Reversal: 4F-PCC + IV Vitamin K.',
  },
  {
    name: 'Beta-Blockers',
    examples: 'Metoprolol · Bisoprolol · Carvedilol · Nebivolol',
    tag: 'Rate [I B]',
    tagTone: 'sky',
    role: '1st-Line Rate (All LVEF)',
    target: 'Resting HR <110 bpm',
    note: '1st-line rate control across ALL LVEF (HFrEF & HFpEF). Avoid in decompensated shock or pre-excited WPW AF.',
  },
  {
    name: 'Non-DHP CCBs',
    examples: 'Diltiazem 120–360 mg · Verapamil 120–480 mg',
    tag: 'Rate [I B]',
    tagTone: 'sky',
    role: '1st-Line Rate (LVEF >40%)',
    target: 'ONLY if LVEF >40% (Avoid HFrEF)',
    note: 'Negative inotropy — contraindicated in HFrEF (LVEF ≤40%) [III]. Verapamil inhibits P-gp (reduce dabigatran/edoxaban).',
  },
  {
    name: 'Digoxin',
    examples: '0.0625–0.25 mg PO once daily',
    tag: 'Rate [I B]',
    tagTone: 'sky',
    role: 'Adjunct / HFrEF / Sedentary',
    target: 'Serum Level <1.2 ng/mL · Renal Clear.',
    note: 'Effective for resting HR (not exercise); useful adjunct in HFrEF. Monitor K+, CrCl, and toxicity; avoid in WPW.',
  },
  {
    name: 'Flecainide / Propafenone',
    examples: 'Class Ic (Oral or Pill-in-the-Pocket)',
    tag: 'AAD [I A]',
    tagTone: 'amber',
    role: '1st-Line AAD (No SHD)',
    target: 'AVOID in CAD, MI, LVH >14mm, HFrEF [III]',
    note: 'Always co-prescribe AV nodal blocker (prevents 1:1 atrial flutter conduction). Monitor QRS widening (<25% increase).',
  },
  {
    name: 'Dronedarone',
    examples: '400 mg PO BD with meals',
    tag: 'AAD [I A]',
    tagTone: 'amber',
    role: '1st-Line AAD (CAD/HFpEF)',
    target: 'AVOID in Permanent AF or NYHA III–IV / HFrEF',
    note: 'Class I in CAD, valvular HD, and HFpEF/HFmrEF. Monitor LFTs and Cr; do not combine with strong CYP3A4 inhibitors.',
  },
  {
    name: 'Amiodarone',
    examples: 'Load then 200 mg PO once daily',
    tag: 'AAD [I A]',
    tagTone: 'amber',
    role: 'HFrEF / Refractory AAD',
    target: 'Safe in HFrEF · Multi-Organ Toxicity',
    note: 'Most effective AAD for sinus maintenance. Monitor baseline & periodic TFT, LFT, PFT/CXR, QTc (<500 ms), and warfarin/digoxin interactions.',
  },
];

const LAAO_ROWS = [
  {
    modality: 'Percutaneous LAAO',
    cls: 'Class IIb',
    tone: 'amber' as ClinicalTone,
    indication: 'Patients with AF and contraindications to long-term OAC (e.g., recurrent life-threatening ICH/GI bleed).',
    nuance: 'Requires post-implant antiplatelet/OAC regimen; NOT a substitute if OAC is tolerated.',
  },
  {
    modality: 'Surgical LAAO',
    cls: 'Class I B / IIa',
    tone: 'emerald' as ClinicalTone,
    indication: 'Concomitant [I B] during cardiac surgery in AF patients; Endoscopic/hybrid [IIa].',
    nuance: 'Adjunct to OAC (LAAOS III) — continue OAC post-op based on CHA₂DS₂-VA.',
  },
  {
    modality: 'Subclinical AF',
    cls: 'AHREs · IIb',
    tone: 'sky' as ClinicalTone,
    indication: 'Device-detected AHREs in patients with elevated stroke risk & low bleeding risk.',
    nuance: 'NOAH-AFNET 6 & ARTESiA: modest stroke reduction offset by ↑major bleeding; monitor for clinical AF.',
  },
  {
    modality: 'Atrial Flutter',
    cls: 'CTI Ablation [I A]',
    tone: 'slate' as ClinicalTone,
    indication: 'Symptomatic typical (cavotricuspid isthmus-dependent) atrial flutter.',
    nuance: 'Apply identical CHA₂DS₂-VA OAC rules as AF; high subsequent AF incidence.',
  },
];

const COMORBID_ROWS = [
  {
    domain: 'Hypertension [C]',
    cls: 'Class I B',
    clsTone: 'emerald' as ClinicalTone,
    target: '120–129 / 70–79',
    standard: 'BP-lowering therapy (ACEi/ARB preferred) to reduce AF recurrence, progression, and stroke/bleeding risk.',
  },
  {
    domain: 'Heart Failure [C]',
    cls: 'Class I A',
    clsTone: 'emerald' as ClinicalTone,
    target: 'GDMT + SGLT2i',
    standard: 'Guideline-directed HF therapy including SGLT2 inhibitors across all LVEF categories.',
  },
  {
    domain: 'Obesity / Weight [C]',
    cls: 'Class I B',
    clsTone: 'emerald' as ClinicalTone,
    target: '≥10% Weight Loss',
    standard: 'Structured weight loss in overweight/obese patients (BMI ≥27 kg/m²) to cut AF symptoms & recurrence.',
  },
  {
    domain: 'Alcohol & Exercise [C]',
    cls: 'Class I B',
    clsTone: 'amber' as ClinicalTone,
    target: "≤3 Drinks/wk ('24)",
    standard: 'Limit alcohol to ≤3 standard drinks (≤30 g)/wk; prescribe 150–300 min/wk moderate aerobic exercise.',
  },
  {
    domain: 'Diabetes & OSA [C]',
    cls: 'I C / IIb',
    clsTone: 'sky' as ClinicalTone,
    target: 'HbA1c / Screen OSA',
    standard: 'Effective glycemic control [I C]; consider OSA management as part of comprehensive rhythm control.',
  },
  {
    domain: 'Screening & [E] Review',
    cls: 'I C / IIa',
    clsTone: 'sky' as ClinicalTone,
    target: '6m & Annually',
    standard: 'Routine pulse/ECG ≥65y [I C]; population screening ≥75y or ≥65y + risk factors [IIa]; structured [E] reassessment (CrCl, risk, adherence) at 6m & yearly.',
  },
];

export function EscAf2024Page() {
  // Tool 1A: CHA2DS2-VA & DOAC Renal Selector
  const [age, setAge] = useState<AgeCat>('lt65');
  const [hf, setHf] = useState(false);
  const [htn, setHtn] = useState(false);
  const [dm, setDm] = useState(false);
  const [stroke, setStroke] = useState(false);
  const [vasc, setVasc] = useState(false);
  const [hcm, setHcm] = useState(false);
  const [crcl, setCrcl] = useState(75);
  const [mechMs, setMechMs] = useState(false);
  const [wt60, setWt60] = useState(false);
  const [age80, setAge80] = useState(false);

  const resetCha = () => {
    setAge('lt65');
    setHf(false);
    setHtn(false);
    setDm(false);
    setStroke(false);
    setVasc(false);
    setHcm(false);
    setCrcl(75);
    setMechMs(false);
    setWt60(false);
    setAge80(false);
  };

  const handleAgeChange = (next: AgeCat) => {
    setAge(next);
    if (next !== 'ge75') setAge80(false);
  };

  const handleAge80Toggle = () => {
    setAge80((prev) => {
      if (!prev) setAge('ge75');
      return !prev;
    });
  };

  const chaOut = useMemo(() => {
    let score = 0;
    if (age === '65_74') score += 1;
    if (age === 'ge75') score += 2;
    if (hf) score += 1;
    if (htn) score += 1;
    if (dm) score += 1;
    if (stroke) score += 2;
    if (vasc) score += 1;

    if (mechMs) {
      const regimen = 'Warfarin / VKA (Target INR 2.0–3.0 or valve-specific; TTR ≥70%)';
      const note = 'Mechanical heart valve or moderate-to-severe mitral stenosis: DOACs are CONTRAINDICATED [III].';
      return {
        score,
        tone: 'red' as const,
        eyebrow: `VKA Mandatory [I] · Score ${score}/8`,
        title: regimen,
        note,
        copyText: `ESC 2024 CHA2DS2-VA: ${score}/8 · CrCl ${crcl} mL/min · Mech/MS. VKA MANDATORY [I]. ${regimen}. ${note}`,
      };
    }

    if (score === 0 && !hcm) {
      const regimen = 'No long-term oral anticoagulation recommended [III]';
      const note = 'Reassess CHA₂DS₂-VA at 6 months & annually (or earlier if new risk factors develop).';
      return {
        score,
        tone: 'slate' as const,
        eyebrow: 'CHA₂DS₂-VA 0 · No OAC',
        title: regimen,
        note,
        copyText: `ESC 2024 CHA2DS2-VA: 0/8 · CrCl ${crcl} mL/min. ${regimen}. ${note}`,
      };
    }

    const isClassI = score >= 2 || hcm;
    const eyebrow = isClassI
      ? hcm && score < 2
        ? `Class I (HCM/Amyloid) · Score ${score}/8`
        : `Class I · OAC Indicated · Score ${score}/8`
      : `Class IIa · Consider OAC · Score ${score}/8`;
    const tone = isClassI ? ('emerald' as const) : ('amber' as const);

    if (crcl < 15) {
      const regimen = 'Warfarin / VKA (INR 2.0–3.0) — DOACs contraindicated if CrCl <15';
      const note = 'Severe CKD / dialysis: use VKA with tight TTR ≥70% or discuss specialist nephrology/cardiology.';
      return {
        score,
        tone: 'amber' as const,
        eyebrow,
        title: regimen,
        note,
        copyText: `ESC 2024 CHA2DS2-VA: ${score}/8${hcm ? ' (+HCM/Amyloid)' : ''} · CrCl ${crcl} mL/min. ${regimen}. ${note}`,
      };
    }

    const apixReduce = (age80 && wt60) || crcl < 30;
    const apixStr = apixReduce
      ? 'Apixaban 2.5 mg BD'
      : age80 || wt60
      ? 'Apixaban 5 mg BD (2.5 mg if Cr ≥133 µmol/L)'
      : 'Apixaban 5 mg BD';
    const rivaStr = crcl < 50 ? 'Rivaroxaban 15 mg once daily w/ food' : 'Rivaroxaban 20 mg once daily w/ food';
    const edoxStr =
      crcl <= 50 || wt60
        ? 'Edoxaban 30 mg once daily'
        : crcl > 95
        ? 'Edoxaban 60 mg once daily (caution CrCl >95)'
        : 'Edoxaban 60 mg once daily';
    const dabiStr =
      crcl < 30
        ? 'Avoid Dabigatran (CrCl <30)'
        : age80
        ? 'Dabigatran 110 mg BD'
        : 'Dabigatran 150 mg BD';

    const regimen = `${apixStr} · ${rivaStr} · ${edoxStr} · ${dabiStr}`;
    const note = isClassI
      ? 'DOACs preferred over VKA [I A]. Never underdose off-label [III B]. Modify bleeding risk factors (BP, NSAIDs, alcohol).'
      : 'CHA₂DS₂-VA = 1: OAC should be considered [IIa] via shared decision-making weighing net clinical benefit.';

    return {
      score,
      tone,
      eyebrow,
      title: regimen,
      note,
      copyText: `ESC 2024 CHA2DS2-VA: ${score}/8${hcm ? ' (+HCM/Amyloid)' : ''} · CrCl ${crcl} mL/min. ${eyebrow}. Regimen: ${regimen}. ${note}`,
    };
  }, [age, hf, htn, dm, stroke, vasc, hcm, crcl, mechMs, wt60, age80]);

  const crclHint =
    crcl < 15
      ? '<15: DOACs contraindicated — VKA only'
      : crcl < 30
      ? '15–29: Reduced FXa only (Avoid Dabigatran)'
      : crcl < 50
      ? '30–49: Check Rivaroxaban/Edoxaban cuts'
      : crcl > 95
      ? '≥50: Standard DOAC (Edoxaban caution >95)'
      : '≥50: Standard DOAC dosing';

  // Tool 1B: Acute AF Cardioversion & Rate Triage
  const [unstable, setUnstable] = useState(false);
  const [gt24h, setGt24h] = useState(false);
  const [oacToe, setOacToe] = useState(false);
  const [shd, setShd] = useState(false);
  const [rvr, setRvr] = useState(true);
  const [wpw, setWpw] = useState(false);
  const [early, setEarly] = useState(false);

  const resetCv = () => {
    setUnstable(false);
    setGt24h(false);
    setOacToe(false);
    setShd(false);
    setRvr(true);
    setWpw(false);
    setEarly(false);
  };

  const cvOut = useMemo(() => {
    const rateDrug = shd
      ? 'Beta-blocker and/or IV Digoxin (AVOID diltiazem/verapamil in LVEF ≤40%)'
      : 'Beta-blocker, Diltiazem, or Verapamil (target resting HR <110 bpm)';

    if (unstable) {
      const plan =
        'Perform immediate synchronized electrical cardioversion + start parenteral anticoagulation (LMWH/UFH) ASAP. Continue OAC ≥4 weeks post-CV (lifelong per CHA₂DS₂-VA).';
      return {
        tone: 'red' as const,
        eyebrow: 'Priority 1 · Hemodynamic Instability',
        title: 'Immediate Synchronized DCCV [I C]',
        plan,
        copyText: `ESC 2024 Acute AF Triage: IMMEDIATE SYNCHRONIZED DCCV [I C]. ${plan}`,
      };
    }

    if (wpw) {
      const plan =
        'STRICTLY AVOID adenosine, beta-blockers, diltiazem, verapamil, digoxin & amiodarone (risk of VF!). Use synchronized DCCV (preferred) or IV procainamide / ibutilide; refer EP for accessory pathway ablation [I].';
      return {
        tone: 'red' as const,
        eyebrow: 'Pre-Excited AF (WPW)',
        title: 'Urgent DCCV — Avoid AV Nodal Blockers',
        plan,
        copyText: `ESC 2024 Acute AF Triage: WPW PRE-EXCITED AF — URGENT DCCV. ${plan}`,
      };
    }

    if (gt24h && !oacToe) {
      const plan = `AF >24h without ≥3 wks OAC or TOE: Do NOT cardiovert. Start therapeutic OAC immediately for ≥3 weeks (or arrange TOE). ${
        rvr ? 'Acute Rate Control: ' + rateDrug + '.' : 'Maintain lenient HR <110 bpm.'
      }`;
      return {
        tone: 'amber' as const,
        eyebrow: '2024 Δ · 24h Window Exceeded',
        title: 'Defer Cardioversion [III B]',
        plan,
        copyText: `ESC 2024 Acute AF Triage: DEFER CARDIOVERSION [III B]. ${plan}`,
      };
    }

    const pharmCv = shd
      ? 'IV Amiodarone (delayed conversion) or DCCV (AVOID Class Ic in SHD/CAD)'
      : 'DCCV or IV Flecainide / Propafenone / Vernakalant';
    const plan = `Eligible for cardioversion (${gt24h ? '≥3w OAC/TOE confirmed' : 'onset ≤24h'}). Options: ${pharmCv}. ${
      rvr ? 'Rate Control: ' + rateDrug + '. ' : ''
    }Continue OAC ≥4 weeks post-CV${early ? '; consider early rhythm control ≤12m [IIa]' : ''}.`;
    return {
      tone: 'emerald' as const,
      eyebrow: gt24h ? '≥3w OAC / TOE Confirmed' : 'Confirmed Onset ≤24h',
      title: 'Safe Early Cardioversion',
      plan,
      copyText: `ESC 2024 Acute AF Triage: SAFE EARLY CARDIOVERSION. ${plan}`,
    };
  }, [unstable, gt24h, oacToe, shd, rvr, wpw, early]);

  return (
    <div className="space-y-5">
      {/* SECTION 1: Overview */}
      <TopicOverview
        id="overview"
        sourceLine="ESC & EACTS · 2024 AF Guidelines (EHJ 2024;45:3314–3414)"
        title="Atrial Fibrillation Diagnosis, Management & Prevention"
        audienceTag="Adults · AF-CARE Pathway"
        tableHeading="Standard Rule"
        parameters={[
          { label: "Stroke Score ('24 Δ)", value: 'CHA₂DS₂-VA', sublabel: 'Sex removed', tone: 'ink' },
          { label: 'OAC Threshold', value: '≥2 [I] / 1 [IIa]', sublabel: 'HCM/Amyloid → I', tone: 'emerald' },
          { label: 'Preferred OAC', value: 'DOACs [I A]', sublabel: 'Not mech/MS', tone: 'slate' },
          { label: "Safe Early CV ('24 Δ)", value: '≤24h Onset', sublabel: 'Else 3w OAC/TOE', tone: 'red' },
          { label: 'Initial HR Target', value: 'Resting <110 bpm', sublabel: 'Lenient [IIa]', tone: 'amber' },
          { label: 'Post-Ablation OAC', value: '≥2 Months', sublabel: 'All patients [I C]', tone: 'slate' },
        ]}
        bottomLine={[
          {
            tag: '[24 Δ]',
            tone: 'amber',
            content: (
              <>
                <strong>CHA₂DS₂-VA &amp; AF-CARE:</strong> Sex removed from stroke score (<strong>CHA₂DS₂-VA ≥2 Class I</strong>, <strong>=1 Class IIa</strong>; HCM &amp; cardiac amyloidosis Class I regardless of score). Comorbidities <strong>[C]</strong> now lead the integrated AF-CARE framework.
              </>
            ),
          },
          {
            tag: '[24 Δ]',
            tone: 'red',
            content: (
              <>
                <strong>Cardioversion 24h Rule:</strong> Do NOT cardiovert AF lasting <strong>&gt;24h</strong> (tightened from 48h) without <strong>≥3 weeks therapeutic OAC or TOE</strong> excluding LA thrombus [III B]. Continue OAC ≥4 weeks post-cardioversion.
              </>
            ),
          },
          {
            tag: '[I A]',
            tone: 'emerald',
            content: (
              <>
                <strong>DOACs &amp; Early Ablation:</strong> DOACs preferred over VKAs (except mechanical valves / mod–sev MS); never underdose off-label. Catheter ablation is <strong>Class I A 1st-line</strong> in symptomatic paroxysmal AF and HFrEF.
              </>
            ),
          },
          {
            tag: '[III B]',
            tone: 'sky',
            content: (
              <>
                <strong>Bleeding &amp; Breakthrough Stroke:</strong> Never use bleeding risk scores to withhold OAC — modify risk factors instead. Do NOT switch DOAC or add antiplatelet for breakthrough stroke on therapeutic OAC.
              </>
            ),
          },
        ]}
      />

      {/* SECTION 2: CHA2DS2-VA, Renal DOAC Gates & AF-CARE */}
      <SectionCard
        id="diagnosis-risk"
        tag="Fig 1"
        title="CHA₂DS₂-VA Thresholds, Renal DOAC Gates & AF-CARE Framework"
        subtitle="(Sec. 3–6)"
        headerRight={<span className="text-[10.5px] sm:text-[11px] font-mono text-slate-500">ECG Confirmation Required</span>}
      >
        <div className="space-y-5">
          <div className="space-y-4">
            <SpectrumBar
              label="CHA₂DS₂-VA Score"
              sublabel="0–8 pts (Sex Removed)"
              mobileBadge="HCM/Amyloid → I"
              mobileBadgeTone="emerald"
              segments={[
                { label: '0: No OAC', widthPct: 22, tone: 'slate' },
                { label: '1: Consider OAC [IIa]', widthPct: 25, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '≥2: OAC Recommended [I A]', widthPct: 53, tone: 'emerald', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '0 pts', align: 'left' },
                { label: '1 pt', leftPct: 22, tone: 'amber', bold: true },
                { label: '2 pts', leftPct: 47, tone: 'emerald', bold: true },
                { label: 'HCM / Amyloid → I', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="Renal Function (CrCl)"
              sublabel="Cockcroft-Gault (mL/min)"
              segments={[
                { label: '<15 / HD: VKA', widthPct: 22, tone: 'red' },
                { label: '15–29: FXa Cut', widthPct: 26, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '30–49: Check Cuts', widthPct: 26, tone: 'amber' },
                { label: '≥50: Standard DOAC', widthPct: 26, tone: 'emerald' },
              ]}
              ticks={[
                { label: '0', align: 'left' },
                { label: '15', leftPct: 22, tone: 'red', bold: true },
                { label: '30', leftPct: 48, tone: 'amber', bold: true },
                { label: '50 mL/min', leftPct: 74, tone: 'emerald', bold: true },
                { label: 'Edox >95 caution', align: 'right' },
              ]}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] num">
            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between">
                <span>AF-CARE 4-Pillar Pathway (2024 Δ)</span>
                <span className="font-mono text-emerald-700 dark:text-emerald-400">Replaces ABC</span>
              </div>
              <div className="p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                <div className="p-2.5 rounded-xs bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-300 dark:border-emerald-800">
                  <div className="font-mono font-bold text-xs text-emerald-800 dark:text-emerald-300">[C] Comorbidities</div>
                  <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">Treat HTN, HF, DM, obesity (≥10% loss), OSA &amp; alcohol (≤3/wk) first.</div>
                </div>
                <div className="p-2.5 rounded-xs bg-sky-50/60 dark:bg-sky-950/25 border border-sky-300 dark:border-sky-800">
                  <div className="font-mono font-bold text-xs text-sky-800 dark:text-sky-300">[A] Avoid Stroke</div>
                  <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">CHA₂DS₂-VA ≥2 [I] / 1 [IIa]; DOACs [I A]; modify bleed risks.</div>
                </div>
                <div className="p-2.5 rounded-xs bg-amber-50/60 dark:bg-amber-950/25 border border-amber-300 dark:border-amber-800">
                  <div className="font-mono font-bold text-xs text-amber-800 dark:text-amber-300">[R] Reduce Symptoms</div>
                  <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">Rate control (&lt;110 bpm) + rhythm control (AADs / 1st-line ablation).</div>
                </div>
                <div className="p-2.5 rounded-xs bg-slate-100/70 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700">
                  <div className="font-mono font-bold text-xs text-ink-900 dark:text-sky-300">[E] Evaluation</div>
                  <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">Dynamic reassessment at <strong>6 months</strong> &amp; annually (CrCl, risk, adherence).</div>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Diagnosis, Temporal Types &amp; mEHRA Symptom Scale
              </div>
              <ul className="p-3 space-y-1.5 text-slate-700 dark:text-slate-300 leading-snug">
                <li>• <strong>ECG Confirmation [I A]:</strong> Standard 12-lead ECG or ≥30s single-lead ECG tracing reviewed by a physician (PPG wearables alone are NOT diagnostic).</li>
                <li>• <strong>Temporal Types:</strong> <strong>Paroxysmal</strong> (terminates ≤7d), <strong>Persistent</strong> (&gt;7d or requires CV), <strong>Permanent</strong> (rhythm control not pursued by shared decision).</li>
                <li>• <strong>mEHRA Scale:</strong> <strong>1</strong> (none), <strong>2a</strong> (mild), <strong>2b</strong> (moderate — affects daily activity → rhythm trigger), <strong>3</strong> (severe), <strong>4</strong> (disabling).</li>
                <li>• <strong>Subclinical AF (AHREs):</strong> Device-detected asymptomatic atrial high-rate episodes without surface ECG AF — lower stroke risk than clinical AF (OAC Class IIb if high risk).</li>
              </ul>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 3: Interactive Tools */}
      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-4">
        <ToolCard
          tag="Tool 1A"
          title="CHA₂DS₂-VA & DOAC Renal Selector"
          subtitle="(Sec. 6)"
          onReset={resetCha}
          output={
            <ToolOutputBox tone={chaOut.tone} eyebrow={chaOut.eyebrow} title={chaOut.title} copyText={chaOut.copyText}>
              <p>{chaOut.note}</p>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="1. Age Category"
            cols={3}
            value={age}
            onChange={handleAgeChange}
            options={[
              { value: 'lt65', label: '<65 yrs', sublabel: '0 pt' },
              { value: '65_74', label: '65–74 yrs', sublabel: '+1 pt' },
              { value: 'ge75', label: '≥75 yrs', sublabel: '+2 pts' },
            ]}
          />
          <div>
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              2. Clinical Risk Factors (Sex-Neutral)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              <FlagToggle label="C: Heart Fail." sublabel="+1 pt" active={hf} tone="sky" onToggle={() => setHf((v) => !v)} />
              <FlagToggle label="H: HTN" sublabel="+1 pt" active={htn} tone="sky" onToggle={() => setHtn((v) => !v)} />
              <FlagToggle label="D: Diabetes" sublabel="+1 pt" active={dm} tone="sky" onToggle={() => setDm((v) => !v)} />
              <FlagToggle label="S₂: Stroke/TIA" sublabel="+2 pts" active={stroke} tone="sky" onToggle={() => setStroke((v) => !v)} />
              <FlagToggle label="V: Vascular" sublabel="+1 pt" active={vasc} tone="sky" onToggle={() => setVasc((v) => !v)} />
              <FlagToggle label="HCM / Amyloid" sublabel="Auto Class I" active={hcm} tone="amber" onToggle={() => setHcm((v) => !v)} />
            </div>
          </div>
          <RangeStepper
            label="3. CrCl (Cockcroft-Gault, mL/min)"
            hint={crclHint}
            value={crcl}
            displayValue={`${crcl}`}
            min={10}
            max={120}
            step={5}
            onChange={setCrcl}
            marks={['10', '15', '30', '50', '95', '120']}
          />
          <div className="grid grid-cols-3 gap-1.5">
            <FlagToggle label="Mech Valve / MS" active={mechMs} tone="red" onToggle={() => setMechMs((v) => !v)} />
            <FlagToggle label="Wt ≤60 kg" active={wt60} tone="amber" onToggle={() => setWt60((v) => !v)} />
            <FlagToggle label="Age ≥80y" active={age80} tone="amber" onToggle={handleAge80Toggle} />
          </div>
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          tagTone="red"
          title="Acute AF Cardioversion & Rate Triage"
          subtitle="(Sec. 7)"
          onReset={resetCv}
          output={
            <ToolOutputBox tone={cvOut.tone} eyebrow={cvOut.eyebrow} title={cvOut.title} copyText={cvOut.copyText}>
              <p>{cvOut.plan}</p>
            </ToolOutputBox>
          }
        >
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            <YesNoRow
              label="1. Hemodynamic Instability"
              sublabel="SBP <90, shock, acute ischaemia, pulmonary oedema"
              value={unstable}
              onToggle={() => setUnstable((v) => !v)}
            />
            <YesNoRow
              label="2. Confirmed AF Duration >24h (or uncertain)"
              sublabel="2024 ESC tightened safe window from 48h to ≤24h"
              value={gt24h}
              onToggle={() => setGt24h((v) => !v)}
            />
            <YesNoRow
              label="3. Therapeutic OAC ≥3 wks OR TOE Negative"
              sublabel="Excludes LA appendage thrombus"
              value={oacToe}
              onToggle={() => setOacToe((v) => !v)}
            />
            <YesNoRow
              label="4. Structural HD / HFrEF (LVEF ≤40%) / CAD"
              sublabel="Guides acute rate & AAD safety"
              value={shd}
              onToggle={() => setShd((v) => !v)}
            />
            <YesNoRow
              label="5. Resting Heart Rate ≥110 bpm (RVR)"
              sublabel="Symptomatic rapid ventricular response"
              value={rvr}
              onToggle={() => setRvr((v) => !v)}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-1.5">
            <FlagToggle
              label="Pre-excitation (WPW)"
              sublabel="Avoid AV nodal blockers!"
              active={wpw}
              tone="red"
              onToggle={() => setWpw((v) => !v)}
            />
            <FlagToggle
              label="First Episode ≤12 mo"
              sublabel="Early rhythm control [IIa]"
              active={early}
              tone="sky"
              onToggle={() => setEarly((v) => !v)}
            />
          </div>
        </ToolCard>
      </section>

      {/* SECTION 4: Rate, Rhythm & Ablation Algorithm */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="Rate Control, Rhythm Control & Ablation Algorithm"
        subtitle="(Sec. 7)"
        rootEyebrow="[R] Reduce Symptoms — Rate Baseline + Rhythm Evaluation"
        rootTitle="Rate Control Baseline for All Eligible Patients · Assess mEHRA Symptoms, LVEF & Early Rhythm Eligibility"
        urgentCallout={
          <>
            <strong>Hemodynamically Unstable?</strong> → Immediate Synchronized DCCV [I C].
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'rate', label: 'Rate Control' },
          { id: 'rhythm', label: 'Rhythm / AAD' },
          { id: 'ablation', label: 'Ablation' },
          { id: 'surgical', label: 'Surgical / Hybrid' },
        ]}
        branches={[
          {
            id: 'rate',
            stepTag: 'Rate Baseline',
            title: 'Target Resting HR <110 bpm',
            tone: 'emerald',
            body: (
              <>
                <p>• Initial lenient target <strong>&lt;110 bpm</strong> [IIa].</p>
                <p>• <strong>LVEF ≤40%:</strong> Beta-blocker and/or digoxin [I].</p>
                <p>• <strong>LVEF &gt;40%:</strong> Beta-blocker, diltiazem, verapamil, or digoxin [I].</p>
                <p>• Refractory RVR: AV node ablation + pacing/CRT [IIa].</p>
              </>
            ),
            footer: 'Avoid non-DHP CCBs if LVEF ≤40%',
          },
          {
            id: 'rhythm',
            stepTag: 'Rhythm / AAD',
            title: 'Early Rhythm ≤12m [IIa]',
            tone: 'sky',
            body: (
              <>
                <p>• Cuts CV events (EAST-AFNET 4) [IIa].</p>
                <p>• <strong>No SHD:</strong> Flecainide / Propafenone [I].</p>
                <p>• <strong>CAD / HFpEF / Valve:</strong> Dronedarone [I].</p>
                <p>• <strong>HFrEF / Last-line:</strong> Amiodarone [I].</p>
              </>
            ),
            footer: 'Safety precedes efficacy for AADs',
          },
          {
            id: 'ablation',
            stepTag: 'Catheter PVI',
            title: '1st-Line Parox AF & HFrEF [I A]',
            tone: 'amber',
            body: (
              <>
                <p>• <strong>Paroxysmal AF:</strong> 1st-line rhythm control [I A].</p>
                <p>• <strong>HFrEF:</strong> Cuts mortality &amp; HF hosp [I A].</p>
                <p>• Failed/intolerant AAD in Parox or Persistent AF [I A].</p>
                <p>• Repeat ablation if recurrence after benefit [IIa].</p>
              </>
            ),
            footer: 'Continue OAC ≥2m post-ablation',
          },
          {
            id: 'surgical',
            stepTag: 'Surgical / Hybrid',
            title: 'Concomitant + LAAO [I]',
            tone: 'red',
            body: (
              <>
                <p>• Concomitant AF ablation in <strong>mitral surgery [I A]</strong> or other cardiac surgery [IIa].</p>
                <p>• Concomitant <strong>surgical LAAO [I B]</strong>.</p>
                <p>• Endoscopic / hybrid ablation in AAD-refractory persistent AF [IIa].</p>
              </>
            ),
            footer: 'Heart Team evaluation required',
          },
        ]}
        bottomContent={
          <div className="space-y-2 text-[11px]">
            <div className="border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 rounded-xs px-4 py-2.5 text-slate-700 dark:text-slate-200">
              <span className="font-mono text-[10px] font-bold uppercase text-red-700 dark:text-red-400 mr-1.5">AAD Safety</span>
              Never use <strong>Class Ic (flecainide/propafenone)</strong> in CAD, prior MI, LVH &gt;14 mm, or HFrEF [III]; always co-prescribe an AV nodal blocker with Class Ic; monitor QTc (&lt;500 ms), K⁺, Mg²⁺, and CrCl.
            </div>
            <div className="border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/25 rounded-xs px-4 py-2 text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300 mr-1.5">Periprocedural OAC</span>
              <strong>≥3 weeks OAC</strong> before ablation (or TOE), <strong>uninterrupted DOAC</strong> during procedure [I A], continue OAC <strong>≥2 months post-ablation</strong> in ALL patients [I C], then lifelong based on <strong>CHA₂DS₂-VA</strong> [I C].
            </div>
          </div>
        }
      />

      {/* SECTION 5: Pharmacology Matrix */}
      <SectionCard
        id="pharmacology"
        tag="Fig 3"
        title="DOACs, Rate Control & Antiarrhythmic Drug Matrix"
        subtitle="(Sec. 6–7 · 11 agents)"
      >
        {/* Mobile Flattened Cards */}
        <div className="md:hidden print:hidden space-y-2.5">
          {DRUG_DATA.map((item) => (
            <div
              key={item.name}
              className="p-3 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 space-y-1.5 text-[11px] num"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-xs text-slate-900 dark:text-white leading-tight">{item.name}</div>
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">{item.examples}</div>
                </div>
                <EvidencePill label={item.tag} tone={item.tagTone} />
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                <span className="px-1.5 py-0.5 rounded-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                  <strong>Role:</strong> {item.role}
                </span>
                <span className="px-1.5 py-0.5 rounded-xs bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300">
                  <strong>Gate:</strong> {item.target}
                </span>
              </div>
              <p className="text-[10.5px] text-slate-600 dark:text-slate-300 leading-snug">{item.note}</p>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse num">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-4 font-semibold w-52">Agent / Standard Adult Dose</th>
                <th className="py-2.5 px-3 font-semibold w-36">ESC Role</th>
                <th className="py-2.5 px-3 font-semibold w-44">Renal / Dose Gate</th>
                <th className="py-2.5 px-3 font-semibold">Clinical Pearls &amp; Safety Monitoring</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11px]">
              {DRUG_DATA.map((item) => (
                <tr key={item.name} className="bg-white dark:bg-slate-900 align-top">
                  <td className="py-2.5 px-4">
                    <div className="font-semibold text-slate-900 dark:text-white leading-tight">{item.name}</div>
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">{item.examples}</div>
                    <div className="mt-1"><EvidencePill label={item.tag} tone={item.tagTone} /></div>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">{item.role}</td>
                  <td className="py-2.5 px-3 font-mono text-[10.5px] text-ink-800 dark:text-sky-300">{item.target}</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 leading-snug">{item.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 grid sm:grid-cols-2 gap-3 text-[11px] num">
          <div className="p-2.5 rounded-xs bg-slate-50 dark:bg-slate-800/50 border border-red-200 dark:border-red-900">
            <div className="font-mono text-[10px] font-bold uppercase text-red-700 dark:text-red-400">Off-Label DOAC Underdosing [III B]</div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">Do <strong>NOT</strong> reduce DOAC dose outside strict label criteria — increases ischemic stroke without reducing bleeding. Do NOT add antiplatelets to OAC for primary stroke prevention.</p>
          </div>
          <div className="p-2.5 rounded-xs bg-slate-50 dark:bg-slate-800/50 border border-amber-200 dark:border-amber-900">
            <div className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">Bleeding Risk &amp; FRAIL-AF (2024 Δ)</div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">Modify bleed risks (BP, NSAIDs, alcohol, PPI if GI risk). Per <strong>FRAIL-AF [IIb]</strong>, do <em>not</em> routinely switch stable frail ≥75y patients from well-controlled VKA (TTR ≥70%) to a DOAC.</p>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 6: Ablation, LAAO & Surgical AF */}
      <section id="ablation-laao" className="scroll-mt-16 grid lg:grid-cols-2 gap-4">
        <SectionCard tag="Fig 4A" title="Catheter Ablation & Rhythm Milestones" subtitle="(Sec. 7 · Class I A)">
          <div className="space-y-2 text-[11px] leading-snug">
            <div className="p-2.5 rounded-xs border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-emerald-800 dark:text-emerald-300 shrink-0">01</span>
              <div><strong>Paroxysmal AF 1st-Line [I A]:</strong> PVI reduces symptoms, recurrence, and progression to persistent AF.</div>
            </div>
            <div className="p-2.5 rounded-xs border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-sky-800 dark:text-sky-300 shrink-0">02</span>
              <div><strong>HFrEF &amp; Tachycardiomyopathy [I A]:</strong> Reverses LV dysfunction, cuts HF hospitalization, and improves survival.</div>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 shrink-0">03</span>
              <div><strong>Persistent AF &amp; Repeat PVI [I A / IIa]:</strong> Recommended after failed/intolerant AAD [I A]; repeat ablation if recurrence after initial benefit [IIa].</div>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 shrink-0">04</span>
              <div><strong>Pace &amp; Ablate [IIa]:</strong> AV node ablation + CRT or conduction system pacing for refractory RVR / HF.</div>
            </div>
            <div className="px-3 py-2 rounded-xs bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-[10.5px] text-amber-900 dark:text-amber-200">
              <strong>Recurrence Drivers:</strong> Optimize <strong>LA dilation, obesity (≥10% weight loss), OSA, uncontrolled HTN, and alcohol</strong> before &amp; after ablation.
            </div>
          </div>
        </SectionCard>

        <SectionCard tag="Fig 4B" title="LAA Occlusion, Surgical AF & Subclinical AF" subtitle="(Sec. 6–7)">
          <div className="md:hidden print:hidden space-y-2">
            {LAAO_ROWS.map((row) => (
              <div key={row.modality} className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 space-y-1 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">{row.modality}</span>
                  <EvidencePill label={row.cls} tone={row.tone} />
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-snug">{row.indication}</p>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400">{row.nuance}</p>
              </div>
            ))}
          </div>
          <div className="hidden md:block print:block overflow-x-auto">
            <table className="w-full text-[10.5px] border-collapse text-left num">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 font-mono font-bold text-slate-700 dark:text-slate-200">
                  <th className="w-[120px] border border-slate-300 dark:border-slate-700 py-1.5 px-2">Modality</th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-2">ESC 2024 Indication</th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-2">Key Nuance / OAC Rule</th>
                </tr>
              </thead>
              <tbody>
                {LAAO_ROWS.map((row) => (
                  <tr key={row.modality}>
                    <td className="border border-slate-300 dark:border-slate-700 px-2 py-2 align-top">
                      <div className="font-bold text-slate-900 dark:text-white">{row.modality}</div>
                      <div className="mt-1"><EvidencePill label={row.cls} tone={row.tone} /></div>
                    </td>
                    <td className="border border-slate-300 dark:border-slate-700 px-2 py-2 align-top text-slate-700 dark:text-slate-300">{row.indication}</td>
                    <td className="border border-slate-300 dark:border-slate-700 px-2 py-2 align-top text-slate-600 dark:text-slate-300">{row.nuance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </section>

      {/* SECTION 7: Acute AF, ACS, Stroke & Bleeding */}
      <SectionCard
        id="acute-special"
        tag="Fig 5"
        tagTone="red"
        title="Acute & Complex AF Pathways — ACS, Stroke & Bleeding"
        subtitle="(Sec. 6 & 9)"
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'acs-pci',
              badge: 'Short Triple',
              title: 'AF + ACS / Elective PCI',
              tone: 'emerald',
              items: [
                <><strong>Triple Therapy (≤1 wk):</strong> DOAC + Aspirin + Clopidogrel (up to 1 mo if high ischemic risk) [I A].</>,
                <><strong>Dual Therapy:</strong> DOAC + Clopidogrel up to <strong>12m (ACS)</strong> or <strong>6m (CCS)</strong>.</>,
                <><strong>Long-Term:</strong> <strong>OAC monotherapy lifelong</strong> [I A].</>,
              ],
              footer: 'Avoid prasugrel/ticagrelor in triple Rx',
            },
            {
              id: 'stroke-ich',
              badge: 'ELAN / MDT',
              title: 'Acute Ischemic Stroke & ICH',
              tone: 'amber',
              items: [
                <><strong>Breakthrough Stroke on OAC:</strong> Do <strong>NOT</strong> routinely switch DOAC or add antiplatelet [III B]; verify adherence &amp; dosing.</>,
                <><strong>Resume OAC Early:</strong> Guided by infarct severity (ELAN framework).</>,
                'Post-ICH: Multidisciplinary stroke/cardiology review before restarting OAC vs LAAO.',
              ],
              footer: 'Verify therapeutic DOAC adherence first',
            },
            {
              id: 'major-bleed',
              badge: 'Reversal',
              title: 'Major Bleeding on OAC',
              tone: 'red',
              items: [
                'Hold OAC, hemodynamic support, local hemostasis; check last dose & CrCl.',
                <><strong>Dabigatran:</strong> <strong>Idarucizumab</strong> 5 g IV.</>,
                <><strong>FXa Inhibitors:</strong> <strong>Andexanet alfa</strong> or <strong>4F-PCC</strong>.</>,
                <><strong>VKA:</strong> <strong>4F-PCC + IV Vitamin K</strong>.</>,
              ],
              footer: 'Restart OAC once bleed source controlled',
            },
          ]}
          bundleTitle="ESC 2024 Periprocedural Cardioversion & Ablation OAC Bundle"
          bundleTone="sky"
          bundleItems={[
            <><strong>≤24h Rule ('24 Δ):</strong> Safe early cardioversion without prior 3-wk OAC ONLY if confirmed AF onset <strong>≤24h</strong> (tightened from 48h).</>,
            <><strong>≥3w OAC or TOE:</strong> If AF &gt;24h or unknown duration, give <strong>≥3 weeks therapeutic OAC</strong> OR perform <strong>TOE</strong> [III B].</>,
            <><strong>≥4 Weeks Post-CV:</strong> Continue therapeutic OAC for <strong>≥4 weeks</strong> after cardioversion, then lifelong per CHA₂DS₂-VA.</>,
            <><strong>≥2 Mos Post-Ablation:</strong> Uninterrupted DOAC during PVI [I A]; continue OAC <strong>≥2 months</strong> in ALL patients, then per CHA₂DS₂-VA [I C].</>,
          ]}
        />
      </SectionCard>

      {/* SECTION 8: Comorbidities [C], Screening & [E] */}
      <SectionCard
        id="comorbidities"
        tag="Tbl 1"
        title="[C] Comorbidity Targets, Screening & [E] Dynamic Reassessment"
        subtitle="(Sec. 5, 8 & 10)"
      >
        <div className="space-y-4">
          <div className="md:hidden print:hidden space-y-2">
            {COMORBID_ROWS.map((r) => (
              <div key={r.domain} className="p-3 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-[11px] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">{r.domain}</span>
                  <EvidencePill label={`${r.target} · ${r.cls}`} tone={r.clsTone} />
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-snug">{r.standard}</p>
              </div>
            ))}
          </div>

          <div className="hidden md:block print:block overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-2 px-4 font-semibold w-48">AF-CARE Domain</th>
                  <th className="py-2 px-3 font-semibold text-center w-24">ESC Class</th>
                  <th className="py-2 px-3 font-semibold w-40">Clinical Target</th>
                  <th className="py-2 px-4 font-semibold">Actionable ESC 2024 Standard</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11.5px]">
                {COMORBID_ROWS.map((r) => (
                  <tr key={r.domain}>
                    <td className="py-2 px-4 font-semibold text-slate-900 dark:text-white">{r.domain}</td>
                    <td className="py-2 px-3 text-center"><EvidencePill label={r.cls} tone={r.clsTone} /></td>
                    <td className="py-2 px-3 font-mono text-[10.5px] text-ink-800 dark:text-sky-300">{r.target}</td>
                    <td className="py-2 px-4 text-slate-600 dark:text-slate-300">{r.standard}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <CollapsiblePearls
            defaultOpenFirst
            items={[
              {
                title: 'Trigger-Induced AF (Post-Operative, Sepsis & Thyrotoxicosis)',
                badge: 'Class IIa',
                tone: 'sky',
                content: (
                  <>
                    AF occurring during acute triggers (non-cardiac surgery, sepsis, acute medical illness, or thyrotoxicosis) carries a <strong>high long-term recurrence and stroke risk</strong>. Evaluate long-term OAC strictly based on <strong>CHA₂DS₂-VA</strong> (<strong>Class IIa</strong> for non-cardiac/medical triggers and post-cardiac surgery AF at elevated thromboembolic risk).
                  </>
                ),
              },
              {
                title: 'Pregnancy, Endurance Athletes & Congenital Heart Disease',
                badge: 'Special',
                tone: 'amber',
                content: (
                  <>
                    <strong>Pregnancy:</strong> Use <strong>LMWH or VKA</strong> (NO DOACs [Class III]); beta-1 selective blockers (metoprolol, bisoprolol) for rate control; urgent DCCV if unstable. <strong>Endurance Athletes:</strong> Counsel on excessive endurance volume as a trigger; avoid beta-blockers if bradycardic. <strong>Congenital Heart Disease:</strong> Manage at specialist GUCH centers with low OAC threshold.
                  </>
                ),
              },
            ]}
          />
        </div>
      </SectionCard>

      {/* SECTION 9: Referral Triage */}
      <ReferralTriage
        title="Emergency, Cardiology & Electrophysiology Referral Triage"
        subtitle="(Sec. 7–9)"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'ED / Immediate DCCV / ICU',
            tone: 'red',
            items: [
              <><strong>Hemodynamic Instability:</strong> SBP &lt;90 mmHg, shock, acute pulmonary oedema, or acute myocardial ischaemia.</>,
              <><strong>Pre-Excited AF (WPW):</strong> Irregular wide-complex tachycardia (avoid AV nodal blockers — urgent DCCV).</>,
              <><strong>Refractory RVR &gt;150 bpm:</strong> Symptomatic rapid ventricular response failing initial rate control.</>,
              <><strong>Acute Neuro / Bleed:</strong> Suspected acute ischemic stroke/TIA or major/life-threatening bleeding on OAC.</>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'Cardiology / Electrophysiology',
            tone: 'amber',
            items: [
              <><strong>1st-Line Ablation:</strong> Symptomatic paroxysmal AF or HFrEF / tachycardia-induced cardiomyopathy [I A].</>,
              <><strong>Refractory AF:</strong> AAD-refractory/intolerant AF, or symptomatic typical atrial flutter for CTI ablation.</>,
              <><strong>Complex Structural / Young:</strong> Young AF (&lt;50y), severe valvular HD, HCM, amyloidosis, or CHD.</>,
              <><strong>LAAO Evaluation:</strong> High stroke risk with strict contraindication to long-term OAC [IIb].</>,
            ],
          },
          {
            priorityLabel: 'Routine / MDT',
            title: 'Integrated AF-CARE Clinic',
            tone: 'slate',
            items: [
              <>Structured <strong>6-month &amp; annual [E] reassessment</strong> (CrCl, CHA₂DS₂-VA updates, modifiable bleeding risks, ECG/echo review).</>,
              'Medication adherence, lifestyle optimization, and comorbidity target follow-up.',
            ],
          },
        ]}
        sourceNote="Source: Van Gelder IC, Rienstra M, Bunting KV, et al. 2024 ESC Guidelines for the management of atrial fibrillation (EACTS). Eur Heart J. 2024;45(36):3314–3414."
      />
    </div>
  );
}
