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

type Presentation = 'urti' | 'bronchitis' | 'cap';
type AgeStrat = '<1' | '1-11' | '12-65' | '>65' | '>80';
type CrpOption = 'none' | '<20' | '20-100' | '>100';
type DoseAge = '1-11m' | '1-4y' | '5-11y' | '12-17y' | 'adult';

interface DrugRow {
  drug: string;
  role: string;
  roleTone: ClinicalTone;
  regimen: string;
  duration: string;
  caveat: string;
}

const DRUG_MATRIX: DrugRow[] = [
  {
    drug: 'Doxycycline',
    role: 'Adult 1st-Line',
    roleTone: 'emerald',
    regimen: '200 mg D1, then 100 mg PO once daily',
    duration: '5 days',
    caveat: '1st-choice for adults & ≥12y non-pregnant when Abx indicated. Avoid in pregnancy, breastfeeding & <12y.',
  },
  {
    drug: 'Amoxicillin',
    role: 'Child 1st-Line',
    roleTone: 'sky',
    regimen: '1–11m: 125 TDS · 1–4y: 250 TDS · 5–17y / Adult alt: 500 mg TDS',
    duration: '5 days',
    caveat: '1st-choice for children <12y; alternative to doxycycline in adults (incl. pregnancy).',
  },
  {
    drug: 'Clarithromycin',
    role: 'Alt / Pen Allergy',
    roleTone: 'sky',
    regimen: 'Adult/≥12y: 250–500 mg BD · Paeds weight-banded',
    duration: '5 days',
    caveat: 'Avoid in pregnancy (use erythromycin). QT prolongation & CYP3A4 interaction warning.',
  },
  {
    drug: 'Erythromycin',
    role: 'Preg Allergy',
    roleTone: 'amber',
    regimen: 'Adult/≥12y: 250–500 mg QID (or 500–1000 mg BD)',
    duration: '5 days',
    caveat: 'Jan 2022 Δ: preferred macrolide in pregnancy if penicillin-allergic / doxycycline avoided.',
  },
  {
    drug: 'Co-amoxiclav (Severe / High-Risk)',
    role: 'Alt Severe',
    roleTone: 'amber',
    regimen: '500/125 mg PO TDS (or BNFC susp)',
    duration: '5 days',
    caveat: 'NG120 alternative if high risk of complications or specialist/CAP pathway (see NG237).',
  },
  {
    drug: 'Honey (ONLY >1 Year Old)',
    role: 'Self-Care',
    roleTone: 'teal',
    regimen: '1–2 teaspoons PRN',
    duration: 'PRN',
    caveat: 'NEVER give honey to infants <1 year due to infant botulism risk!',
  },
  {
    drug: 'Pelargonium / Guaifenesin / Dextromethorphan',
    role: '≥12y Self-Care',
    roleTone: 'slate',
    regimen: 'Licensed OTC dose',
    duration: 'Short-term',
    caveat: '≥12y ONLY (limited evidence). Avoid codeine, antihistamines, mucolytics, decongestants, & routine bronchodilators/steroids.',
  },
];

function getClarithroBand(kg: number): string {
  if (kg < 8) return `${Math.round(7.5 * kg)} mg PO BD`;
  if (kg <= 11) return '62.5 mg PO BD';
  if (kg <= 19) return '125 mg PO BD';
  if (kg <= 29) return '187.5 mg PO BD';
  if (kg <= 40) return '250 mg PO BD';
  return '250–500 mg PO BD';
}

export function NiceNg120Page() {
  // Tool 1A: Risk Stratifier & Prescribing Triage
  const [pres, setPres] = useState<Presentation>('bronchitis');
  const [age, setAge] = useState<AgeStrat>('12-65');
  const [veryUnwell, setVeryUnwell] = useState(false);
  const [comorbid, setComorbid] = useState(false);
  const [hosp, setHosp] = useState(false);
  const [dm, setDm] = useState(false);
  const [chf, setChf] = useState(false);
  const [steroids, setSteroids] = useState(false);
  const [crp, setCrp] = useState<CrpOption>('none');

  const resetRisk = () => {
    setPres('bronchitis');
    setAge('12-65');
    setVeryUnwell(false);
    setComorbid(false);
    setHosp(false);
    setDm(false);
    setChf(false);
    setSteroids(false);
    setCrp('none');
  };

  const riskOut = useMemo(() => {
    const elderlyCount = (hosp ? 1 : 0) + (dm ? 1 : 0) + (chf ? 1 : 0) + (steroids ? 1 : 0);
    const highRisk115 = comorbid || (age === '>65' && elderlyCount >= 2) || (age === '>80' && elderlyCount >= 1);

    if (pres === 'cap') {
      return {
        tone: 'red' as const,
        eyebrow: 'Suspected Pneumonia (Follow NICE NG237)',
        title: 'Do NOT Follow NG120 — Use NG237 Pneumonia Pathway (CRB-65)',
        detail: 'Acute cough with focal chest signs, fever, hypoxia, tachypnoea, or CRP >100 mg/L indicates suspected CAP. Assess CRB-65 / hospital admission need & treat promptly per NG237 (Sep 2025).',
        copyText: `NICE NG120 → NG237: Suspected pneumonia (age ${age}, CRP ${crp}) — use CRB-65 & CAP antibiotic pathway.`,
      };
    }

    if (veryUnwell) {
      return {
        tone: 'red' as const,
        eyebrow: 'Systemically Very Unwell / Red Flag',
        title: 'Assess for Sepsis / Pneumonia (NG253–255 / NG237) or Offer Immediate Abx',
        detail: 'Check NEWS2/PEWS, SpO₂, RR, BP, confusion. Refer urgently to hospital if sepsis, hypoxia, or severe illness; otherwise start immediate antibiotic.',
        copyText: `NICE NG120 (${pres}, age ${age}): Systemically very unwell → assess sepsis/CAP; immediate antibiotic/hospital transfer as indicated.`,
      };
    }

    if (pres === 'urti') {
      return {
        tone: 'emerald' as const,
        eyebrow: 'Acute URTI · NG120',
        title: 'Do NOT Offer Antibiotics — Self-Care & Reassurance',
        detail: `Cough typically lasts up to 3–4 weeks (median ~18 days). Sputum colour does NOT distinguish viral vs bacterial infection. ${age === '<1' ? 'NEVER give honey <1 year (botulism).' : 'Honey (>1y) and simple analgesia/hydration are appropriate.'}`,
        copyText: `NICE NG120 (${pres}, age ${age}): No antibiotics indicated. Usual course 3–4 weeks. Safety-net for worsening/dyspnoea/fever.`,
      };
    }

    if (highRisk115) {
      return {
        tone: 'amber' as const,
        eyebrow: `Rec 1.1.15 · High Risk of Complications (${elderlyCount} elderly criteria)`,
        title: 'Consider Immediate OR Back-Up Antibiotic (Shared Decision)',
        detail: 'High-risk = significant comorbidity (heart, lung, renal, liver, neuromuscular, immunosuppression, cystic fibrosis), young child born prematurely, OR age >65y with ≥2 criteria / >80y with ≥1 criterion (hosp <1y, DM, CHF, oral steroids).',
        copyText: `NICE NG120 (Bronchitis, age ${age}, high-risk 1.1.15): Consider immediate or back-up antibiotic (Adult 1st-line: Doxycycline 200→100 mg once daily × 5d; Child: Amoxicillin × 5d).`,
      };
    }

    if (crp === '>100') {
      return {
        tone: 'red' as const,
        eyebrow: 'NG237 POC CRP >100 mg/L',
        title: 'Offer Immediate Antibiotic (Evaluate for CAP)',
        detail: 'In adults with unclear LRTI diagnosis, POC CRP >100 mg/L supports immediate antibiotic therapy (also assess CRB-65 / CXR need).',
        copyText: `NICE NG120 / NG237 (Adult LRTI, CRP >100 mg/L): Immediate antibiotic recommended.`,
      };
    }

    if (crp === '20-100') {
      return {
        tone: 'amber' as const,
        eyebrow: 'NG237 POC CRP 20–100 mg/L',
        title: 'Consider Back-Up (Delayed) Antibiotic Prescription',
        detail: 'Intermediate CRP: advise self-care first; fill back-up prescription only if symptoms worsen rapidly or fail to improve significantly.',
        copyText: `NICE NG120 / NG237 (Adult LRTI, CRP 20–100 mg/L): Consider back-up antibiotic prescription.`,
      };
    }

    return {
      tone: 'emerald' as const,
      eyebrow: crp === '<20' ? 'NG237 POC CRP <20 mg/L · Low Risk' : 'Low-Risk Acute Bronchitis (NG120)',
      title: 'Do NOT Routinely Offer Antibiotics',
      detail: 'Antibiotics shorten acute bronchitis symptoms by only ~0.5 days on average, vs adverse effects & AMR risk. Typical duration up to 3–4 weeks. Green/yellow sputum does NOT prove bacterial infection.',
      copyText: `NICE NG120 (Acute bronchitis, age ${age}, CRP ${crp}): No routine antibiotic. Shortens cough by ~0.5d only; normal duration 3–4 weeks.`,
    };
  }, [pres, age, veryUnwell, comorbid, hosp, dm, chf, steroids, crp]);

  // Tool 1B: Antibiotic & Paediatric Dose Selector
  const [dAge, setDAge] = useState<DoseAge>('adult');
  const [weight, setWeight] = useState(20);
  const [dAllergy, setDAllergy] = useState(false);
  const [dPreg, setDPreg] = useState(false);
  const [dAvoidDoxy, setDAvoidDoxy] = useState(false);

  const resetDose = () => {
    setDAge('adult');
    setWeight(20);
    setDAllergy(false);
    setDPreg(false);
    setDAvoidDoxy(false);
  };

  const doseOut = useMemo(() => {
    const isAdultOrTeen = dAge === 'adult' || dAge === '12-17y';
    if (dPreg) {
      const rx = dAllergy
        ? 'Erythromycin 250–500 mg PO QID (or 500–1000 mg BD) × 5 days (Jan 2022 Δ)'
        : 'Amoxicillin 500 mg PO TDS × 5 days (avoid doxycycline in pregnancy)';
      return {
        tone: 'amber' as const,
        eyebrow: 'Pregnancy Regimen (5 Days)',
        title: rx,
        detail: 'Never use doxycycline in pregnancy. Erythromycin is preferred over clarithromycin if penicillin-allergic.',
        copyText: `NICE NG120 (Pregnancy): ${rx}.`,
      };
    }

    if (dAllergy) {
      if (isAdultOrTeen && !dAvoidDoxy) {
        return {
          tone: 'emerald' as const,
          eyebrow: `${dAge} · 1st-Choice (Non-Beta-Lactam)`,
          title: 'Doxycycline 200 mg D1, then 100 mg PO once daily × 4 days (5d total)',
          detail: 'Doxycycline is safe in penicillin allergy and is NICE NG120 1st-choice for adults & ≥12y.',
          copyText: `NICE NG120 (${dAge}, pen allergy): Doxycycline 200 mg D1 → 100 mg once daily × 4d (5d total).`,
        };
      }
      const mac = isAdultOrTeen
        ? 'Clarithromycin 250–500 mg PO BD × 5 days'
        : `Clarithromycin ${getClarithroBand(weight)} × 5 days`;
      return {
        tone: 'sky' as const,
        eyebrow: `${dAge} · Penicillin Allergy / Doxy Avoided`,
        title: mac,
        detail: 'Check QT prolongation and CYP3A4 drug interactions.',
        copyText: `NICE NG120 (${dAge}, ${weight} kg, pen allergy): ${mac}.`,
      };
    }

    if (isAdultOrTeen && !dAvoidDoxy) {
      return {
        tone: 'emerald' as const,
        eyebrow: `${dAge} · NG120 1st-Choice`,
        title: 'Doxycycline 200 mg D1, then 100 mg PO once daily × 4 days (5d total)',
        detail: 'Alternative if doxycycline unsuitable: Amoxicillin 500 mg PO TDS × 5d or Clarithromycin 250–500 mg BD × 5d.',
        copyText: `NICE NG120 (${dAge}): Doxycycline 200 mg D1 → 100 mg once daily × 4d (5d total).`,
      };
    }

    const amox =
      dAge === '1-11m'
        ? 'Amoxicillin 125 mg PO TDS × 5 days'
        : dAge === '1-4y'
        ? 'Amoxicillin 250 mg PO TDS × 5 days'
        : 'Amoxicillin 500 mg PO TDS × 5 days';

    return {
      tone: 'sky' as const,
      eyebrow: `${dAge} · 1st-Choice Paediatric / Alt Adult`,
      title: amox,
      detail: 'Take evenly spaced doses. Reassess promptly if dyspnoea, fever, chest pain, or worsening after 48–72h.',
      copyText: `NICE NG120 (${dAge}, ${weight} kg): ${amox}.`,
    };
  }, [dAge, weight, dAllergy, dPreg, dAvoidDoxy]);

  return (
    <div className="space-y-5">
      <TopicOverview
        id="overview"
        sourceLine="NICE NG120 (Feb 2019 · Updated May 2021 & Jan 2022) · Linked NG237 (Sep 2025) & QS210"
        title="Acute Cough: Antimicrobial Prescribing"
        audienceTag="Primary Care · Respiratory · Paeds · Urgent Care"
        tableHeading="Core Rule"
        parameters={[
          { label: 'URTI / Bronch', value: 'No Routine Abx', sublabel: 'Shortens by ~0.5d only', tone: 'red' },
          { label: 'Typical Course', value: '3–4 Weeks', sublabel: 'Median ~18 days', tone: 'ink' },
          { label: 'Adult 1st-Line', value: 'Doxycycline 5d', sublabel: '200 mg D1 → 100 once daily', tone: 'emerald' },
          { label: 'Child 1st-Line', value: 'Amoxicillin 5d', sublabel: 'No honey <1y!', tone: 'sky' },
        ]}
        bottomLine={[
          {
            tag: 'NO SPUTUM DX',
            tone: 'red',
            content: (
              <>
                <strong>Sputum colour (green/yellow) does NOT indicate bacterial infection.</strong> Antibiotics shorten acute bronchitis by only ~0.5 days on average.
              </>
            ),
          },
          {
            tag: 'NG237 CRP',
            tone: 'sky',
            content: (
              <>
                Adult LRTI with unclear diagnosis: POC CRP <strong>&lt;20 mg/L</strong> = no Abx; <strong>20–100</strong> = back-up; <strong>&gt;100 mg/L</strong> = immediate Abx.
              </>
            ),
          },
          {
            tag: 'HIGH-RISK',
            tone: 'amber',
            content: (
              <>
                <strong>Rec 1.1.15:</strong> Comorbidity, premature child, or <strong>&gt;65y + ≥2 / &gt;80y + ≥1</strong> of (hosp &lt;1y, DM, CHF, oral steroids) → immediate or back-up Abx.
              </>
            ),
          },
          {
            tag: 'HONEY RULE',
            tone: 'emerald',
            content: (
              <>
                Honey for cough is for <strong>&gt;1 year ONLY (NEVER &lt;1y — botulism!)</strong>. Do NOT offer bronchodilators, steroids (unless asthma/COPD), mucolytics, codeine, or decongestants.
              </>
            ),
          },
        ]}
      />

      <SectionCard id="assessment-risk" tag="Fig 1" title="Acute Cough Duration & NG237 POC CRP Bands" subtitle="(NG120 · NG237)">
        <div className="space-y-4">
          <SpectrumBar
            label="POC CRP (Adult LRTI)"
            sublabel="If dx unclear (NG237)"
            mobileBadge="<20 = No Abx"
            mobileBadgeTone="emerald"
            segments={[
              { label: '<20 mg/L · No Abx', widthPct: 33, tone: 'emerald', title: 'Do not routinely offer antibiotics' },
              { label: '20–100 · Back-Up', widthPct: 34, tone: 'amber', title: 'Consider delayed prescription' },
              { label: '>100 · Immediate Abx', widthPct: 33, tone: 'red', title: 'Offer immediate antibiotic' },
            ]}
            ticks={[
              { label: '0', align: 'left' },
              { label: '20 mg/L', leftPct: 33, tone: 'amber', bold: true },
              { label: '100 mg/L', leftPct: 67, tone: 'red', bold: true },
              { label: '>100', align: 'right' },
            ]}
          />
          <SpectrumBar
            label="Expected Duration"
            sublabel="Typical viral cough"
            mobileBadge="3–4 Weeks"
            mobileBadgeTone="sky"
            segments={[
              { label: 'Wk 1 · Acute Peak', widthPct: 25, tone: 'amber' },
              { label: 'Wk 2–3 · Median ~18d', widthPct: 50, tone: 'sky' },
              { label: 'Wk 4 · Settling', widthPct: 25, tone: 'emerald' },
            ]}
            ticks={[
              { label: 'Day 0', align: 'left' },
              { label: 'Day 18 (Median)', leftPct: 50, tone: 'sky', bold: true },
              { label: '3–4 wks', align: 'right' },
            ]}
          />
        </div>
      </SectionCard>

      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-4">
        <ToolCard
          tag="Tool 1A"
          title="NG120 Risk Stratifier & Prescribing Triage"
          subtitle="(1.1.15 · NG237 CRP)"
          onReset={resetRisk}
          output={
            <ToolOutputBox tone={riskOut.tone} eyebrow={riskOut.eyebrow} title={riskOut.title} copyText={riskOut.copyText}>
              <p>{riskOut.detail}</p>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="Presentation"
            cols={3}
            value={pres}
            onChange={setPres}
            options={[
              { value: 'urti', label: 'URTI', sublabel: 'No Abx' },
              { value: 'bronchitis', label: 'Bronchitis', sublabel: 'Assess risk' },
              { value: 'cap', label: 'Suspect CAP', sublabel: '→ NG237' },
            ]}
          />
          <SegmentedControl
            label="Patient Age Band"
            cols={5}
            value={age}
            onChange={setAge}
            options={[
              { value: '<1', label: '<1y' },
              { value: '1-11', label: '1–11y' },
              { value: '12-65', label: '12–65' },
              { value: '>65', label: '>65y' },
              { value: '>80', label: '>80y' },
            ]}
          />
          <div className="grid grid-cols-2 gap-1.5">
            <FlagToggle label="Very Unwell / Red Flag" active={veryUnwell} tone="red" onToggle={() => setVeryUnwell((v) => !v)} />
            <FlagToggle label="Major Comorbidity" sublabel="Heart/lung/renal/immuno" active={comorbid} tone="amber" onToggle={() => setComorbid((v) => !v)} />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            <FlagToggle label="Hosp <1y" active={hosp} tone="amber" onToggle={() => setHosp((v) => !v)} />
            <FlagToggle label="Diabetes" active={dm} tone="amber" onToggle={() => setDm((v) => !v)} />
            <FlagToggle label="CHF" active={chf} tone="amber" onToggle={() => setChf((v) => !v)} />
            <FlagToggle label="Oral Steroids" active={steroids} tone="amber" onToggle={() => setSteroids((v) => !v)} />
          </div>
          <SegmentedControl
            label="Optional Adult POC CRP (NG237)"
            cols={4}
            activeTone="emerald"
            value={crp}
            onChange={setCrp}
            options={[
              { value: 'none', label: 'Not Done' },
              { value: '<20', label: '<20' },
              { value: '20-100', label: '20–100' },
              { value: '>100', label: '>100' },
            ]}
          />
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          title="NG120 Antibiotic & Paediatric Dose Selector"
          subtitle="(5-Day Courses)"
          onReset={resetDose}
          output={
            <ToolOutputBox tone={doseOut.tone} eyebrow={doseOut.eyebrow} title={doseOut.title} copyText={doseOut.copyText}>
              <p>{doseOut.detail}</p>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="Age Band"
            cols={5}
            value={dAge}
            onChange={setDAge}
            options={[
              { value: '1-11m', label: '1–11m' },
              { value: '1-4y', label: '1–4y' },
              { value: '5-11y', label: '5–11y' },
              { value: '12-17y', label: '12–17y' },
              { value: 'adult', label: 'Adult' },
            ]}
          />
          <RangeStepper
            label="Child Weight (kg)"
            hint="Used for clarithromycin weight banding"
            value={weight}
            displayValue={`${weight} kg`}
            min={4}
            max={45}
            onChange={setWeight}
            marks={['4 kg', '12 kg', '20 kg', '30 kg', '45 kg']}
          />
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            <YesNoRow label="Penicillin allergy" value={dAllergy} onToggle={() => setDAllergy((v) => !v)} />
            <YesNoRow label="Pregnant (avoid doxycycline; erythromycin if pen allergy)" value={dPreg} onToggle={() => setDPreg((v) => !v)} />
            <YesNoRow label="Avoid doxycycline (intolerance / interaction / <12y)" value={dAvoidDoxy} onToggle={() => setDAvoidDoxy((v) => !v)} />
          </div>
        </ToolCard>
      </section>

      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="NG120 Acute Cough Prescribing Flowchart"
        subtitle="(Differentiate URTI vs Bronchitis vs Pneumonia NG237)"
        rootEyebrow="Entry · Acute Cough (<3 Weeks)"
        rootTitle="Check vitals, chest signs, exclusions (asthma/COPD flare, PE, HF, pertussis, foreign body, lung cancer)"
        urgentCallout={
          <>
            <strong>Sepsis / hypoxia / suspected CAP?</strong> Follow <strong>NG253–255</strong> or <strong>NG237 (CRB-65)</strong> immediately.
          </>
        }
        tabs={[
          { id: 'all', label: 'All Paths' },
          { id: 'low', label: 'Low Risk' },
          { id: 'high', label: 'High Risk (1.1.15)' },
          { id: 'cap', label: 'CAP (NG237)' },
        ]}
        branches={[
          {
            id: 'low',
            stepTag: 'Path A · Low Risk',
            title: 'URTI / Uncomplicated Bronchitis',
            subtitle: 'No routine antibiotics',
            tone: 'emerald',
            body: (
              <>
                <p>• Explain typical course <strong>3–4 weeks</strong>; sputum colour ≠ bacterial.</p>
                <p>• Self-care: honey (&gt;1y ONLY), hydration, paracetamol/ibuprofen.</p>
              </>
            ),
          },
          {
            id: 'high',
            stepTag: 'Path B · Rec 1.1.15',
            title: 'High-Risk / Comorbid',
            subtitle: 'Immediate or back-up Abx (5d)',
            tone: 'amber',
            body: (
              <>
                <p>• <strong>Adult:</strong> Doxycycline 200→100 mg once daily × 5d.</p>
                <p>• <strong>Child &lt;12y:</strong> Amoxicillin × 5d.</p>
                <p>• <strong>Pregnancy allergy:</strong> Erythromycin × 5d.</p>
              </>
            ),
          },
          {
            id: 'cap',
            stepTag: 'Path C · NG237',
            title: 'Suspected Pneumonia',
            subtitle: 'Focal signs / CRP >100 / unwell',
            tone: 'red',
            body: (
              <>
                <p>• Use CRB-65 &amp; NG237 (Sep 2025) severity-guided therapy.</p>
                <p>• Consider CXR and hospital transfer if CRB-65 ≥1–2 or hypoxia.</p>
              </>
            ),
          },
        ]}
      />

      <SectionCard id="pharmacology" tag="Fig 3" title="NG120 Antibiotic & Self-Care Matrix" subtitle="(7 entries)">
        <div className="md:hidden print:hidden space-y-2.5">
          {DRUG_MATRIX.map((r) => (
            <div key={r.drug} className="p-3 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 space-y-1 text-[11px] num">
              <div className="flex items-start justify-between gap-2">
                <span className="font-bold text-xs text-slate-900 dark:text-white">{r.drug}</span>
                <EvidencePill label={r.role} tone={r.roleTone} />
              </div>
              <div className="font-mono text-[10.5px] font-semibold text-ink-900 dark:text-sky-300">{r.regimen} · {r.duration}</div>
              <div className="text-[10.5px] text-slate-600 dark:text-slate-400">{r.caveat}</div>
            </div>
          ))}
        </div>
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse num">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="py-2 px-3 font-semibold">Agent / Remedy</th>
                <th className="py-2 px-3 font-semibold">Role</th>
                <th className="py-2 px-3 font-semibold">Dose / Regimen</th>
                <th className="py-2 px-3 font-semibold">Course</th>
                <th className="py-2 px-3 font-semibold">Caveats</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-[11px]">
              {DRUG_MATRIX.map((r) => (
                <tr key={r.drug} className="bg-white dark:bg-slate-900 align-top">
                  <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">{r.drug}</td>
                  <td className="py-2.5 px-3"><EvidencePill label={r.role} tone={r.roleTone} /></td>
                  <td className="py-2.5 px-3 font-mono text-[10.5px] font-semibold text-ink-900 dark:text-sky-300">{r.regimen}</td>
                  <td className="py-2.5 px-3 font-mono text-[10.5px] whitespace-nowrap">{r.duration}</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{r.caveat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard id="self-care-exclusions" tag="Fig 4" tagTone="sky" title="Do NOT Offer List & Scope Exclusions">
        <SeverityTierCards
          tiers={[
            {
              id: 'do-not',
              badge: 'Avoid',
              title: 'Do NOT Offer Routinely (NG120)',
              tone: 'red',
              items: [
                'Inhaled or oral bronchodilators / corticosteroids (unless underlying asthma or COPD).',
                'Mucolytics, codeine, oral antihistamines, or decongestants.',
                'Honey in infants <1 year (botulism risk).',
              ],
            },
            {
              id: 'exclusions',
              badge: 'Out of Scope',
              title: 'Alternative Diagnoses to Route Away',
              tone: 'amber',
              items: [
                'Suspected pneumonia (→ NG237), COPD exacerbation (→ NG114), asthma flare (→ NG245).',
                'Pertussis, inhaled foreign body, acute heart failure, PE, or cough ≥3 wks cancer red flags (NG12).',
              ],
            },
          ]}
        />
      </SectionCard>

      <SectionCard id="high-risk-reassessment" tag="Fig 5" tagTone="amber" title="High-Risk Elderly Criteria (Rec 1.1.15) & Reassessment">
        <div className="p-3.5 rounded-xs border border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/25 text-[11px] text-slate-700 dark:text-slate-300 space-y-1.5 num">
          <p><strong>Age &gt;65 years + ≥2 criteria</strong> OR <strong>Age &gt;80 years + ≥1 criterion:</strong></p>
          <p>• Hospitalisation in the past year · • Diabetes (Type 1 or Type 2) · • History of congestive heart failure · • Current use of oral corticosteroids.</p>
          <p className="pt-1 border-t border-amber-200/80 dark:border-amber-800/70">
            <strong>Reassessment:</strong> Advise seeking urgent medical help if symptoms worsen rapidly, fail to improve after <strong>3–4 weeks</strong>, or develop dyspnoea, chest pain, haemoptysis, confusion, or high persistent fever.
          </p>
        </div>
      </SectionCard>

      <SectionCard id="stewardship-safety" tag="Pearls" title="Stewardship Pearls (QS210)">
        <CollapsiblePearls
          defaultOpenFirst
          items={[
            {
              title: 'Why Sputum Colour Does Not Predict Bacterial Infection',
              badge: 'QS210',
              tone: 'emerald',
              content:
                'Green or yellow sputum simply reflects neutrophil myeloperoxidase released during viral or bacterial airway inflammation. It has poor specificity for bacterial bronchitis and should never trigger antibiotics in isolation.',
            },
            {
              title: 'Managing Expectations: The 3-to-4-Week Cough',
              badge: 'Counselling',
              tone: 'sky',
              content:
                'Patients commonly expect a cough to clear in 5–7 days and re-attend for antibiotics at day 10. Framing an 18-day median (up to 3–4 weeks) upfront dramatically reduces repeat consultations and unnecessary prescriptions.',
            },
          ]}
        />
      </SectionCard>

      <ReferralTriage
        title="Emergency, CAP & Chronic Cough Referral Triage"
        columns={[
          {
            priorityLabel: 'Priority 1 · 999',
            title: 'Immediate Emergency Care',
            tone: 'red',
            items: [
              'Sepsis, hypoxia, severe respiratory distress, cyanosis, or new confusion.',
              'Severe suspected CAP (CRB-65 ≥2) or haemodynamic instability (NG237).',
            ],
          },
          {
            priorityLabel: 'Priority 2 · Urgent',
            title: 'Same-Day Assessment',
            tone: 'amber',
            items: [
              'Suspected moderate pneumonia, pleuritic pain (rule out PE), or haemoptysis.',
              'Cough failing to improve after antibiotic course or rapidly worsening breathlessness.',
            ],
          },
          {
            priorityLabel: 'Routine · Workup',
            title: 'Chronic Cough / NG12 Cancer',
            tone: 'slate',
            items: [
              'Unexplained cough ≥3 weeks (esp. ≥40y smoker) → urgent CXR / lung cancer pathway (NG12).',
              'Suspected asthma, COPD, pertussis, or reflux/post-nasal drip workup.',
            ],
          },
        ]}
        sourceNote="Source: NICE NG120 (Feb 2019; updated May 2021 & Jan 2022) · Linked NG237 (Sep 2025 pneumonia), NG253–255 (sepsis), & QS210."
      />
    </div>
  );
}
