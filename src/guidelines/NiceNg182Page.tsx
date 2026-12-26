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

type BitePattern = 'local' | 'infected' | 'lyme';
type PaedsAge = '1to23m' | '2to5y' | '6to9y' | '10to17y';

interface DrugRow {
  drug: string;
  indication: string;
  indTone: ClinicalTone;
  adultDose: string;
  duration: string;
  caveat: string;
}

const DRUG_MATRIX: DrugRow[] = [
  {
    drug: 'Flucloxacillin',
    indication: '1st-Line Infected',
    indTone: 'emerald',
    adultDose: '500 mg PO QID',
    duration: '5–7d (PF: 5d)',
    caveat: 'Empty stomach; Pharmacy First 5d supply eligible for ≥1y & onset ≥48h with signs of infection.',
  },
  {
    drug: 'Co-amoxiclav',
    indication: 'Eyes / Nose / Bite',
    indTone: 'amber',
    adultDose: '500/125 mg PO TDS',
    duration: '7 days',
    caveat: '1st-line for infected bites near eyes or nose (follow NG141) — lower threshold for referral.',
  },
  {
    drug: 'Clarithromycin (± Metro)',
    indication: 'Pen Allergy',
    indTone: 'sky',
    adultDose: '500 mg PO BD (+ Metronidazole 400 mg TDS if eyes/nose)',
    duration: '5–7 days',
    caveat: 'Non-pregnant pen-allergic patients; CYP3A4 / QT caution.',
  },
  {
    drug: 'Doxycycline (Infected)',
    indication: 'Pen Allergy Alt',
    indTone: 'sky',
    adultDose: '200 mg D1, then 100 mg PO once daily',
    duration: '5–7 days',
    caveat: '≥12y only; avoid in pregnancy & breastfeeding; photosensitivity warning.',
  },
  {
    drug: 'Erythromycin',
    indication: 'Preg Pen Allergy',
    indTone: 'amber',
    adultDose: '500 mg PO QID',
    duration: '5–7 days',
    caveat: 'Preferred macrolide in pregnancy when penicillin-allergic.',
  },
  {
    drug: 'IV Fluclox / Co-amox / Clinda',
    indication: 'Severe / Systemically Unwell',
    indTone: 'red',
    adultDose: 'Fluclox 1–2 g IV QID · Co-amox 1.2 g IV TDS · Clinda 600–900 mg IV QID',
    duration: 'Review ≤48h',
    caveat: 'Hospital admission for sepsis, rapid spread, lymphangitis, or inability to tolerate oral therapy.',
  },
  {
    drug: 'Doxycycline (Lyme · NG95)',
    indication: 'Lyme EM 1st-Line',
    indTone: 'sky',
    adultDose: '100 mg PO BD (or 200 mg once daily)',
    duration: '21 days',
    caveat: 'Clinical diagnosis of erythema migrans requires NO serology — treat immediately to prevent late Lyme.',
  },
  {
    drug: 'Amoxicillin (Lyme · NG95)',
    indication: 'Lyme Preg / <9y',
    indTone: 'sky',
    adultDose: '1 g PO TDS (alt: Azithromycin 500 mg once daily × 17d)',
    duration: '21 days',
    caveat: '1st-line Lyme EM option in pregnancy and children <9 years (or when doxycycline CI).',
  },
  {
    drug: 'Oral Antihistamines (>1y)',
    indication: 'Itch / Local Allergic',
    indTone: 'slate',
    adultDose: 'Cetirizine 10 mg once daily or Loratadine 10 mg once daily (sedating at night if needed)',
    duration: 'PRN ≤10d',
    caveat: 'Symptomatic itch relief ONLY — does NOT treat bacterial infection or prevent anaphylaxis.',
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

export function NiceNg182Page() {
  // Tool 1A: Adult Bite, Infection & Lyme Selector
  const [pattern, setPattern] = useState<BitePattern>('local');
  const [days, setDays] = useState(1);
  const [nearEyeNose, setNearEyeNose] = useState(false);
  const [penAllergy, setPenAllergy] = useState(false);
  const [pregnant, setPregnant] = useState(false);
  const [immunoTravel, setImmunoTravel] = useState(false);
  const [redFlag, setRedFlag] = useState(false);

  const resetAdult = () => {
    setPattern('local');
    setDays(1);
    setNearEyeNose(false);
    setPenAllergy(false);
    setPregnant(false);
    setImmunoTravel(false);
    setRedFlag(false);
  };

  const adultOut = useMemo(() => {
    if (redFlag) {
      return {
        tone: 'red' as const,
        eyebrow: 'Emergency 999 / Same-Day Admission',
        title: 'Treat Anaphylaxis (IM Adrenaline 500 mcg) or Admit for Severe Infection',
        detail:
          'Anaphylaxis (CG134): IM adrenaline 500 mcg (≥12y) anterolateral thigh immediately. Rapidly spreading cellulitis, sepsis, orbital signs, severe pain out of proportion (toxin/necrotising), or airway swelling require emergency hospital transfer.',
        copyText: 'NICE NG182 Adult Bite/Sting: RED FLAG present → Emergency 999 / CG134 IM Adrenaline 500 mcg if anaphylaxis, or hospital admission for IV therapy.',
      };
    }

    if (pattern === 'lyme') {
      const rx = pregnant
        ? 'Amoxicillin 1 g PO TDS × 21 days (NG95 pregnancy 1st-line)'
        : penAllergy
        ? 'Doxycycline 100 mg PO BD × 21 days (if non-pen allergy) — or Azithromycin 500 mg once daily × 17d if both CI'
        : 'Doxycycline 100 mg PO BD (or 200 mg once daily) × 21 days';
      return {
        tone: 'sky' as const,
        eyebrow: 'NICE NG95 · Lyme Disease (Erythema Migrans)',
        title: rx,
        detail:
          'Diagnose erythema migrans ("bullseye" or expanding macular rash, typically 3–30 days post-tick bite) CLINICALLY — do NOT delay antibiotics for blood serology. Note: Do NOT prescribe routine antibiotic prophylaxis for an asymptomatic tick bite.',
        copyText: `NICE NG182/NG95 Adult Lyme EM (day ${days}): ${rx}. Clinical diagnosis — no serology required.`,
      };
    }

    if (pattern === 'local' && days < 2) {
      return {
        tone: 'emerald' as const,
        eyebrow: 'Rapid-Onset Inflammatory / Allergic (<48h)',
        title: 'Do NOT Offer Antibiotics — Self-Care & Reassurance',
        detail: `Redness, swelling, and itching appearing rapidly (<48h) is an inflammatory or allergic reaction — NOT bacterial infection (even if large local reaction). Normal itch/redness can last up to 10 days. Manage with cold compress, elevation, oral antihistamine (>1y), and analgesia.${immunoTravel ? ' Caution: Immunocompromised/travel exposure warrants closer safety-netting & review.' : ''}`,
        copyText: `NICE NG182 Adult Bite/Sting (day ${days}, rapid-onset <48h): No antibiotics indicated (inflammatory/allergic). Self-care + antihistamine PRN; return if worsening >48h, fever, pus, or systemic symptoms.`,
      };
    }

    if (pattern === 'local' && days >= 2) {
      return {
        tone: 'amber' as const,
        eyebrow: 'Day ≥2 · Assess Carefully for Secondary Infection',
        title: 'Re-examine for Cellulitis vs Slow-Resolving Local Reaction',
        detail:
          'Simple local bite reactions can persist up to 10 days, but worsening erythema, spreading warmth, purulence, lymphangitis, or systemic symptoms at ≥48h point to secondary infection (switch pattern to "Infected"). Avoid swabbing intact skin.',
        copyText: `NICE NG182 Adult Bite/Sting (day ${days}): Review for secondary infection vs persistent local reaction (normal up to 10d). No antibiotics unless clear signs of infection.`,
      };
    }

    // Infected bite
    let rx = 'Flucloxacillin 500 mg PO QID × 5–7 days (Pharmacy First: 5 days if ≥48h)';
    let eyebrow = 'NG182 / NG141 · Infected Bite (Adult)';
    let tone: 'emerald' | 'amber' | 'sky' = 'emerald';

    if (nearEyeNose) {
      tone = 'amber';
      eyebrow = 'Infected Bite Near Eyes or Nose (7 Days)';
      rx = penAllergy
        ? pregnant
          ? 'Erythromycin 500 mg PO QID × 7d + Metronidazole 400 mg PO TDS × 7d'
          : 'Clarithromycin 500 mg PO BD × 7d + Metronidazole 400 mg PO TDS × 7d'
        : 'Co-amoxiclav 500/125 mg PO TDS × 7 days';
    } else if (penAllergy) {
      tone = 'sky';
      rx = pregnant
        ? 'Erythromycin 500 mg PO QID × 5–7 days'
        : 'Clarithromycin 500 mg PO BD × 5–7 days (or Doxycycline 200 mg D1 → 100 mg once daily × 5–7d)';
    }

    return {
      tone,
      eyebrow,
      title: rx,
      detail: `Mark border with single-use surgical pen and review if no improvement by 48–72h.${immunoTravel ? ' Travel/exotic bite or immunocompromised host: consider early senior/ID advice & tetanus check.' : ''}`,
      copyText: `NICE NG182/NG141 Adult Infected Bite (day ${days}${nearEyeNose ? ', near eyes/nose' : ''}${penAllergy ? ', pen allergy' : ''}${pregnant ? ', pregnant' : ''}): ${rx}.`,
    };
  }, [pattern, days, nearEyeNose, penAllergy, pregnant, immunoTravel, redFlag]);

  // Tool 1B: Paediatric <18y Dosing
  const [pAge, setPAge] = useState<PaedsAge>('2to5y');
  const [weight, setWeight] = useState(15);
  const [pAllergy, setPAllergy] = useState(false);
  const [pEyeNose, setPEyeNose] = useState(false);
  const [pLyme, setPLyme] = useState(false);
  const [pRedFlag, setPRedFlag] = useState(false);

  const resetPaeds = () => {
    setPAge('2to5y');
    setWeight(15);
    setPAllergy(false);
    setPEyeNose(false);
    setPLyme(false);
    setPRedFlag(false);
  };

  const paedsOut = useMemo(() => {
    if (pRedFlag) {
      const imDose = pAge === '10to17y' ? '300–500 mcg (≥12y: 500 mcg)' : pAge === '6to9y' ? '300 mcg' : '150 mcg';
      return {
        tone: 'red' as const,
        eyebrow: 'Emergency 999 · Anaphylaxis / Severe Infection',
        title: `CG134 IM Adrenaline: ${imDose} (repeat 5 min if no response)`,
        detail: 'Airway/breathing/circulation compromise, severe pain out of proportion, orbital signs, or sepsis require immediate 999 hospital transfer.',
        copyText: `NICE NG182 Paeds (${pAge}, ${weight} kg): RED FLAG → Emergency 999. If anaphylaxis, IM Adrenaline ${imDose}.`,
      };
    }

    if (pLyme) {
      const rx =
        pAge === '10to17y'
          ? '≥9y / ≥12y: Doxycycline 5 mg/kg/d (max 200 mg/d) in 1–2 divided doses × 21d (or Amoxicillin if <9y)'
          : 'Amoxicillin 30 mg/kg PO TDS (max 1 g TDS) × 21 days (<9y NG95 1st-line)';
      return {
        tone: 'sky' as const,
        eyebrow: 'NICE NG95 · Paediatric Lyme EM',
        title: rx,
        detail: 'Clinical diagnosis of erythema migrans — do NOT delay treatment for serology. Confirm exact BNFC mg/kg banding.',
        copyText: `NICE NG182/NG95 Paeds Lyme EM (${pAge}, ${weight} kg): ${rx}.`,
      };
    }

    if (pEyeNose) {
      return {
        tone: 'amber' as const,
        eyebrow: 'Infected Bite Near Eyes / Nose (7 Days)',
        title: pAllergy
          ? `Clarithromycin ${getClarithroBand(weight)} + Metronidazole (BNFC weight-based) × 7d`
          : 'Co-amoxiclav PO (BNFC age/weight susp) × 7 days',
        detail: 'Check eye movements, visual acuity, and proptosis; low threshold for paediatric specialist review.',
        copyText: `NICE NG182 Paeds Infected Bite Near Eyes/Nose (${pAge}, ${weight} kg): ${pAllergy ? 'Clarithromycin + Metronidazole' : 'Co-amoxiclav'} × 7 days.`,
      };
    }

    if (pAllergy) {
      return {
        tone: 'sky' as const,
        eyebrow: `Penicillin Allergy (${weight} kg)`,
        title: `Clarithromycin ${getClarithroBand(weight)} × 5–7 days`,
        detail: 'Pharmacy First 5-day supply applies ≥1 year with onset ≥48h & clear infection signs (non-pregnant Doxycycline option ≥12y only).',
        copyText: `NICE NG182 Paeds Infected Bite (${pAge}, ${weight} kg, pen allergy): Clarithromycin ${getClarithroBand(weight)} × 5–7d.`,
      };
    }

    const fluclox =
      pAge === '1to23m'
        ? 'Flucloxacillin 62.5–125 mg PO QID × 5–7d (Pharmacy First ≥1y: 5d)'
        : pAge === '2to5y' || pAge === '6to9y'
        ? 'Flucloxacillin 125–250 mg PO QID × 5–7d (Pharmacy First: 5d)'
        : 'Flucloxacillin 250–500 mg PO QID × 5–7d (Pharmacy First: 5d)';

    return {
      tone: 'emerald' as const,
      eyebrow: `1st-Line Oral (${pAge} · ${weight} kg)`,
      title: fluclox,
      detail: 'Take on empty stomach if possible; avoid routine swabbing unless broken skin + travel/water/failing.',
      copyText: `NICE NG182 Paeds Infected Bite (${pAge}, ${weight} kg): ${fluclox}.`,
    };
  }, [pAge, weight, pAllergy, pEyeNose, pLyme, pRedFlag]);

  return (
    <div className="space-y-5">
      {/* Overview */}
      <TopicOverview
        id="overview"
        sourceLine="NICE NG182 · Linked NG141 (Cellulitis), NG95 (Lyme), CG134 (Anaphylaxis) & Pharmacy First"
        title="Insect Bites & Stings: Antimicrobial Prescribing"
        audienceTag="Primary Care · Pharmacy First · ED · Paeds"
        tableHeading="Core Rule"
        parameters={[
          { label: 'Rapid <48h', value: 'No Abx (Inflam)', sublabel: 'Even if large swelling', tone: 'emerald' },
          { label: 'Normal Itch', value: 'Up to 10 Days', sublabel: 'Cold compress + antihist.', tone: 'ink' },
          { label: 'Infected Bite', value: 'Fluclox 5–7d', sublabel: 'PF: 5d (≥1y & ≥48h)', tone: 'amber' },
          { label: 'Tick / Bullseye', value: 'NG95 Lyme 21d', sublabel: 'Clinical Dx · No serology', tone: 'sky' },
        ]}
        bottomLine={[
          {
            tag: 'NO ABX <48H',
            tone: 'emerald',
            content: (
              <>
                A <strong>rapid-onset reaction (&lt;48h)</strong> is inflammatory or allergic — <strong>do NOT prescribe antibiotics</strong>. Redness and itching normally last <strong>up to 10 days</strong>.
              </>
            ),
          },
          {
            tag: 'INFECTED',
            tone: 'amber',
            content: (
              <>
                When secondary bacterial infection is present, follow <strong>NG141</strong>: Flucloxacillin 500 mg QID × 5–7d (5d Pharmacy First if ≥1y &amp; ≥48h); Co-amoxiclav 7d near eyes/nose.
              </>
            ),
          },
          {
            tag: 'LYME (NG95)',
            tone: 'sky',
            content: (
              <>
                Tick bite + expanding <strong>erythema migrans</strong> → diagnose <strong>clinically without serology</strong> &amp; give <strong>Doxycycline 100 mg BD × 21d</strong> (Amoxicillin 1 g TDS × 21d in preg/&lt;9y).
              </>
            ),
          },
          {
            tag: 'ANAPHYLAXIS',
            tone: 'red',
            content: (
              <>
                <strong>CG134 IM Adrenaline:</strong> <strong>500 mcg</strong> (≥12y), <strong>300 mcg</strong> (6–12y), <strong>150 mcg</strong> (&lt;6y). <strong>Severe pain out of proportion</strong> = suspect toxin / necrotising infection!
              </>
            ),
          },
        ]}
      />

      {/* Section 2: Timeline & Diagnosis */}
      <SectionCard
        id="diagnosis"
        tag="Fig 1"
        title="Post-Bite Timeline: Inflammation vs Infection vs Lyme"
        subtitle="(NG182 §1.1)"
      >
        <SpectrumBar
          label="Symptom Onset"
          sublabel="Days since bite"
          mobileBadge="<48h = Inflam"
          mobileBadgeTone="emerald"
          segments={[
            { label: '0–48h · Inflammatory / Allergic (NO Abx)', widthPct: 34, tone: 'emerald', title: 'Rapid swelling/itch = allergic/inflammatory' },
            { label: '2–10d · Normal Itch OR 2° Infection', widthPct: 32, tone: 'amber', title: 'Assess for worsening warmth/pus/fever' },
            { label: '3–30d · Watch Erythema Migrans (Lyme)', widthPct: 34, tone: 'sky', title: 'Expanding bullseye rash post-tick bite' },
          ]}
          ticks={[
            { label: '0h (Bite)', align: 'left', tone: 'emerald', bold: true },
            { label: '48h (PF Gate)', leftPct: 34, tone: 'amber', bold: true },
            { label: 'Day 10', leftPct: 66 },
            { label: 'Day 30', align: 'right', tone: 'sky', bold: true },
          ]}
        />
      </SectionCard>

      {/* Section 3: Calculators */}
      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-4">
        <ToolCard
          tag="Tool 1A"
          title="Adult Bite, Infection & Lyme Selector"
          subtitle="(NG182 / NG141 / NG95)"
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
          <SegmentedControl
            label="Clinical Pattern"
            cols={3}
            activeTone="emerald"
            value={pattern}
            onChange={setPattern}
            options={[
              { value: 'local', label: 'Local / Allergic', sublabel: 'Itch/swelling' },
              { value: 'infected', label: 'Infected Bite', sublabel: 'Pus/cellulitis' },
              { value: 'lyme', label: 'Tick / Lyme EM', sublabel: 'NG95 21d' },
            ]}
          />
          <RangeStepper
            label="Days Since Bite / Sting"
            hint={days < 2 ? '<48h: usually inflammatory' : days <= 10 ? 'Normal itch up to 10d' : 'Day 11–28: check Lyme EM'}
            value={days}
            displayValue={`Day ${days}`}
            min={0}
            max={28}
            onChange={setDays}
            marks={['D0', 'D2 (48h)', 'D10', 'D21', 'D28']}
          />
          <div className="grid grid-cols-2 gap-1.5">
            <FlagToggle label="Near Eye / Nose" sublabel="Co-amox 7d" active={nearEyeNose} tone="amber" onToggle={() => setNearEyeNose((v) => !v)} />
            <FlagToggle label="Penicillin Allergy" sublabel="Clarithro / Doxy" active={penAllergy} tone="sky" onToggle={() => setPenAllergy((v) => !v)} />
            <FlagToggle label="Pregnant" sublabel="Erythro / Amox" active={pregnant} tone="amber" onToggle={() => setPregnant((v) => !v)} />
            <FlagToggle label="Immuno / Travel" sublabel="Exotic / malaria risk" active={immunoTravel} tone="sky" onToggle={() => setImmunoTravel((v) => !v)} />
          </div>
          <FlagToggle
            label="Red Flag: Anaphylaxis / Sepsis / Severe Pain Out of Proportion"
            sublabel="Triggers emergency 999 / CG134 IM Adrenaline"
            active={redFlag}
            tone="red"
            onToggle={() => setRedFlag((v) => !v)}
          />
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          tagTone="red"
          title="Paediatric <18y Infected Bite Dosing"
          subtitle="(NG182 / Pharmacy First ≥1y)"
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
            label="Age Group"
            cols={4}
            value={pAge}
            onChange={setPAge}
            options={[
              { value: '1to23m', label: '1–23 mo' },
              { value: '2to5y', label: '2–5 yr' },
              { value: '6to9y', label: '6–9 yr' },
              { value: '10to17y', label: '10–17 yr' },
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
            <YesNoRow label="Infected bite near eyes or nose" value={pEyeNose} onToggle={() => setPEyeNose((v) => !v)} />
            <YesNoRow label="Tick bite with erythema migrans (NG95 Lyme)" value={pLyme} onToggle={() => setPLyme((v) => !v)} />
            <YesNoRow label="Red flag (anaphylaxis, sepsis, severe pain, orbital)" value={pRedFlag} onToggle={() => setPRedFlag((v) => !v)} />
          </div>
        </ToolCard>
      </section>

      {/* Section 4: Flowchart */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="NG182 Bite & Sting Decision Flowchart"
        subtitle="(Inflammation vs Secondary Infection vs Tick/Lyme)"
        rootEyebrow="Presentation · Insect Bite or Sting"
        rootTitle="Check airway/breathing/circulation, onset timing, travel history, and whether human/animal bite (NG184)"
        urgentCallout={
          <>
            <strong>Anaphylaxis?</strong> IM Adrenaline <strong>500 mcg</strong> (≥12y), <strong>300 mcg</strong> (6–12y), <strong>150 mcg</strong> (&lt;6y) + 999.
          </>
        }
        tabs={[
          { id: 'all', label: 'All Paths' },
          { id: 'local', label: 'Local <48h' },
          { id: 'infected', label: 'Infected (NG141)' },
          { id: 'lyme', label: 'Lyme (NG95)' },
        ]}
        branches={[
          {
            id: 'local',
            stepTag: 'Path A · Non-Infective',
            title: 'Local / Large Local Reaction',
            subtitle: 'Rapid <48h · No fever/pus',
            tone: 'emerald',
            body: (
              <>
                <p>• <strong>NO antibiotics.</strong> Reassure redness/itch can last up to 10 days.</p>
                <p>• Oral antihistamine (&gt;1y), cold compress, simple analgesia, avoid scratching.</p>
              </>
            ),
            footer: 'Do NOT mistake large swelling <48h for cellulitis.',
          },
          {
            id: 'infected',
            stepTag: 'Path B · Bacterial',
            title: 'Secondary Infection',
            subtitle: '≥48h + worsening warmth/pus',
            tone: 'amber',
            body: (
              <>
                <p>• Follow <strong>NG141</strong>: Fluclox 500 mg QID × 5–7d (PF: 5d if ≥1y &amp; ≥48h).</p>
                <p>• Near eyes/nose: <strong>Co-amoxiclav 7d</strong>.</p>
                <p>• Pen allergy: Clarithromycin / Doxycycline (Erythromycin in pregnancy).</p>
              </>
            ),
            footer: 'Human/animal bite → use NG184 instead.',
          },
          {
            id: 'lyme',
            stepTag: 'Path C · Tick Bite',
            title: 'Erythema Migrans (NG95)',
            subtitle: 'Clinical diagnosis — no serology',
            tone: 'sky',
            body: (
              <>
                <p>• <strong>Doxycycline 100 mg BD × 21d</strong> (adult/≥9y non-preg).</p>
                <p>• <strong>Amoxicillin 1 g TDS × 21d</strong> (pregnancy / &lt;9y).</p>
                <p>• Remove embedded ticks carefully w/ fine tweezers; NO routine prophylaxis.</p>
              </>
            ),
            footer: 'Avoid vaseline/heat/squeezing tick body.',
          },
        ]}
      />

      {/* Section 5: Pharmacology Matrix */}
      <SectionCard
        id="pharmacology"
        tag="Fig 3"
        title="NG182 / NG141 / NG95 Drug Matrix"
        subtitle="(9 regimens · Bites, infection & Lyme)"
      >
        <div className="md:hidden print:hidden space-y-2.5">
          {DRUG_MATRIX.map((r) => (
            <div
              key={r.drug}
              className="p-3 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 space-y-1 text-[11px] num"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-bold text-xs text-slate-900 dark:text-white">{r.drug}</span>
                <EvidencePill label={r.indication} tone={r.indTone} />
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
                <th className="py-2 px-3 font-semibold">Indication</th>
                <th className="py-2 px-3 font-semibold">Adult Dose</th>
                <th className="py-2 px-3 font-semibold">Duration</th>
                <th className="py-2 px-3 font-semibold">Key Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-[11px]">
              {DRUG_MATRIX.map((r) => (
                <tr key={r.drug} className="bg-white dark:bg-slate-900 align-top">
                  <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">{r.drug}</td>
                  <td className="py-2.5 px-3"><EvidencePill label={r.indication} tone={r.indTone} /></td>
                  <td className="py-2.5 px-3 font-mono text-[10.5px] font-semibold text-ink-900 dark:text-sky-300">{r.adultDose}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap font-mono text-[10.5px]">{r.duration}</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{r.caveat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Section 6: Special Contexts */}
      <SectionCard
        id="paeds-special"
        tag="Fig 4"
        tagTone="sky"
        title="Special Contexts: Ticks, Travel, Prior Allergy & NG184"
        subtitle="(High-yield exceptions)"
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'allergy',
              badge: 'Allergy',
              title: 'Prior Systemic Insect-Sting Allergy',
              tone: 'amber',
              items: [
                'Refer to allergy clinic for venom immunotherapy assessment.',
                'Prescribe 2 adrenaline auto-injectors (AAIs) + written anaphylaxis action plan.',
              ],
            },
            {
              id: 'tick',
              badge: 'NG95',
              title: 'Safe Tick Removal & No Prophylaxis',
              tone: 'sky',
              items: [
                'Grasp tick close to skin with fine-tipped tweezers; pull steadily straight up.',
                'Clean skin with soap/water or antiseptic; do NOT give routine prophylactic Abx.',
                'Advise patient to watch for expanding rash or flu-like symptoms for 30 days.',
              ],
            },
            {
              id: 'travel',
              badge: 'Travel',
              title: 'Exotic Bites & Non-Insect Bites',
              tone: 'slate',
              items: [
                'Post-travel fever + mosquito bite → urgent malaria / dengue / arbovirus exclusion.',
                'Human, dog, or cat bites follow NICE NG184 (Co-amoxiclav prophylaxis criteria), NOT NG182.',
              ],
            },
          ]}
        />
      </SectionCard>

      {/* Section 7: Red Flags */}
      <SectionCard
        id="redflags"
        tag="Fig 5"
        tagTone="red"
        title="Red Flags: Anaphylaxis, Toxin & Necrotising Infection"
        subtitle="(Immediate action)"
      >
        <div className="grid sm:grid-cols-3 gap-3 text-[11px] num">
          <div className="p-3 rounded-xs border border-red-300 dark:border-red-800 bg-red-50/45 dark:bg-red-950/25">
            <div className="font-mono text-[10px] font-bold uppercase text-red-700 dark:text-red-400">CG134 Anaphylaxis</div>
            <p className="text-slate-700 dark:text-slate-300 mt-1 leading-snug">
              Airway, breathing (wheeze/stridor), circulation (hypotension/syncope). Give IM adrenaline immediately: <strong>500 mcg ≥12y · 300 mcg 6–12y · 150 mcg &lt;6y</strong>.
            </p>
          </div>
          <div className="p-3 rounded-xs border border-amber-300 dark:border-amber-800 bg-amber-50/45 dark:bg-amber-950/25">
            <div className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">Pain Out of Proportion</div>
            <p className="text-slate-700 dark:text-slate-300 mt-1 leading-snug">
              Disproportionate pain, crepitus, dusky patches, or rapid spread suggests venomous toxin effect or early <strong>necrotising soft tissue infection</strong> → emergency ED/surgical review.
            </p>
          </div>
          <div className="p-3 rounded-xs border border-sky-300 dark:border-sky-800 bg-sky-50/45 dark:bg-sky-950/25">
            <div className="font-mono text-[10px] font-bold uppercase text-sky-700 dark:text-sky-400">Face / Mouth / Eyes</div>
            <p className="text-slate-700 dark:text-slate-300 mt-1 leading-snug">
              Sting inside mouth/throat risks airway obstruction; bite/infection around eyes risks orbital cellulitis or cavernous sinus thrombosis.
            </p>
          </div>
        </div>
      </SectionCard>

      {/* Section 8: Self-care */}
      <SectionCard
        id="selfcare"
        tag="Pearls"
        title="Self-Care & Practical Patient Advice"
        subtitle="(Pharmacy First & Primary Care)"
      >
        <CollapsiblePearls
          defaultOpenFirst
          items={[
            {
              title: 'Why Rapid Large Local Reactions Do NOT Need Antibiotics',
              badge: 'Stewardship',
              tone: 'emerald',
              content:
                'Large swollen, hot, itchy plaques appearing within hours to 48h of a mosquito/midge/wasp bite are histamine-mediated allergic/inflammatory reactions. Swelling often peaks at 24–48h and resolves slowly over 7–10 days. Antibiotics give zero benefit and cause avoidable GI/allergy harm.',
            },
            {
              title: 'Evidence-Based Symptomatic Relief',
              badge: 'Self-Care',
              tone: 'sky',
              content:
                'Remove any remaining bee sting promptly by scraping sideways (do not squeeze venom sac). Wash gently, apply cold compress for 10–15 min, elevate limb, take paracetamol/ibuprofen for pain, and use oral antihistamine (>1 year) for itch. Avoid scratching to prevent secondary infection.',
            },
            {
              title: 'Check Tetanus & Document Border',
              badge: 'Safety',
              tone: 'amber',
              content:
                'If the skin was heavily broken/contaminated, confirm tetanus immunisation status. For suspected infection, mark the outer border with a single-use surgical pen and safety-net to return immediately if spreading beyond the line, fever, rigors, or worsening pain.',
            },
          ]}
        />
      </SectionCard>

      {/* Section 9: Referrals */}
      <ReferralTriage
        title="Emergency, Same-Day & Allergy Referral Triage"
        columns={[
          {
            priorityLabel: 'Priority 1 · 999',
            title: 'Immediate Emergency Care',
            tone: 'red',
            items: [
              'Anaphylaxis (airway, breathing, or circulation compromise) → IM adrenaline immediately.',
              'Oral/throat sting with swelling or airway risk.',
              'Sepsis, rapid spread, or severe pain out of proportion (suspected necrotising infection/toxin).',
              'Orbital cellulitis signs around the eye.',
            ],
          },
          {
            priorityLabel: 'Priority 2 · Same-Day',
            title: 'Urgent Clinical Review',
            tone: 'amber',
            items: [
              'Post-travel fever or unwell patient after exotic/mosquito bite.',
              'Immunocompromised host with spreading bite reaction.',
              'Infected bite failing oral antibiotics after 48–72 hours.',
              'Suspected Lyme disease with neurological, cardiac, or joint involvement (NG95).',
            ],
          },
          {
            priorityLabel: 'Routine · Outpatient',
            title: 'Allergy & Follow-Up',
            tone: 'slate',
            items: [
              'Prior systemic allergic reaction to bee/wasp sting → allergy clinic (venom immunotherapy) + 2 AAIs.',
              'Persistent rash >10 days with atypical features → review alternative dermatological diagnoses.',
            ],
          },
        ]}
        sourceNote="Source: NICE NG182 (Insect bites & stings) · Linked NG141 (Cellulitis), NG95 (Lyme disease), CG134 (Anaphylaxis), NG184 (Human/animal bites)."
      />
    </div>
  );
}
