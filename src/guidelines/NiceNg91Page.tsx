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

type AgeGate = '<3m' | '3-23m' | '2-17y' | 'adult';
type EarPresentation = 'unilateral' | 'bilateral' | 'otorrhoea';
type DoseAge = '1-11m' | '1-4y' | '5y' | '6-11y' | '12-17y' | 'adult';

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
    drug: 'Amoxicillin',
    role: '1st-Line Oral',
    roleTone: 'emerald',
    regimen: '1–11m: 125 mg TDS · 1–4y: 250 mg TDS · 5–17y / Adult (CKS): 500 mg TDS',
    duration: '5–7 days',
    caveat: 'Oral 1st-choice for acute otitis media when antibiotic strategy is selected.',
  },
  {
    drug: 'Clarithromycin',
    role: 'Pen Allergy',
    roleTone: 'sky',
    regimen: 'Weight-banded (<8 kg: 7.5 mg/kg BD → 30–40 kg: 250 mg BD) · ≥12y/Adult: 250–500 mg BD',
    duration: '5–7 days',
    caveat: 'Avoid in pregnancy (use erythromycin). QT/CYP3A4 interaction check.',
  },
  {
    drug: 'Erythromycin',
    role: 'Preg Allergy',
    roleTone: 'amber',
    regimen: 'Adult/12–17y: 250–500 mg QID (or 500–1000 mg BD) · Children age-banded',
    duration: '5–7 days',
    caveat: 'Mar 2022 Δ: preferred macrolide in pregnancy when penicillin-allergic.',
  },
  {
    drug: 'Co-amoxiclav',
    role: '2nd-Line Oral',
    roleTone: 'amber',
    regimen: 'Adult/≥12y: 250/125–500/125 mg TDS · Paeds BNFC age/weight susp',
    duration: '5–7 days',
    caveat: 'Use ONLY if worsening despite ≥2–3 days of 1st-line antibiotic (pen allergy failure → microbiologist).',
  },
  {
    drug: 'Phenazone 40 mg/g + Lidocaine 10 mg/g Drops',
    role: "Analgesic ('22 Δ)",
    roleTone: 'teal',
    regimen: '4 drops into affected ear BD–TDS',
    duration: 'Up to 7 days',
    caveat: 'Mar 2022 Δ: ONLY if intact tympanic membrane (NO perforation/otorrhoea) AND NO immediate oral antibiotic given.',
  },
  {
    drug: 'Paracetamol / Ibuprofen',
    role: 'Core Analgesia',
    roleTone: 'slate',
    regimen: 'Regular age/weight-based dosing',
    duration: 'PRN',
    caveat: 'Mainstay of symptom control in ALL patients — regardless of antibiotic decision.',
  },
];

const DIFFERENTIAL_ROWS = [
  {
    dx: 'Acute Otitis Media (AOM)',
    badge: 'NG91',
    tone: 'emerald' as ClinicalTone,
    key: 'Acute otalgia, fever, erythematous/bulging/immobile TM or acute otorrhoea (perforation).',
    mgmt: 'Regular analgesia ± phenazone/lidocaine drops (if intact TM & no imm. Abx); usually no/back-up Abx.',
  },
  {
    dx: 'OME / Glue Ear',
    badge: 'NG233',
    tone: 'sky' as ClinicalTone,
    key: 'Painless conductive hearing loss, dull/retracted TM, middle ear fluid without acute inflammation.',
    mgmt: 'NO antibiotics, steroids, decongestants, or antihistamines. Watchful waiting / audiology per NG233.',
  },
  {
    dx: 'Acute Otitis Externa',
    badge: 'Topical',
    tone: 'amber' as ClinicalTone,
    key: 'Tragal/pinna tenderness, itchy/swollen inflamed ear canal, discharge; TM may be normal.',
    mgmt: 'Topical acetic acid / antibiotic ± steroid ear drops (avoid aminoglycosides if perforated TM).',
  },
  {
    dx: 'CSOM / Cholesteatoma',
    badge: 'ENT',
    tone: 'red' as ClinicalTone,
    key: 'Chronic painless otorrhoea (>2–6 wks), foul discharge, attic crust/granulation, persistent TM perforation.',
    mgmt: 'Refer ENT — cholesteatoma requires urgent specialist assessment & imaging.',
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

export function NiceNg91Page() {
  // Tool 1A: NG91 Strategy & Ear-Drop Eligibility
  const [ageGate, setAgeGate] = useState<AgeGate>('2-17y');
  const [ear, setEar] = useState<EarPresentation>('unilateral');
  const [sepsis, setSepsis] = useState(false);
  const [veryUnwell, setVeryUnwell] = useState(false);
  const [highRisk, setHighRisk] = useState(false);
  const [failFirst, setFailFirst] = useState(false);

  const resetStrategy = () => {
    setAgeGate('2-17y');
    setEar('unilateral');
    setSepsis(false);
    setVeryUnwell(false);
    setHighRisk(false);
    setFailFirst(false);
  };

  const stratOut = useMemo(() => {
    if (sepsis || ageGate === '<3m') {
      return {
        tone: 'red' as const,
        eyebrow: ageGate === '<3m' ? 'Infant <3 Months · Urgent Paeds' : 'Emergency Referral (Nov 2025 Δ)',
        title: ageGate === '<3m'
          ? 'Refer Infants <3m (esp. Fever ≥38°C) Urgently to Paediatrics (NG143)'
          : 'Immediate Emergency Hospital Transfer (NG253 / NG254 / NG255)',
        drops: 'Analgesic ear drops: NOT indicated (do not delay urgent assessment).',
        detail: 'Check for mastoiditis (post-auricular swelling/protruding pinna), meningitis, facial nerve palsy, labyrinthitis, or sepsis.',
        copyText: `NICE NG91 (${ageGate}, ${ear}): ${ageGate === '<3m' ? 'Infant <3m → Urgent paediatric referral (NG143).' : 'Sepsis/red flag → Emergency transfer.'}`,
      };
    }

    if (veryUnwell || highRisk || failFirst) {
      return {
        tone: 'amber' as const,
        eyebrow: failFirst ? '2nd-Line Immediate Abx (≥2–3d Worsening)' : 'Rec 1.1.13 · Immediate Oral Antibiotic',
        title: failFirst
          ? 'Co-amoxiclav PO × 5–7 days (Pen allergy failure → consult microbiologist)'
          : 'Immediate Oral Antibiotic (1st-Line Amoxicillin × 5–7 days)',
        drops: 'Phenazone/lidocaine drops: NOT recommended when immediate oral antibiotic is prescribed.',
        detail: 'High-risk includes significant comorbidity (heart, lung, renal, liver, neuromuscular, immunosuppression, cystic fibrosis, or premature young child).',
        copyText: `NICE NG91 (${ageGate}, ${ear}, ${failFirst ? 'failing 1st-line' : 'very unwell/high-risk'}): Immediate ${failFirst ? 'Co-amoxiclav' : 'Amoxicillin'} × 5–7d. Ear drops NOT indicated.`,
      };
    }

    const higherBenefit = ear === 'otorrhoea' || (ear === 'bilateral' && ageGate === '3-23m');
    const dropsOk = ear !== 'otorrhoea';

    if (higherBenefit) {
      return {
        tone: 'sky' as const,
        eyebrow: 'Rec 1.1.11 · Higher-Benefit Group',
        title: 'No Abx, Back-Up Abx (3-Day Trigger), OR Immediate Abx (Shared Decision)',
        drops: dropsOk
          ? 'Phenazone/lidocaine drops: ELIGIBLE (4 drops BD–TDS ≤7d) ONLY if NO immediate oral Abx given & TM intact.'
          : 'Phenazone/lidocaine drops: CONTRAINDICATED (otorrhoea = perforated tympanic membrane).',
        detail: 'Acute otorrhoea (any age) and bilateral AOM in children <2 years gain the greatest benefit from antibiotics, though watchful waiting remains an option.',
        copyText: `NICE NG91 (${ageGate}, ${ear}): Higher-benefit group (1.1.11) — No/back-up/immediate Abx. Drops: ${dropsOk ? 'eligible if no imm. Abx & intact TM' : 'CONTRAINDICATED (perforation)'}.`,
      };
    }

    return {
      tone: 'emerald' as const,
      eyebrow: 'Default Strategy · Low-Risk AOM',
      title: 'No Antibiotic OR Back-Up Antibiotic (Use If No Better at 3 Days)',
      drops: 'Phenazone 40 mg/g + lidocaine 10 mg/g drops: ELIGIBLE (4 drops BD–TDS ≤7d, intact TM & no imm. Abx).',
      detail: 'Usual symptom duration is ~3 days (can last up to 7 days). Give regular paracetamol/ibuprofen. NO decongestants or antihistamines.',
      copyText: `NICE NG91 (${ageGate}, ${ear}): Default strategy — No or back-up Abx (3-day trigger). Phenazone/lidocaine drops eligible (≤7d, intact TM).`,
    };
  }, [ageGate, ear, sepsis, veryUnwell, highRisk, failFirst]);

  // Tool 1B: Dose Calc
  const [doseAge, setDoseAge] = useState<DoseAge>('1-4y');
  const [weight, setWeight] = useState(14);
  const [dAllergy, setDAllergy] = useState(false);
  const [dPreg, setDPreg] = useState(false);
  const [dSecond, setDSecond] = useState(false);

  const resetDose = () => {
    setDoseAge('1-4y');
    setWeight(14);
    setDAllergy(false);
    setDPreg(false);
    setDSecond(false);
  };

  const doseOut = useMemo(() => {
    if (dSecond) {
      if (dAllergy) {
        return {
          tone: 'red' as const,
          eyebrow: '2nd-Line + Penicillin Allergy',
          title: 'Consult Microbiologist / Specialist for Alternative Regimen',
          detail: 'NG91 does not specify a routine empiric 2nd-line oral antibiotic for penicillin-allergic failure — seek local microbiology advice.',
          copyText: `NICE NG91 Dose (${doseAge}, ${weight} kg): 2nd-line failure + penicillin allergy → consult microbiologist.`,
        };
      }
      const coamox =
        doseAge === 'adult' || doseAge === '12-17y'
          ? 'Co-amoxiclav 250/125–500/125 mg PO TDS × 5–7 days'
          : 'Co-amoxiclav PO (BNFC age/weight susp: 125/31, 250/62, or 400/57) × 5–7 days';
      return {
        tone: 'amber' as const,
        eyebrow: '2nd-Line Oral (Worsening ≥2–3d)',
        title: coamox,
        detail: 'Check adherence, complications (mastoiditis), and re-examine TM before switching.',
        copyText: `NICE NG91 2nd-Line (${doseAge}, ${weight} kg): ${coamox}.`,
      };
    }

    if (dAllergy) {
      const rx = dPreg
        ? 'Erythromycin 250–500 mg PO QID (or 500–1000 mg BD) × 5–7 days (Mar 2022 Δ)'
        : doseAge === '12-17y' || doseAge === 'adult'
        ? 'Clarithromycin 250–500 mg PO BD × 5–7 days'
        : `Clarithromycin ${getClarithroBand(weight)} × 5–7 days`;
      return {
        tone: 'sky' as const,
        eyebrow: dPreg ? 'Pen Allergy · Pregnancy' : 'Pen Allergy · Weight-Banded',
        title: rx,
        detail: 'Review QT/CYP3A4 drug interactions. Do not add phenazone/lidocaine drops if giving immediate oral Abx.',
        copyText: `NICE NG91 (${doseAge}, ${weight} kg, pen allergy${dPreg ? ', preg' : ''}): ${rx}.`,
      };
    }

    const amox =
      doseAge === '1-11m'
        ? 'Amoxicillin 125 mg PO TDS × 5–7 days'
        : doseAge === '1-4y'
        ? 'Amoxicillin 250 mg PO TDS × 5–7 days'
        : 'Amoxicillin 500 mg PO TDS × 5–7 days (5–17y & Adult CKS)';

    return {
      tone: 'emerald' as const,
      eyebrow: `1st-Line Oral (${doseAge})`,
      title: amox,
      detail: 'Offer 5–7 days (5 days often sufficient in uncomplicated mild disease; 7 days if severe/otorrhoea/very young per local policy).',
      copyText: `NICE NG91 1st-Line (${doseAge}, ${weight} kg): ${amox}.`,
    };
  }, [doseAge, weight, dAllergy, dPreg, dSecond]);

  return (
    <div className="space-y-5">
      <TopicOverview
        id="overview"
        sourceLine="NICE NG91 (Mar 2018 · Updated Mar 2022 & Nov 2025 Sepsis Δ)"
        title="Acute Otitis Media: Antimicrobial Prescribing"
        audienceTag="Primary Care · Pharmacy First · Paeds · ENT"
        tableHeading="Core Rule"
        parameters={[
          { label: 'Usual Course', value: '~3d (up to 7d)', sublabel: 'Analgesia mainstay', tone: 'ink' },
          { label: '1st-Line Oral', value: 'Amox 5–7d', sublabel: '125 / 250 / 500 TDS', tone: 'emerald' },
          { label: "Drops ('22 Δ)", value: 'Phenaz/Lido', sublabel: 'Intact TM · No imm Abx', tone: 'sky' },
          { label: 'Back-Up Gate', value: '3 Days', sublabel: 'Or rapid worsening', tone: 'amber' },
        ]}
        bottomLine={[
          {
            tag: "MAR '22 Δ",
            tone: 'sky',
            content: (
              <>
                Added <strong>phenazone 40 mg/g + lidocaine 10 mg/g</strong> analgesic ear drops (4 drops BD–TDS ≤7d) — <em>ONLY</em> if intact TM (no perforation/otorrhoea) <strong>and</strong> no immediate oral Abx. Also: <strong>erythromycin</strong> preferred in pregnancy.
              </>
            ),
          },
          {
            tag: "NOV '25 Δ",
            tone: 'red',
            content: (
              <>
                Sepsis escalation links updated to <strong>NG253 / NG254 / NG255</strong>. Infants <strong>&lt;3m with fever ≥38°C</strong> → urgent paediatric referral (NG143).
              </>
            ),
          },
          {
            tag: 'NO DECONG',
            tone: 'amber',
            content: (
              <>
                <strong>Do NOT offer decongestants or antihistamines</strong> — zero evidence of benefit in AOM.
              </>
            ),
          },
          {
            tag: '1.1.11',
            tone: 'emerald',
            content: (
              <>
                <strong>Higher-benefit group:</strong> <strong>otorrhoea (any age)</strong> or <strong>bilateral AOM &lt;2y</strong> → No / Back-up / Immediate Abx (shared decision).
              </>
            ),
          },
        ]}
      />

      <SectionCard id="course-triage" tag="Fig 1" title="Natural History & Prescribing Strategy Tiers" subtitle="(NG91 §1.1)">
        <SpectrumBar
          label="Typical AOM Course"
          sublabel="Days of symptoms"
          mobileBadge="~3d (up to 7d)"
          mobileBadgeTone="emerald"
          segments={[
            { label: 'Days 1–3 · Peak Pain (Analgesia ± Drops)', widthPct: 42, tone: 'emerald', title: 'Most settle in ~3 days' },
            { label: 'Day 3 · Back-Up Abx Trigger', widthPct: 24, tone: 'amber', title: 'Start back-up if no improvement at 3d' },
            { label: 'Days 4–7 · Resolution', widthPct: 34, tone: 'sky', title: 'Up to 7 days normal course' },
          ]}
          ticks={[
            { label: 'Day 0', align: 'left' },
            { label: 'Day 3 (Trigger)', leftPct: 42, tone: 'amber', bold: true },
            { label: 'Day 7', align: 'right', tone: 'sky', bold: true },
          ]}
        />
      </SectionCard>

      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-4">
        <ToolCard
          tag="Tool 1A"
          title="NG91 Strategy & Ear-Drop Eligibility"
          subtitle="(1.1.11 · 1.1.13 · '22 Δ)"
          onReset={resetStrategy}
          output={
            <ToolOutputBox
              tone={stratOut.tone}
              eyebrow={stratOut.eyebrow}
              title={stratOut.title}
              copyText={stratOut.copyText}
            >
              <p className="font-medium text-slate-900 dark:text-white">{stratOut.drops}</p>
              <p>{stratOut.detail}</p>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="Age Group"
            cols={4}
            value={ageGate}
            onChange={setAgeGate}
            options={[
              { value: '<3m', label: '<3 mo' },
              { value: '3-23m', label: '3–23 mo' },
              { value: '2-17y', label: '2–17 yr' },
              { value: 'adult', label: 'Adult' },
            ]}
          />
          <SegmentedControl
            label="Ear Presentation"
            cols={3}
            activeTone="ink"
            value={ear}
            onChange={setEar}
            options={[
              { value: 'unilateral', label: 'Unilateral', sublabel: 'Intact TM' },
              { value: 'bilateral', label: 'Bilateral', sublabel: 'Check <2y' },
              { value: 'otorrhoea', label: 'Otorrhoea', sublabel: 'Perf TM!' },
            ]}
          />
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            <YesNoRow label="Sepsis / mastoiditis / red flag" value={sepsis} onToggle={() => setSepsis((v) => !v)} />
            <YesNoRow label="Systemically very unwell" value={veryUnwell} onToggle={() => setVeryUnwell((v) => !v)} />
            <YesNoRow label="High risk of complications (comorbidity / premature)" value={highRisk} onToggle={() => setHighRisk((v) => !v)} />
            <YesNoRow label="Worsening despite ≥2–3 days 1st-line Abx" value={failFirst} onToggle={() => setFailFirst((v) => !v)} />
          </div>
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          title="NG91 Paediatric & Adolescent Dose Calc"
          subtitle="(Amox · Clarithro · Co-amox)"
          onReset={resetDose}
          output={
            <ToolOutputBox
              tone={doseOut.tone}
              eyebrow={doseOut.eyebrow}
              title={doseOut.title}
              copyText={doseOut.copyText}
            >
              <p>{doseOut.detail}</p>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="Age Band"
            cols={3}
            value={doseAge}
            onChange={setDoseAge}
            options={[
              { value: '1-11m', label: '1–11 mo' },
              { value: '1-4y', label: '1–4 yr' },
              { value: '5y', label: '5 yr' },
              { value: '6-11y', label: '6–11 yr' },
              { value: '12-17y', label: '12–17 yr' },
              { value: 'adult', label: 'Adult' },
            ]}
          />
          <RangeStepper
            label="Weight (kg)"
            hint="Used for clarithromycin weight banding"
            value={weight}
            displayValue={`${weight} kg`}
            min={4}
            max={45}
            onChange={setWeight}
            marks={['4 kg', '12 kg', '20 kg', '30 kg', '45 kg']}
          />
          <div className="grid grid-cols-3 gap-1.5">
            <FlagToggle label="Pen Allergy" active={dAllergy} tone="sky" onToggle={() => setDAllergy((v) => !v)} />
            <FlagToggle label="Pregnant" active={dPreg} tone="amber" onToggle={() => setDPreg((v) => !v)} />
            <FlagToggle label="2nd-Line" active={dSecond} tone="red" onToggle={() => setDSecond((v) => !v)} />
          </div>
        </ToolCard>
      </section>

      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="NG91 Acute Otitis Media Flowchart"
        subtitle="(Three-tier antibiotic strategy + 2022 ear-drop gate)"
        rootEyebrow="Entry · Acute Otalgia / Fever / Red Bulging TM"
        rootTitle="Exclude mastoiditis, sepsis, meningitis & OME/OE. Give regular paracetamol or ibuprofen."
        urgentCallout={
          <>
            <strong>&lt;3m + fever ≥38°C</strong> → urgent paeds (NG143). <strong>Sepsis / mastoiditis</strong> → emergency transfer (NG253/254/255).
          </>
        }
        tabs={[
          { id: 'all', label: 'All Tiers' },
          { id: 'default', label: 'Default' },
          { id: 'higher', label: '1.1.11 Higher' },
          { id: 'imm', label: '1.1.13 Imm.' },
        ]}
        branches={[
          {
            id: 'default',
            stepTag: 'Tier 1 · Standard',
            title: 'No or Back-Up Abx',
            subtitle: 'Unilateral · Intact TM · Well',
            tone: 'emerald',
            body: (
              <>
                <p>• Back-up trigger: <strong>no improvement at 3 days</strong> or worsening.</p>
                <p>• Consider <strong>phenazone/lidocaine drops</strong> (4 drops BD–TDS ≤7d).</p>
              </>
            ),
          },
          {
            id: 'higher',
            stepTag: 'Tier 2 · Rec 1.1.11',
            title: 'No / Back-Up / Immediate Abx',
            subtitle: 'Otorrhoea (any age) or bilateral <2y',
            tone: 'sky',
            body: (
              <>
                <p>• Shared decision based on severity &amp; caregiver preference.</p>
                <p>• <strong>NO ear drops</strong> if otorrhoea (perforated TM) or immediate Abx chosen.</p>
              </>
            ),
          },
          {
            id: 'imm',
            stepTag: 'Tier 3 · Rec 1.1.13',
            title: 'Immediate Oral Abx (5–7d)',
            subtitle: 'Very unwell or high-risk',
            tone: 'amber',
            body: (
              <>
                <p>• <strong>Amoxicillin 5–7d</strong> (Clarithro / Erythro in preg if pen-allergic).</p>
                <p>• Failing ≥2–3d: <strong>Co-amoxiclav</strong> (pen allergy failure → microbiologist).</p>
              </>
            ),
          },
        ]}
      />

      <SectionCard id="pharmacology" tag="Fig 3" title="NG91 Prescribing Matrix" subtitle="(6 agents · Antibiotics & analgesic drops)">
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
                <th className="py-2 px-3 font-semibold">Duration</th>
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

      <SectionCard id="analgesia-mimics" tag="Fig 4" tagTone="sky" title="Differential Diagnosis: AOM vs Mimics" subtitle="(NG91 · NG233)">
        <div className="md:hidden print:hidden space-y-2.5">
          {DIFFERENTIAL_ROWS.map((d) => (
            <div key={d.dx} className="p-3 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 space-y-1 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-xs text-slate-900 dark:text-white">{d.dx}</span>
                <EvidencePill label={d.badge} tone={d.tone} />
              </div>
              <p className="text-slate-700 dark:text-slate-300">{d.key}</p>
              <p className="text-slate-500 dark:text-slate-400 font-medium">{d.mgmt}</p>
            </div>
          ))}
        </div>
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="py-2 px-3 font-semibold">Condition</th>
                <th className="py-2 px-3 font-semibold">Tag</th>
                <th className="py-2 px-3 font-semibold">Key Clinical Clues</th>
                <th className="py-2 px-3 font-semibold">Primary Management</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-[11px]">
              {DIFFERENTIAL_ROWS.map((d) => (
                <tr key={d.dx} className="bg-white dark:bg-slate-900 align-top">
                  <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">{d.dx}</td>
                  <td className="py-2.5 px-3"><EvidencePill label={d.badge} tone={d.tone} /></td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{d.key}</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{d.mgmt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard id="complications" tag="Fig 5" tagTone="red" title="Complications to Never Miss">
        <SeverityTierCards
          tiers={[
            {
              id: 'mastoid',
              badge: 'ENT Emerg',
              title: 'Acute Mastoiditis',
              tone: 'red',
              items: ['Post-auricular swelling, erythema, tenderness, pinna pushed forward/down.', 'Requires emergency ENT admission & IV antibiotics.'],
            },
            {
              id: 'cns',
              badge: 'CNS / Sepsis',
              title: 'Meningitis / Intracranial / Sepsis',
              tone: 'amber',
              items: ['Photophobia, neck stiffness, drowsiness, focal neuro, facial palsy, vertigo/labyrinthitis.', 'Follow NG253 / NG254 / NG255 sepsis escalation.'],
            },
            {
              id: 'chol',
              badge: 'Chronic',
              title: 'Persistent Perforation / Cholesteatoma',
              tone: 'sky',
              items: ['Persistent otorrhoea or non-healing TM perforation >6 weeks → ENT referral.'],
            },
          ]}
        />
      </SectionCard>

      <SectionCard id="stewardship" tag="Pearls" title="Stewardship & Safety-Netting">
        <CollapsiblePearls
          defaultOpenFirst
          items={[
            {
              title: 'Why Analgesic Ear Drops Require Intact TM + No Immediate Abx',
              badge: "Mar '22 Δ",
              tone: 'sky',
              content:
                'The RCT evidence supporting phenazone/lidocaine ear drops applies to children with intact tympanic membranes who are managed without immediate oral antibiotics. Never instil them if otorrhoea or perforation is present/suspected.',
            },
            {
              title: 'Safety-Netting Script for Parents & Patients',
              badge: 'Counselling',
              tone: 'emerald',
              content:
                'Explain pain is worst in the first 1–3 days and may take up to 7 days to settle. Return urgently if symptoms worsen significantly, fail to improve after 3 days, ear swells behind the pinna, severe headache/neck stiffness, drowsiness, or high fever.',
            },
          ]}
        />
      </SectionCard>

      <ReferralTriage
        title="Emergency, Urgent & ENT / Audiology Referral Triage"
        columns={[
          {
            priorityLabel: 'Priority 1 · 999',
            title: 'Immediate Emergency Care',
            tone: 'red',
            items: [
              'Acute mastoiditis, facial nerve palsy, labyrinthitis, or suspected meningitis/abscess.',
              'Sepsis (NG253 / NG254 / NG255).',
              'Infants <3 months with fever ≥38°C (NG143).',
            ],
          },
          {
            priorityLabel: 'Priority 2 · Urgent',
            title: 'Same-Day / Rapid Review',
            tone: 'amber',
            items: [
              'Worsening despite ≥2–3 days of Co-amoxiclav (or pen allergy failing 1st-line).',
              'Severe pain unresponsive to analgesia or unable to tolerate oral fluids.',
            ],
          },
          {
            priorityLabel: 'Routine · ENT',
            title: 'Outpatient ENT / Audiology',
            tone: 'slate',
            items: [
              'Persistent otorrhoea or TM perforation >6 weeks; suspected cholesteatoma.',
              'Recurrent AOM (e.g., ≥3 episodes in 6m or ≥4 in 12m) or persistent OME/glue ear (NG233).',
            ],
          },
        ]}
        sourceNote="Source: NICE NG91 (Mar 2018; updated Mar 2022 phenazone/lidocaine drops & erythromycin, Nov 2025 NG253–255 sepsis links)."
      />
    </div>
  );
}
