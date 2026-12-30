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
} from '../components/clinical';
import type { ClinicalTone } from '../components/clinical';

type TlAgeId = 'lt3m' | '3_6m' | '6_12m' | '12_24m' | '2_5y';
type SpAgeId = 'lt1m' | '1_3m' | '3_12m' | '1_5y';
type SpTierId = 'green' | 'amber' | 'red';

interface TlAgeOption {
  value: TlAgeId;
  label: string;
  hrCut: number;
  rrAmber: number | null;
}

const TL_AGES: TlAgeOption[] = [
  { value: 'lt3m', label: '<3 mo', hrCut: 160, rrAmber: null },
  { value: '3_6m', label: '3–6 mo', hrCut: 160, rrAmber: null },
  { value: '6_12m', label: '6–12 mo', hrCut: 160, rrAmber: 50 },
  { value: '12_24m', label: '12–24 m', hrCut: 150, rrAmber: 40 },
  { value: '2_5y', label: '2–5 yrs', hrCut: 140, rrAmber: 40 },
];

interface TlFlag {
  id: string;
  tier: 'red' | 'amber';
  label: string;
}

const TL_FLAGS: TlFlag[] = [
  { id: 'colour_red', tier: 'red', label: 'Pale / mottled / ashen / blue' },
  { id: 'activity_red', tier: 'red', label: 'Appears ill / no social cues / unrousable' },
  { id: 'resp_red', tier: 'red', label: 'Grunting or mod/sev indrawing' },
  { id: 'turgor_red', tier: 'red', label: 'Reduced skin turgor' },
  { id: 'rash_red', tier: 'red', label: 'Non-blanching rash' },
  { id: 'neuro_red', tier: 'red', label: 'Bulging fontanelle / neck stiff / focal sz' },
  { id: 'spo2_amb', tier: 'amber', label: 'SpO₂ ≤95% / nasal flaring / crackles' },
  { id: 'circ_amb', tier: 'amber', label: 'CRT ≥3s / dry mouth / ↓feeds or urine' },
  { id: 'fev5_amb', tier: 'amber', label: 'Fever ≥5 days (Kawasaki check)' },
  { id: 'limb_amb', tier: 'amber', label: 'Limb/joint swelling, NWB, or rigors' },
];

const SP_AGES: Array<{ value: SpAgeId; label: string }> = [
  { value: 'lt1m', label: '<1 mo' },
  { value: '1_3m', label: '1–3 mo' },
  { value: '3_12m', label: '3–12 mo' },
  { value: '1_5y', label: '1–5 yrs' },
];

const SP_TIERS: Array<{ value: SpTierId; label: string }> = [
  { value: 'green', label: 'Well / Green' },
  { value: 'amber', label: 'Amber Tier' },
  { value: 'red', label: 'Unwell / Red' },
];

const SP_MODS = [
  { id: 'shock', label: 'Shock / Meningococcal' },
  { id: 'hsv', label: 'Focal neuro / ↓GCS (HSV)' },
  { id: 'temp39', label: 'Temp >39°C (CXR check)' },
  { id: 'resp', label: 'Resp signs / Diarrhoea' },
] as const;

interface TrafficDomainRow {
  domain: string;
  sublabel?: string;
  green: string[];
  amber: string[];
  red: string[];
}

const TRAFFIC_DOMAINS: TrafficDomainRow[] = [
  {
    domain: 'Colour',
    sublabel: 'Skin, lips, tongue',
    green: ['Normal colour'],
    amber: ['Pallor reported by parent/carer'],
    red: ['Pale, mottled, ashen, or blue'],
  },
  {
    domain: 'Activity',
    green: [
      'Responds normally to social cues',
      'Content / smiles',
      'Stays awake or awakens quickly',
      'Strong normal cry / not crying',
    ],
    amber: [
      'Not responding normally to social cues',
      'No smile',
      'Wakes only with prolonged stimulation',
      'Decreased activity',
    ],
    red: [
      'No response to social cues',
      'Appears ill to HCP',
      'Does not wake or if roused does not stay awake',
      'Weak, high-pitched, or continuous cry',
    ],
  },
  {
    domain: 'Respiratory',
    green: ['None of the amber or red features'],
    amber: [
      'Nasal flaring',
      'RR >50 (6–12m) or >40 (>12m)',
      'SpO₂ ≤95% in air',
      'Crackles in chest',
    ],
    red: [
      'Grunting',
      'Tachypnoea: RR >60 breaths/min',
      'Moderate or severe chest indrawing',
    ],
  },
  {
    domain: 'Circulation & Hydration',
    green: ['Normal skin and eyes', 'Moist mucous membranes'],
    amber: [
      'Tachycardia (>160 <12m; >150 12–24m; >140 2–5y)',
      'CRT ≥3 seconds',
      'Dry mucous membranes',
      'Poor feeding in infants · ↓Urine output',
    ],
    red: ['Reduced skin turgor'],
  },
  {
    domain: 'Other',
    green: ['None of the amber or red features'],
    amber: [
      'Age 3–6 months, temp ≥39°C',
      'Fever for ≥5 days (Kawasaki!)',
      'Rigors',
      'Swelling of limb or joint',
      'Non-weight bearing / not using limb',
    ],
    red: [
      'Age <3 months, temp ≥38°C*',
      'Non-blanching rash',
      'Bulging fontanelle · Neck stiffness',
      'Status epilepticus',
      'Focal neuro signs · Focal seizures',
    ],
  },
];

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
    name: 'Cefotaxime (IV)',
    examples: '3rd-Gen Cephalosporin (BNFC age/wt dosing)',
    tag: 'Emergency IV',
    tagTone: 'red',
    role: '1st-Line Sepsis / <3 mo',
    target: 'All <1m · Unwell/WBC 1–3m · Red/Shock',
    note: 'Preferred 3rd-gen cephalosporin in neonates & infants <3 months (avoids ceftriaxone calcium/bilirubin risks). Combine with amoxicillin/ampicillin if <3m.',
  },
  {
    name: 'Ceftriaxone (IV / IM)',
    examples: '3rd-Gen Cephalosporin (≥1–3 mo / ≥41 wks CGA)',
    tag: 'Emergency IV',
    tagTone: 'red',
    role: '1st-Line Sepsis ≥3 mo',
    target: 'Shock · Unarousable · Meningococcal',
    note: 'Convenient once-daily IV/IM option in children ≥3 months (check NG240/NG254). Avoid in neonates with hyperbilirubinaemia or concurrent IV calcium.',
  },
  {
    name: 'Amoxicillin or Ampicillin (IV)',
    examples: 'Anti-Listeria Addition (BNFC dosing)',
    tag: 'Emergency IV',
    tagTone: 'red',
    role: 'Mandatory <3 mo Add-On',
    target: 'All Febrile Infants <3m Getting IV Abx',
    note: '3rd-gen cephalosporins have NO activity against Listeria monocytogenes — always add ampicillin/amoxicillin in infants <3 months.',
  },
  {
    name: 'Benzylpenicillin (IM / IV)',
    examples: 'Pre-Hospital Community Dose (BNFC)',
    tag: 'Emergency IV',
    tagTone: 'red',
    role: 'Community Meningococcal',
    target: 'Fever + Non-Blanching Rash (§1.4.10)',
    note: 'Give at earliest opportunity in primary care (or 3rd-gen cephalosporin) unless history of penicillin anaphylaxis; NEVER delay 999 hospital transfer.',
  },
  {
    name: 'Aciclovir (IV)',
    examples: 'Empiric Antiviral (BNFC dosing)',
    tag: 'Emergency IV',
    tagTone: 'red',
    role: 'Suspected HSV Encephalitis',
    target: 'Focal Neuro · Focal Seizures · ↓GCS',
    note: 'Start promptly alongside empiric bacterial cover in febrile children with encephalopathy or focal neurological features; maintain good hydration.',
  },
  {
    name: '0.9% Sodium Chloride Bolus',
    examples: '10 mL/kg IV/IO Rapid Bolus (Nov 2025 Δ)',
    tag: "Support ['25 Δ]",
    tagTone: 'sky',
    role: 'Immediate Shock Resus',
    target: 'Fever + Clinical Shock (§1.5.16)',
    note: 'Updated from 20 mL/kg → 10 mL/kg to align with NICE NG254 Sepsis. Reassess perfusion, HR, CRT, lung crackles & liver edge after each bolus.',
  },
  {
    name: 'Supplemental Oxygen',
    examples: 'High-Flow / Titrated Paediatric O₂',
    tag: 'Support',
    tagTone: 'sky',
    role: 'Hypoxia / Shock Support',
    target: 'SpO₂ <92% or Signs of Shock (§1.5.21)',
    note: 'Also consider O₂ if clinically indicated even when SpO₂ ≥92% (especially in children with dark skin where pulse oximetry may overestimate).',
  },
  {
    name: 'Paracetamol (Oral)',
    examples: 'BNFC Weight/Age Dosing (q4–6h, max 4/24h)',
    tag: 'Symptomatic',
    tagTone: 'emerald',
    role: 'Distress Relief Only (§1.6)',
    target: 'Child Appearing Distressed',
    note: 'Do NOT use solely to reduce temperature or prevent febrile seizures. Do NOT use 1–2h temp drop to exclude serious bacterial infection.',
  },
  {
    name: 'Ibuprofen (Oral)',
    examples: 'BNFC Dosing (≥3 mo & ≥5 kg; q6–8h)',
    tag: 'Symptomatic',
    tagTone: 'emerald',
    role: 'Distress Relief Alt (§1.6)',
    target: 'Distressed Child (Not Dehydrated)',
    note: 'Do NOT give simultaneously with paracetamol. Switch/alternate ONLY if distress persists/recurs. Avoid in dehydration, chickenpox (varicella), or age <3m.',
  },
];

interface KawasakiRow {
  domain: string;
  highlight?: boolean;
  detail: string;
}

const KAWASAKI_ROWS: KawasakiRow[] = [
  {
    domain: 'Core Trigger',
    highlight: true,
    detail: 'Fever lasting ≥5 days (amended from >5d) — features may evolve sequentially rather than all appearing at once.',
  },
  {
    domain: '1. Eyes',
    detail: 'Bilateral conjunctival injection without exudate.',
  },
  {
    domain: '2. Oral / Lips',
    detail: 'Erythema & cracking of lips, strawberry tongue, or erythematous oral/pharyngeal mucosa.',
  },
  {
    domain: '3. Extremities',
    detail: 'Oedema and erythema of hands and feet (later periungual desquamation).',
  },
  {
    domain: '4. Skin & Nodes',
    detail: 'Polymorphous rash · Cervical lymphadenopathy (often unilateral >1.5 cm).',
  },
];

interface HomeCareRow {
  domain: string;
  recommend: string;
  avoid: string;
  avoidTone: ClinicalTone;
  standard: string;
}

const HOME_CARE_ROWS: HomeCareRow[] = [
  {
    domain: 'Thermometry (§1.1)',
    recommend: 'Axilla / Ear',
    avoid: 'Oral / Rectal / Strip',
    avoidTone: 'red',
    standard: '<4 wks: electronic axilla only. 4 wks–5 yrs: electronic axilla, chemical dot axilla, or IR tympanic. Treat parental report of fever as valid.',
  },
  {
    domain: 'Cooling & Dressing (§1.6)',
    recommend: 'Comfortable',
    avoid: 'Tepid Sponge',
    avoidTone: 'red',
    standard: 'Do NOT use tepid sponging (causes shivering/discomfort). Do NOT underdress or over-wrap febrile children.',
  },
  {
    domain: 'Antipyretic Use (§1.6)',
    recommend: 'Distress Only',
    avoid: 'Dual / Seizures',
    avoidTone: 'red',
    standard: 'Use paracetamol OR ibuprofen for distress only — never solely to lower temp, never simultaneously, and never to prevent febrile convulsions.',
  },
  {
    domain: 'Hydration & Night Check (§1.7)',
    recommend: 'Regular Fluids',
    avoid: 'Nursery / School',
    avoidTone: 'slate',
    standard: 'Encourage regular fluids/breastfeeding; watch for dehydration (sunken fontanelle/eyes, dry mouth, absent tears); check during night; keep off nursery/school.',
  },
  {
    domain: 'Parent Return Triggers (§1.7.3)',
    recommend: 'Written Info',
    avoid: 'Fever ≥5d / Rash',
    avoidTone: 'amber',
    standard: 'Seek help if: fit/seizure, non-blanching rash (explain glass test), parent feels child is less well, fever ≥5 days, or dehydration.',
  },
];

export function NiceNg143Page() {
  // Tool 1A state
  const [tlAge, setTlAge] = useState<TlAgeId>('12_24m');
  const [tlTemp, setTlTemp] = useState<number>(38.2);
  const [tlHr, setTlHr] = useState<number>(128);
  const [tlRr, setTlRr] = useState<number>(30);
  const [tlFlags, setTlFlags] = useState<Record<string, boolean>>({});

  // Tool 1B state
  const [spAge, setSpAge] = useState<SpAgeId>('1_3m');
  const [spTier, setSpTier] = useState<SpTierId>('green');
  const [spWbc, setSpWbc] = useState<number>(10);
  const [spMods, setSpMods] = useState<Record<string, boolean>>({
    shock: false,
    hsv: false,
    temp39: false,
    resp: false,
  });

  const tlResult = useMemo(() => {
    const curAge = TL_AGES.find((a) => a.value === tlAge) ?? TL_AGES[3];
    const redReasons: string[] = [];
    const amberReasons: string[] = [];

    if (tlAge === 'lt3m' && tlTemp >= 38.0) {
      redReasons.push(`Age <3m with Temp ${tlTemp.toFixed(1)}°C (≥38°C)`);
    }
    if (tlAge === '3_6m' && tlTemp >= 39.0) {
      amberReasons.push(`Age 3–6m with Temp ${tlTemp.toFixed(1)}°C (≥39°C)`);
    }
    if (tlRr > 60) {
      redReasons.push(`RR ${tlRr}/min (>60/min)`);
    } else if (curAge.rrAmber && tlRr > curAge.rrAmber) {
      amberReasons.push(`Tachypnoea RR ${tlRr}/min (>${curAge.rrAmber} for ${curAge.label})`);
    }
    if (tlHr > curAge.hrCut) {
      amberReasons.push(`Tachycardia HR ${tlHr} bpm (>${curAge.hrCut} for ${curAge.label})`);
    }

    TL_FLAGS.forEach((f) => {
      if (tlFlags[f.id]) {
        if (f.tier === 'red') redReasons.push(f.label);
        else amberReasons.push(f.label);
      }
    });

    let tone: 'emerald' | 'amber' | 'red' = 'emerald';
    let tier = 'GREEN — LOW RISK';
    let action =
      'Care at home with NG143 written/verbal advice (fluids, distress-only antipyretics, overnight checks, rash/fit/≥5d return triggers). Test urine if unexplained fever (NG224).';

    if (redReasons.length > 0) {
      tone = 'red';
      tier = 'RED — HIGH RISK';
      action = tlFlags.rash_red
        ? 'EMERGENCY: Immediate 999 transfer + immediate parenteral benzylpenicillin or 3rd-gen cephalosporin if meningococcal suspected. Cross-check NG254 Sepsis.'
        : 'URGENT PAEDIATRIC REFERRAL: Immediate 999 if ABC/life-threatening; otherwise urgent face-to-face review ≤2 hours & same-day paediatric specialist assessment.';
    } else if (amberReasons.length > 0) {
      tone = 'amber';
      tier = 'AMBER — INTERMEDIATE';
      action = tlFlags.fev5_amb
        ? 'ASSESS FOR KAWASAKI DISEASE (fever ≥5d; especially high coronary risk if <1y) → refer to paediatric specialist. Otherwise face-to-face review + structured Safety Net or referral.'
        : 'Face-to-face clinical assessment required. If no clear diagnosis: refer to paediatric specialist OR discharge with structured NG143 Safety Net (4-part warning/access plan). Do not give oral abx without focus.';
    }

    const trigStr =
      [...redReasons.map((r) => `[RED] ${r}`), ...amberReasons.map((a) => `[AMB] ${a}`)].join('; ') ||
      'No Red or Amber features triggered';

    return {
      tone,
      tier,
      redCount: redReasons.length,
      amberCount: amberReasons.length,
      trigStr,
      action,
      copyText: `NICE NG143 Triage (${curAge.label}, T ${tlTemp.toFixed(1)}°C, HR ${tlHr}, RR ${tlRr}): ${tier}. Triggers: ${trigStr}. Plan: ${action}`,
    };
  }, [tlAge, tlTemp, tlHr, tlRr, tlFlags]);

  const spResult = useMemo(() => {
    const isUnder3m = spAge === 'lt1m' || spAge === '1_3m';
    const abnWbc1_3m = spWbc < 5 || spWbc > 15;
    const needUnder3mLpAbx =
      spAge === 'lt1m' || (spAge === '1_3m' && (spTier === 'red' || abnWbc1_3m || spMods.shock));

    let tone: 'emerald' | 'amber' | 'red' = 'emerald';
    let badge = '';
    const tests: string[] = [];
    let lpText = '';
    const ivText: string[] = [];

    if (isUnder3m) {
      tests.push('FBC, CRP, Blood culture, Urine test (NG224)');
      if (spMods.resp) tests.push('CXR (resp signs) / Stool culture (if diarrhoea)');
      if (needUnder3mLpAbx) {
        tone = 'red';
        badge = spAge === 'lt1m' ? '<1 MO — FULL SEPSIS & LP' : '1–3 MO — HIGH RISK / WBC GATE';
        lpText = 'Perform Lumbar Puncture (before antibiotics, unless contraindicated).';
        ivText.push('Start IV Cefotaxime + Amoxicillin/Ampicillin (Listeria cover)');
      } else {
        tone = 'amber';
        badge = '1–3 MO — WELL & NORMAL WBC';
        lpText =
          'LP & empiric antibiotics not mandatory if well-appearing, WBC 5–15, & normal urine — admit/observe closely with low threshold to escalate.';
        ivText.push(
          'Observe in hospital; start IV Cefotaxime + Amoxicillin/Ampicillin immediately if any deterioration'
        );
      }
    } else if (spTier === 'red' || spMods.shock) {
      tone = 'red';
      badge = '≥3 MO — RED WORK-UP';
      tests.push('FBC, Blood culture, CRP, Urine test');
      tests.push('Consider CXR (any temp/WBC), U&Es & Blood gas');
      lpText = 'Consider Lumbar Puncture (if not contraindicated).';
      ivText.push(
        'Give immediate IV 3rd-gen cephalosporin (ceftriaxone/cefotaxime) if shocked, unarousable, or meningococcal signs'
      );
    } else if (spTier === 'amber') {
      tone = 'amber';
      badge = '≥3 MO — AMBER WORK-UP';
      tests.push('Urine test, FBC, CRP, Blood culture');
      if ((spMods.temp39 && spWbc > 20) || spMods.resp) {
        tests.push('CXR indicated (Temp >39°C & WBC >20, or resp signs)');
      }
      lpText =
        spAge === '3_12m'
          ? 'Consider Lumbar Puncture (child <1 year with Amber features).'
          : 'LP only if clinically indicated.';
      ivText.push('Observe & reassess in 1–2h; start IV abx if clinical deterioration or positive focus');
    } else {
      tone = 'emerald';
      badge = '≥3 MO — GREEN (REFERRED)';
      tests.push('Urine test for UTI + clinical pneumonia check');
      tests.push('Do NOT routinely perform blood tests or CXR');
      lpText = 'LP not indicated.';
      ivText.push('No routine antibiotics without focus; discharge with home care & safety net');
    }

    if (spMods.shock) {
      ivText.push("SHOCK: Immediate 10 mL/kg IV 0.9% NaCl bolus (Nov 2025 Δ) + O₂ if SpO₂ <92%/shock");
    }
    if (spMods.hsv) {
      ivText.push('HSV ENCEPHALITIS: Consider empiric IV Aciclovir');
    }

    const ageLbl = (SP_AGES.find((a) => a.value === spAge) ?? SP_AGES[0]).label;
    return {
      tone,
      badge,
      tests,
      lpText,
      ivText,
      copyText: `NICE NG143 Specialist Plan (${ageLbl}, ${spTier.toUpperCase()}, WBC ${spWbc}): ${badge}. Tests: ${tests.join('; ')}. LP: ${lpText} Rx: ${ivText.join('; ')}.`,
    };
  }, [spAge, spTier, spWbc, spMods]);

  return (
    <div className="space-y-5 sm:space-y-8">
      {/* SECTION 1: TOPIC OVERVIEW */}
      <TopicOverview
        id="overview"
        sourceLine="NICE Guideline NG143 · Published Nov 2019 · Reviewed Apr / Amended Nov 2025"
        title="Fever in Under 5s: Assessment & Initial Management — Clinical Reference"
        audienceTag="Age <5 Years · Traffic Light + Sepsis"
        tableHeading="Standard Rule"
        parameters={[
          { label: 'Age <3 mo Cutoff', value: '≥38°C = RED', sublabel: 'Automatic high risk', tone: 'red' },
          { label: 'Age 3–6 mo Cutoff', value: '≥39°C = AMBER', sublabel: 'At least intermediate', tone: 'amber' },
          { label: "Kawasaki Gate ('19 Δ)", value: 'Fever ≥5 days', tone: 'ink' },
          { label: 'Red F2F Target', value: 'Within 2 hours', tone: 'red' },
          { label: "Shock Bolus ('25 Δ)", value: '10 mL/kg NaCl', tone: 'emerald' },
          { label: 'Antipyretic Rule', value: 'Distress only', sublabel: 'No dual / no seizure', tone: 'slate' },
        ]}
        bottomLine={[
          {
            tag: '[RULE 1]',
            tone: 'red',
            content: (
              <>
                <strong>Highest Colour Governs:</strong> A single <strong>Red</strong> feature places the child in High Risk; a single <strong>Amber</strong> feature places them in at least Intermediate Risk. Always assess ABC/life-threatening signs and <strong>sepsis (NG254)</strong> first.
              </>
            ),
          },
          {
            tag: '[1.5 <3m]',
            tone: 'amber',
            content: (
              <>
                <strong>Febrile Infants &lt;3 Months:</strong> ALL get FBC, CRP, blood culture &amp; urine test. Perform <strong>LP + IV Cefotaxime + Amoxicillin/Ampicillin</strong> (Listeria cover) for ALL <strong>&lt;1m</strong>, any unwell <strong>1–3m</strong>, or 1–3m with <strong>WBC &lt;5 or &gt;15 ×10⁹/L</strong>.
              </>
            ),
          },
          {
            tag: '[25 Δ]',
            tone: 'emerald',
            content: (
              <>
                <strong>10 mL/kg Shock Bolus &amp; Antipyretic Trap:</strong> Nov 2025 aligned shock fluid bolus to <strong>10 mL/kg</strong> 0.9% NaCl. Never use fever fall after paracetamol/ibuprofen to rule out serious illness, and never give antipyretics to prevent febrile seizures.
              </>
            ),
          },
          {
            tag: '[1.2.25]',
            tone: 'sky',
            content: (
              <>
                <strong>Kawasaki ≥5 Days &amp; Axillary Route:</strong> Assess any fever <strong>≥5 days</strong> for Kawasaki disease (infants &lt;1y often have incomplete signs but highest coronary risk). Use <strong>electronic axillary thermometer</strong> in &lt;4 weeks.
              </>
            ),
          },
        ]}
      />

      {/* SECTION 2: TRAFFIC LIGHT & VITAL SIGN CUTOFFS */}
      <SectionCard
        id="traffic-light"
        tag="Fig 1"
        title="NICE Traffic Light System & Age-Stratified Vital Cutoffs"
        subtitle="(§1.2 · Table 2)"
        headerRight={
          <span className="text-[10.5px] sm:text-[11px] font-mono text-slate-500">
            Measure Temp, HR, RR &amp; CRT in Every Child
          </span>
        }
      >
        <div className="space-y-5">
          {/* Visual Vital Sign Threshold Bars */}
          <div className="space-y-4">
            <SpectrumBar
              label="Tachypnoea (RR)"
              sublabel="breaths / min (APLS)"
              mobileBadge=">60 = RED (All)"
              mobileBadgeTone="red"
              segments={[
                { label: '≤40 (>12m) / ≤50 (6–12m)', widthPct: 34, tone: 'emerald' },
                { label: 'AMBER: >40 (>12m) · >50 (6–12m)', widthPct: 34, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: 'RED: >60/min (Any Age)', widthPct: 32, tone: 'red', borderLeft: 'white' },
              ]}
              ticks={[
                { label: 'Normal', align: 'left' },
                { label: '>40 / >50', leftPct: 34, tone: 'amber', bold: true },
                { label: '>60 /min', leftPct: 68, tone: 'red', bold: true },
                { label: 'Grunting / Indrawing = RED', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="Tachycardia (HR)"
              sublabel="beats / min → AMBER"
              segments={[
                { label: 'Within Age Limit', widthPct: 28, tone: 'emerald' },
                { label: '2–5y: >140', widthPct: 24, tone: 'amber' },
                { label: '12–24m: >150', widthPct: 24, tone: 'orange' },
                { label: '<12m: >160', widthPct: 24, tone: 'red' },
              ]}
              ticks={[
                { label: 'Green', align: 'left' },
                { label: '>140', leftPct: 28 },
                { label: '>150', leftPct: 52 },
                { label: '>160', leftPct: 76 },
                { label: 'Check NG254 Sepsis HR', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="Age–Temp Fever Gate"
              sublabel="Height ≠ severity if >6m"
              segments={[
                { label: '<3 mo + ≥38°C: RED*', widthPct: 30, tone: 'red' },
                { label: '3–6 mo + ≥39°C: AMBER', widthPct: 32, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '>6 mo: Temp height alone NOT risk', widthPct: 38, tone: 'slate' },
              ]}
              ticks={[
                { label: 'Birth', align: 'left' },
                { label: '3 months', leftPct: 30, tone: 'red', bold: true },
                { label: '6 months', leftPct: 62, tone: 'amber', bold: true },
                { label: '5 years', align: 'right' },
              ]}
            />
          </div>

          {/* Mobile-First Flattened 5-Domain Traffic Light Cards */}
          <div className="md:hidden print:hidden pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            {TRAFFIC_DOMAINS.map((row) => (
              <div
                key={row.domain}
                className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden text-[11px]"
              >
                <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-baseline justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">{row.domain}</span>
                  {row.sublabel && (
                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                      {row.sublabel}
                    </span>
                  )}
                </div>
                <div className="divide-y divide-slate-200 dark:divide-slate-700">
                  <div className="px-3 py-2 bg-red-50/40 dark:bg-red-950/20">
                    <div className="font-mono text-[9.5px] font-bold uppercase text-red-700 dark:text-red-400 mb-0.5">
                      Red — High Risk
                    </div>
                    <ul className="space-y-0.5 text-red-950 dark:text-red-200 font-medium leading-snug">
                      {row.red.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="px-3 py-2 bg-amber-50/35 dark:bg-amber-950/15">
                    <div className="font-mono text-[9.5px] font-bold uppercase text-amber-800 dark:text-amber-300 mb-0.5">
                      Amber — Intermediate
                    </div>
                    <ul className="space-y-0.5 text-slate-700 dark:text-slate-300 leading-snug">
                      {row.amber.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="px-3 py-2 bg-emerald-50/30 dark:bg-emerald-950/15">
                    <div className="font-mono text-[9.5px] font-bold uppercase text-emerald-800 dark:text-emerald-300 mb-0.5">
                      Green — Low Risk
                    </div>
                    <ul className="space-y-0.5 text-slate-700 dark:text-slate-300 leading-snug">
                      {row.green.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop 5-Domain Traffic Light Table */}
          <div className="hidden md:block print:block pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xs">
              <table className="w-full text-[11px] text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="font-mono text-[10px] uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
                    <th className="py-2 px-3 bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 w-28">Domain</th>
                    <th className="py-2 px-3 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 border-l border-slate-200 dark:border-slate-700 w-[26%]">Green — Low Risk</th>
                    <th className="py-2 px-3 bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-l border-slate-200 dark:border-slate-700 w-[32%]">Amber — Intermediate Risk</th>
                    <th className="py-2 px-3 bg-red-50 dark:bg-red-950/60 text-red-900 dark:text-red-300 border-l border-slate-200 dark:border-slate-700">Red — High Risk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700 align-top">
                  {TRAFFIC_DOMAINS.map((row) => (
                    <tr key={row.domain}>
                      <td className="py-2 px-3 font-semibold bg-slate-50/70 dark:bg-slate-800/40 text-slate-900 dark:text-white">
                        {row.domain}
                        {row.sublabel && (
                          <div className="font-normal text-[9.5px] text-slate-500">{row.sublabel}</div>
                        )}
                      </td>
                      <td className="py-2 px-3 border-l border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 leading-snug">
                        {row.green.map((g) => (
                          <div key={g}>• {g}</div>
                        ))}
                      </td>
                      <td className="py-2 px-3 border-l border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 leading-snug">
                        {row.amber.map((a) => (
                          <div key={a}>• {a}</div>
                        ))}
                      </td>
                      <td className="py-2 px-3 border-l border-slate-200 dark:border-slate-700 bg-red-50/30 dark:bg-red-950/15 font-medium text-red-950 dark:text-red-200 leading-snug">
                        {row.red.map((r) => (
                          <div key={r}>• {r}</div>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
            <strong>*Notes:</strong> Some vaccinations induce fever in infants &lt;3m — assess clinically with specialist guidance. Take individual learning disabilities into account when scoring activity/social cues. <strong>Pulse oximetry caution:</strong> Overestimation of SpO₂ has been reported in children with dark skin tones; interpret alongside clinical signs.
          </p>
        </div>
      </SectionCard>

      {/* SECTION 3: INTERACTIVE CLINICAL TOOLS */}
      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-4">
        {/* Tool 1A */}
        <ToolCard
          tag="Tool 1A"
          title="Traffic Light & Vital Sign Triage"
          subtitle="(§1.2–1.4)"
          onReset={() => {
            setTlAge('12_24m');
            setTlTemp(38.2);
            setTlHr(128);
            setTlRr(30);
            setTlFlags({});
          }}
          output={
            <ToolOutputBox
              tone={tlResult.tone}
              eyebrow={`${tlResult.redCount} Red · ${tlResult.amberCount} Amber`}
              title={tlResult.tier}
              copyText={tlResult.copyText}
            >
              <div className="font-mono text-[10px] opacity-90">{tlResult.trigStr}</div>
              <p className="text-slate-800 dark:text-slate-100">{tlResult.action}</p>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="1. Child Age Band"
            options={TL_AGES.map((a) => ({ value: a.value, label: a.label }))}
            value={tlAge}
            onChange={setTlAge}
            cols={5}
            activeTone="ink"
          />

          <div className="grid sm:grid-cols-3 gap-2">
            <RangeStepper
              label="Temp (°C)"
              value={tlTemp}
              displayValue={tlTemp.toFixed(1)}
              min={36.0}
              max={41.5}
              step={0.1}
              onChange={setTlTemp}
              compact
            />
            <RangeStepper
              label="HR (bpm)"
              value={tlHr}
              min={80}
              max={210}
              step={2}
              onChange={setTlHr}
              compact
            />
            <RangeStepper
              label="RR (/min)"
              value={tlRr}
              min={16}
              max={80}
              step={1}
              onChange={setTlRr}
              compact
            />
          </div>

          <div>
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              2. Select Any Present Red or Amber Clinical Features
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {TL_FLAGS.map((f) => (
                <FlagToggle
                  key={f.id}
                  label={f.label}
                  tone={f.tier}
                  active={!!tlFlags[f.id]}
                  onToggle={() => setTlFlags((prev) => ({ ...prev, [f.id]: !prev[f.id] }))}
                />
              ))}
            </div>
          </div>
        </ToolCard>

        {/* Tool 1B */}
        <ToolCard
          tag="Tool 1B"
          tagTone="red"
          title="Specialist Work-Up, LP & IV Rx Planner"
          subtitle="(§1.5)"
          onReset={() => {
            setSpAge('1_3m');
            setSpTier('green');
            setSpWbc(10);
            setSpMods({ shock: false, hsv: false, temp39: false, resp: false });
          }}
          output={
            <ToolOutputBox
              tone={spResult.tone}
              eyebrow={`WBC ${spWbc} ×10⁹/L · §1.5 Pathway`}
              title={spResult.badge}
              copyText={spResult.copyText}
            >
              <div>
                <strong>Tests:</strong> {spResult.tests.join(' · ')}
              </div>
              <div>
                <strong>LP:</strong> {spResult.lpText}
              </div>
              <div>
                <strong>Rx:</strong> {spResult.ivText.join(' · ')}
              </div>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="1. Age Category (Fever Without Apparent Source)"
            options={SP_AGES}
            value={spAge}
            onChange={setSpAge}
            cols={4}
            activeTone="ink"
          />

          <SegmentedControl
            label="2. Clinical Appearance / Traffic Light Tier"
            options={SP_TIERS}
            value={spTier}
            onChange={setSpTier}
            cols={3}
            activeTone={spTier === 'red' ? 'red' : spTier === 'amber' ? 'amber' : 'emerald'}
          />

          <RangeStepper
            label="3. White Blood Cell Count (×10⁹/L)"
            hint="1–3m LP/IV gate: <5 or >15 · Amber CXR: >20 (+ >39°C)"
            value={spWbc}
            min={1}
            max={30}
            step={1}
            onChange={setSpWbc}
            marks={['1', '5', '15', '20', '30']}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {SP_MODS.map((m) => (
              <FlagToggle
                key={m.id}
                label={m.label}
                tone="red"
                active={!!spMods[m.id]}
                onToggle={() => setSpMods((prev) => ({ ...prev, [m.id]: !prev[m.id] }))}
              />
            ))}
          </div>
        </ToolCard>
      </section>

      {/* SECTION 4: REMOTE & NON-PAEDIATRIC ALGORITHM */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="Remote & Non-Paediatric Management Algorithm"
        subtitle="(§1.3–1.4)"
        rootEyebrow="Universal Initial Assessment (§1.2)"
        rootTitle="Check ABC & Consciousness First · Record Temp, HR, RR & CRT · Search for Focus & Specific Illnesses · Apply Traffic Light"
        urgentCallout={
          <>
            <strong>Suspected Meningococcal?</strong> → Give IM/IV Benzylpenicillin or 3rd-gen ceph immediately
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'emerg', label: 'Life-Threatening' },
          { id: 'red', label: 'Red Tier' },
          { id: 'amber', label: 'Amber Tier' },
          { id: 'green', label: 'Green Tier' },
        ]}
        branches={[
          {
            id: 'emerg',
            stepTag: '1 · Life-Threatening',
            title: 'Immediate 999 Emergency',
            tone: 'red',
            body: (
              <ul className="space-y-1">
                <li>• Airway, breathing, or circulation compromise</li>
                <li>• Decreased consciousness / unarousable</li>
                <li>• Immediate ambulance transfer + resus</li>
              </ul>
            ),
            footer: <span className="font-mono text-[10px] text-red-800 dark:text-red-300">Cross-refer NG254 Sepsis</span>,
          },
          {
            id: 'red',
            stepTag: '2 · Any Red Feature',
            title: 'Urgent Paed Specialist',
            tone: 'orange',
            body: (
              <ul className="space-y-1">
                <li>
                  • <strong>Remote:</strong> Urgent face-to-face review <strong>within 2 hours</strong>
                </li>
                <li>
                  • <strong>Non-paed:</strong> Urgent same-day referral to paediatric team
                </li>
                <li>• Do NOT delay transfer for tests</li>
              </ul>
            ),
            footer: <span className="font-mono text-[10px] text-red-700 dark:text-red-400">Includes all &lt;3m w/ ≥38°C</span>,
          },
          {
            id: 'amber',
            stepTag: '3 · Any Amber (No Red)',
            title: 'Safety Net OR Refer',
            tone: 'amber',
            body: (
              <ul className="space-y-1">
                <li>
                  • <strong>Remote:</strong> Arrange face-to-face clinical assessment
                </li>
                <li>
                  • <strong>Non-paed (no dx):</strong> Refer to paediatrics OR provide structured <strong>Safety Net</strong>
                </li>
                <li>• Test urine if UTI suspected (NG224); no routine community CXR</li>
              </ul>
            ),
            footer: <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">Never oral abx if no focus</span>,
          },
          {
            id: 'green',
            stepTag: '4 · Green Features Only',
            title: 'Home Care + Advice',
            tone: 'emerald',
            body: (
              <ul className="space-y-1">
                <li>• Manage at home with clear written/verbal advice (§1.7)</li>
                <li>• Consider UTI urine test if unexplained fever</li>
                <li>• Give explicit return triggers (rash, fit, dehydration, fever ≥5d)</li>
              </ul>
            ),
            footer: <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">No routine bloods or CXR</span>,
          },
        ]}
        bottomContent={
          <div className="space-y-2 max-w-3xl mx-auto">
            <div className="border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 rounded-xs px-4 py-2.5 text-[11.5px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-ink-700 dark:text-sky-400 mr-1.5">
                4 Elements of a Valid Safety Net (§1.4.4)
              </span>
              Provide ≥1 of: <strong>(1)</strong> Written/verbal warning symptoms &amp; how to access care; <strong>(2)</strong> Arranged follow-up at a specific time/place; <strong>(3)</strong> Liaising with other HCPs (e.g. out-of-hours) to guarantee direct access if deteriorating; <strong>(4)</strong> Clear instruction on when to call 999.
            </div>
            <div className="border border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/25 rounded-xs px-4 py-2 text-[11px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300 mr-1.5">
                Key Non-Paediatric Prohibitions (§1.4.6–1.4.9)
              </span>
              <strong>Do NOT</strong> prescribe oral antibiotics for fever without an apparent source · <strong>Do NOT</strong> order routine CXR for community pneumonia not needing admission · <strong>Do NOT</strong> rely on antipyretic temperature response at 1–2h to rule out serious illness.
            </div>
          </div>
        }
      />

      {/* SECTION 5: PHARMACOLOGY & RESUSCITATION MATRIX */}
      <SectionCard
        id="pharmacology"
        tag="Fig 3"
        title="Empiric Parenteral Therapy, Resuscitation & Antipyretic Matrix"
        subtitle="(§1.5–1.6)"
        headerRight={
          <div className="flex flex-wrap items-center gap-2.5 text-[10.5px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-red-600 rounded-xs" />
              Emergency IV
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-sky-600 rounded-xs" />
              Support
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs" />
              Symptomatic
            </span>
          </div>
        }
        bodyClassName=""
      >
        {/* Mobile-First Stacked Cards */}
        <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-800">
          {DRUG_DATA.map((item) => (
            <div key={item.name} className="px-4 py-3 space-y-1.5 text-xs num">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white leading-tight">
                    {item.name}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    {item.examples}
                  </div>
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
              <p className="text-[10.5px] text-slate-600 dark:text-slate-300 leading-snug">
                {item.note}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop Matrix Table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse num min-w-[760px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-4 font-semibold w-52">Agent / Intervention</th>
                <th className="py-2.5 px-3 font-semibold w-40">NG143 Role</th>
                <th className="py-2.5 px-3 font-semibold w-44">Key Gate / Target</th>
                <th className="py-2.5 px-3 font-semibold">Clinical Pearls &amp; Safety Rules</th>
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
                      {item.examples}
                    </div>
                    <div className="mt-1">
                      <EvidencePill label={item.tag} tone={item.tagTone} />
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200 align-top">
                    {item.role}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[10.5px] text-ink-800 dark:text-sky-300 align-top">
                    {item.target}
                  </td>
                  <td className="py-2.5 px-3 text-[11px] text-slate-600 dark:text-slate-300 leading-snug align-top">
                    {item.note}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Stewardship Footer */}
        <div className="px-4 sm:px-5 py-3 bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 grid sm:grid-cols-2 gap-3 text-[11px] num">
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900">
            <div className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">
              Antipyretic Stewardship (§1.6)
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              Treat <strong>distress</strong>, NOT the thermometer reading. <strong>Do NOT</strong> give paracetamol and ibuprofen simultaneously. Only switch/alternate if distress persists or recurs before the next dose. Avoid ibuprofen in dehydration/varicella/age &lt;3m.
            </p>
          </div>
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900">
            <div className="font-mono text-[10px] font-bold uppercase text-red-800 dark:text-red-300">
              Mandatory Listeria &amp; Sepsis Check (§1.5 / NG254)
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              Always add <strong>amoxicillin or ampicillin</strong> to a 3rd-gen cephalosporin in febrile infants <strong>&lt;3 months</strong> to cover <em>Listeria monocytogenes</em>. Check local neonatal/paediatric antimicrobial policy &amp; BNFC dosing.
            </p>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 6: SPECIFIC SERIOUS ILLNESSES & KAWASAKI DISEASE */}
      <section id="specific-illnesses" className="scroll-mt-16 grid lg:grid-cols-2 gap-4">
        <SectionCard
          tag="Fig 4A"
          title="Specific Serious Illnesses"
          subtitle="(§1.2 · Table 3)"
          headerRight={
            <span className="font-mono text-[10.5px] font-bold text-red-700 dark:text-red-400">
              Always Seek Focus
            </span>
          }
        >
          <div className="space-y-2.5 text-xs">
            <div className="p-2.5 rounded-xs border border-red-200 dark:border-red-900 bg-red-50/40 dark:bg-red-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-red-700 dark:text-red-400 mt-0.5 shrink-0">01</span>
              <div>
                <strong className="text-slate-900 dark:text-white">Meningococcal Disease / Meningitis (NG240):</strong> Non-blanching rash — especially if <strong>ill-looking</strong>, lesions <strong>&gt;2 mm (purpura)</strong>, <strong>CRT ≥3s</strong>, or <strong>neck stiffness</strong>. Meningitis: neck stiffness, bulging fontanelle, ↓GCS, convulsive status epilepticus.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-red-200 dark:border-red-900 bg-red-50/30 dark:bg-red-950/20 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-red-700 dark:text-red-400 mt-0.5 shrink-0">02</span>
              <div>
                <strong className="text-slate-900 dark:text-white">Herpes Simplex Encephalitis:</strong> Consider in any febrile child with <strong>focal neurological signs</strong>, <strong>focal seizures</strong>, or <strong>decreased level of consciousness</strong> → start empiric <strong>IV aciclovir</strong>.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-sky-800 dark:text-sky-300 mt-0.5 shrink-0">03</span>
              <div>
                <strong className="text-slate-900 dark:text-white">Pneumonia:</strong> Tachypnoea (<strong>&gt;60</strong> 0–5m; <strong>&gt;50</strong> 6–12m; <strong>&gt;40</strong> &gt;12m), crackles, nasal flaring, chest indrawing, cyanosis, or <strong>SpO₂ ≤95%</strong> in air.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 mt-0.5 shrink-0">04</span>
              <div>
                <strong className="text-slate-900 dark:text-white">UTI (NG224) &amp; Septic Arthritis / Osteomyelitis:</strong> Test urine in unexplained fever (vomiting, poor feeding, lethargy, abdominal pain, dysuria). Consider bone/joint infection if <strong>limb/joint swelling</strong>, <strong>non-weight bearing</strong>, or not using an extremity.
              </div>
            </div>
            <div className="px-3 py-2 rounded-xs bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-[10.5px] text-amber-900 dark:text-amber-200">
              <strong>Imported Infections (§1.2.28):</strong> Always ask about <strong>recent travel abroad</strong> — consider malaria, typhoid, dengue, and viral haemorrhagic fevers according to travel itinerary.
            </div>
          </div>
        </SectionCard>

        <SectionCard
          tag="Fig 4B"
          tagTone="amber"
          title="Kawasaki Disease Assessment"
          subtitle="(§1.2.25–27 · '19 Δ)"
          headerRight={
            <span className="font-mono text-[10.5px] font-bold text-amber-800 dark:text-amber-300">
              Fever ≥5 Days
            </span>
          }
        >
          <div className="space-y-3 text-xs">
            {/* Mobile-First Kawasaki Cards */}
            <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-700 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
              {KAWASAKI_ROWS.map((r) => (
                <div
                  key={r.domain}
                  className={`px-3 py-2 ${
                    r.highlight
                      ? 'bg-amber-50/60 dark:bg-amber-950/25'
                      : 'bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="font-mono text-[10px] font-bold text-slate-900 dark:text-white">
                    {r.domain}
                  </div>
                  <div className="text-[11px] text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
                    {r.detail}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Kawasaki Table */}
            <div className="hidden md:block print:block overflow-x-auto">
              <table className="w-full table-fixed text-[10.5px] border-collapse text-left num">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 font-mono font-bold text-slate-700 dark:text-slate-200">
                    <th className="w-[116px] border border-slate-300 dark:border-slate-700 py-1.5 px-2">Feature Domain</th>
                    <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-2">NG143 Clinical Presentation</th>
                  </tr>
                </thead>
                <tbody>
                  {KAWASAKI_ROWS.map((r) => (
                    <tr key={r.domain}>
                      <td
                        className={`border border-slate-300 dark:border-slate-700 px-2 py-1.5 font-semibold text-slate-900 dark:text-white ${
                          r.highlight
                            ? 'bg-amber-50/60 dark:bg-amber-950/25 font-bold'
                            : 'bg-slate-50 dark:bg-slate-800/50'
                        }`}
                      >
                        {r.domain}
                      </td>
                      <td className="border border-slate-300 dark:border-slate-700 px-2 py-1.5 text-slate-700 dark:text-slate-300 leading-snug">
                        {r.detail}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-2.5 rounded-xs bg-red-50/70 dark:bg-red-950/35 border border-red-300 dark:border-red-800 text-[10.5px] text-red-950 dark:text-red-200 leading-snug">
              <strong>Infants &lt;1 Year Warning (§1.2.27):</strong> Children under 1 year frequently present with <strong>incomplete / fewer clinical features</strong> alongside fever, yet carry a <strong>higher risk of coronary artery aneurysms</strong>. Refer urgently to paediatrics for early echo &amp; IVIG.
            </div>
          </div>
        </SectionCard>
      </section>

      {/* SECTION 7: HOSPITAL SPECIALIST WORK-UP BY AGE */}
      <SectionCard
        id="specialist-workup"
        tag="Fig 5"
        tagTone="red"
        title="Paediatric Specialist Investigation & Initial Management Pathway"
        subtitle="(§1.5)"
        headerRight={
          <span className="font-mono text-[10.5px] font-bold text-amber-800 dark:text-amber-300">
            Fever Without Apparent Source
          </span>
        }
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'lt3m',
              badge: 'Infants <3 Months',
              subtitle: 'Always High Risk',
              title: 'Full Baseline Septic Screen',
              tone: 'red',
              criteria: (
                <>
                  <strong>All &lt;3m:</strong> FBC, CRP, Blood culture, Urine test (NG224). CXR <em>only</em> if resp signs; stool culture if diarrhoea.
                </>
              ),
              items: [
                <>
                  <strong>LP (before abx) + Parenteral Abx if:</strong> Age <strong>&lt;1 month</strong> (ALL), age <strong>1–3m</strong> appearing <strong>unwell</strong>, or age <strong>1–3m</strong> with <strong>WBC &lt;5 or &gt;15 ×10⁹/L</strong>.
                </>,
                <>
                  <strong>IV Regimen:</strong> 3rd-gen ceph (<strong>Cefotaxime</strong>) + <strong>Amoxicillin/Ampicillin</strong> (Listeria cover).
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-red-800 dark:text-red-300">
                  Well 1–3m w/ normal WBC: admit &amp; observe
                </span>
              ),
            },
            {
              id: 'ge3m-red',
              badge: '≥3 Months · Red Tier',
              subtitle: 'Full Septic Work-Up',
              title: 'Immediate Stabilisation & Screen',
              tone: 'amber',
              criteria: (
                <>
                  <strong>Mandatory:</strong> FBC, Blood culture, CRP, and Urine testing for UTI.
                </>
              ),
              items: [
                <>
                  <strong>Consider (clinically guided):</strong> <strong>LP</strong> (any age if not contraindicated), <strong>CXR</strong> irrespective of temp/WBC, serum electrolytes &amp; blood gas.
                </>,
                <>
                  <strong>Immediate IV Abx:</strong> Shocked, unarousable, or meningococcal signs (3rd-gen cephalosporin).
                </>,
                <>
                  <strong>IV Aciclovir:</strong> Focal neuro signs, focal seizures, or ↓GCS.
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">
                  Shock → 10 mL/kg 0.9% NaCl bolus (&apos;25 Δ)
                </span>
              ),
            },
            {
              id: 'ge3m-amb-grn',
              badge: '≥3m · Amber / Green',
              subtitle: 'Targeted Testing',
              title: 'Selective Work-Up & Observation',
              tone: 'emerald',
              criteria: (
                <>
                  <strong>Amber:</strong> Urine test, FBC, CRP, Blood culture. Consider <strong>LP if &lt;1 year</strong>.
                </>
              ),
              items: [
                <>
                  <strong>Amber CXR Rule:</strong> Perform CXR if <strong>temp &gt;39°C AND WBC &gt;20 ×10⁹/L</strong> (or resp signs).
                </>,
                <>
                  <strong>Green (Referred):</strong> Urine test for UTI + assess for pneumonia signs.
                </>,
                <>
                  <strong>Stewardship:</strong> Do <strong>NOT</strong> routinely do blood tests or CXR in Green-only children.
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">
                  Observe in hospital if no clear source
                </span>
              ),
            },
          ]}
          bundleTitle="Hospital Observation, Admission Factors & Reassessment Bundle (§1.5.13–1.5.15)"
          bundleItems={[
            <>
              <strong>Reassess at 1–2 Hours:</strong> Re-evaluate Amber/Red children after antipyretics to track clinical signs (never use temp drop alone to exclude SBI).
            </>,
            <>
              <strong>Admission Social Factors:</strong> Consider social/family circumstances, parental anxiety/instinct, repeat consultations, and travel distance/ability to return.
            </>,
            <>
              <strong>Clear Viral Focus:</strong> If an obvious non-serious source is identified, manage condition directly; avoid unnecessary broad septic screens in well &gt;3m children.
            </>,
            <>
              <strong>Discharge Safety Net:</strong> Give written red-flag checklist, direct open-access/re-review pathway, and confirm urine/blood culture follow-up responsibility.
            </>,
          ]}
        />
      </SectionCard>

      {/* SECTION 8: THERMOMETERS, COOLING & HOME CARE */}
      <SectionCard
        id="home-care"
        tag="Tbl 1"
        title="Temperature Measurement, Cooling & Home Care Advice"
        subtitle="(§1.1, 1.6, 1.7)"
        bodyClassName=""
      >
        {/* Mobile-First Cards */}
        <div className="md:hidden print:hidden divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {HOME_CARE_ROWS.map((r) => (
            <div key={r.domain} className="px-4 py-2.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-white">{r.domain}</span>
                <EvidencePill label={r.recommend} tone="emerald" />
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
                <span>Avoid:</span>
                <EvidencePill label={r.avoid} tone={r.avoidTone} />
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                {r.standard}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop Matrix Table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse min-w-[600px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2 px-4 font-semibold w-52">Care Domain</th>
                <th className="py-2 px-3 font-semibold text-center w-28">Recommended</th>
                <th className="py-2 px-3 font-semibold text-center w-32">Avoid / Trap</th>
                <th className="py-2 px-4 font-semibold">Actionable NICE NG143 Standard</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11.5px]">
              {HOME_CARE_ROWS.map((r) => (
                <tr key={r.domain}>
                  <td className="py-2 px-4 font-semibold text-slate-900 dark:text-white">
                    {r.domain}
                  </td>
                  <td className="py-2 px-3 text-center">
                    <EvidencePill label={r.recommend} tone="emerald" />
                  </td>
                  <td className="py-2 px-3 text-center">
                    <EvidencePill label={r.avoid} tone={r.avoidTone} />
                  </td>
                  <td className="py-2 px-4 text-slate-600 dark:text-slate-300 leading-snug">
                    {r.standard}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <CollapsiblePearls
            items={[
              {
                title: 'Post-Vaccination Fever in Infants <3 Months & MenB Prophylactic Paracetamol',
                badge: 'Vaccine Δ',
                tone: 'amber',
                content: (
                  <>
                    NG143 notes in rec 1.2.12 and Table 2 that <strong>routine vaccinations (especially MenB at 8 weeks)</strong> frequently cause transient fever in infants under 3 months. While UK Green Book guidance advises prophylactic paracetamol after MenB vaccination, <strong>any infant &lt;3 months with temperature ≥38°C still warrants careful clinical assessment</strong> — do not automatically assume vaccine fever if the infant is unwell, has persistent fever &gt;48h post-vaccine, or shows any other Amber/Red signs.
                  </>
                ),
              },
              {
                title: 'Skin Tone Caution: Pulse Oximetry & Assessing Pallor / Non-Blanching Rashes',
                badge: 'Safety Alert',
                tone: 'sky',
                content: (
                  <>
                    NICE highlights that <strong>pulse oximeters may overestimate SpO₂ in children with dark skin</strong> (requiring proper paediatric probe placement per NHS England Patient Safety Alerts). Similarly, in darker skin tones, inspect the <strong>palms, soles, conjunctivae, tongue, and oral mucosa</strong> carefully for pallor, cyanosis, or non-blanching petechiae/purpura, and always listen to parental reports of colour change.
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
        title="Emergency, Paediatric Specialist & Primary Care Referral Triage"
        subtitle="(§1.3–1.5)"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Immediate 999 / Resus',
            tone: 'red',
            items: [
              <>
                <strong>Life-Threatening Signs:</strong> Compromise of airway, breathing, or circulation; decreased consciousness or unarousable.
              </>,
              <>
                <strong>Meningococcal / Sepsis:</strong> Non-blanching purpuric rash (give immediate IM/IV benzylpenicillin or 3rd-gen ceph) or NG254 high-risk sepsis.
              </>,
              <>
                <strong>Neurological Emergency:</strong> Status epilepticus, focal seizures, focal neurological signs, bulging fontanelle, or neck stiffness.
              </>,
              <>
                <strong>Shock / Hypoxia:</strong> Pale/mottled/ashen/blue, weak pulse, grunting, severe indrawing, or SpO₂ &lt;92% (10 mL/kg 0.9% NaCl bolus if shocked).
              </>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'Urgent Paediatrics (<2h)',
            tone: 'amber',
            items: [
              <>
                <strong>Any Red Feature (Non-Life-Threatening):</strong> Face-to-face clinical assessment within <strong>2 hours</strong> &amp; urgent specialist paediatric referral.
              </>,
              <>
                <strong>Febrile Infants &lt;3 Months:</strong> Temperature ≥38°C requires paediatric specialist assessment &amp; baseline septic screen.
              </>,
              <>
                <strong>Suspected Kawasaki Disease:</strong> Fever <strong>≥5 days</strong> (especially &lt;1y) or limb/joint swelling / non-weight bearing (bone/joint infection).
              </>,
              <>
                <strong>Amber Without Diagnosis:</strong> Refer if unable to establish a safe structured safety net, repeat attendance, or marked parental concern.
              </>,
            ],
          },
          {
            priorityLabel: 'Priority 3',
            title: 'Primary Care / Home',
            tone: 'slate',
            items: [
              <>
                <strong>Green-only children</strong> (and selected Amber children with clear safety netting) may be cared for at home with written warning signs.
              </>,
              <>
                Provide fluid &amp; distress-only antipyretic advice, UTI urine sampling if indicated (NG224), and clear re-access instructions.
              </>,
            ],
          },
        ]}
        sourceNote={
          <>
            Source: <em>NICE Guideline NG143: Fever in under 5s: assessment and initial management</em> (Nov 2019; updated Nov 2021; surveillance confirmed Apr 2025; fluid/sepsis links amended Nov 2025). Cross-check NG254 (Sepsis), NG240 (Meningitis), NG224 (UTI) &amp; BNFC.
          </>
        }
      />
    </div>
  );
}
