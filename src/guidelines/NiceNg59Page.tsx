import { useMemo, useState } from 'react';
import {
  AlgorithmFlowchart,
  CollapsiblePearls,
  EvidencePill,
  FlagToggle,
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

type Syndrome = 'acute_lbp' | 'chronic_lbp' | 'acute_sciatica' | 'chronic_sciatica';

interface SbQuestion {
  id: 'q1' | 'q2' | 'q3' | 'q4' | 'q5' | 'q6' | 'q7' | 'q8';
  num: number;
  text: string;
  psych: boolean;
}

const SB_QUESTIONS: SbQuestion[] = [
  { id: 'q1', num: 1, text: 'Back pain spread down leg(s)', psych: false },
  { id: 'q2', num: 2, text: 'Shoulder or neck pain at some time', psych: false },
  { id: 'q3', num: 3, text: 'Only walked short distances due to back pain', psych: false },
  { id: 'q4', num: 4, text: 'Dressed more slowly than usual due to back pain', psych: false },
  { id: 'q5', num: 5, text: 'Not really safe to be physically active', psych: true },
  { id: 'q6', num: 6, text: 'Worrying thoughts a lot of the time', psych: true },
  { id: 'q7', num: 7, text: 'Back pain is terrible & never going to get better', psych: true },
  { id: 'q8', num: 8, text: 'Have not enjoyed all the things used to enjoy', psych: true },
];

const Q9_OPTIONS = [
  { value: 0, label: 'Not at all' },
  { value: 1, label: 'Slightly' },
  { value: 2, label: 'Moderate' },
  { value: 3, label: 'Very (+1)' },
  { value: 4, label: 'Extreme (+1)' },
];

interface DrugRow {
  name: string;
  examples: string;
  tag: string;
  tagTone: ClinicalTone;
  rec: string;
  scope: string;
  note: string;
}

const DRUG_DATA: DrugRow[] = [
  {
    name: 'Oral NSAIDs (Low Back Pain)',
    examples: 'Ibuprofen · Naproxen (+ PPI)',
    tag: 'Consider',
    tagTone: 'emerald',
    rec: 'Rec 1.2.22–24',
    scope: 'Acute / Chronic LBP',
    note: 'Assess GI, liver & cardio-renal toxicity + age; co-prescribe PPI gastroprotection; use lowest effective dose for shortest possible period.',
  },
  {
    name: 'Oral NSAIDs (Sciatica)',
    examples: 'Short-term cautious use (+ PPI)',
    tag: 'Caution / Acute',
    tagTone: 'amber',
    rec: 'Rec 1.2.20–21',
    scope: 'Sciatica (Limited Evid.)',
    note: 'Be aware of harms & limited evidence of benefit in sciatica; if used, apply full GI/renal/CV checks, PPI, lowest dose & shortest duration.',
  },
  {
    name: 'Weak Opioids (± Paracetamol)',
    examples: 'Codeine · Dihydrocodeine',
    tag: 'Caution / Acute',
    tagTone: 'amber',
    rec: 'Rec 1.2.25, 1.2.27',
    scope: 'Acute LBP Rescue ONLY',
    note: 'Consider ONLY for acute LBP if oral NSAID is contraindicated, not tolerated, or ineffective. Do NOT routinely offer for acute LBP.',
  },
  {
    name: 'Paracetamol Alone',
    examples: 'Monotherapy',
    tag: 'Do Not Offer',
    tagTone: 'red',
    rec: 'Rec 1.2.26',
    scope: 'Low Back Pain',
    note: 'No evidence of clinically important benefit as monotherapy for LBP; only consider combined with weak opioid in acute LBP if NSAID unusable.',
  },
  {
    name: 'Opioids (Chronic LBP / Sciatica)',
    examples: 'Weak or Strong Opioids',
    tag: 'Do Not Offer',
    tagTone: 'red',
    rec: 'Rec 1.2.17, 1.2.28',
    scope: 'Chronic LBP & Sciatica',
    note: 'High risk of dependence, tolerance, falls & overdose without sustained functional benefit. Taper existing prescriptions per NG215.',
  },
  {
    name: 'Gabapentinoids & Antiepileptics',
    examples: 'Gabapentin · Pregabalin (UK CD Sch 3)',
    tag: 'Do Not Offer',
    tagTone: 'red',
    rec: 'Rec 1.2.16, 1.2.30 (20 Δ)',
    scope: 'Sciatica & LBP',
    note: 'UK Schedule 3 controlled drugs; no overall benefit in sciatica or LBP with serious risk of dependence, sedation & respiratory depression.',
  },
  {
    name: 'Oral Corticosteroids',
    examples: 'Prednisolone',
    tag: 'Do Not Offer',
    tagTone: 'red',
    rec: 'Rec 1.2.16 (20 Δ)',
    scope: 'Sciatica',
    note: 'Do not offer for managing sciatica; no overall improvement in pain or function and increased risk of adverse events.',
  },
  {
    name: 'Benzodiazepines',
    examples: 'Diazepam',
    tag: 'Do Not Offer',
    tagTone: 'red',
    rec: 'Rec 1.2.16 (20 Δ)',
    scope: 'Sciatica',
    note: 'Poorer pain response than placebo in sciatica plus high risk of sedation, falls, and physical dependence.',
  },
  {
    name: 'Antidepressants (SSRIs, SNRIs, TCAs)',
    examples: 'Amitriptyline · Duloxetine · SSRIs',
    tag: 'Do Not Offer',
    tagTone: 'red',
    rec: 'Rec 1.2.29',
    scope: 'Low Back Pain',
    note: 'Do not offer for managing low back pain (treat coexisting clinical depression separately; NG59 notes research gap for sciatica).',
  },
];

const INVASIVE_ROWS = [
  {
    modality: 'Spinal Injections',
    rec: 'Do Not Offer · 1.3.1',
    tone: 'red' as ClinicalTone,
    indication: 'Not recommended for managing low back pain.',
    caveat: 'Distinct from diagnostic medial branch block (MBB) before RFD.',
  },
  {
    modality: 'Radiofrequency Denervation',
    rec: 'Consider · 1.3.2–4',
    tone: 'sky' as ClinicalTone,
    indication: 'Chronic LBP + non-surgical failed + medial branch source + VAS ≥5 + +ve diagnostic MBB.',
    caveat: 'Do NOT offer imaging solely to decide RFD eligibility (1.3.4).',
  },
  {
    modality: 'Epidural LA + Steroid',
    rec: 'Consider · 1.3.5–6',
    tone: 'amber' as ClinicalTone,
    indication: 'Acute & severe sciatica ONLY.',
    caveat: 'Do NOT use for neurogenic claudication in central spinal canal stenosis (1.3.6).',
  },
  {
    modality: 'Spinal Decompression',
    rec: 'Consider · 1.3.7–8',
    tone: 'emerald' as ClinicalTone,
    indication: 'Sciatica + non-surgical failed + concordant radiology.',
    caveat: 'BMI, smoking & psychological distress must NOT block surgical referral (1.3.7).',
  },
  {
    modality: 'Fusion / Disc Replacement',
    rec: '1.3.9 / 1.3.10',
    tone: 'red' as ClinicalTone,
    indication: 'Fusion: RCT only (1.3.9) · Disc Replacement: Do Not Offer (1.3.10).',
    caveat: 'No net benefit over structured non-surgical care for non-specific LBP.',
  },
];

const STEWARDSHIP_ROWS = [
  {
    domain: 'Red-Flag Screening',
    primary: '●',
    msk: '●',
    chronic: '●',
    badge: 'All Settings',
    badgeTone: 'red' as ClinicalTone,
    action: 'Exclude CES, MSCC, infection, fracture & axial SpA at every visit; provide written CES safety-netting.',
  },
  {
    domain: 'STarT Back Stratification',
    primary: '●',
    msk: '●',
    chronic: 'New Ep.',
    badge: '1st Contact',
    badgeTone: 'ink' as ClinicalTone,
    action: 'Use at first contact for each new episode of LBP ± sciatica to tailor rehabilitation intensity (1.1.2–1.1.3).',
  },
  {
    domain: 'Diagnostic Imaging',
    primary: 'No Routine',
    msk: 'If Δ Mgmt',
    chronic: 'Not for RFD',
    badge: 'Specialist Only',
    badgeTone: 'amber' as ClinicalTone,
    action: 'Avoid non-specialist MRI/X-ray (1.1.4); specialist imaging ONLY if result will alter management (1.1.6).',
  },
  {
    domain: 'Safe Withdrawal (NG215)',
    primary: 'Review',
    msk: '●',
    chronic: '●',
    badge: 'Chronic Review',
    badgeTone: 'sky' as ClinicalTone,
    action: 'Taper opioids, gabapentinoids & benzodiazepines gradually using shared decision-making; never stop abruptly.',
  },
  {
    domain: 'Return-to-Work & Function',
    primary: '●',
    msk: '●',
    chronic: '●',
    badge: 'All Settings',
    badgeTone: 'emerald' as ClinicalTone,
    action: 'Promote early return to normal activities & work (1.2.15) using phased fit notes & occupational health.',
  },
];

export function NiceNg59Page() {
  // Tool 1A: Keele STarT Back 9-Item Risk Stratifier
  const [sb, setSb] = useState({
    q1: false,
    q2: false,
    q3: false,
    q4: false,
    q5: false,
    q6: false,
    q7: false,
    q8: false,
    q9: 0,
  });

  const resetStartBack = () =>
    setSb({
      q1: false,
      q2: false,
      q3: false,
      q4: false,
      q5: false,
      q6: false,
      q7: false,
      q8: false,
      q9: 0,
    });

  const sbOut = useMemo(() => {
    const q9Pt = sb.q9 >= 3 ? 1 : 0;
    const sub = (sb.q5 ? 1 : 0) + (sb.q6 ? 1 : 0) + (sb.q7 ? 1 : 0) + (sb.q8 ? 1 : 0) + q9Pt;
    const total = (sb.q1 ? 1 : 0) + (sb.q2 ? 1 : 0) + (sb.q3 ? 1 : 0) + (sb.q4 ? 1 : 0) + sub;

    if (total >= 4 && sub >= 4) {
      const plan =
        'More complex & intensive support (1.1.3 · Jul 2026 Δ): Structured NHS group exercise programme (± manual therapy ONLY within an exercise package). Note: NG59 Rec 1.2.13/1.2.14 withdrawn Jul 2026 — address comorbid distress/depression via separate NICE mental health pathways if indicated.';
      return {
        tone: 'red' as const,
        eyebrow: `HIGH RISK · Total ${total}/9 · Psych ${sub}/5`,
        title: 'High Risk — Intensive Active Rehabilitation',
        plan,
        copyText: `NICE NG59 STarT Back: Total ${total}/9, Psychosocial Subscore (Q5–9) ${sub}/5 → HIGH RISK. Plan: ${plan}`,
      };
    }

    if (total >= 4) {
      const plan =
        'Structured active rehabilitation (1.1.3): Consider NHS group exercise programme (biomechanical, aerobic, mind–body, or combined) ± manual therapy ONLY within a package including exercise (1.2.7 · Jul 2026 Δ); support return to work (1.2.15).';
      return {
        tone: 'amber' as const,
        eyebrow: `MEDIUM RISK · Total ${total}/9 · Psych ${sub}/5`,
        title: 'Medium Risk — NHS Group Exercise ± Manual Therapy',
        plan,
        copyText: `NICE NG59 STarT Back: Total ${total}/9, Psychosocial Subscore (Q5–9) ${sub}/5 → MEDIUM RISK. Plan: ${plan}`,
      };
    }

    const plan =
      'Simpler, less intensive support (1.1.3): Reassure, provide tailored self-management advice, encourage staying active & normal work, optional short-course oral NSAID (+PPI) for LBP. Avoid routine imaging.';
    return {
      tone: 'emerald' as const,
      eyebrow: `LOW RISK · Total ${total}/9 · Psych ${sub}/5`,
      title: 'Low Risk — Self-Manage & Keep Active',
      plan,
      copyText: `NICE NG59 STarT Back: Total ${total}/9, Psychosocial Subscore (Q5–9) ${sub}/5 → LOW RISK. Plan: ${plan}`,
    };
  }, [sb]);

  // Tool 1B: NG59 Red-Flag, Analgesia & Invasive Triage Selector
  const [syndrome, setSyndrome] = useState<Syndrome>('acute_lbp');
  const [ces, setCes] = useState(false);
  const [motor, setMotor] = useState(false);
  const [mscc, setMscc] = useState(false);
  const [nsaidOk, setNsaidOk] = useState(true);
  const [severeSciatica, setSevereSciatica] = useState(false);
  const [rfdGate, setRfdGate] = useState(false);

  const resetTriage = () => {
    setSyndrome('acute_lbp');
    setCes(false);
    setMotor(false);
    setMscc(false);
    setNsaidOk(true);
    setSevereSciatica(false);
    setRfdGate(false);
  };

  const trOut = useMemo(() => {
    if (ces || mscc || motor) {
      const actions = ces
        ? 'Immediate same-day ED / spinal surgery referral for emergency MRI to exclude Cauda Equina Syndrome.'
        : mscc
        ? 'Immediate same-day urgent referral & MRI per MSCC (NG234), spinal infection, or acute trauma (NG41) pathway.'
        : 'Urgent specialist spinal assessment & MRI for progressive myotomal weakness / new foot drop.';
      const doNot = 'Do NOT delay specialist escalation for routine primary care conservative trials.';
      const imaging = 'Urgent specialist MRI indicated immediately.';
      return {
        tone: 'red' as const,
        eyebrow: 'Emergency Red Flag',
        title: ces ? 'Suspected Cauda Equina Syndrome' : mscc ? 'Suspected MSCC / Infection / Fracture' : 'Progressive Motor Deficit',
        actions,
        doNot,
        imaging,
        copyText: `NICE NG59 Triage (EMERGENCY RED FLAG): Actions: ${actions} Do NOT offer: ${doNot} Imaging/Invasive: ${imaging}`,
      };
    }

    if (syndrome === 'acute_lbp') {
      const actions = nsaidOk
        ? 'Self-management + stay active (1.2.1); consider oral NSAID + PPI (lowest dose/shortest time, 1.2.22). Group exercise if STarT Back ≥4.'
        : 'Self-management + stay active (1.2.1); consider weak opioid (± paracetamol) ONLY as rescue if NSAID contraindicated/intolerant (1.2.25).';
      const doNot =
        'Do NOT offer paracetamol alone, gabapentinoids, antidepressants, acupuncture, TENS/ultrasound, or routine imaging.';
      const imaging = 'No primary care imaging (1.1.4).';
      return {
        tone: 'emerald' as const,
        eyebrow: 'Acute LBP (NG59)',
        title: nsaidOk ? 'Active Self-Management ± Oral NSAID (+PPI)' : 'Active Self-Management ± Weak Opioid Rescue',
        actions,
        doNot,
        imaging,
        copyText: `NICE NG59 Triage (ACUTE LBP): Actions: ${actions} Do NOT offer: ${doNot} Imaging/Invasive: ${imaging}`,
      };
    }

    if (syndrome === 'chronic_lbp') {
      const actions = nsaidOk
        ? 'Self-management + NHS group exercise (± manual therapy w/ exercise); cautious short-course oral NSAID + PPI if needed; deprescribe opioids/gabapentinoids (NG215).'
        : 'Self-management + NHS group exercise (± manual therapy w/ exercise); deprescribe opioids/gabapentinoids (NG215).';
      const doNot =
        'Do NOT offer opioids for chronic LBP (1.2.28), paracetamol alone, gabapentinoids, antidepressants, spinal injections (1.3.1), fusion (outside RCT), or disc replacement.';
      const imaging = rfdGate
        ? 'RFD Gate Met: Refer for diagnostic medial branch block (MBB) → RFD if +ve (1.3.2–3). Do NOT order prerequisite MRI for RFD (1.3.4).'
        : 'No routine imaging (1.1.4).';
      return {
        tone: 'sky' as const,
        eyebrow: 'Chronic LBP (NG59)',
        title: rfdGate ? 'Exercise Rehab + Diagnostic MBB → RFD Gate' : 'Group Exercise & NG215 Deprescribing',
        actions,
        doNot,
        imaging,
        copyText: `NICE NG59 Triage (CHRONIC LBP): Actions: ${actions} Do NOT offer: ${doNot} Imaging/Invasive: ${imaging}`,
      };
    }

    if (syndrome === 'acute_sciatica') {
      const actions = `Self-management + stay active + written CES warning card. ${
        nsaidOk
          ? 'Cautious short-term oral NSAID (+PPI) noting limited evidence (1.2.20).'
          : 'Focus on non-pharmacological support & pacing.'
      }`;
      const doNot = 'Do NOT offer gabapentinoids, antiepileptics, oral corticosteroids, or benzodiazepines (1.2.16 · 2020 Δ).';
      const imaging = severeSciatica
        ? 'Severe Acute Sciatica: Specialist referral — consider MRI if altering management, epidural LA + steroid (1.3.5), or decompression if concordant MRI & conservative failed (1.3.8).'
        : 'No primary care imaging (1.1.4); escalate if severe/progressive.';
      return {
        tone: 'amber' as const,
        eyebrow: 'Acute Sciatica (NG59)',
        title: severeSciatica ? 'Specialist Referral — Epidural / Decompression Gate' : 'Conservative Care + CES Warning Card',
        actions,
        doNot,
        imaging,
        copyText: `NICE NG59 Triage (ACUTE SCIATICA): Actions: ${actions} Do NOT offer: ${doNot} Imaging/Invasive: ${imaging}`,
      };
    }

    const actions =
      'Self-management + structured group exercise (± manual therapy w/ exercise); active deprescribing review of opioids/gabapentinoids/benzos (1.2.18–19 / NG215).';
    const doNot =
      'Do NOT offer opioids (1.2.17), gabapentinoids, oral steroids, or benzodiazepines (1.2.16). Never stop existing prescriptions abruptly.';
    const imaging = 'Specialist MRI ONLY if non-surgical care failed and considering spinal decompression (1.3.8).';
    return {
      tone: 'orange' as const,
      eyebrow: 'Chronic Sciatica (NG59)',
      title: 'Structured Exercise & NG215 Deprescribing',
      actions,
      doNot,
      imaging,
      copyText: `NICE NG59 Triage (CHRONIC SCIATICA): Actions: ${actions} Do NOT offer: ${doNot} Imaging/Invasive: ${imaging}`,
    };
  }, [syndrome, ces, motor, mscc, nsaidOk, severeSciatica, rfdGate]);

  return (
    <div className="space-y-5">
      {/* SECTION 1: Overview */}
      <TopicOverview
        id="overview"
        sourceLine="NICE NG59 (Nov 2016 · Updated Sep 2020 & 29 Jul 2026 Surveillance Δ)"
        title="Low Back Pain & Sciatica in Over 16s"
        audienceTag="Adults ≥16y · Primary Care · MSK · Spine"
        tableHeading="Standard Rule"
        parameters={[
          { label: 'Risk Stratification', value: 'STarT Back Tool', sublabel: '1st contact (1.1.2)', tone: 'ink' },
          { label: 'Primary Care Imaging', value: 'Do Not Offer', sublabel: 'Routine (1.1.4)', tone: 'red' },
          { label: 'LBP 1st-Line Drug', value: 'Oral NSAID (+PPI)', sublabel: 'Lowest dose/shortest', tone: 'emerald' },
          { label: "Sciatica Ban ('20 Δ)", value: 'No Gabapentinoids', sublabel: 'No steroids/benzos', tone: 'red' },
          { label: 'Invasive RFD Gate', value: 'VAS ≥5 + +ve MBB', sublabel: 'Chronic facet LBP', tone: 'slate' },
          { label: 'Jul 2026 Update', value: '1.2.13/14 Removed', sublabel: 'Psych/CPP withdrawn', tone: 'amber' },
        ]}
        bottomLine={[
          {
            tag: '[1.1]',
            tone: 'emerald',
            content: (
              <>
                <strong>Exclude Serious Pathology &amp; Avoid Routine Imaging:</strong> Screen for CES, MSCC, infection, fracture &amp; axial SpA at every presentation; <strong>do NOT offer routine imaging</strong> in non-specialist settings (1.1.4).
              </>
            ),
          },
          {
            tag: '[20 Δ]',
            tone: 'red',
            content: (
              <>
                <strong>Sciatica Drug Bans &amp; Safe Deprescribing:</strong> Do <strong>NOT</strong> offer gabapentinoids, antiepileptics, oral steroids, or benzodiazepines for sciatica, or opioids for chronic LBP/sciatica; taper existing prescriptions per <strong>NG215</strong>.
              </>
            ),
          },
          {
            tag: '[26 Δ]',
            tone: 'amber',
            content: (
              <>
                <strong>29 July 2026 Surveillance Update:</strong> Rec <strong>1.2.13</strong> (psychological therapy) &amp; <strong>1.2.14</strong> (combined physical &amp; psychological programmes) were withdrawn; manual therapy (1.2.7) is considered <strong>ONLY within a package including exercise</strong>.
              </>
            ),
          },
          {
            tag: '[1.3]',
            tone: 'sky',
            content: (
              <>
                <strong>Strict Invasive &amp; Surgical Gates:</strong> Consider epidural LA + steroid ONLY for <strong>acute &amp; severe sciatica</strong>; RFD ONLY for chronic facet LBP with <strong>VAS ≥5 + positive MBB</strong>; <strong>NO spinal fusion</strong> outside RCT &amp; <strong>NO disc replacement</strong>.
              </>
            ),
          },
        ]}
      />

      {/* SECTION 2: STarT Back, RFD VAS Gate & Red Flags */}
      <SectionCard
        id="assessment"
        tag="Fig 1"
        title="Risk Stratification, RFD VAS Gate & Red-Flag Exclusion"
        subtitle="(1.1.1–1.1.6)"
        headerRight={<span className="text-[10.5px] sm:text-[11px] font-mono text-slate-500">No Routine Primary Care MRI</span>}
      >
        <div className="space-y-5">
          <div className="space-y-4">
            <SpectrumBar
              label="STarT Back Risk"
              sublabel="0–9 Total / 0–5 Sub (Q5–9)"
              mobileBadge="Rec 1.1.2"
              mobileBadgeTone="emerald"
              segments={[
                { label: 'Low (0–3): Self-manage', widthPct: 33, tone: 'emerald' },
                { label: 'Med (≥4 & Sub ≤3): Exercise ± Man', widthPct: 33, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: 'High (≥4 & Sub 4–5): Intensive', widthPct: 34, tone: 'red', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '0', align: 'left' },
                { label: 'Total ≤3', leftPct: 33, tone: 'emerald', bold: true },
                { label: 'Sub ≥4', leftPct: 66, tone: 'red', bold: true },
                { label: '9 pts', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="RFD Referral Gate"
              sublabel="VAS 0–10 (Rec 1.3.2)"
              segments={[
                { label: 'VAS 0–4: Continue Non-Surgical Rehab Only', widthPct: 50, tone: 'slate' },
                { label: 'VAS ≥5/10 + Failed Non-Surg + MBB → RFD', widthPct: 50, tone: 'ink', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '0', align: 'left' },
                { label: 'VAS ≥5 Gate', leftPct: 50, tone: 'ink', bold: true },
                { label: '10 (Worst Pain)', align: 'right' },
              ]}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] num">
            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between">
                <span>Specific Underlying Pathology Exclusion (1.1.1)</span>
                <span className="font-mono text-red-700 dark:text-red-400">Every Visit</span>
              </div>
              <div className="p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                <div className="p-2 rounded-xs bg-red-50/70 dark:bg-red-950/35 border border-red-300 dark:border-red-800">
                  <div className="font-mono font-bold text-[10.5px] text-red-800 dark:text-red-300">Cauda Equina (CES)</div>
                  <div className="text-[10px] text-slate-700 dark:text-slate-300 mt-0.5">Saddle numbness, bladder/bowel dysfunction, bilateral sciatica → Same-day ED/MRI.</div>
                </div>
                <div className="p-2 rounded-xs bg-red-50/70 dark:bg-red-950/35 border border-red-300 dark:border-red-800">
                  <div className="font-mono font-bold text-[10.5px] text-red-800 dark:text-red-300">MSCC (NG234) / Cancer</div>
                  <div className="text-[10px] text-slate-700 dark:text-slate-300 mt-0.5">Known/suspected cancer (NG12) + new spinal pain or cord signs → Urgent MRI.</div>
                </div>
                <div className="p-2 rounded-xs bg-amber-50/60 dark:bg-amber-950/25 border border-amber-300 dark:border-amber-800">
                  <div className="font-mono font-bold text-[10.5px] text-amber-800 dark:text-amber-300">Infection / Fracture</div>
                  <div className="text-[10px] text-slate-700 dark:text-slate-300 mt-0.5">Fever, IVDU, immunosuppression (discitis/abscess); trauma/steroids (NG41).</div>
                </div>
                <div className="p-2 rounded-xs bg-sky-50/60 dark:bg-sky-950/25 border border-sky-300 dark:border-sky-800">
                  <div className="font-mono font-bold text-[10.5px] text-sky-800 dark:text-sky-300">Axial SpA (NG65) / AAA</div>
                  <div className="text-[10px] text-slate-700 dark:text-slate-300 mt-0.5">Age &lt;45, &gt;3m, morning stiffness &gt;30m; or pulsatile abdominal mass / vascular.</div>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
                NG59 Imaging Rules (1.1.4–1.1.6) &amp; July 2026 Shift
              </div>
              <ul className="p-3 space-y-1.5 text-slate-700 dark:text-slate-300 leading-snug">
                <li>• <strong>No Routine Primary Care Imaging (1.1.4):</strong> Do <strong>NOT</strong> routinely offer X-ray or MRI in a non-specialist setting for low back pain with or without sciatica.</li>
                <li>• <strong>Manage Expectations Before Referral (1.1.5):</strong> Explain to patients referred to specialist services that they may <em>not</em> need imaging — incidental degenerative changes correlate poorly with pain.</li>
                <li>• <strong>Specialist Imaging Gate (1.1.6):</strong> Consider imaging in specialist settings <strong>ONLY if the result is likely to change management</strong> (e.g., planning epidural or surgical decompression).</li>
                <li>• <strong>29 July 2026 Update:</strong> NICE withdrew Rec <strong>1.2.13</strong> (psychological therapy) &amp; <strong>1.2.14</strong> (combined physical &amp; psychological programmes) and amended <strong>1.1.3 &amp; 1.2.7</strong> so manual therapy is considered only within a package containing exercise.</li>
              </ul>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 3: Interactive Tools */}
      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-4">
        <ToolCard
          tag="Tool 1A"
          title="Keele STarT Back 9-Item Risk Stratifier"
          subtitle="(1.1.2–1.1.3)"
          onReset={resetStartBack}
          output={
            <ToolOutputBox tone={sbOut.tone} eyebrow={sbOut.eyebrow} title={sbOut.title} copyText={sbOut.copyText}>
              <p>{sbOut.plan}</p>
            </ToolOutputBox>
          }
        >
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Last 2 weeks — select Yes (Agree) or No (Disagree):
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            {SB_QUESTIONS.map((q) => (
              <YesNoRow
                key={q.id}
                label={
                  <span className="inline-flex items-center gap-1.5 flex-wrap">
                    <span className="font-mono text-[10px] text-ink-700 dark:text-sky-400">{q.num}.</span>
                    <span>{q.text}</span>
                    {q.psych && (
                      <span className="font-mono text-[9px] px-1 rounded-xs bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                        Psych
                      </span>
                    )}
                  </span>
                }
                value={sb[q.id]}
                onToggle={() => setSb((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
              />
            ))}
          </div>
          <SegmentedControl
            label="9. Overall Bothersomeness of Back Pain (Psych)"
            cols={5}
            activeTone={sb.q9 >= 3 ? 'red' : 'ink'}
            value={sb.q9}
            onChange={(val) => setSb((prev) => ({ ...prev, q9: val }))}
            options={Q9_OPTIONS}
          />
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          tagTone="red"
          title="NG59 Red-Flag, Analgesia & Invasive Triage"
          subtitle="(1.1–1.3)"
          onReset={resetTriage}
          output={
            <ToolOutputBox tone={trOut.tone} eyebrow={trOut.eyebrow} title={trOut.title} copyText={trOut.copyText}>
              <p><strong>Action:</strong> {trOut.actions}</p>
              <p className="text-red-800 dark:text-red-300"><strong>Do NOT Offer:</strong> {trOut.doNot}</p>
              <p className="font-mono text-[10px] text-ink-800 dark:text-sky-300 pt-1 border-t border-slate-300/60 dark:border-slate-700/70">
                {trOut.imaging}
              </p>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="1. Clinical Syndrome"
            cols={4}
            value={syndrome}
            onChange={setSyndrome}
            options={[
              { value: 'acute_lbp', label: 'Acute LBP' },
              { value: 'chronic_lbp', label: 'Chronic LBP' },
              { value: 'acute_sciatica', label: 'Acute Sciatica' },
              { value: 'chronic_sciatica', label: 'Chronic Sciat.' },
            ]}
          />
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            <YesNoRow label="Cauda Equina (saddle / bladder / bowel / bilat leg)" value={ces} onToggle={() => setCes((v) => !v)} />
            <YesNoRow label="Progressive motor deficit / new foot drop" value={motor} onToggle={() => setMotor((v) => !v)} />
            <YesNoRow label="Suspected MSCC / cancer / fever / major trauma" value={mscc} onToggle={() => setMscc((v) => !v)} />
          </div>
          <SegmentedControl
            label="3. Oral NSAID Eligibility (GI / Renal / CV)"
            cols={2}
            activeTone={nsaidOk ? 'emerald' : 'amber'}
            value={nsaidOk ? 'ok' : 'ci'}
            onChange={(v) => setNsaidOk(v === 'ok')}
            options={[
              { value: 'ok', label: 'NSAID Eligible' },
              { value: 'ci', label: 'NSAID Contraindicated' },
            ]}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            <FlagToggle
              label="Severe Acute Sciatica"
              sublabel="Failing oral / conservative care"
              active={severeSciatica}
              tone="amber"
              onToggle={() => setSevereSciatica((v) => !v)}
            />
            <FlagToggle
              label="RFD Gate (VAS ≥5)"
              sublabel="Chronic LBP + failed non-surgical"
              active={rfdGate}
              tone="amber"
              onToggle={() => setRfdGate((v) => !v)}
            />
          </div>
        </ToolCard>
      </section>

      {/* SECTION 4: Stepped Care Algorithm */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="Stepped Assessment & Management Algorithm"
        subtitle="(1.1–1.3 · Jul 2026 Δ)"
        rootEyebrow="First-Contact Core Pathway (All Patients ≥16y)"
        rootTitle="Exclude Serious Pathology (1.1.1) · Risk Stratify (STarT Back) · Tailored Self-Management & Keep Active (1.2.1) · Avoid Routine Imaging (1.1.4)"
        urgentCallout={
          <>
            <strong>Suspected CES / MSCC / Infection / Fracture?</strong> → Emergency Same-Day Referral &amp; Urgent MRI.
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'low', label: 'Low Risk' },
          { id: 'medhigh', label: 'Med / High' },
          { id: 'sciatica', label: 'Acute Sciatica' },
          { id: 'invasive', label: 'Invasive Gate' },
        ]}
        branches={[
          {
            id: 'low',
            stepTag: 'Low Risk · 0–3',
            title: 'Self-Manage & Keep Active',
            tone: 'emerald',
            body: (
              <>
                <p>• Reassurance &amp; written/verbal self-management.</p>
                <p>• Continue normal daily activities &amp; work.</p>
                <p>• Optional short-course oral NSAID (+PPI) for LBP.</p>
                <p>• Avoid over-medicalisation &amp; routine imaging.</p>
              </>
            ),
            footer: 'Simpler, less intensive support',
          },
          {
            id: 'medhigh',
            stepTag: 'Med / High · ≥4',
            title: 'NHS Group Exercise ± Manual',
            tone: 'sky',
            body: (
              <>
                <p>• Structured <strong>NHS group exercise</strong> (biomechanical, aerobic, mind–body, or combined).</p>
                <p>• Consider <strong>manual therapy ONLY within a package including exercise</strong> (Jul 2026 Δ).</p>
                <p>• Promote return to work (1.2.15).</p>
              </>
            ),
            footer: "1.2.13/1.2.14 withdrawn Jul '26",
          },
          {
            id: 'sciatica',
            stepTag: 'Acute & Severe',
            title: 'Epidural / Decompression Gate',
            tone: 'amber',
            body: (
              <>
                <p>• Self-management + exercise; cautious short-term NSAID.</p>
                <p>• <strong>NO gabapentinoids, oral steroids, or benzos</strong>.</p>
                <p>• Consider <strong>epidural LA + steroid</strong> (1.3.5).</p>
                <p>• Failing conservative + concordant MRI → <strong>decompression</strong> (1.3.8).</p>
              </>
            ),
            footer: 'Give written CES warning card',
          },
          {
            id: 'invasive',
            stepTag: 'Refractory ≥3m',
            title: 'Deprescribe · Strict RFD Gate',
            tone: 'red',
            body: (
              <>
                <p>• Review diagnosis &amp; deprescribe opioids/gabapentinoids (NG215).</p>
                <p>• <strong>NO spinal injections</strong>, <strong>NO fusion (outside RCT)</strong>, <strong>NO disc replacement</strong>.</p>
                <p>• Consider <strong>RFD</strong> ONLY if failed non-surgical + medial branch + <strong>VAS ≥5</strong> + +ve MBB.</p>
              </>
            ),
            footer: 'No prerequisite MRI for RFD',
          },
        ]}
        bottomContent={
          <div className="space-y-2 text-[11px]">
            <div className="border border-amber-300 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/30 rounded-xs px-4 py-2.5 text-slate-700 dark:text-slate-200">
              <span className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300 mr-1.5">July 2026 Amendment</span>
              Rec <strong>1.2.13</strong> (psychological therapy) &amp; <strong>1.2.14</strong> (combined physical &amp; psychological programmes) withdrawn 29 Jul 2026. Still refer comorbid depression/anxiety under separate NICE mental health guidelines.
            </div>
            <div className="border border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/25 rounded-xs px-4 py-2 text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-red-700 dark:text-red-400 mr-1.5">Do Not Offer (1.2.3–1.2.12)</span>
              Belts/corsets, foot orthotics, rocker sole shoes, traction, acupuncture, ultrasound, TENS, PENS, or interferential therapy.
            </div>
          </div>
        }
      />

      {/* SECTION 5: Pharmacology Matrix (Mobile flattened cards + Desktop table) */}
      <SectionCard
        id="pharmacology"
        tag="Fig 3"
        title="Pharmacological Management & Prohibition Matrix"
        subtitle="(1.2.16–1.2.30 · 9 rows)"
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
                  <strong>Rec:</strong> {item.rec}
                </span>
                <span className="px-1.5 py-0.5 rounded-xs bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300">
                  <strong>Scope:</strong> {item.scope}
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
                <th className="py-2.5 px-4 font-semibold w-52">Agent / Class</th>
                <th className="py-2.5 px-3 font-semibold w-36">NG59 Rec</th>
                <th className="py-2.5 px-3 font-semibold w-36">Clinical Scope</th>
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
                  <td className="py-2.5 px-3 font-mono text-[10.5px] font-semibold text-slate-800 dark:text-slate-200">{item.rec}</td>
                  <td className="py-2.5 px-3 font-mono text-[10.5px] text-ink-800 dark:text-sky-300">{item.scope}</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 leading-snug">{item.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 grid sm:grid-cols-2 gap-3 text-[11px] num">
          <div className="p-2.5 rounded-xs bg-slate-50 dark:bg-slate-800/50 border border-sky-200 dark:border-sky-900">
            <div className="font-mono text-[10px] font-bold uppercase text-sky-800 dark:text-sky-300">Existing Prescriptions (1.2.18–19 &amp; NG215)</div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">Explain harms, <strong>never stop abruptly</strong>, and agree a gradual supported taper using shared decision-making (NG215).</p>
          </div>
          <div className="p-2.5 rounded-xs bg-slate-50 dark:bg-slate-800/50 border border-amber-200 dark:border-amber-900">
            <div className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">Neuropathic Pain Distinction (NG59 vs CG173)</div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">NG59 covers <strong>sciatica</strong> where gabapentinoids are banned; non-sciatic neuropathic pain (e.g., PDN, PHN) follows <strong>NICE CG173</strong>.</p>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 6: Non-Pharm & Invasive Criteria */}
      <section id="interventions" className="scroll-mt-16 grid lg:grid-cols-2 gap-4">
        <SectionCard tag="Fig 4A" title="Non-Pharmacological Do vs Do-Not-Offer" subtitle="(1.2.1–1.2.15)">
          <div className="space-y-2 text-[11px] leading-snug">
            <div className="p-2.5 rounded-xs border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-emerald-800 dark:text-emerald-300 shrink-0">DO</span>
              <div><strong>Self-Management &amp; Return-to-Work (1.2.1, 1.2.15):</strong> Tailored education on benign nature; encourage normal daily activities &amp; work.</div>
            </div>
            <div className="p-2.5 rounded-xs border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-emerald-800 dark:text-emerald-300 shrink-0">DO</span>
              <div><strong>NHS Group Exercise (1.2.2) &amp; Manual Therapy w/ Exercise (1.2.7 · '26 Δ):</strong> Biomechanical, aerobic, mind–body, or combined; manual therapy <strong>ONLY within a package including exercise</strong>.</div>
            </div>
            <div className="p-2.5 rounded-xs border border-red-200 dark:border-red-900 bg-red-50/40 dark:bg-red-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-red-700 dark:text-red-400 shrink-0">NO</span>
              <div><strong>Orthotics, Traction &amp; Acupuncture (1.2.3–1.2.6, 1.2.8):</strong> Do NOT offer belts, corsets, foot orthotics, rocker sole shoes, traction, or acupuncture.</div>
            </div>
            <div className="p-2.5 rounded-xs border border-red-200 dark:border-red-900 bg-red-50/40 dark:bg-red-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-red-700 dark:text-red-400 shrink-0">NO</span>
              <div><strong>Electrotherapies (1.2.9–1.2.12):</strong> Do NOT offer therapeutic ultrasound, PENS, TENS, or interferential therapy.</div>
            </div>
            <div className="px-3 py-2 rounded-xs bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-[10.5px] text-amber-900 dark:text-amber-200">
              <strong>29 Jul 2026 Update:</strong> Rec 1.2.13 (psychological therapy) &amp; 1.2.14 (combined programmes) withdrawn pending chronic pain alignment.
            </div>
          </div>
        </SectionCard>

        <SectionCard tag="Fig 4B" title="Invasive & Surgical Criteria" subtitle="(1.3.1–1.3.10)">
          <div className="md:hidden print:hidden space-y-2">
            {INVASIVE_ROWS.map((row) => (
              <div key={row.modality} className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 space-y-1 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">{row.modality}</span>
                  <EvidencePill label={row.rec} tone={row.tone} />
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-snug">{row.indication}</p>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400">{row.caveat}</p>
              </div>
            ))}
          </div>
          <div className="hidden md:block print:block overflow-x-auto">
            <table className="w-full text-[10.5px] border-collapse text-left num">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 font-mono font-bold text-slate-700 dark:text-slate-200">
                  <th className="w-[120px] border border-slate-300 dark:border-slate-700 py-1.5 px-2">Modality</th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-2">Strict NG59 Indication</th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-2">Key Exclusion / Caveat</th>
                </tr>
              </thead>
              <tbody>
                {INVASIVE_ROWS.map((row) => (
                  <tr key={row.modality}>
                    <td className="border border-slate-300 dark:border-slate-700 px-2 py-2 align-top">
                      <div className="font-bold text-slate-900 dark:text-white">{row.modality}</div>
                      <div className="mt-1"><EvidencePill label={row.rec} tone={row.tone} /></div>
                    </td>
                    <td className="border border-slate-300 dark:border-slate-700 px-2 py-2 align-top text-slate-700 dark:text-slate-300">{row.indication}</td>
                    <td className="border border-slate-300 dark:border-slate-700 px-2 py-2 align-top text-slate-600 dark:text-slate-300">{row.caveat}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </section>

      {/* SECTION 7: Acute vs Chronic Sciatica & CES Bundle */}
      <SectionCard
        id="sciatica"
        tag="Fig 5"
        tagTone="red"
        title="Acute vs Chronic Sciatica Clinical Pathway & CES Safety-Net"
        subtitle="(1.2.16–1.3.8)"
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'mild-sciatica',
              badge: 'Primary Care',
              title: 'Acute Mild–Moderate Sciatica',
              tone: 'emerald',
              items: [
                'Reassure favourable natural history & encourage staying active (1.2.1).',
                'Group exercise (± manual therapy within exercise package).',
                <>Cautious short-term NSAID (+PPI) if needed (limited evidence); <strong>NO gabapentinoids, steroids, or benzos</strong>.</>,
              ],
              footer: 'Safety-net with written CES card',
            },
            {
              id: 'severe-sciatica',
              badge: 'Specialist MSK',
              title: 'Acute & Severe Sciatica',
              tone: 'amber',
              items: [
                <>Urgent MSK/spinal review; MRI <strong>ONLY if likely to change management</strong> (epidural or surgery).</>,
                <>Consider <strong>epidural LA + steroid (1.3.5)</strong> for severe radicular pain.</>,
                <>Consider <strong>spinal decompression (1.3.8)</strong> if conservative care fails &amp; MRI concordant.</>,
              ],
              footer: 'Urgent review if new foot drop',
            },
            {
              id: 'chronic-sciatica',
              badge: 'Deprescribe',
              title: 'Chronic Sciatica',
              tone: 'red',
              items: [
                <><strong>DO NOT offer</strong> opioids, gabapentinoids, oral steroids, or benzodiazepines (1.2.16–17).</>,
                'Active deprescribing review for existing prescriptions (1.2.18–19 / NG215).',
                'Structured exercise & self-management; surgical decompression only if concordant MRI & non-surgical failed.',
              ],
              footer: 'Never stop CDs abruptly (NG215)',
            },
          ]}
          bundleTitle="Cauda Equina Syndrome (CES) Red-Flag & Safety-Netting Bundle"
          bundleTone="sky"
          bundleItems={[
            <><strong>Bladder / Bowel Dysfunction:</strong> Acute urinary retention, overflow incontinence, loss of urge/urethral sensation, or faecal incontinence.</>,
            <><strong>Saddle &amp; Perineal Sensory Loss:</strong> Numbness or paraesthesia in buttocks, perineum, or inner thighs (e.g., wiping/sitting).</>,
            <><strong>Bilateral Sciatica / Motor Loss:</strong> Bilateral radicular leg pain, progressive myotomal weakness, new foot drop, or gait instability.</>,
            <><strong>Action &amp; Documentation:</strong> Same-day ED / spinal surgical referral for emergency MRI; give a <strong>written CES warning card</strong> to every sciatica patient.</>,
          ]}
        />
      </SectionCard>

      {/* SECTION 8: Stewardship Matrix & Pearls */}
      <SectionCard
        id="stewardship"
        tag="Tbl 1"
        title="Imaging, Deprescribing & Follow-Up Matrix"
        subtitle="(1.1, 1.2 & NG215)"
      >
        <div className="space-y-4">
          <div className="md:hidden print:hidden space-y-2">
            {STEWARDSHIP_ROWS.map((r) => (
              <div key={r.domain} className="p-3 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-[11px] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">{r.domain}</span>
                  <EvidencePill label={r.badge} tone={r.badgeTone} />
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-snug">{r.action}</p>
              </div>
            ))}
          </div>

          <div className="hidden md:block print:block overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-2 px-4 font-semibold w-48">Stewardship Domain</th>
                  <th className="py-2 px-3 font-semibold text-center w-24">Primary Care</th>
                  <th className="py-2 px-3 font-semibold text-center w-24">MSK / Spine</th>
                  <th className="py-2 px-3 font-semibold text-center w-24">Chronic / Rev</th>
                  <th className="py-2 px-4 font-semibold">Actionable NG59 / NG215 Standard</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11.5px]">
                {STEWARDSHIP_ROWS.map((r) => (
                  <tr key={r.domain}>
                    <td className="py-2 px-4 font-semibold text-slate-900 dark:text-white">{r.domain}</td>
                    <td className="py-2 px-3 text-center font-mono text-[10px] font-bold text-ink-900 dark:text-sky-300">{r.primary}</td>
                    <td className="py-2 px-3 text-center font-mono text-[10px] font-bold text-amber-800 dark:text-amber-300">{r.msk}</td>
                    <td className="py-2 px-3 text-center font-mono text-[10px] font-bold text-slate-600 dark:text-slate-300">{r.chronic}</td>
                    <td className="py-2 px-4 text-slate-600 dark:text-slate-300">{r.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <CollapsiblePearls
            defaultOpenFirst
            items={[
              {
                title: 'July 2026 NG59 Surveillance Update: Why 1.2.13 & 1.2.14 Were Withdrawn',
                badge: '2026 Δ',
                tone: 'amber',
                content: (
                  <>
                    On <strong>29 July 2026</strong>, NICE withdrew recommendations <strong>1.2.13</strong> (psychological therapy) and <strong>1.2.14</strong> (combined physical and psychological programmes) from NG59 and amended <strong>1.1.3</strong> and <strong>1.2.7</strong> so manual therapy is considered only as part of a treatment package including exercise. Clinicians should still assess psychosocial barriers and refer for comorbid depression or anxiety via dedicated NICE mental health pathways when indicated.
                  </>
                ),
              },
              {
                title: 'Practical Safe Withdrawal of Gabapentinoids, Opioids & Benzodiazepines (NG215 & NG197)',
                badge: 'NG215',
                tone: 'sky',
                content: (
                  <>
                    Explain the lack of long-term benefit and cumulative risks (sedation, falls, respiratory depression, dependence), <strong>never discontinue abruptly</strong> (risk of seizures, rebound pain, or severe withdrawal), agree a flexible stepwise dose-reduction schedule (e.g., 10% every 1–4 weeks), and schedule regular review with a GP or clinical pharmacist.
                  </>
                ),
              },
            ]}
          />
        </div>
      </SectionCard>

      {/* SECTION 9: Referral Triage */}
      <ReferralTriage
        title="Emergency, Urgent & Specialist Referral Triage Matrix"
        subtitle="(NG59 / NG234 / NG65 / NG12)"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Same-Day ED / Spinal Surgery',
            tone: 'red',
            items: [
              <><strong>Suspected Cauda Equina (CES):</strong> Saddle anaesthesia, bladder/bowel dysfunction, or bilateral sciatica → Emergency MRI.</>,
              <><strong>Suspected MSCC (NG234):</strong> New spinal pain in known/suspected cancer + neurological signs → Urgent MRI.</>,
              <><strong>Epidural Abscess / Discitis:</strong> Fever, IVDU, immunosuppression, or severe unremitting night pain.</>,
              <><strong>Trauma / Vascular:</strong> Acute unstable spinal fracture (NG41) or suspected ruptured AAA.</>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'Urgent Specialist / 2WW / Spine',
            tone: 'amber',
            items: [
              <><strong>Progressive Motor Deficit:</strong> New foot drop or progressive myotomal weakness (without CES).</>,
              <><strong>Suspected Malignancy (NG12):</strong> Unexplained weight loss, history of cancer, or suspicious bone pain without cord compression.</>,
              <><strong>Axial Spondyloarthritis (NG65):</strong> Onset age &lt;45y, duration &gt;3 mo, morning stiffness &gt;30 min, improves with movement.</>,
              <><strong>Severe Disabling Sciatica:</strong> Failing primary care (for epidural LA + steroid or decompression).</>,
            ],
          },
          {
            priorityLabel: 'Priority 3',
            title: 'Routine MSK / MDT Care',
            tone: 'slate',
            items: [
              <>Chronic localised LBP (<strong>VAS ≥5</strong>) failing conservative care for diagnostic MBB / RFD assessment.</>,
              <>Medium/High STarT Back risk patients for <strong>NHS group exercise (± manual therapy within exercise)</strong>.</>,
              'Occupational health & structured deprescribing support (pharmacist/GP).',
            ],
          },
        ]}
        sourceNote="Source: NICE Low back pain and sciatica in over 16s: assessment and management (NG59), Nov 2016 (updated Sep 2020 & 29 Jul 2026)."
      />
    </div>
  );
}
