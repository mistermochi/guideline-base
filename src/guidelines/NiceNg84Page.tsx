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

type DoseAge = '1-11m' | '1-5y' | '6-11y' | '12-17y' | 'adult';
type CourseOpt = '5d' | '10d';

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
    drug: 'Phenoxymethylpenicillin (Pen V)',
    role: '1st-Line Oral',
    roleTone: 'emerald',
    regimen: '1–11m: 62.5 QID / 125 BD · 1–5y: 125 QID / 250 BD · 6–11y: 250 QID / 500 BD · ≥12y: 500 QID / 1000 BD',
    duration: "5–10d ('20 Δ)",
    caveat: '5 days usually enough for symptomatic cure; 10 days for microbiological cure / scarlet fever / high-risk rheumatic fever.',
  },
  {
    drug: 'Clarithromycin',
    role: 'Pen Allergy',
    roleTone: 'sky',
    regimen: 'Weight-banded (<8 kg: 7.5 mg/kg BD → 30–40 kg: 250 mg BD) · ≥12y/Adult: 250–500 mg BD',
    duration: '5 days',
    caveat: 'Avoid in pregnancy (use erythromycin). QT prolongation & CYP3A4 interaction check.',
  },
  {
    drug: 'Erythromycin',
    role: 'Preg Allergy',
    roleTone: 'amber',
    regimen: '≥12y/Adult: 250–500 mg QID (or 500–1000 mg BD) · Children age-banded',
    duration: '5 days',
    caveat: 'Jan 2022 Δ: preferred macrolide in pregnancy when penicillin-allergic.',
  },
  {
    drug: 'Amoxicillin / Ampicillin',
    role: 'AVOID',
    roleTone: 'red',
    regimen: 'Do NOT prescribe for acute sore throat',
    duration: '—',
    caveat: 'Causes severe maculopapular rash if underlying Epstein-Barr virus (glandular fever / IM).',
  },
  {
    drug: 'Paracetamol / Ibuprofen ± Medicated Lozenges',
    role: 'Core Self-Care',
    roleTone: 'teal',
    regimen: 'Regular paracetamol/ibuprofen · Benzydamine spray / flurbiprofen or local anaesthetic lozenges (adults)',
    duration: 'PRN',
    caveat: 'Offer analgesia to ALL patients. Avoid oral corticosteroids routinely for sore throat.',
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

export function NiceNg84Page() {
  // Tool 1A: FeverPAIN & Centor Dual-Scorer
  const [fever, setFever] = useState(false);
  const [purulence, setPurulence] = useState(false);
  const [attend, setAttend] = useState(false);
  const [inflamed, setInflamed] = useState(false);
  const [noCough, setNoCough] = useState(false);
  const [noCoryza, setNoCoryza] = useState(false);
  const [nodes, setNodes] = useState(false);
  const [highRisk, setHighRisk] = useState(false);
  const [redFlag, setRedFlag] = useState(false);

  const resetScore = () => {
    setFever(false);
    setPurulence(false);
    setAttend(false);
    setInflamed(false);
    setNoCough(false);
    setNoCoryza(false);
    setNodes(false);
    setHighRisk(false);
    setRedFlag(false);
  };

  const scoreOut = useMemo(() => {
    const fp = (fever ? 1 : 0) + (purulence ? 1 : 0) + (attend ? 1 : 0) + (inflamed ? 1 : 0) + (noCough && noCoryza ? 1 : 0);
    const centor = (fever ? 1 : 0) + (purulence ? 1 : 0) + (nodes ? 1 : 0) + (noCough ? 1 : 0);

    const fpProb = fp <= 1 ? '13–18%' : fp <= 3 ? '34–40%' : '62–65%';
    const cProb = centor <= 2 ? '3–17%' : '32–56%';

    if (redFlag) {
      return {
        fp,
        centor,
        fpProb,
        cProb,
        tone: 'red' as const,
        eyebrow: 'Emergency Referral (Nov 2025 Δ)',
        title: 'Immediate Hospital Transfer — Airway / Quinsy / Lemierre / Sepsis',
        detail: 'Epiglottitis / stridor / drooling: DO NOT inspect throat with tongue depressor! Also check quinsy (trismus/uvula deviation), Lemierre syndrome, or sepsis (NG253/NG254/NG255).',
        copyText: `NICE NG84 (FeverPAIN ${fp}/5, Centor ${centor}/4): RED FLAG present → Emergency hospital transfer.`,
      };
    }

    if (highRisk) {
      return {
        fp,
        centor,
        fpProb,
        cProb,
        tone: 'amber' as const,
        eyebrow: "May '21 Δ · High-Risk / Very Unwell Override",
        title: 'Immediate Antibiotic (Pen V 1st-Line, 5–10d)',
        detail: 'Offer immediate antibiotic regardless of score if systemically very unwell, high risk of complications (comorbidity, immunosuppression, history of rheumatic fever/scarlet fever), or symptoms of severe illness.',
        copyText: `NICE NG84 (FeverPAIN ${fp}/5, Centor ${centor}/4, high-risk override): Immediate antibiotic recommended (Pen V 1st-line).`,
      };
    }

    if (fp >= 4 || centor >= 3) {
      return {
        fp,
        centor,
        fpProb,
        cProb,
        tone: 'amber' as const,
        eyebrow: 'High Probability · Immediate Gate Met',
        title: 'Immediate OR Back-Up Antibiotic (Pen V 5–10d)',
        detail: `FeverPAIN ${fp}/5 (Strep ~${fpProb}) · Centor ${centor}/4 (Strep ~${cProb}). Share decision: immediate antibiotic OR back-up prescription (trigger: no better at 3–5 days or rapid worsening).`,
        copyText: `NICE NG84: FeverPAIN ${fp}/5 (${fpProb} Strep), Centor ${centor}/4 (${cProb} Strep) → Immediate or back-up Pen V (5–10d).`,
      };
    }

    if (fp >= 2) {
      return {
        fp,
        centor,
        fpProb,
        cProb,
        tone: 'sky' as const,
        eyebrow: 'Intermediate FeverPAIN (2–3/5)',
        title: 'No Antibiotic OR Back-Up Prescription (3–5d Trigger)',
        detail: `FeverPAIN ${fp}/5 (Strep ~${fpProb}) · Centor ${centor}/4 (Strep ~${cProb}). Advise self-care + regular analgesia; start back-up ONLY if symptoms worsen rapidly or do not start improving in 3–5 days.`,
        copyText: `NICE NG84: FeverPAIN ${fp}/5 (${fpProb} Strep), Centor ${centor}/4 → No or back-up antibiotic (3–5d trigger).`,
      };
    }

    return {
      fp,
      centor,
      fpProb,
      cProb,
      tone: 'emerald' as const,
      eyebrow: 'Low Probability (FP 0–1 / Centor 0–2)',
      title: 'Do NOT Offer Antibiotics — Self-Care & Analgesia',
      detail: `FeverPAIN ${fp}/5 (Strep ~${fpProb}) · Centor ${centor}/4 (Strep ~${cProb}). Viral sore throat usually settles in ~7 days. Give paracetamol/ibuprofen & safety-net for worsening.`,
      copyText: `NICE NG84: FeverPAIN ${fp}/5 (${fpProb} Strep), Centor ${centor}/4 → No antibiotics indicated. Usual duration ~7 days.`,
    };
  }, [fever, purulence, attend, inflamed, noCough, noCoryza, nodes, highRisk, redFlag]);

  // Tool 1B: Antibiotic & Paediatric Dose Selector
  const [dAge, setDAge] = useState<DoseAge>('adult');
  const [weight, setWeight] = useState(20);
  const [dAllergy, setDAllergy] = useState(false);
  const [dPreg, setDPreg] = useState(false);
  const [course, setCourse] = useState<CourseOpt>('5d');

  const resetDose = () => {
    setDAge('adult');
    setWeight(20);
    setDAllergy(false);
    setDPreg(false);
    setCourse('5d');
  };

  const doseOut = useMemo(() => {
    if (dAllergy) {
      if (dPreg) {
        return {
          tone: 'amber' as const,
          eyebrow: 'Pen Allergy · Pregnancy (Jan 2022 Δ)',
          title: 'Erythromycin 250–500 mg PO QID (or 500–1000 mg BD) × 5 days',
          detail: 'Preferred macrolide in pregnancy when penicillin-allergic. AVOID amoxicillin/ampicillin (EBV rash).',
          copyText: 'NICE NG84 (Pregnancy, pen allergy): Erythromycin 250–500 mg PO QID × 5 days.',
        };
      }
      const rx = dAge === '12-17y' || dAge === 'adult'
        ? 'Clarithromycin 250–500 mg PO BD × 5 days'
        : `Clarithromycin ${getClarithroBand(weight)} × 5 days`;
      return {
        tone: 'sky' as const,
        eyebrow: `Pen Allergy · ${dAge} (5 Days)`,
        title: rx,
        detail: 'Check QT prolongation and CYP3A4 drug interactions. 5 days standard for macrolides.',
        copyText: `NICE NG84 (${dAge}, ${weight} kg, pen allergy): ${rx}.`,
      };
    }

    const durLabel = course === '10d' ? '10 days (microbio cure / scarlet fever)' : '5 days (symptomatic cure)';
    const penV =
      dAge === '1-11m'
        ? `Pen V 62.5 mg PO QID (or 125 mg BD) × ${durLabel}`
        : dAge === '1-5y'
        ? `Pen V 125 mg PO QID (or 250 mg BD) × ${durLabel}`
        : dAge === '6-11y'
        ? `Pen V 250 mg PO QID (or 500 mg BD) × ${durLabel}`
        : `Pen V 500 mg PO QID (or 1000 mg BD) × ${durLabel}`;

    return {
      tone: 'emerald' as const,
      eyebrow: `1st-Line Oral · ${dAge} (${course})`,
      title: penV,
      detail: 'Take on empty stomach if possible. Jan 2020 Δ: 5 days sufficient for symptomatic cure; reserve 10 days for scarlet fever / microbiological cure / rheumatic fever prevention.',
      copyText: `NICE NG84 (${dAge}): ${penV}.`,
    };
  }, [dAge, weight, dAllergy, dPreg, course]);

  return (
    <div className="space-y-5">
      <TopicOverview
        id="overview"
        sourceLine="NICE NG84 (Jan 2018 · Updated Jan '20, May '21, Jan '22, Nov '25 & Oct '26 HTG531 Δ)"
        title="Acute Sore Throat: Antimicrobial Prescribing"
        audienceTag="Primary Care · Pharmacy First · Paeds · ENT"
        tableHeading="Core Rule"
        parameters={[
          { label: 'Natural Course', value: '~7 Days', sublabel: 'Analgesia for all', tone: 'ink' },
          { label: 'Immediate Gate', value: 'FP 4–5 / C 3–4', sublabel: 'Strep 62–65% / 32–56%', tone: 'red' },
          { label: '1st-Line Oral', value: 'Pen V 5–10d', sublabel: 'No amoxicillin (EBV!)', tone: 'emerald' },
          { label: "Rapid Strep ('26)", value: 'Not Routine', sublabel: 'HTG531 (ex-DG38)', tone: 'sky' },
        ]}
        bottomLine={[
          {
            tag: "OCT '26 Δ",
            tone: 'sky',
            content: (
              <>
                <strong>HTG531</strong> (migrated from DG38): rapid point-of-care Group A Strep tests are <strong>NOT recommended routinely</strong> — rely on clinical FeverPAIN / Centor scoring.
              </>
            ),
          },
          {
            tag: "JAN '20 Δ",
            tone: 'emerald',
            content: (
              <>
                <strong>Pen V 5 days</strong> is usually sufficient for symptomatic cure; use <strong>10 days</strong> for microbiological cure, <strong>scarlet fever</strong>, or rheumatic fever risk.
              </>
            ),
          },
          {
            tag: 'NO AMOX',
            tone: 'red',
            content: (
              <>
                <strong>Avoid amoxicillin/ampicillin</strong> in sore throat — high risk of severe rash in underlying EBV (glandular fever). Epiglottitis: <strong>do NOT inspect throat!</strong>
              </>
            ),
          },
          {
            tag: "NOV '25 Δ",
            tone: 'amber',
            content: (
              <>
                Sepsis links updated to <strong>NG253 / NG254 / NG255</strong>; <strong>May &apos;21 Δ</strong> immediate Abx for high-risk; <strong>Jan &apos;22 Δ</strong> erythromycin preferred in pregnancy.
              </>
            ),
          },
        ]}
      />

      <SectionCard id="scoring" tag="Fig 1" title="FeverPAIN & Centor Probability Bands" subtitle="(NG84 §1.1)">
        <div className="space-y-4">
          <SpectrumBar
            label="FeverPAIN (0–5)"
            sublabel="F-E-V-E-R criteria"
            mobileBadge="4–5 = Imm/Back-Up"
            mobileBadgeTone="amber"
            segments={[
              { label: '0–1 · No Abx (13–18%)', widthPct: 33, tone: 'emerald' },
              { label: '2–3 · No / Back-Up (34–40%)', widthPct: 34, tone: 'sky' },
              { label: '4–5 · Imm / Back-Up (62–65%)', widthPct: 33, tone: 'red' },
            ]}
            ticks={[
              { label: '0', align: 'left' },
              { label: '2', leftPct: 33, bold: true },
              { label: '4', leftPct: 67, tone: 'red', bold: true },
              { label: '5', align: 'right' },
            ]}
          />
          <SpectrumBar
            label="Centor (0–4)"
            sublabel="Alternative score"
            mobileBadge="3–4 = Imm/Back-Up"
            mobileBadgeTone="amber"
            segments={[
              { label: '0–2 · No Abx (3–17%)', widthPct: 60, tone: 'emerald' },
              { label: '3–4 · Imm / Back-Up (32–56%)', widthPct: 40, tone: 'red' },
            ]}
            ticks={[
              { label: '0', align: 'left' },
              { label: '3 (Gate)', leftPct: 60, tone: 'red', bold: true },
              { label: '4', align: 'right' },
            ]}
          />
        </div>
      </SectionCard>

      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-4">
        <ToolCard
          tag="Tool 1A"
          title="FeverPAIN & Centor Dual-Scorer"
          subtitle="(Live Strep A Prob)"
          onReset={resetScore}
          output={
            <ToolOutputBox tone={scoreOut.tone} eyebrow={scoreOut.eyebrow} title={scoreOut.title} copyText={scoreOut.copyText}>
              <div className="flex flex-wrap gap-3 font-mono text-[10.5px] font-bold pb-1 border-b border-slate-300/60 dark:border-slate-700/70">
                <span>FeverPAIN: {scoreOut.fp}/5 ({scoreOut.fpProb})</span>
                <span>Centor: {scoreOut.centor}/4 ({scoreOut.cProb})</span>
              </div>
              <p>{scoreOut.detail}</p>
            </ToolOutputBox>
          }
        >
          <div className="grid grid-cols-2 gap-1.5">
            <FlagToggle label="Fever >38°C (24h)" sublabel="FP +1 · Centor +1" active={fever} tone="amber" onToggle={() => setFever((v) => !v)} />
            <FlagToggle label="Purulence (Pus)" sublabel="FP +1 · Centor +1" active={purulence} tone="amber" onToggle={() => setPurulence((v) => !v)} />
            <FlagToggle label="Attend ≤3 Days" sublabel="FP +1" active={attend} tone="sky" onToggle={() => setAttend((v) => !v)} />
            <FlagToggle label="Severely Inflamed" sublabel="Tonsils · FP +1" active={inflamed} tone="sky" onToggle={() => setInflamed((v) => !v)} />
            <FlagToggle label="No Cough" sublabel="Centor +1 (FP w/ no coryza)" active={noCough} tone="emerald" onToggle={() => setNoCough((v) => !v)} />
            <FlagToggle label="No Coryza" sublabel="FP +1 if no cough too" active={noCoryza} tone="emerald" onToggle={() => setNoCoryza((v) => !v)} />
            <FlagToggle label="Tender Ant. Nodes" sublabel="Centor +1" active={nodes} tone="sky" onToggle={() => setNodes((v) => !v)} />
            <FlagToggle label="High-Risk / Unwell" sublabel="May '21 Δ override" active={highRisk} tone="amber" onToggle={() => setHighRisk((v) => !v)} />
          </div>
          <FlagToggle
            label="Red Flag: Airway / Stridor / Quinsy / Sepsis"
            sublabel="Epiglottitis: do NOT inspect throat!"
            active={redFlag}
            tone="red"
            onToggle={() => setRedFlag((v) => !v)}
          />
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          title="NG84 Antibiotic & Paediatric Dose Selector"
          subtitle="(Pen V 5–10d · Clarithro · Erythro)"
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
              { value: '1-5y', label: '1–5y' },
              { value: '6-11y', label: '6–11y' },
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
          <SegmentedControl
            label="Pen V Course (Jan 2020 Δ)"
            cols={2}
            activeTone="emerald"
            value={course}
            onChange={setCourse}
            options={[
              { value: '5d', label: '5 Days', sublabel: 'Symptomatic cure' },
              { value: '10d', label: '10 Days', sublabel: 'Scarlet fever / micro' },
            ]}
          />
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            <YesNoRow label="Penicillin allergy" value={dAllergy} onToggle={() => setDAllergy((v) => !v)} />
            <YesNoRow label="Pregnant (erythromycin preferred if pen allergy)" value={dPreg} onToggle={() => setDPreg((v) => !v)} />
          </div>
        </ToolCard>
      </section>

      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="NG84 Acute Sore Throat Management Flowchart"
        subtitle="(Score-gated · No routine rapid Strep A tests)"
        rootEyebrow="Entry · Acute Sore Throat"
        rootTitle="Check airway/breathing, exclude epiglottitis/quinsy/sepsis/agranulocytosis → apply FeverPAIN or Centor"
        urgentCallout={
          <>
            <strong>Stridor / drooling / tripod?</strong> Suspect <strong>epiglottitis — DO NOT inspect throat!</strong> Call <strong>999</strong>.
          </>
        }
        tabs={[
          { id: 'all', label: 'All Tiers' },
          { id: 'low', label: 'FP 0–1 / C 0–2' },
          { id: 'mid', label: 'FP 2–3' },
          { id: 'high', label: 'FP 4–5 / C 3–4' },
        ]}
        branches={[
          {
            id: 'low',
            stepTag: 'Low Score',
            title: 'No Antibiotic',
            subtitle: 'FP 0–1 · Centor 0–2',
            tone: 'emerald',
            body: (
              <>
                <p>• Explain sore throat usually lasts <strong>~7 days</strong>.</p>
                <p>• Offer regular paracetamol/ibuprofen ± lozenges/spray (adults).</p>
              </>
            ),
          },
          {
            id: 'mid',
            stepTag: 'Intermediate',
            title: 'No OR Back-Up Abx',
            subtitle: 'FP 2–3 (34–40% Strep)',
            tone: 'sky',
            body: (
              <>
                <p>• Back-up trigger: <strong>no improvement at 3–5 days</strong> or rapid worsening.</p>
                <p>• Pen V 5d (Clarithro / Erythro in preg if pen-allergic).</p>
              </>
            ),
          },
          {
            id: 'high',
            stepTag: 'High / Override',
            title: 'Immediate OR Back-Up Abx',
            subtitle: 'FP 4–5 · C 3–4 · High-Risk',
            tone: 'amber',
            body: (
              <>
                <p>• Shared decision for score gate; <strong>immediate Abx</strong> if very unwell or high-risk (May &apos;21 Δ).</p>
                <p>• <strong>10 days Pen V</strong> for scarlet fever / micro cure.</p>
              </>
            ),
          },
        ]}
      />

      <SectionCard id="pharmacology" tag="Fig 3" title="NG84 Prescribing Matrix" subtitle="(5 entries · Pen V vs Clarithro vs Avoid Amox)">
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
                <th className="py-2 px-3 font-semibold">Agent</th>
                <th className="py-2 px-3 font-semibold">Role</th>
                <th className="py-2 px-3 font-semibold">Dosing</th>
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

      <SectionCard id="selfcare-testing" tag="Fig 4" tagTone="sky" title="Rapid Testing (HTG531) & Analgesia Guidance">
        <SeverityTierCards
          tiers={[
            {
              id: 'rapid',
              badge: "Oct '26 Δ",
              title: 'Rapid Strep A Tests (HTG531)',
              tone: 'sky',
              items: [
                'Migrated from DG38 to HTG531: rapid point-of-care tests are NOT recommended routinely in primary care.',
                'Clinical scoring (FeverPAIN / Centor) remains the standard prescribing gate.',
              ],
            },
            {
              id: 'scarlet',
              badge: 'Notify UKHSA',
              title: 'Scarlet Fever Protocol',
              tone: 'amber',
              items: [
                'Sandpaper rash, strawberry tongue, circumoral pallor → treat with 10 days Pen V.',
                'Notifiable disease (UKHSA); exclude from school/nursery for 24 hours after starting Abx.',
              ],
            },
          ]}
        />
      </SectionCard>

      <SectionCard id="complications" tag="Fig 5" tagTone="red" title="Serious Complications & Red Flags">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-[11px] num">
          <div className="p-3 rounded-xs border border-red-300 dark:border-red-800 bg-red-50/45 dark:bg-red-950/25">
            <div className="font-mono text-[10px] font-bold uppercase text-red-700 dark:text-red-400">Epiglottitis</div>
            <p className="text-slate-700 dark:text-slate-300 mt-1">Stridor, drooling, muffled voice, tripod posture. <strong>DO NOT inspect throat</strong> — call 999.</p>
          </div>
          <div className="p-3 rounded-xs border border-red-300 dark:border-red-800 bg-red-50/45 dark:bg-red-950/25">
            <div className="font-mono text-[10px] font-bold uppercase text-red-700 dark:text-red-400">Quinsy (Peritonsillar)</div>
            <p className="text-slate-700 dark:text-slate-300 mt-1">Severe unilateral pain, trismus, uvula deviation, &quot;hot potato&quot; voice → emergency ENT.</p>
          </div>
          <div className="p-3 rounded-xs border border-amber-300 dark:border-amber-800 bg-amber-50/45 dark:bg-amber-950/25">
            <div className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">Lemierre Syndrome</div>
            <p className="text-slate-700 dark:text-slate-300 mt-1">Persistent high fever, rigors, unilateral neck swelling/pain (IJV septic thrombophlebitis) → emergency ED.</p>
          </div>
          <div className="p-3 rounded-xs border border-sky-300 dark:border-sky-800 bg-sky-50/45 dark:bg-sky-950/25">
            <div className="font-mono text-[10px] font-bold uppercase text-sky-700 dark:text-sky-400">Agranulocytosis!</div>
            <p className="text-slate-700 dark:text-slate-300 mt-1">Sore throat on <strong>carbimazole, clozapine, MTX, sulfasalazine, chemo</strong> → <strong>urgent same-day FBC</strong> &amp; hold drug.</p>
          </div>
        </div>
      </SectionCard>

      <SectionCard id="safety-netting" tag="Pearls" title="Safety-Netting & EBV Warning">
        <CollapsiblePearls
          defaultOpenFirst
          items={[
            {
              title: 'Why We Never Give Amoxicillin for Sore Throat',
              badge: 'Drug Safety',
              tone: 'red',
              content:
                'If the patient actually has infectious mononucleosis (EBV / glandular fever), amoxicillin or ampicillin triggers a dramatic diffuse maculopapular rash (up to 90%). Always use Pen V (or macrolide if penicillin-allergic).',
            },
            {
              title: 'Back-Up Prescription Safety-Netting',
              badge: 'Counselling',
              tone: 'emerald',
              content:
                'Instruct patients to wait 3–5 days (unless worsening rapidly) before cashing a back-up prescription. Return immediately for breathing/swallowing difficulty, drooling, unilateral neck swelling, inability to drink fluids, or severe worsening.',
            },
          ]}
        />
      </SectionCard>

      <ReferralTriage
        title="Emergency, Same-Day FBC & ENT Referral Triage"
        columns={[
          {
            priorityLabel: 'Priority 1 · 999',
            title: 'Immediate Emergency Care',
            tone: 'red',
            items: [
              'Suspected epiglottitis / airway obstruction (stridor, drooling — do NOT inspect throat).',
              'Quinsy, retropharyngeal abscess, Lemierre syndrome, or sepsis (NG253–255).',
            ],
          },
          {
            priorityLabel: 'Priority 2 · Same-Day',
            title: 'Urgent Clinical / Blood Check',
            tone: 'amber',
            items: [
              'Drug-induced agranulocytosis risk (carbimazole, clozapine, MTX, chemo) → urgent same-day FBC.',
              'Unable to swallow oral fluids (dehydration) or severe worsening despite Abx.',
            ],
          },
          {
            priorityLabel: 'Routine · ENT / Notify',
            title: 'Outpatient Follow-Up',
            tone: 'slate',
            items: [
              'Scarlet fever → notify UKHSA + 10d Pen V + 24h school exclusion.',
              'Recurrent severe tonsillitis (Paradise criteria) or persistent >3–4 wk throat pain/hoarseness (NG12).',
            ],
          },
        ]}
        sourceNote="Source: NICE NG84 (Jan 2018; updated Jan '20, May '21, Jan '22, Nov '25 sepsis links, Oct '26 HTG531 ex-DG38)."
      />
    </div>
  );
}
