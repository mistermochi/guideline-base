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

type SiteOption = 'general' | 'eyesnose';
type RouteOption = 'po' | 'iv' | 'opat';
type PaedsAge = 'lt1m' | '1to11m' | '1to5y' | '6to9y' | '10to11y' | '12to17y';
type PaedsScenario = 'standard' | 'allergy' | 'eyesnose' | 'iv';

interface DrugRow {
  drug: string;
  role: string;
  roleTone: ClinicalTone;
  adultDose: string;
  paedsNote: string;
  duration: string;
  caveat: string;
}

const DRUG_MATRIX: DrugRow[] = [
  {
    drug: 'Flucloxacillin',
    role: '1st-Line Oral',
    roleTone: 'emerald',
    adultDose: '500 mg–1 g PO QID',
    paedsNote: '1m–1y: 62.5–125 mg QID · 2–9y: 125–250 mg QID · 10–17y: 250–500 mg QID',
    duration: '5–7 days',
    caveat: 'Take on empty stomach (30–60 min pre-food). Hepatotoxicity risk (monitor if prolonged); high-dose 1 g QID in severe/high BMI.',
  },
  {
    drug: 'Clarithromycin',
    role: 'Pen Allergy',
    roleTone: 'sky',
    adultDose: '500 mg PO BD',
    paedsNote: 'Weight-banded (<8 kg: 7.5 mg/kg BD · 8–11: 62.5 · 12–19: 125 · 20–29: 187.5 · 30–40: 250 mg BD)',
    duration: '5–7 days',
    caveat: 'QT prolongation, CYP3A4 interactions (statins, warfarin, DOACs). Avoid in pregnancy (use erythromycin).',
  },
  {
    drug: 'Doxycycline',
    role: 'Pen Allergy Alt',
    roleTone: 'sky',
    adultDose: '200 mg D1, then 100 mg PO once daily (or 100 mg BD)',
    paedsNote: '≥12 years only (same adult regimen)',
    duration: '5–7 days',
    caveat: 'Contraindicated in pregnancy, breastfeeding & <12y. Photosensitivity & oesophagitis (stay upright 30 min w/ water).',
  },
  {
    drug: 'Erythromycin',
    role: 'Preg Allergy',
    roleTone: 'amber',
    adultDose: '500 mg PO QID',
    paedsNote: 'Preferred macrolide in pregnancy when pen-allergic',
    duration: '5–7 days',
    caveat: 'Higher GI upset & QT/CYP3A4 interactions than clarithromycin; use in pregnancy per NICE safety guidance.',
  },
  {
    drug: 'Co-amoxiclav',
    role: 'Eyes/Nose · Severe',
    roleTone: 'amber',
    adultDose: '500/125 mg PO TDS (or 1.2 g IV TDS)',
    paedsNote: '1m–17y BNFC weight/age-based (250/62 or 400/57 susp)',
    duration: '7 days (eyes/nose)',
    caveat: '1st-line near eyes or nose & severe/anaerobe-risk cellulitis. Avoid in true penicillin allergy. Cholestatic jaundice risk.',
  },
  {
    drug: 'Metronidazole (Add-on)',
    role: 'Anaerobe Adj',
    roleTone: 'slate',
    adultDose: '400 mg PO TDS (or 500 mg IV TDS)',
    paedsNote: 'Only when anaerobic infection suspected (e.g., ischaemic/bite/perineal)',
    duration: '5–7 days',
    caveat: 'Pair with clarithromycin/doxycycline if pen-allergic & anaerobes suspected. Warn: strictly avoid alcohol.',
  },
  {
    drug: 'Cefuroxime (IV)',
    role: 'Severe / Alt IV',
    roleTone: 'sky',
    adultDose: '750 mg–1.5 g IV TDS',
    paedsNote: 'Specialist/hospital weight-based IV dosing',
    duration: 'Review ≤48h',
    caveat: 'Hospital option when non-severe penicillin allergy allows cephalosporin; step down to PO once improving.',
  },
  {
    drug: 'Clindamycin',
    role: 'IV Pen Allergy',
    roleTone: 'amber',
    adultDose: '600–900 mg IV QID (or 300–450 mg PO QID)',
    paedsNote: 'Hospital specialist dosing',
    duration: 'Review ≤48h',
    caveat: 'High C. difficile risk — stop promptly if diarrhoea develops. Good antitoxin coverage in necrotising soft tissue infection.',
  },
  {
    drug: 'Ceftriaxone (OPAT)',
    role: 'OPAT / Daily IV',
    roleTone: 'teal',
    adultDose: '2 g IV once daily (or 1 g once daily per local pathway)',
    paedsNote: 'Hospital/OPAT team only',
    duration: 'Review ≤48h',
    caveat: 'Enables ambulatory IV care once haemodynamically stable. Avoid in neonates with IV calcium.',
  },
  {
    drug: 'Vancomycin / Teicoplanin / Linezolid',
    role: 'MRSA Add-On',
    roleTone: 'red',
    adultDose: 'Vancomycin IV TDM · Teicoplanin IV/IM · Linezolid 600 mg PO/IV BD',
    paedsNote: 'Microbiology/specialist input only',
    duration: 'Guided by culture',
    caveat: 'Community MRSA <1% in UK — add ONLY if known/suspected MRSA. Linezolid needs weekly FBC (thrombocytopenia) & serotonin check.',
  },
];

function getClarithroBand(kg: number): string {
  if (kg < 8) return `~${Math.round(7.5 * kg)} mg (7.5 mg/kg) PO BD`;
  if (kg <= 11) return '62.5 mg PO BD (2.5 mL of 125 mg/5 mL)';
  if (kg <= 19) return '125 mg PO BD (5 mL of 125 mg/5 mL)';
  if (kg <= 29) return '187.5 mg PO BD (7.5 mL of 125 mg/5 mL)';
  if (kg <= 40) return '250 mg PO BD (5 mL of 250 mg/5 mL)';
  return '250–500 mg PO BD (adult band ≥40 kg / ≥12y)';
}

export function NiceNg141Page() {
  // Tool 1A: Adult Antibiotic & Route Selector
  const [site, setSite] = useState<SiteOption>('general');
  const [route, setRoute] = useState<RouteOption>('po');
  const [penAllergy, setPenAllergy] = useState(false);
  const [pregnant, setPregnant] = useState(false);
  const [anaerobes, setAnaerobes] = useState(false);
  const [mrsa, setMrSa] = useState(false);

  const resetAdult = () => {
    setSite('general');
    setRoute('po');
    setPenAllergy(false);
    setPregnant(false);
    setAnaerobes(false);
    setMrSa(false);
  };

  const adultOut = useMemo(() => {
    let title = '';
    let tone: 'emerald' | 'sky' | 'amber' | 'orange' | 'red' = 'emerald';
    let eyebrow = 'NG141 Adult Regimen (≥18y)';
    let details = '';

    if (route === 'opat') {
      tone = 'sky';
      eyebrow = 'OPAT / Ambulatory IV Pathway';
      title = penAllergy
        ? 'Discuss w/ Microbiology (e.g., Teicoplanin IV once daily / Dalbavancin per local OPAT)'
        : 'Ceftriaxone 2 g IV once daily (or local OPAT Flucloxacillin/Teicoplanin protocol)';
      details = 'Review daily for step-down to oral therapy by 48 hours once afebrile, border receding, and able to tolerate PO.';
    } else if (route === 'iv') {
      tone = 'orange';
      eyebrow = 'Hospital IV Therapy · Review ≤48h';
      if (penAllergy) {
        title = 'Clindamycin 600–900 mg IV QID OR Cefuroxime 750 mg–1.5 g IV TDS (non-severe allergy)';
        details = 'Alternative: Vancomycin or Teicoplanin IV. Review IV route and microbiology results within 48 hours for PO switch.';
      } else {
        title =
          site === 'eyesnose' || anaerobes
            ? 'Co-amoxiclav 1.2 g IV TDS (or Flucloxacillin 1–2 g IV QID + Metronidazole 500 mg IV TDS)'
            : 'Flucloxacillin 1–2 g IV QID (add Gentamicin/Metronidazole only if sepsis/anaerobes)';
        details = 'Obtain blood cultures only if systemically unwell. Review strictly within 48 hours to step down to oral regimen.';
      }
    } else {
      // Oral route
      if (site === 'eyesnose') {
        tone = 'amber';
        eyebrow = 'Near Eyes / Nose (7 Days)';
        if (penAllergy) {
          title = pregnant
            ? 'Erythromycin 500 mg PO QID × 7d + Metronidazole 400 mg PO TDS × 7d'
            : 'Clarithromycin 500 mg PO BD × 7d + Metronidazole 400 mg PO TDS × 7d (or Doxycycline + Metronidazole)';
          details = 'Periorbital / mid-facial cellulitis risks orbital cellulitis or cavernous sinus thrombosis — urgent review if proptosis, pain on eye movement, diplopia, or visual loss.';
        } else {
          title = 'Co-amoxiclav 500/125 mg PO TDS × 7 days';
          details = 'Covers S. aureus, S. pyogenes, H. influenzae, and anaerobes around eyes/nose. Reassess rapidly if worsening.';
        }
      } else if (penAllergy) {
        tone = 'sky';
        eyebrow = pregnant ? 'Penicillin Allergy · Pregnancy' : 'Penicillin Allergy · Oral 1st-Line';
        if (pregnant) {
          title = 'Erythromycin 500 mg PO QID × 5–7 days';
          details = 'Erythromycin is preferred over clarithromycin in pregnancy (avoid doxycycline).';
        } else {
          title = 'Clarithromycin 500 mg PO BD × 5–7 days (or Doxycycline 200 mg D1 → 100 mg once daily × 5–7d)';
          details = 'If anaerobes suspected (e.g., chronic ulcer, ischaemia, bite-adjacent), add Metronidazole 400 mg PO TDS × 5–7 days.';
        }
      } else {
        tone = 'emerald';
        eyebrow = 'Standard 1st-Line Oral (5–7 Days)';
        title = anaerobes
          ? 'Co-amoxiclav 500/125 mg PO TDS × 7 days (or Flucloxacillin + Metronidazole)'
          : 'Flucloxacillin 500 mg–1 g PO QID × 5–7 days';
        details = 'Mark border with single-use surgical pen and take photo if feasible. Residual fading erythema at day 7 is normal — do NOT extend reflexively.';
      }
    }

    const mrsaNote = mrsa
      ? 'MRSA SUSPECTED/KNOWN: Add Vancomycin IV (TDM), Teicoplanin IV/IM, or Linezolid 600 mg PO/IV BD (per local microbiology & swab sensitivities).'
      : 'MRSA coverage NOT routinely required (UK community prevalence <1%).';

    const copyText = `NICE NG141 Adult Cellulitis (${site}, ${route.toUpperCase()}${penAllergy ? ', Pen allergy' : ''}${pregnant ? ', Pregnant' : ''}${anaerobes ? ', Anaerobes' : ''}${mrsa ? ', MRSA' : ''}): ${title}. ${mrsaNote}`;
    return { tone, eyebrow, title, details, mrsaNote, copyText };
  }, [site, route, penAllergy, pregnant, anaerobes, mrsa]);

  // Tool 1B: Paediatric <18y Dosing & Red-Flag Triage
  const [pAge, setPAge] = useState<PaedsAge>('1to5y');
  const [weight, setWeight] = useState(16);
  const [pScenario, setPScenario] = useState<PaedsScenario>('standard');
  const [orbital, setOrbital] = useState(false);
  const [painProp, setPainProp] = useState(false);
  const [sepsis, setSepsis] = useState(false);
  const [pMrsa, setPMrsa] = useState(false);

  const resetPaeds = () => {
    setPAge('1to5y');
    setWeight(16);
    setPScenario('standard');
    setOrbital(false);
    setPainProp(false);
    setSepsis(false);
    setPMrsa(false);
  };

  const paedsOut = useMemo(() => {
    if (orbital || painProp || sepsis) {
      const flags = [
        orbital && 'orbital/periorbital red flags',
        painProp && 'pain out of proportion (necrotising infection)',
        sepsis && 'sepsis/systemic toxicity',
      ].filter(Boolean).join(', ');
      return {
        tone: 'red' as const,
        eyebrow: 'Immediate Emergency Hospital Transfer',
        title: 'Do NOT Manage in Primary Care — Admit Urgently',
        detail: `Flagged: ${flags}. Needs immediate IV antibiotics, blood cultures, urgent ophthalmology/ENT/surgical review as indicated.`,
        copyText: `NICE NG141 Paeds (${pAge}, ${weight} kg): RED FLAG (${flags}) → Immediate hospital transfer for IV therapy & specialist review.`,
      };
    }

    if (pAge === 'lt1m') {
      return {
        tone: 'red' as const,
        eyebrow: 'Neonate (<1 Month)',
        title: 'Urgent Same-Day Paediatric Specialist Advice / Admission',
        detail: 'All neonates with suspected cellulitis or erysipelas require urgent hospital paediatric assessment and IV antibiotic consideration.',
        copyText: `NICE NG141 Paeds (<1m, ${weight} kg): Urgent paediatric specialist advice / hospital assessment required.`,
      };
    }

    let dose = '';
    if (pScenario === 'iv') {
      dose = 'Hospital IV Flucloxacillin 12.5–25 mg/kg (max 1–2 g) IV QID (or Co-amoxiclav IV / Clindamycin IV if pen-allergic). Review ≤48h.';
    } else if (pScenario === 'eyesnose') {
      dose =
        pAge === '1to11m' || pAge === '1to5y' || pAge === '6to9y'
          ? 'Co-amoxiclav PO (BNFC age/weight susp, 7 days) — low threshold for paediatric/ophthalmology review.'
          : 'Co-amoxiclav 250/125–500/125 mg PO TDS × 7 days (confirm orbital exam normal).';
    } else if (pScenario === 'allergy') {
      dose =
        pAge === '12to17y'
          ? 'Clarithromycin 250–500 mg PO BD × 5–7d OR Doxycycline 200 mg D1 → 100 mg once daily × 5–7d (not <12y / preg).'
          : `Clarithromycin ${getClarithroBand(weight)} × 5–7 days.`;
    } else {
      dose =
        pAge === '1to11m'
          ? 'Flucloxacillin 62.5–125 mg PO QID × 5–7 days (consider hospital referral if <1 year).'
          : pAge === '1to5y'
          ? 'Flucloxacillin 125–250 mg PO QID × 5–7 days (BNFC 1–1y: 62.5–125; 2–9y: 125–250 mg).'
          : pAge === '6to9y'
          ? 'Flucloxacillin 125–250 mg PO QID × 5–7 days.'
          : 'Flucloxacillin 250–500 mg PO QID × 5–7 days (adult dose if severe/older teen).';
    }

    const infantNote = pAge === '1to11m' ? ' NOTE: Consider hospital/specialist referral for infants <1 year.' : '';
    const mrsaNote = pMrsa ? ' MRSA suspected: consult paediatric microbiology (vancomycin/teicoplanin/linezolid).' : '';

    return {
      tone: pAge === '1to11m' ? ('amber' as const) : ('emerald' as const),
      eyebrow: `NG141 Child (${pAge} · ${weight} kg)`,
      title: dose,
      detail: `Reassess at 48 hours or sooner if worsening. Mark border to track progression.${infantNote}${mrsaNote}`,
      copyText: `NICE NG141 Paeds (${pAge}, ${weight} kg, ${pScenario}): ${dose}${infantNote}${mrsaNote}`,
    };
  }, [pAge, weight, pScenario, orbital, painProp, sepsis, pMrsa]);

  return (
    <div className="space-y-5">
      {/* Overview */}
      <TopicOverview
        id="overview"
        sourceLine="NICE NG141 (Published Sep 2019) · Cellulitis & Erysipelas: Antimicrobial Prescribing"
        title="Cellulitis & Erysipelas"
        audienceTag="Primary Care · ED · Acute Medicine · Paeds"
        tableHeading="Core Rule"
        parameters={[
          { label: '1st-Line Oral', value: 'Fluclox 500–1g', sublabel: 'QID × 5–7 days', tone: 'ink' },
          { label: 'IV Review', value: '≤48h Switch', sublabel: 'PO once improving', tone: 'emerald' },
          { label: 'Near Eyes/Nose', value: 'Co-amox 7d', sublabel: '500/125 mg TDS', tone: 'amber' },
          { label: 'MRSA Risk', value: '<1% UK Comm', sublabel: 'Add only if known', tone: 'slate' },
        ]}
        bottomLine={[
          {
            tag: 'ORAL FIRST',
            tone: 'emerald',
            content: (
              <>
                Offer <strong>oral antibiotics 1st-line</strong> unless systemically unwell, severely ill, or unable to tolerate PO. Review any IV regimen <strong>within 48 hours</strong> for PO switch.
              </>
            ),
          },
          {
            tag: 'SKIN TONES',
            tone: 'amber',
            content: (
              <>
                In <strong>darker skin tones</strong>, erythema may look <em>violaceous, grey, or hyperpigmented</em> — rely on <strong>warmth, induration, tenderness, and swelling</strong>.
              </>
            ),
          },
          {
            tag: 'NO SWAB',
            tone: 'sky',
            content: (
              <>
                <strong>Never swab intact skin routinely.</strong> Swab <em>only broken skin</em> if penetrating injury, water-borne exposure, travel outside UK, or failing therapy.
              </>
            ),
          },
          {
            tag: 'DAY-7 RULE',
            tone: 'slate',
            content: (
              <>
                <strong>Mark the border</strong> with a single-use surgical pen (avoid skin-to-skin contamination). Mild residual fading redness at day 7 is normal — do <em>not</em> extend reflexively.
              </>
            ),
          },
        ]}
      />

      {/* Section 2: Assessment & Mimics */}
      <SectionCard
        id="assessment"
        tag="Fig 1"
        title="Severity Spectrum & Bilateral Mimic Screen"
        subtitle="(NG141 §1.1 · Avoid Over-Diagnosing Venous Stasis)"
      >
        <div className="space-y-4">
          <SpectrumBar
            label="Clinical Severity"
            sublabel="Route & setting"
            mobileBadge="Eron Class I–IV"
            mobileBadgeTone="emerald"
            segments={[
              { label: 'Class I · Oral PO', widthPct: 30, tone: 'emerald', title: 'Well, no systemic signs' },
              { label: 'Class II · Comorbid / OPAT', widthPct: 24, tone: 'sky', title: 'Venous stasis/PAD/DM may delay resolution' },
              { label: 'Class III · Hospital IV', widthPct: 24, tone: 'amber', title: 'Systemic toxicity / NEWS2 ↑' },
              { label: 'Class IV · Sepsis / NSTI', widthPct: 22, tone: 'red', title: 'Immediate resuscitation & surgery' },
            ]}
            ticks={[
              { label: 'Well (PO)', align: 'left', tone: 'emerald', bold: true },
              { label: 'Review ≤48h', leftPct: 54, tone: 'amber', bold: true },
              { label: '999 / Surgical', align: 'right', tone: 'red', bold: true },
            ]}
          />

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-[11px] num">
            <div className="p-2.5 rounded-xs border border-amber-200 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/25">
              <div className="font-bold text-slate-900 dark:text-white">Bilateral &quot;Cellulitis&quot;?</div>
              <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
                True bilateral cellulitis is rare. Check for <strong>venous stasis dermatitis, lipodermatosclerosis, lymphoedema, or CCB oedema</strong>.
              </p>
            </div>
            <div className="p-2.5 rounded-xs border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/25">
              <div className="font-bold text-slate-900 dark:text-white">Other Common Mimics</div>
              <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
                DVT (unilateral swelling + risk factors), acute gout (monoarthritis), contact dermatitis, erythema nodosum, herpes zoster.
              </p>
            </div>
            <div className="p-2.5 rounded-xs border border-red-200 dark:border-red-900 bg-red-50/40 dark:bg-red-950/25">
              <div className="font-bold text-slate-900 dark:text-white">When to Swab</div>
              <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
                Broken skin + <strong>penetrating trauma</strong>, <strong>water-borne exposure</strong>, <strong>infection acquired outside UK</strong>, or worsening despite therapy.
              </p>
            </div>
            <div className="p-2.5 rounded-xs border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/25">
              <div className="font-bold text-slate-900 dark:text-white">Erysipelas vs Cellulitis</div>
              <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
                Erysipelas: superficial, <strong>sharply demarcated raised edge</strong> (often face/legs, <em>S. pyogenes</em>). Managed identically per NG141.
              </p>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Section 3: Calculators */}
      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-4">
        <ToolCard
          tag="Tool 1A"
          title="Adult Antibiotic & Route Selector"
          subtitle="(≥18 years · NG141)"
          onReset={resetAdult}
          output={
            <ToolOutputBox
              tone={adultOut.tone}
              eyebrow={adultOut.eyebrow}
              title={adultOut.title}
              copyText={adultOut.copyText}
            >
              <p>{adultOut.details}</p>
              <p className="font-mono text-[10.5px] pt-1 border-t border-slate-300/60 dark:border-slate-700/70">
                {adultOut.mrsaNote}
              </p>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="Anatomical Site"
            cols={2}
            value={site}
            onChange={setSite}
            options={[
              { value: 'general', label: 'Limb / Trunk / Other', sublabel: 'Standard 5–7d' },
              { value: 'eyesnose', label: 'Near Eyes or Nose', sublabel: 'Co-amox 7d' },
            ]}
          />
          <SegmentedControl
            label="Route / Severity"
            cols={3}
            activeTone="emerald"
            value={route}
            onChange={setRoute}
            options={[
              { value: 'po', label: 'Oral (PO)', sublabel: '1st-line' },
              { value: 'iv', label: 'Hospital IV', sublabel: 'Severe/unwell' },
              { value: 'opat', label: 'OPAT IV', sublabel: 'Ambulatory' },
            ]}
          />
          <div className="grid grid-cols-2 gap-1.5">
            <FlagToggle
              label="Penicillin Allergy"
              sublabel="Switch to Clarithro / Doxy"
              active={penAllergy}
              tone="amber"
              onToggle={() => setPenAllergy((v) => !v)}
            />
            <FlagToggle
              label="Pregnant"
              sublabel="Prefer Erythro if allergy"
              active={pregnant}
              tone="sky"
              onToggle={() => setPregnant((v) => !v)}
            />
            <FlagToggle
              label="Anaerobes Suspected"
              sublabel="Ulcer / ischaemia / bite"
              active={anaerobes}
              tone="amber"
              onToggle={() => setAnaerobes((v) => !v)}
            />
            <FlagToggle
              label="MRSA Known / Risk"
              sublabel="UK baseline <1%"
              active={mrsa}
              tone="red"
              onToggle={() => setMrSa((v) => !v)}
            />
          </div>
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          tagTone="red"
          title="Paediatric <18y Dosing & Red-Flag Triage"
          subtitle="(NG141 / BNFC)"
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
            cols={3}
            value={pAge}
            onChange={setPAge}
            options={[
              { value: 'lt1m', label: '<1 mo' },
              { value: '1to11m', label: '1–11 mo' },
              { value: '1to5y', label: '1–5 yr' },
              { value: '6to9y', label: '6–9 yr' },
              { value: '10to11y', label: '10–11 yr' },
              { value: '12to17y', label: '12–17 yr' },
            ]}
          />
          <RangeStepper
            label="Child Weight (kg)"
            hint="Used for clarithromycin weight banding"
            value={weight}
            displayValue={`${weight} kg`}
            min={4}
            max={70}
            onChange={setWeight}
            marks={['4 kg', '12 kg', '20 kg', '40 kg', '70 kg']}
          />
          <SegmentedControl
            label="Prescribing Scenario"
            cols={4}
            value={pScenario}
            onChange={setPScenario}
            options={[
              { value: 'standard', label: 'Standard' },
              { value: 'allergy', label: 'Pen Allg' },
              { value: 'eyesnose', label: 'Eye/Nose' },
              { value: 'iv', label: 'IV Severe' },
            ]}
          />
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            <YesNoRow label="Orbital signs (proptosis, diplopia, eye-move pain)" value={orbital} onToggle={() => setOrbital((v) => !v)} />
            <YesNoRow label="Severe pain out of proportion / crepitus / rapid spread" value={painProp} onToggle={() => setPainProp((v) => !v)} />
            <YesNoRow label="Sepsis / systemically very unwell / unable PO" value={sepsis} onToggle={() => setSepsis((v) => !v)} />
            <YesNoRow label="Known or suspected MRSA" value={pMrsa} onToggle={() => setPMrsa((v) => !v)} />
          </div>
        </ToolCard>
      </section>

      {/* Section 4: Flowchart */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="NG141 Cellulitis & Erysipelas Management Flowchart"
        subtitle="(Reassess ≤48h for IV · No routine swabs)"
        rootEyebrow="Presentation · Acute Warm, Tender, Swollen Skin"
        rootTitle="Exclude mimics (venous stasis, DVT, gout) · Check darker skin tone signs · Mark border w/ single-use pen"
        urgentCallout={
          <>
            <strong>Sepsis, orbital signs, pain out of proportion, or crepitus?</strong> Immediate <strong>999 / hospital admission</strong> for IV Abx &amp; surgical/ophthalmology review.
          </>
        }
        tabs={[
          { id: 'all', label: 'All Paths' },
          { id: 'oral', label: 'Oral 1st-Line' },
          { id: 'eyes', label: 'Eyes / Nose' },
          { id: 'iv', label: 'IV / MRSA' },
        ]}
        branches={[
          {
            id: 'oral',
            stepTag: 'Path A · Uncomplicated',
            title: 'Oral 1st-Line (5–7 Days)',
            subtitle: 'Well · Tolerating PO',
            tone: 'emerald',
            body: (
              <>
                <p>• <strong>Standard:</strong> Flucloxacillin 500 mg–1 g PO QID × 5–7d.</p>
                <p>• <strong>Pen Allergy:</strong> Clarithromycin 500 mg BD OR Doxycycline 200→100 mg once daily (<strong>Erythromycin</strong> in pregnancy).</p>
                <p>• Add Metronidazole only if anaerobes suspected.</p>
              </>
            ),
            footer: 'Fading redness at day 7 = normal.',
          },
          {
            id: 'eyes',
            stepTag: 'Path B · High-Risk Site',
            title: 'Near Eyes or Nose (7 Days)',
            subtitle: 'Lower referral threshold',
            tone: 'amber',
            body: (
              <>
                <p>• <strong>1st-Line:</strong> Co-amoxiclav 500/125 mg PO TDS × 7d.</p>
                <p>• <strong>Pen Allergy:</strong> Clarithromycin (or Erythromycin in preg) + Metronidazole 400 mg TDS.</p>
                <p>• Inspect eye movements, visual acuity, pupil reflexes, and proptosis.</p>
              </>
            ),
            footer: 'Pre-septal vs orbital cellulitis check.',
          },
          {
            id: 'iv',
            stepTag: 'Path C · Severe / IV',
            title: 'Hospital IV / OPAT + MRSA',
            subtitle: 'Mandatory ≤48h review',
            tone: 'red',
            body: (
              <>
                <p>• <strong>IV 1st-Line:</strong> Flucloxacillin 1–2 g IV QID (or Co-amoxiclav 1.2 g IV TDS).</p>
                <p>• <strong>OPAT:</strong> Ceftriaxone 2 g IV once daily if stable.</p>
                <p>• <strong>MRSA (if known/risk):</strong> Vancomycin IV, Teicoplanin IV/IM, or Linezolid.</p>
              </>
            ),
            footer: 'Step down to PO as soon as improving.',
          },
        ]}
      />

      {/* Section 5: Pharmacology Matrix (Mobile cards + Desktop table) */}
      <SectionCard
        id="pharmacology"
        tag="Fig 3"
        title="NG141 Antibiotic Prescribing Matrix"
        subtitle="(10 regimens · Adult & paediatric)"
      >
        <div className="md:hidden print:hidden space-y-2.5">
          {DRUG_MATRIX.map((r) => (
            <div
              key={r.drug}
              className="p-3 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 space-y-1 text-[11px] num"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-bold text-xs text-slate-900 dark:text-white">{r.drug}</span>
                <EvidencePill label={r.role} tone={r.roleTone} />
              </div>
              <div className="font-mono text-[10.5px] font-semibold text-ink-900 dark:text-sky-300">
                {r.adultDose} · {r.duration}
              </div>
              <div className="text-slate-700 dark:text-slate-300">{r.paedsNote}</div>
              <div className="text-[10.5px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/80 dark:border-slate-700/70">
                {r.caveat}
              </div>
            </div>
          ))}
        </div>

        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse num">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="py-2 px-3 font-semibold">Antibiotic</th>
                <th className="py-2 px-3 font-semibold">Role</th>
                <th className="py-2 px-3 font-semibold">Adult Dose</th>
                <th className="py-2 px-3 font-semibold">Paediatric / Special</th>
                <th className="py-2 px-3 font-semibold">Course</th>
                <th className="py-2 px-3 font-semibold">Key Caveats</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-[11px]">
              {DRUG_MATRIX.map((r) => (
                <tr key={r.drug} className="bg-white dark:bg-slate-900 align-top">
                  <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">{r.drug}</td>
                  <td className="py-2.5 px-3"><EvidencePill label={r.role} tone={r.roleTone} /></td>
                  <td className="py-2.5 px-3 font-mono text-[10.5px] font-semibold text-ink-900 dark:text-sky-300">{r.adultDose}</td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{r.paedsNote}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap font-mono text-[10.5px]">{r.duration}</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{r.caveat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Section 6: Severe, NSTI & MRSA */}
      <SectionCard
        id="severe-mrsa"
        tag="Fig 4"
        tagTone="amber"
        title="Necrotising Infection, MRSA & When to Reassess"
        subtitle="(High-risk red flags)"
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'nsti',
              badge: 'Surgical',
              title: 'Necrotising Fasciitis / NSTI',
              tone: 'red',
              items: [
                'Severe pain out of proportion to skin findings.',
                'Rapid spread, dusky/violaceous patches, haemorrhagic bullae, crepitus, or anaesthesia.',
                'Urgent surgical debridement + broad-spectrum IV Abx + clindamycin (antitoxin).',
              ],
            },
            {
              id: 'mrsa',
              badge: 'MRSA',
              title: 'Selective MRSA Coverage (<1% UK)',
              tone: 'amber',
              items: [
                'Do NOT add empirically unless known MRSA colonisation, prior MRSA infection, or high-risk failure.',
                'Hospital/specialist options: Vancomycin IV (TDM), Teicoplanin IV/IM, or Linezolid 600 mg PO/IV BD.',
              ],
            },
            {
              id: 'review',
              badge: '48h Rule',
              title: 'Reassessment & Residual Redness',
              tone: 'emerald',
              items: [
                'IV therapy: mandatory review at ≤48 hours for culture check & PO step-down.',
                'Oral therapy: reassess sooner if worsening rapidly, no improvement by 48–72h, or severe pain.',
                'Day 7: fading erythema alone is normal post-inflammatory change — avoid extending unnecessarily.',
              ],
            },
          ]}
        />
      </SectionCard>

      {/* Section 7: Recurrent Cellulitis Prophylaxis & Underlying Risk Factors */}
      <SectionCard
        id="prophylaxis-care"
        tag="Table 3"
        title="Recurrent Cellulitis Prophylaxis & Modifiable Triggers"
        subtitle="(NG141 §1.3)"
      >
        <CollapsiblePearls
          defaultOpenFirst
          items={[
            {
              title: 'Specialist Prophylaxis Trial (≥2 Episodes in 12 Months)',
              badge: 'Rec 1.3',
              tone: 'amber',
              content:
                'Only after specialist advice for patients with ≥2 episodes in 12 months referred to hospital/specialist care: offer Phenoxymethylpenicillin (Pen V) 250 mg PO BD (penicillin allergy: Erythromycin 250 mg PO BD). Mandatory review at 6 months — prophylaxis does NOT eliminate recurrence entirely.',
            },
            {
              title: 'Treat Modifiable Underlying Risk Factors First',
              badge: 'Prevention',
              tone: 'emerald',
              content:
                'Aggressively manage tinea pedis (interdigital fungal web-space cracks — major portal for S. pyogenes!), venous eczema/ulcers, lymphoedema (compression once acute infection settles), drug-induced oedema (review CCBs like amlodipine), obesity, and poorly controlled diabetes.',
            },
            {
              title: 'Practical Self-Care & Symptom Relief',
              badge: 'Support',
              tone: 'sky',
              content:
                'Advise paracetamol/ibuprofen for pain & fever (caution with NSAIDs in severe infection/renal impairment/elderly — some avoid in suspected NSTI), good hydration, leg elevation to reduce swelling, and keeping skin clean/moisturised.',
            },
          ]}
        />
      </SectionCard>

      {/* Section 8: Referrals */}
      <ReferralTriage
        title="Hospital Admission, Urgent & Outpatient Referral Triage"
        columns={[
          {
            priorityLabel: 'Priority 1 · 999',
            title: 'Immediate Hospital Admission',
            tone: 'red',
            items: [
              'Sepsis, haemodynamic instability, or NEWS2 escalation.',
              'Suspected necrotising fasciitis (pain out of proportion, crepitus, bullae, rapid spread).',
              'Orbital cellulitis signs (proptosis, diplopia, pain on eye movement, ↓acuity).',
              'Neonates (<1 month) with suspected cellulitis.',
            ],
          },
          {
            priorityLabel: 'Priority 2 · Urgent',
            title: 'Same-Day / Early Specialist Review',
            tone: 'amber',
            items: [
              'Infants <1 year (low threshold for paediatric referral).',
              'Cellulitis near eyes or nose without orbital signs — close monitoring.',
              'Severely immunocompromised, limb ischaemia/PAD, or unable to tolerate PO.',
              'Failure to improve or worsening despite 48–72h oral antibiotics.',
            ],
          },
          {
            priorityLabel: 'Routine · Outpatient',
            title: 'Specialist Advice & Prevention',
            tone: 'slate',
            items: [
              '≥2 hospital/specialist-managed episodes in 12m → consider specialist prophylaxis trial.',
              'Chronic lymphoedema / venous ulceration → vascular, podiatry, or tissue viability.',
              'Suspected MRSA colonisation or atypical/travel-acquired skin infection → microbiology.',
            ],
          },
        ]}
        sourceNote="Source: NICE NG141 (Sep 2019) — Cellulitis and erysipelas: antimicrobial prescribing. Verify local OPAT & BNFC dosing."
      />
    </div>
  );
}
