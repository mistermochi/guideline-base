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

type PaedsAge = '1to11m' | '1to5y' | '6to11y' | '12to17y';

interface DrugRow {
  drug: string;
  role: string;
  roleTone: ClinicalTone;
  adultDose: string;
  duration: string;
  caveat: string;
}

const DRUG_MATRIX: DrugRow[] = [
  {
    drug: 'Phenoxymethylpenicillin (Pen V)',
    role: '1st-Line Oral',
    roleTone: 'emerald',
    adultDose: '500 mg PO QID',
    duration: '5 days',
    caveat: '1st-choice antibiotic when >10d & no improvement / bacterial features (empty stomach).',
  },
  {
    drug: 'Co-amoxiclav',
    role: '2nd-Line / Unwell',
    roleTone: 'amber',
    adultDose: '500/125 mg PO TDS',
    duration: '5 days',
    caveat: '1st-choice if systemically very unwell, high-risk complications, OR 2nd-line if failing Pen V.',
  },
  {
    drug: 'Doxycycline',
    role: 'Pen Allergy',
    roleTone: 'sky',
    adultDose: '200 mg D1, then 100 mg PO once daily',
    duration: '5 days',
    caveat: '≥12 years ONLY; avoid in pregnancy & breastfeeding. Photosensitivity & oesophagitis.',
  },
  {
    drug: 'Clarithromycin',
    role: 'Pen Allergy',
    roleTone: 'sky',
    adultDose: '500 mg PO BD',
    duration: '5 days',
    caveat: 'Alternative in penicillin allergy (children weight-banded; avoid in pregnancy). QT/CYP3A4 caution.',
  },
  {
    drug: 'Erythromycin',
    role: 'Preg Allergy',
    roleTone: 'amber',
    adultDose: '250–500 mg PO QID (or 500–1000 mg BD)',
    duration: '5 days',
    caveat: 'Jan 2022 Δ: preferred macrolide in pregnancy when penicillin-allergic.',
  },
  {
    drug: 'Mometasone Nasal Spray',
    role: 'High-Dose INCS',
    roleTone: 'teal',
    adultDose: '200 mcg (2 sprays/nostril) BD (off-label)',
    duration: '14 days',
    caveat: 'Consider for ≥12y with prolonged symptoms (≥10d) & no improvement. Check asthma/caution w/ systemic steroids.',
  },
  {
    drug: 'Fluticasone Nasal Spray',
    role: 'High-Dose INCS',
    roleTone: 'teal',
    adultDose: '110 mcg (2 sprays/nostril) BD (off-label)',
    duration: '14 days',
    caveat: 'Alternative high-dose INCS for ≥12y (off-label dosing for acute sinusitis); prime & aim slightly outward.',
  },
  {
    drug: 'Xylometazoline / Oxymetazoline',
    role: 'Decongestant (Δ)',
    roleTone: 'red',
    adultDose: '1 spray/nostril BD–TDS (age-appropriate)',
    duration: 'MAX 5 DAYS (May \'26 Δ)',
    caveat: 'May 2026 MHRA Δ: capped at 5 DAYS MAX (reduced from 7d) to prevent rebound rhinitis medicamentosa.',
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

export function NiceNg79Page() {
  // Tool 1A: Adult & ≥12y Acute Sinusitis Selector
  const [days, setDays] = useState(7);
  const [purulent, setPurulent] = useState(false);
  const [unilateralPain, setUnilateralPain] = useState(false);
  const [fever, setFever] = useState(false);
  const [doubleSick, setDoubleSick] = useState(false);
  const [penAllergy, setPenAllergy] = useState(false);
  const [pregnant, setPregnant] = useState(false);
  const [unwellHighRisk, setUnwellHighRisk] = useState(false);
  const [failingFirst, setFailingFirst] = useState(false);
  const [redFlag, setRedFlag] = useState(false);

  const resetAdult = () => {
    setDays(7);
    setPurulent(false);
    setUnilateralPain(false);
    setFever(false);
    setDoubleSick(false);
    setPenAllergy(false);
    setPregnant(false);
    setUnwellHighRisk(false);
    setFailingFirst(false);
    setRedFlag(false);
  };

  const adultOut = useMemo(() => {
    const bactCount = (days > 10 ? 1 : 0) + (purulent ? 1 : 0) + (unilateralPain ? 1 : 0) + (fever ? 1 : 0) + (doubleSick ? 1 : 0);

    if (redFlag) {
      return {
        tone: 'red' as const,
        eyebrow: 'Emergency Hospital Transfer (Nov 2025 Δ)',
        title: 'Immediate Urgent Referral — Suspected Orbital / Intracranial Complication or Sepsis',
        detail:
          'Aligned to age-specific NICE sepsis guidelines (NG253/NG254/NG255). Red flags: proptosis, diplopia, loss of red-green colour vision (earliest orbital sign), severe headache, focal neurology, Pott\'s puffy tumour, or sepsis.',
        copyText: 'NICE NG79 Acute Sinusitis: RED FLAG present (orbital/intracranial/sepsis) → Immediate emergency hospital transfer.',
      };
    }

    if (unwellHighRisk || failingFirst) {
      const rx = penAllergy
        ? pregnant
          ? 'Erythromycin 250–500 mg PO QID × 5d (consult specialist if failing)'
          : 'Doxycycline 200 mg D1 → 100 mg once daily × 5d (or Clarithromycin 500 mg BD × 5d; seek micro advice if failing)'
        : 'Co-amoxiclav 500/125 mg PO TDS × 5 days';
      return {
        tone: 'amber' as const,
        eyebrow: failingFirst ? '2nd-Line / Worsening ≥2–3d' : 'Systemically Unwell / High-Risk Immediate Abx',
        title: rx,
        detail: 'Offer immediate antibiotic. Review urgently if symptoms worsen or fail to improve; exclude odontogenic cause or complication.',
        copyText: `NICE NG79 Acute Sinusitis (day ${days}, ${failingFirst ? 'failing 1st-line' : 'unwell/high-risk'}): ${rx}.`,
      };
    }

    if (days <= 10) {
      return {
        tone: 'emerald' as const,
        eyebrow: `≤10 Days (${bactCount}/5 Bacterial Features) · Viral Likely`,
        title: 'Do NOT Offer Antibiotics — Self-Care & Reassurance',
        detail:
          '~98% of acute sinusitis cases are viral and typically last 2–3 weeks. Advise paracetamol/ibuprofen, saline nasal spray/rinse, and consider short-term nasal decongestant (MAX 5 DAYS — May 2026 MHRA Δ). Safety-net to return if worsening rapidly or no better after 10 days.',
        copyText: `NICE NG79 Acute Sinusitis (day ${days}, ${bactCount}/5 features): No antibiotics indicated (≤10 days). Self-care + analgesia + decongestant max 5d.`,
      };
    }

    const abx = penAllergy
      ? pregnant
        ? 'Erythromycin 250–500 mg PO QID × 5 days'
        : 'Doxycycline 200 mg D1 → 100 mg once daily × 5d (or Clarithromycin 500 mg BD × 5d)'
      : 'Phenoxymethylpenicillin (Pen V) 500 mg PO QID × 5 days';

    return {
      tone: 'sky' as const,
      eyebrow: `>10 Days (${bactCount}/5 Bacterial Features) · High-Dose INCS ± Back-Up`,
      title: `High-Dose INCS × 14d (Off-Label) ± No / Back-Up ${abx}`,
      detail:
        'Offer mometasone 200 mcg BD or fluticasone 110 mcg BD × 14 days (≥12y, off-label). Pair with NO antibiotic or a back-up prescription (use ONLY if not improving within 7 days or rapidly worsening). Consider immediate Abx if bacterial features strongly present.',
      copyText: `NICE NG79 Acute Sinusitis (day ${days}, ${bactCount}/5 bacterial features): High-dose INCS 14d ± back-up/immediate ${abx}.`,
    };
  }, [days, purulent, unilateralPain, fever, doubleSick, penAllergy, pregnant, unwellHighRisk, failingFirst, redFlag]);

  // Tool 1B: Paediatric <18y
  const [pAge, setPAge] = useState<PaedsAge>('6to11y');
  const [weight, setWeight] = useState(24);
  const [pAllergy, setPAllergy] = useState(false);
  const [pUnwell, setPUnwell] = useState(false);
  const [pFail, setPFail] = useState(false);
  const [pRedFlag, setPRedFlag] = useState(false);

  const resetPaeds = () => {
    setPAge('6to11y');
    setWeight(24);
    setPAllergy(false);
    setPUnwell(false);
    setPFail(false);
    setPRedFlag(false);
  };

  const paedsOut = useMemo(() => {
    if (pRedFlag) {
      return {
        tone: 'red' as const,
        eyebrow: 'Emergency Paediatric Admission',
        title: 'Immediate 999 / Hospital Transfer (Orbital / Intracranial / Sepsis)',
        detail: 'Check NG254 (under-16 sepsis) / NG255. Orbital cellulitis is a common paediatric sinusitis complication — examine eye movements, eyelid swelling, proptosis, and vision.',
        copyText: `NICE NG79 Paeds (${pAge}, ${weight} kg): RED FLAG → Immediate hospital transfer.`,
      };
    }

    const incsNote = pAge === '12to17y'
      ? 'High-dose INCS (mometasone 200 mcg BD / fluticasone 110 mcg BD × 14d, off-label) eligible for ≥12y.'
      : 'High-dose INCS NOT recommended under 12 years per NG79.';

    if (pUnwell || pFail) {
      const rx = pAllergy
        ? pAge === '12to17y'
          ? 'Doxycycline 200 mg D1 → 100 mg once daily × 5d (or Clarithromycin 250–500 mg BD × 5d)'
          : `Clarithromycin ${getClarithroBand(weight)} × 5 days`
        : 'Co-amoxiclav PO (BNFC age/weight susp) × 5 days';
      return {
        tone: 'amber' as const,
        eyebrow: pFail ? '2nd-Line Paediatric Abx' : 'Immediate Abx (Unwell / High-Risk)',
        title: rx,
        detail: `${incsNote} Reassess promptly if worsening.`,
        copyText: `NICE NG79 Paeds (${pAge}, ${weight} kg): ${rx}.`,
      };
    }

    const penV =
      pAge === '1to11m'
        ? 'Pen V 62.5 mg PO QID × 5d (seek paediatric advice if <3m w/ fever)'
        : pAge === '1to5y'
        ? 'Pen V 125 mg PO QID × 5d'
        : pAge === '6to11y'
        ? 'Pen V 250 mg PO QID × 5d'
        : 'Pen V 500 mg PO QID × 5d';

    const rx = pAllergy
      ? pAge === '12to17y'
        ? 'Doxycycline 200→100 mg once daily OR Clarithromycin 250–500 mg BD × 5d'
        : `Clarithromycin ${getClarithroBand(weight)} × 5 days`
      : penV;

    return {
      tone: 'emerald' as const,
      eyebrow: `NG79 Child (${pAge} · ${weight} kg) · If >10d`,
      title: `≤10d: No Abx · >10d Back-Up / 1st-Line: ${rx}`,
      detail: `${incsNote} Always confirm decongestant age limits & cap at MAX 5 days (May 2026 MHRA Δ).`,
      copyText: `NICE NG79 Paeds (${pAge}, ${weight} kg): If >10d, ${rx}. ${incsNote}`,
    };
  }, [pAge, weight, pAllergy, pUnwell, pFail, pRedFlag]);

  return (
    <div className="space-y-5">
      <TopicOverview
        id="overview"
        sourceLine="NICE NG79 (Oct 2017 · Updated Jan 2022, Nov 2025 & May 2026 MHRA Δ)"
        title="Acute Sinusitis: Antimicrobial Prescribing"
        audienceTag="Primary Care · ENT · Pharmacy First · Paeds"
        tableHeading="Core Rule"
        parameters={[
          { label: '≤10 Days', value: 'No Antibiotic', sublabel: '~98% viral · 2–3 wks', tone: 'emerald' },
          { label: 'Decongestant', value: "Max 5d ('26 Δ)", sublabel: 'MHRA cut from 7d', tone: 'amber' },
          { label: '>10d Adjunct', value: 'INCS × 14d', sublabel: '≥12y off-label high-dose', tone: 'sky' },
          { label: '1st-Line Abx', value: 'Pen V 5d', sublabel: '500 mg PO QID', tone: 'ink' },
        ]}
        bottomLine={[
          {
            tag: "MAY '26 Δ",
            tone: 'red',
            content: (
              <>
                <strong>MHRA update:</strong> Topical nasal decongestants (xylometazoline / oxymetazoline) are now capped at <strong>5 DAYS MAX</strong> (reduced from 7d) to prevent rhinitis medicamentosa.
              </>
            ),
          },
          {
            tag: "NOV '25 Δ",
            tone: 'amber',
            content: (
              <>
                Sepsis referrals aligned to age-specific NICE sepsis guidelines (<strong>NG253 / NG254 / NG255</strong>).
              </>
            ),
          },
          {
            tag: "JAN '22 Δ",
            tone: 'sky',
            content: (
              <>
                <strong>Erythromycin</strong> is the preferred macrolide in pregnancy when penicillin-allergic (avoid doxycycline).
              </>
            ),
          },
          {
            tag: 'NATURAL',
            tone: 'emerald',
            content: (
              <>
                Usual duration is <strong>2–3 weeks</strong> (often longer than patients expect). ~98% are viral; reserve antibiotics for &gt;10d non-improvement, systemic illness, or high-risk complications.
              </>
            ),
          },
        ]}
      />

      <SectionCard
        id="diagnosis"
        tag="Fig 1"
        title="Duration Gate & 5 Bacterial Features"
        subtitle="(NG79 §1.1)"
      >
        <div className="space-y-3.5">
          <SpectrumBar
            label="Symptom Duration"
            sublabel="Viral vs bacterial"
            mobileBadge="≤10d = No Abx"
            mobileBadgeTone="emerald"
            segments={[
              { label: 'Days 1–10 · NO Antibiotics (Self-Care)', widthPct: 45, tone: 'emerald', title: 'Do not offer antibiotics' },
              { label: '>10 Days · INCS 14d ± Back-Up Pen V', widthPct: 33, tone: 'sky', title: 'High-dose INCS ≥12y + back-up/no Abx' },
              { label: '2–3+ wks', widthPct: 22, tone: 'slate', title: 'Typical viral course' },
            ]}
            ticks={[
              { label: 'Day 0', align: 'left' },
              { label: 'Day 10 (Gate)', leftPct: 45, tone: 'amber', bold: true },
              { label: 'Day 17 (Back-up +7d)', leftPct: 78 },
              { label: '3 wks', align: 'right' },
            ]}
          />
          <div className="grid sm:grid-cols-5 gap-2 text-[10.5px] num">
            {[
              { n: '1', t: 'Duration >10 days' },
              { n: '2', t: 'Purulent / discoloured discharge' },
              { n: '3', t: 'Severe unilateral tooth / jaw pain' },
              { n: '4', t: 'Fever >38°C' },
              { n: '5', t: 'Double sickening (worse after improving)' },
            ].map((item) => (
              <div key={item.n} className="p-2 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
                <span className="font-mono font-bold text-ink-900 dark:text-sky-300">#{item.n} </span>
                <span className="text-slate-700 dark:text-slate-300">{item.t}</span>
              </div>
            ))}
          </div>
        </div>
      </SectionCard>

      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-4">
        <ToolCard
          tag="Tool 1A"
          title="Adult & ≥12y Acute Sinusitis Selector"
          subtitle="(NG79 · 2026 Δ)"
          onReset={resetAdult}
          output={
            <ToolOutputBox
              tone={adultOut.tone}
              eyebrow={adultOut.eyebrow}
              title={adultOut.title}
              copyText={adultOut.copyText}
            >
              <p>{adultOut.detail}</p>
            </ToolOutputBox>
          }
        >
          <RangeStepper
            label="Symptom Duration (Days)"
            hint={days <= 10 ? '≤10d: viral likely — no Abx' : '>10d: INCS 14d ± back-up Abx'}
            value={days}
            displayValue={`Day ${days}`}
            min={1}
            max={28}
            onChange={setDays}
            marks={['D1', 'D10', 'D14', 'D21', 'D28']}
          />
          <div className="grid grid-cols-2 gap-1.5">
            <FlagToggle label="Purulent Discharge" active={purulent} tone="amber" onToggle={() => setPurulent((v) => !v)} />
            <FlagToggle label="Unilateral Tooth/Jaw" active={unilateralPain} tone="amber" onToggle={() => setUnilateralPain((v) => !v)} />
            <FlagToggle label="Fever >38°C" active={fever} tone="amber" onToggle={() => setFever((v) => !v)} />
            <FlagToggle label="Double Sickening" active={doubleSick} tone="amber" onToggle={() => setDoubleSick((v) => !v)} />
            <FlagToggle label="Penicillin Allergy" active={penAllergy} tone="sky" onToggle={() => setPenAllergy((v) => !v)} />
            <FlagToggle label="Pregnant" active={pregnant} tone="sky" onToggle={() => setPregnant((v) => !v)} />
            <FlagToggle label="Very Unwell / High-Risk" active={unwellHighRisk} tone="amber" onToggle={() => setUnwellHighRisk((v) => !v)} />
            <FlagToggle label="Failing 1st-Line Abx" active={failingFirst} tone="amber" onToggle={() => setFailingFirst((v) => !v)} />
          </div>
          <FlagToggle
            label="Red Flag: Orbital / Intracranial / Sepsis"
            sublabel="Proptosis, diplopia, ↓colour vision, focal neuro, sepsis"
            active={redFlag}
            tone="red"
            onToggle={() => setRedFlag((v) => !v)}
          />
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          tagTone="red"
          title="Paediatric <18y NG79 Dosing & Triage"
          subtitle="(BNFC weight bands)"
          onReset={resetPaeds}
          output={
            <ToolOutputBox
              tone={paedsOut.tone}
              eyebrow={paedsOut.eyebrow}
              title={paedsOut.title}
              copyText={paedsOut.copyText}
            >
              <p>{paedsOut.detail}</p>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="Age Band"
            cols={4}
            value={pAge}
            onChange={setPAge}
            options={[
              { value: '1to11m', label: '1–11 mo' },
              { value: '1to5y', label: '1–5 yr' },
              { value: '6to11y', label: '6–11 yr' },
              { value: '12to17y', label: '12–17 yr' },
            ]}
          />
          <RangeStepper
            label="Child Weight (kg)"
            hint="Used for clarithromycin weight banding"
            value={weight}
            displayValue={`${weight} kg`}
            min={4}
            max={60}
            onChange={setWeight}
            marks={['4 kg', '12 kg', '20 kg', '40 kg', '60 kg']}
          />
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            <YesNoRow label="Penicillin allergy" value={pAllergy} onToggle={() => setPAllergy((v) => !v)} />
            <YesNoRow label="Systemically very unwell / high-risk" value={pUnwell} onToggle={() => setPUnwell((v) => !v)} />
            <YesNoRow label="Worsening / failing 1st-line antibiotic" value={pFail} onToggle={() => setPFail((v) => !v)} />
            <YesNoRow label="Red flag (orbital, intracranial, sepsis)" value={pRedFlag} onToggle={() => setPRedFlag((v) => !v)} />
          </div>
        </ToolCard>
      </section>

      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="NG79 Acute Sinusitis Management Flowchart"
        subtitle="(Duration-gated · May 2026 MHRA Δ)"
        rootEyebrow="Presentation · Acute Sinusitis Symptoms"
        rootTitle="Nasal blockage/discharge + facial pain/pressure + ↓smell — confirm symptom duration & exclude red flags"
        urgentCallout={
          <>
            <strong>Orbital / intracranial / sepsis?</strong> Immediate <strong>emergency hospital transfer</strong> (NG253/254/255).
          </>
        }
        tabs={[
          { id: 'all', label: 'All Paths' },
          { id: 'early', label: '≤10 Days' },
          { id: 'late', label: '>10 Days' },
          { id: 'severe', label: 'Unwell / 2nd-Line' },
        ]}
        branches={[
          {
            id: 'early',
            stepTag: 'Path A · ≤10 Days',
            title: 'No Antibiotic (Viral)',
            subtitle: 'Self-care & reassurance',
            tone: 'emerald',
            body: (
              <>
                <p>• Explain typical illness lasts <strong>2–3 weeks</strong>.</p>
                <p>• Paracetamol/ibuprofen, saline rinse/spray.</p>
                <p>• Topical decongestant: <strong>MAX 5 DAYS</strong> (May 2026 MHRA Δ).</p>
              </>
            ),
          },
          {
            id: 'late',
            stepTag: 'Path B · >10 Days',
            title: 'High-Dose INCS ± Back-Up Abx',
            subtitle: 'No improvement at 10+ days',
            tone: 'sky',
            body: (
              <>
                <p>• <strong>≥12y INCS × 14d (off-label):</strong> mometasone 200 mcg BD or fluticasone 110 mcg BD.</p>
                <p>• No Abx OR back-up <strong>Pen V 500 mg QID × 5d</strong> (use if no better in 7d or worse).</p>
                <p>• Pen allergy: Doxycycline (≥12y, no preg) / Clarithro / Erythro (preg).</p>
              </>
            ),
          },
          {
            id: 'severe',
            stepTag: 'Path C · Unwell / 2nd-Line',
            title: 'Immediate Co-amoxiclav 5d',
            subtitle: 'High-risk or failing Pen V',
            tone: 'amber',
            body: (
              <>
                <p>• <strong>Co-amoxiclav 500/125 mg PO TDS × 5d</strong>.</p>
                <p>• Pen allergy: Doxycycline / Clarithromycin / Erythromycin (preg).</p>
                <p>• Check for odontogenic infection or malignancy red flags.</p>
              </>
            ),
          },
        ]}
      />

      <SectionCard
        id="pharmacology"
        tag="Fig 3"
        title="NG79 Prescribing Matrix (Antibiotics, INCS & Decongestant)"
        subtitle="(8 agents · May 2026 Δ)"
      >
        <div className="md:hidden print:hidden space-y-2.5">
          {DRUG_MATRIX.map((r) => (
            <div key={r.drug} className="p-3 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 space-y-1 text-[11px] num">
              <div className="flex items-start justify-between gap-2">
                <span className="font-bold text-xs text-slate-900 dark:text-white">{r.drug}</span>
                <EvidencePill label={r.role} tone={r.roleTone} />
              </div>
              <div className="font-mono text-[10.5px] font-semibold text-ink-900 dark:text-sky-300">
                {r.adultDose} · {r.duration}
              </div>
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
                <th className="py-2 px-3 font-semibold">Adult / ≥12y Dose</th>
                <th className="py-2 px-3 font-semibold">Duration</th>
                <th className="py-2 px-3 font-semibold">Caveats</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-[11px]">
              {DRUG_MATRIX.map((r) => (
                <tr key={r.drug} className="bg-white dark:bg-slate-900 align-top">
                  <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">{r.drug}</td>
                  <td className="py-2.5 px-3"><EvidencePill label={r.role} tone={r.roleTone} /></td>
                  <td className="py-2.5 px-3 font-mono text-[10.5px] font-semibold text-ink-900 dark:text-sky-300">{r.adultDose}</td>
                  <td className="py-2.5 px-3 font-mono text-[10.5px] whitespace-nowrap">{r.duration}</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{r.caveat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard
        id="paeds-special"
        tag="Fig 4"
        tagTone="sky"
        title="Odontogenic Sinusitis, Pregnancy & Paediatric Rules"
        subtitle="(High-yield exceptions)"
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'preg',
              badge: "Jan '22 Δ",
              title: 'Pregnancy & Breastfeeding',
              tone: 'sky',
              items: [
                '1st-line (if Abx needed): Pen V 500 mg QID × 5d.',
                'Penicillin allergy: Erythromycin is the preferred macrolide (avoid doxycycline).',
              ],
            },
            {
              id: 'odonto',
              badge: 'Dental',
              title: 'Odontogenic Sinusitis',
              tone: 'amber',
              items: [
                'Suspect in unilateral maxillary pain, foul taste/discharge, or recent upper molar procedure.',
                'Requires dental evaluation alongside appropriate antimicrobial therapy.',
              ],
            },
            {
              id: 'decong',
              badge: "May '26 Δ",
              title: 'Nasal Decongestants ≤5 Days',
              tone: 'red',
              items: [
                'MHRA reduced max duration from 7 days → 5 days for xylometazoline & oxymetazoline.',
                'Avoid in young children per age licensing; counsel clearly on rebound congestion risk.',
              ],
            },
          ]}
        />
      </SectionCard>

      <SectionCard
        id="complications"
        tag="Fig 5"
        tagTone="red"
        title="Serious Complications & Malignancy Red Flags"
        subtitle="(Pre-septal vs Orbital · Intracranial)"
      >
        <div className="grid sm:grid-cols-3 gap-3 text-[11px] num">
          <div className="p-3 rounded-xs border border-red-300 dark:border-red-800 bg-red-50/45 dark:bg-red-950/25">
            <div className="font-mono text-[10px] font-bold uppercase text-red-700 dark:text-red-400">Orbital Cellulitis</div>
            <p className="text-slate-700 dark:text-slate-300 mt-1 leading-snug">
              <strong>Earliest sign: loss of red-green colour vision!</strong> Plus pain on eye movement, diplopia, proptosis, ophthalmoplegia, or ↓visual acuity → emergency ENT + ophthalmology.
            </p>
          </div>
          <div className="p-3 rounded-xs border border-amber-300 dark:border-amber-800 bg-amber-50/45 dark:bg-amber-950/25">
            <div className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">Intracranial / Frontal</div>
            <p className="text-slate-700 dark:text-slate-300 mt-1 leading-snug">
              Meningitis, brain abscess, cavernous sinus thrombosis, or <strong>Pott&apos;s puffy tumour</strong> (boggy frontal forehead swelling/osteomyelitis) → emergency ED.
            </p>
          </div>
          <div className="p-3 rounded-xs border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
            <div className="font-mono text-[10px] font-bold uppercase text-slate-700 dark:text-slate-300">Sinonasal Malignancy</div>
            <p className="text-slate-700 dark:text-slate-300 mt-1 leading-snug">
              Persistent unilateral blockage, recurrent epistaxis, facial numbness/mass, or loose upper teeth → urgent ENT suspected-cancer referral.
            </p>
          </div>
        </div>
      </SectionCard>

      <SectionCard id="selfcare" tag="Pearls" title="Self-Care & Counselling Points">
        <CollapsiblePearls
          defaultOpenFirst
          items={[
            {
              title: 'No Evidence for Steam Inhalation, Oral Decongestants, or Antihistamines',
              badge: 'Evidence',
              tone: 'slate',
              content:
                'Recommend paracetamol or ibuprofen for pain/fever and isotonic saline nasal sprays/irrigations. Oral decongestants, antihistamines (unless concurrent allergic rhinitis), and steam inhalation have weak/no evidence and carry adverse effects (e.g., scalding with steam).',
            },
            {
              title: 'How to Use High-Dose INCS Properly',
              badge: 'Technique',
              tone: 'teal',
              content:
                'Use right hand for left nostril (and vice versa), aiming slightly outward toward the ear — away from the nasal septum — to reduce epistaxis and improve sinus ostia delivery. Warn it takes several days to build full benefit.',
            },
          ]}
        />
      </SectionCard>

      <ReferralTriage
        title="Emergency, Urgent & ENT Referral Triage"
        columns={[
          {
            priorityLabel: 'Priority 1 · 999',
            title: 'Immediate Emergency Hospital Care',
            tone: 'red',
            items: [
              'Orbital cellulitis (loss of red-green colour vision, diplopia, proptosis, painful eye movements).',
              'Intracranial signs (severe frontal headache, neck stiffness, focal neurology, altered consciousness).',
              'Pott\'s puffy tumour (forehead swelling) or sepsis (NG253/254/255).',
            ],
          },
          {
            priorityLabel: 'Priority 2 · Urgent',
            title: 'Same-Day / Rapid Assessment',
            tone: 'amber',
            items: [
              'Pre-septal cellulitis (eyelid swelling without orbital signs) in children or high-risk adults.',
              'Systemically unwell or immunocompromised failing Co-amoxiclav.',
              'Suspected odontogenic abscess requiring urgent dental intervention.',
            ],
          },
          {
            priorityLabel: 'Routine · ENT',
            title: 'Outpatient ENT / Cancer Pathway',
            tone: 'slate',
            items: [
              'Persistent unilateral blockage, epistaxis, numbness, or mass → urgent suspected cancer ENT referral.',
              'Recurrent or chronic rhinosinusitis (>12 weeks) failing medical therapy.',
            ],
          },
        ]}
        sourceNote="Source: NICE NG79 (Oct 2017; updated Jan 2022, Nov 2025 sepsis links, May 2026 MHRA 5-day decongestant cap)."
      />
    </div>
  );
}
