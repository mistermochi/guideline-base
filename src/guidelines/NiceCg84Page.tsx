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

type FluidMode = 'ort' | 'iv_std' | 'iv_shk' | 'iv_hna';

const HY_SHOCK_FLAGS = [
  { id: 'sh_gcs', label: 'Decreased consciousness' },
  { id: 'sh_skin', label: 'Pale / mottled skin or cold hands/feet' },
  { id: 'sh_pulse', label: 'Weak pulses or prolonged CRT' },
  { id: 'sh_bp', label: 'Hypotension (decompensated)' },
] as const;

const HY_DEHY_FLAGS = [
  { id: 'rf_unwell', red: true, label: '⚑ Appears unwell / deteriorating' },
  { id: 'rf_resp', red: true, label: '⚑ Altered responsiveness (irritable/lethargic)' },
  { id: 'rf_eyes', red: true, label: '⚑ Sunken eyes' },
  { id: 'rf_hr_rr', red: true, label: '⚑ Tachycardia or Tachypnoea' },
  { id: 'rf_turgor', red: true, label: '⚑ Reduced skin turgor' },
  { id: 'de_minor', red: false, label: 'Dry mucosa / ↓ urine output only' },
] as const;

const HY_RISK_FLAGS = [
  { id: 'rk_age', type: 'risk' as const, label: 'Age <1y (<6m) or low birth wt' },
  { id: 'rk_losses', type: 'risk' as const, label: '>5 loose stools or >2 vomits / 24h' },
  { id: 'rk_feed', type: 'risk' as const, label: 'Stopped BF / poor fluids / malnourished' },
  { id: 'rk_hyper', type: 'hyper' as const, label: 'HyperNa⁺ neuro (jittery/hypertonia/fits)' },
];

const FLUID_MODES: Array<{ value: FluidMode; label: string; sublabel: string }> = [
  { value: 'ort', label: 'Oral / NG ORS (4h)', sublabel: '50 mL/kg + 4h maint' },
  { value: 'iv_std', label: 'IV Non-Shock (24h)', sublabel: '50 mL/kg + 24h maint' },
  { value: 'iv_shk', label: 'IV Post-Shock (24h)', sublabel: '10 bolus + 100 mL/kg' },
  { value: 'iv_hna', label: 'IV HyperNa⁺ (48h)', sublabel: 'Slow 48h (<0.5/h)' },
];

interface DehydrationRow {
  feature: string;
  normal: string;
  dehydrated: string;
  dehydratedRedFlag?: boolean;
  shock: string;
}

const DEHYDRATION_ROWS: DehydrationRow[] = [
  {
    feature: 'General / Remote',
    normal: 'Appears well',
    dehydrated: '⚑ Appears unwell or deteriorating',
    dehydratedRedFlag: true,
    shock: 'Markedly unwell / collapsing',
  },
  {
    feature: 'Responsiveness',
    normal: 'Alert and responsive',
    dehydrated: '⚑ Altered responsiveness (irritable, lethargic)',
    dehydratedRedFlag: true,
    shock: 'Decreased level of consciousness',
  },
  {
    feature: 'Urine Output',
    normal: 'Normal urine output',
    dehydrated: 'Decreased urine output',
    shock: '— (Oliguric / anuric)',
  },
  {
    feature: 'Skin & Extremities',
    normal: 'Colour unchanged · Warm extremities',
    dehydrated: 'Colour unchanged · Warm extremities',
    shock: 'Pale or mottled skin · Cold extremities',
  },
  {
    feature: 'Eyes & Mucosa',
    normal: 'Eyes not sunken · Moist mucosa',
    dehydrated: '⚑ Sunken eyes · Dry mucosa (except mouth breather)',
    dehydratedRedFlag: true,
    shock: '—',
  },
  {
    feature: 'Heart & Breathing',
    normal: 'Normal HR · Normal breathing',
    dehydrated: '⚑ Tachycardia · ⚑ Tachypnoea',
    dehydratedRedFlag: true,
    shock: 'Tachycardia · Tachypnoea',
  },
  {
    feature: 'Pulses, CRT & BP',
    normal: 'Normal pulses · Normal CRT · Normal BP',
    dehydrated: 'Normal pulses · Normal CRT · Normal BP',
    shock: 'Weak peripheral pulses · Prolonged CRT · Hypotension (late/decompensated)',
  },
  {
    feature: 'Skin Turgor',
    normal: 'Normal skin turgor',
    dehydrated: '⚑ Reduced skin turgor',
    dehydratedRedFlag: true,
    shock: '—',
  },
];

interface DrugRow {
  name: string;
  examples: string;
  tag: string;
  tagTone: ClinicalTone;
  status: string;
  target: string;
  note: string;
}

const DRUG_DATA: DrugRow[] = [
  {
    name: 'Low-Osmolarity ORS Solution',
    examples: '240–250 mOsm/L (e.g. Dioralyte, Electrolade)',
    tag: '1st-Line Fluid',
    tagTone: 'emerald',
    status: 'Oral / NG Rehydration',
    target: '50 mL/kg over 4h + maint (§1.3.2)',
    note: 'First-line for clinical dehydration (including non-shocked hypernatraemic dehydration). Give little & often; deliver via NG tube if unable to drink or persistently vomiting. Give 5 mL/kg per watery stool in high-risk children post-rehydration.',
  },
  {
    name: '0.9% Sodium Chloride Bolus',
    examples: 'Rapid IV / IO Infusion (Oct 2022 Δ)',
    tag: "Hospital IV ['22 Δ]",
    tagTone: 'sky',
    status: 'Shock Resuscitation',
    target: '10 mL/kg Rapid Bolus (§1.3.3.2–3)',
    note: 'Updated from 20 mL/kg → 10 mL/kg (aligned with NG29). If still shocked after first bolus, immediately give a second 10 mL/kg bolus and actively consider causes of shock other than dehydration (e.g. sepsis).',
  },
  {
    name: '0.9% NaCl (± 5% Glucose)',
    examples: 'Isotonic IV Deficit + Maintenance',
    tag: 'Hospital IV',
    tagTone: 'sky',
    status: 'IV Rehydration',
    target: '+50 mL/kg (or +100 mL/kg if shock)',
    note: 'Use strictly isotonic fluid for IV deficit & maintenance (never hypotonic 0.18%/0.45% NaCl). In hypernatraemic dehydration, replace deficit slowly over 48h keeping Na⁺ fall <0.5 mmol/L/h.',
  },
  {
    name: 'IV Potassium Supplementation',
    examples: 'KCl Additive to Isotonic IV Fluid',
    tag: 'Hospital IV',
    tagTone: 'sky',
    status: 'Electrolyte Support',
    target: 'Once Plasma K⁺ Known (§1.3.3.5)',
    note: 'Measure plasma Na⁺, K⁺, urea, creatinine & glucose at IV start and monitor regularly; consider IV potassium once plasma K⁺ is confirmed and urine output is established.',
  },
  {
    name: 'Targeted Antibiotics (Rare)',
    examples: 'Per Local Policy / BNFC + Blood Culture',
    tag: 'Hospital Abx',
    tagTone: 'sky',
    status: 'Restricted Indications',
    target: '4 Specific Criteria Only (§1.5)',
    note: 'ONLY for: (1) suspected/confirmed septicaemia; (2) extra-intestinal spread; (3) Salmonella in <6m or malnourished/immunocompromised; (4) specialist-advised C. difficile, cholera, shigellosis, or giardiasis.',
  },
  {
    name: 'E. coli O157:H7 (STEC) Caution',
    examples: 'No Antibiotics · Monitor for HUS (Jan 2019 Δ)',
    tag: 'Avoid / Monitor',
    tagTone: 'red',
    status: 'Specialist HUS Watch',
    target: 'Bloody Diarrhoea / STEC+ (§1.1.2.6)',
    note: 'Avoid antibiotics & antidiarrhoeals in suspected/confirmed STEC as they increase HUS risk. Seek specialist advice to monitor FBC, blood film, and renal function for haemolytic uraemic syndrome.',
  },
  {
    name: 'Antidiarrhoeal Medications',
    examples: 'Loperamide, Racecadotril, Kaolin, Bismuth',
    tag: 'Do Not Use',
    tagTone: 'red',
    status: 'Contraindicated',
    target: 'Never Use in Under 5s (§1.6.1.1)',
    note: 'Explicit NICE CG84 "Do not use" recommendation — ineffective for fluid loss and associated with ileus, CNS sedation, and masking of third-space fluid sequestration.',
  },
  {
    name: 'Fruit Juices & Carbonated Drinks',
    examples: 'Apple/Orange Juice, Cola, Lemonade',
    tag: 'Do Not Use',
    tagTone: 'red',
    status: 'Discourage / Avoid',
    target: 'Until Diarrhoea Stops (§1.3–1.4)',
    note: 'High sugar osmolarity worsens osmotic diarrhoea and negligible sodium risks hyponatraemia. Especially hazardous in children at high risk of dehydration.',
  },
  {
    name: 'Antiemetics (e.g. Ondansetron)',
    examples: 'Not Routine in CG84 (Local ED Protocol Only)',
    tag: 'Caution / Local',
    tagTone: 'amber',
    status: 'Not Routine',
    target: 'Check Local Paed ED & BNFC',
    note: 'CG84 does not routinely recommend antiemetics. Where UK EDs consider a single oral dose of ondansetron in persistent vomiting to enable ORT, counsel on transient diarrhoea increase & avoid if prolonged QT.',
  },
];

const HYPERNA_ROWS = [
  {
    domain: '5 Neuro Signs (§1.2.1.4)',
    highlight: true,
    detail:
      'Jittery movements · Increased muscle tone · Hyperreflexia · Convulsions · Drowsiness or coma (classic skin turgor may appear falsely preserved / doughy!).',
  },
  {
    domain: 'Routine Bloods?',
    detail:
      'Do NOT routinely perform blood tests (§1.2.2.1). Draw Na⁺, K⁺, Urea, Creatinine & Glucose ONLY if starting IV fluids or hypernatraemia suspected.',
  },
  {
    domain: 'Shock Bloods',
    detail:
      'Measure venous blood acid–base status & chloride if shock is suspected or confirmed (§1.2.2.3).',
  },
  {
    domain: 'Oral vs IV HyperNa⁺',
    detail:
      'Oral ORS (240–250 mOsm/L) is safe if not shocked. If IV required: get urgent expert advice, use isotonic 0.9% NaCl (±5% dex), replace deficit over 48 hours, aim Na⁺ fall <0.5 mmol/L/h.',
  },
];

interface HomeAdviceRow {
  domain: string;
  rule: string;
  ruleTone: ClinicalTone;
  instruction: string;
}

const HOME_ADVICE_ROWS: HomeAdviceRow[] = [
  {
    domain: 'Handwashing & Towels',
    rule: 'Soap + Water',
    ruleTone: 'emerald',
    instruction:
      'Wash hands with liquid soap in warm running water & dry carefully after toilet/nappy changes and before food (alcohol gel is less effective vs norovirus/C. diff). Do NOT share towels.',
  },
  {
    domain: 'Nursery / School Exclusion',
    rule: '≥48 Hours',
    ruleTone: 'red',
    instruction:
      'Do not attend school or any childcare facility while symptomatic, and do not return until at least 48 hours after the last episode of diarrhoea or vomiting.',
  },
  {
    domain: 'Swimming Pool Exclusion',
    rule: '2 Weeks',
    ruleTone: 'amber',
    instruction:
      'Do NOT swim in swimming pools for 2 weeks after the last episode of diarrhoea (prevents Cryptosporidium & enteric transmission).',
  },
  {
    domain: 'ORS Mixing & Delivery',
    rule: 'Exact Packet',
    ruleTone: 'sky',
    instruction:
      'Make up ORS strictly per packaging instructions; give 50 mL/kg + maintenance over 4h in small, frequent amounts; seek advice if child refuses ORS or vomits persistently.',
  },
  {
    domain: '5 Dehydration Triggers',
    rule: 'Seek Help',
    ruleTone: 'red',
    instruction:
      'Contact HCP promptly if child: appears more unwell, shows altered responsiveness (irritable/lethargic), ↓urine output, pale/mottled skin, or cold extremities.',
  },
  {
    domain: 'Expected Duration',
    rule: 'V 1–2d · D 5–7d',
    ruleTone: 'slate',
    instruction:
      'Vomiting usually settles in 1–2 days (most ≤3 days); diarrhoea lasts 5–7 days (most ≤2 weeks). Review if diarrhoea is not improving by day 7.',
  },
];

function calcMaint24h(wt: number): number {
  if (wt <= 10) return wt * 100;
  if (wt <= 20) return 1000 + (wt - 10) * 50;
  return 1500 + (wt - 20) * 20;
}

export function NiceCg84Page() {
  // Tool 1A state
  const [hyFlags, setHyFlags] = useState<Record<string, boolean>>({});

  // Tool 1B state
  const [wt, setWt] = useState<number>(10.0);
  const [mode, setMode] = useState<FluidMode>('ort');

  const toggleHy = (id: string) =>
    setHyFlags((prev) => ({ ...prev, [id]: !prev[id] }));

  const hyResult = useMemo(() => {
    const shockCount = HY_SHOCK_FLAGS.filter((f) => hyFlags[f.id]).length;
    const rfCount = HY_DEHY_FLAGS.filter((f) => f.red && hyFlags[f.id]).length;
    const minorDehy = !!hyFlags.de_minor;
    const riskCount = HY_RISK_FLAGS.filter((f) => f.type === 'risk' && hyFlags[f.id]).length;
    const hyperNa = !!hyFlags.rk_hyper;

    let tone: 'emerald' | 'sky' | 'amber' | 'red' = 'emerald';
    let status = 'NO CLINICAL DEHYDRATION';
    let plan =
      'Manage at home: continue breastfeeding, full-strength milk & usual diet; avoid fruit juices/carbonated drinks; provide safety net & 48h/2w hygiene exclusions.';

    if (shockCount > 0) {
      tone = 'red';
      status = 'CLINICAL SHOCK — EMERGENCY';
      plan =
        'IMMEDIATE 999 / RESUS: Give rapid 10 mL/kg IV/IO bolus of 0.9% NaCl (Oct 2022 Δ); repeat 10 mL/kg if still shocked & evaluate non-dehydration shock. Draw U&Es, glucose, venous gas & Cl⁻. Follow with IV isotonic + 100 mL/kg deficit.';
    } else if (rfCount > 0 || hyperNa) {
      tone = 'red';
      status = hyperNa
        ? 'SUSPECTED HYPERNATRAEMIC DEHYDRATION'
        : 'CLINICAL DEHYDRATION + RED FLAGS';
      plan = hyperNa
        ? 'URGENT SECONDARY CARE: Check plasma Na⁺/K⁺/U/Cr/glucose. Low-osmolarity ORS (50 mL/kg over 4h) is safe if tolerating & not shocked; if IV needed, obtain urgent expert advice & replace slowly over 48h (Na⁺ drop <0.5 mmol/L/h).'
        : 'FACE-TO-FACE / SECONDARY CARE: High risk of progression to shock. Start low-osmolarity ORS (50 mL/kg over 4h + maintenance) — ORS ONLY (no other drinks except breast milk), frequent clinical review, NG tube if vomiting, IV if deteriorating.';
    } else if (minorDehy) {
      tone = 'amber';
      status = 'CLINICAL DEHYDRATION (NO RED FLAGS)';
      plan =
        'Face-to-face assessment & low-osmolarity ORS (240–250 mOsm/L): 50 mL/kg over 4h + maintenance in small frequent sips. Keep breastfeeding, pause solids during 4h. If refusing ORS, may supplement with usual milk/water (no juice/fizzy).';
    } else if (riskCount > 0) {
      tone = 'sky';
      status = 'NO DEHYDRATION — HIGH RISK';
      plan =
        'Face-to-face assessment advised from remote triage. Continue breastfeeding/usual feeds, avoid fruit juices/fizzy drinks, and offer supplemental ORS (consider 5 mL/kg after each large watery stool). Clear written safety net.';
    }

    const activeLabels = [...HY_SHOCK_FLAGS, ...HY_DEHY_FLAGS, ...HY_RISK_FLAGS]
      .filter((f) => hyFlags[f.id])
      .map((f) => f.label);
    const trigStr = activeLabels.length
      ? activeLabels.join('; ')
      : 'No shock, dehydration, or high-risk markers selected';

    return {
      tone,
      status,
      trigStr,
      plan,
      copyText: `NICE CG84 Hydration Triage: ${status}. Findings: ${trigStr}. Plan: ${plan}`,
    };
  }, [hyFlags]);

  const fluidResult = useMemo(() => {
    const maint24 = Math.round(calcMaint24h(wt));
    const maint4 = Math.round(maint24 / 6);
    const bolus10 = Math.round(wt * 10);
    const stool5 = Math.round(wt * 5);

    if (mode === 'ort') {
      const def50 = Math.round(wt * 50);
      const total4h = def50 + maint4;
      const perHr = Math.round(total4h / 4);
      const per10min = Math.max(5, Math.round(perHr / 6));
      return {
        tone: 'emerald' as const,
        badge: 'LOW-OSMOLARITY ORS (4 HOURS)',
        metrics: [
          { label: '50 mL/kg Deficit', value: `${def50} mL` },
          { label: 'Total 4h (+Maint)', value: `${total4h} mL` },
          { label: 'Target / 10 min', value: `~${per10min} mL` },
        ],
        line1: `Give ${def50} mL deficit + ${maint4} mL (4h maint) = ${total4h} mL low-osmolarity ORS (240–250 mOsm/L) over 4 hours (~${perHr} mL/h, or ~${per10min} mL every 10 min).`,
        line2: `Ongoing losses: After rehydration, consider ${stool5} mL (5 mL/kg) ORS per large watery stool if high risk.`,
        copyText: `NICE CG84 ORT (${wt.toFixed(1)} kg): 50 mL/kg deficit (${def50} mL) + 4h maint (${maint4} mL) = ${total4h} mL low-osmolarity ORS over 4h (${perHr} mL/h; ~${per10min} mL q10min). Post-rehydration stool replacement if high risk: ${stool5} mL/stool.`,
      };
    }

    if (mode === 'iv_std') {
      const def50 = Math.round(wt * 50);
      const total24 = def50 + maint24;
      const hrRate = (total24 / 24).toFixed(1);
      return {
        tone: 'amber' as const,
        badge: 'IV ISOTONIC — NON-SHOCKED (24H)',
        metrics: [
          { label: '50 mL/kg Deficit', value: `${def50} mL` },
          { label: '24h Maint + Def', value: `${total24} mL` },
          { label: 'IV Rate (24h)', value: `${hrRate} mL/h` },
        ],
        line1: `Fluid: Isotonic 0.9% NaCl (or 0.9% NaCl + 5% glucose): ${def50} mL deficit + ${maint24} mL maintenance = ${total24} mL / 24h (${hrRate} mL/h).`,
        line2: 'Safety: Check baseline & serial Na⁺, K⁺, U, Cr, glucose; add K⁺ once K⁺ known; transition early to oral ORS.',
        copyText: `NICE CG84 IV Non-Shock (${wt.toFixed(1)} kg): 0.9% NaCl ± 5% glucose — 50 mL/kg deficit (${def50} mL) + 24h maint (${maint24} mL) = ${total24} mL/24h (${hrRate} mL/h). Monitor U&Es/glucose & add K+ once level known.`,
      };
    }

    if (mode === 'iv_shk') {
      const def100 = Math.round(wt * 100);
      const total24 = def100 + maint24;
      const hrRate = (total24 / 24).toFixed(1);
      return {
        tone: 'red' as const,
        badge: 'IV SHOCK RESUS + 100 ML/KG (24H)',
        metrics: [
          { label: '10 mL/kg Bolus', value: `${bolus10} mL` },
          { label: '100 mL/kg + Maint', value: `${total24} mL` },
          { label: 'IV Rate (24h)', value: `${hrRate} mL/h` },
        ],
        line1: `Step 1 (Oct 2022 Δ): Rapid IV bolus of ${bolus10} mL (10 mL/kg) 0.9% NaCl; repeat ${bolus10} mL immediately if still shocked & seek non-dehydration causes.`,
        line2: `Step 2 (Post-bolus): Isotonic 0.9% NaCl (±5% dex): ${def100} mL deficit (100 mL/kg) + ${maint24} mL maint = ${total24} mL/24h (${hrRate} mL/h). Check U&Es, glucose, venous gas & Cl⁻.`,
        copyText: `NICE CG84 Shock Resus (${wt.toFixed(1)} kg): Rapid 10 mL/kg bolus (${bolus10} mL 0.9% NaCl, repeat if shocked). Post-bolus isotonic IV: 100 mL/kg deficit (${def100} mL) + 24h maint (${maint24} mL) = ${total24} mL/24h (${hrRate} mL/h). Check U&Es, glucose, venous gas & Cl-.`,
      };
    }

    const def50 = Math.round(wt * 50);
    const maint48 = maint24 * 2;
    const total48 = def50 + maint48;
    const hrRate = (total48 / 48).toFixed(1);
    return {
      tone: 'red' as const,
      badge: 'IV HYPERNATRAEMIC — SLOW 48H',
      metrics: [
        { label: '48h Maint + 50/kg', value: `${total48} mL` },
        { label: 'IV Rate (48h)', value: `${hrRate} mL/h` },
        { label: 'Max Na⁺ Drop', value: '<0.5/h' },
      ],
      line1: `Urgent expert advice: Isotonic 0.9% NaCl (±5% dex). 50 mL/kg deficit (${def50} mL) + 48h maint (${maint48} mL) = ${total48} mL / 48h (${hrRate} mL/h; adjust to 100 mL/kg deficit if shocked).`,
      line2: 'Sodium ceiling: Check plasma Na⁺ frequently; reduce Na⁺ at <0.5 mmol/L per hour to prevent cerebral oedema.',
      copyText: `NICE CG84 IV Hypernatraemic (${wt.toFixed(1)} kg): Urgent expert advice. Isotonic 0.9% NaCl ± 5% glucose over 48h: 50 mL/kg deficit (${def50} mL) + 48h maint (${maint48} mL) = ${total48} mL/48h (${hrRate} mL/h). Monitor Na+ frequently (max drop <0.5 mmol/L/h).`,
    };
  }, [wt, mode]);

  return (
    <div className="space-y-5 sm:space-y-8">
      {/* SECTION 1: TOPIC OVERVIEW */}
      <TopicOverview
        id="overview"
        sourceLine="NICE Clinical Guideline CG84 · Published Apr 2009 · Amended Jan 2019 & Oct 2022"
        title="Diarrhoea & Vomiting Caused by Gastroenteritis in Under 5s — Clinical Reference"
        audienceTag="Age <5 Years · ORT First · NG29 Aligned"
        tableHeading="Standard Rule"
        parameters={[
          { label: 'ORS Osmolarity', value: '240–250 mOsm/L', tone: 'emerald' },
          { label: 'Oral Rehydration', value: '50 mL/kg / 4h', sublabel: '+ maintenance', tone: 'ink' },
          { label: "Shock Bolus ('22 Δ)", value: '10 mL/kg NaCl', sublabel: '0.9% rapid IV', tone: 'red' },
          { label: 'IV Deficit (+Maint)', value: '50 (100 shock)', sublabel: 'mL/kg isotonic', tone: 'slate' },
          { label: 'HyperNa⁺ Drop', value: '<0.5 mmol/L/h', sublabel: 'Replace over 48h', tone: 'amber' },
          { label: 'Exclusion Gates', value: '48h / 2w Swim', sublabel: 'School / pool', tone: 'red' },
        ]}
        bottomLine={[
          {
            tag: '[1.3 ORT]',
            tone: 'emerald',
            content: (
              <>
                <strong>Oral Rehydration First:</strong> Use low-osmolarity ORS (<strong>240–250 mOsm/L</strong>) at <strong>50 mL/kg over 4 hours</strong> plus maintenance, given little and often. Use an <strong>NG tube</strong> if unable to drink or persistently vomiting before escalating to IV.
              </>
            ),
          },
          {
            tag: '[22 Δ IV]',
            tone: 'red',
            content: (
              <>
                <strong>10 mL/kg Shock Bolus &amp; Isotonic IV:</strong> Oct 2022 reduced shock bolus to <strong>10 mL/kg 0.9% NaCl</strong>. If IV rehydration needed, use <strong>0.9% NaCl ± 5% glucose</strong>; add <strong>100 mL/kg</strong> deficit if shocked vs <strong>50 mL/kg</strong> if non-shocked.
              </>
            ),
          },
          {
            tag: '[1.4 FEED]',
            tone: 'amber',
            content: (
              <>
                <strong>Milk On, Juice Off:</strong> Continue <strong>breastfeeding</strong> throughout rehydration. Immediately after rehydration, restart <strong>full-strength milk</strong> and usual solid foods; avoid <strong>fruit juices &amp; carbonated drinks</strong> until diarrhoea stops.
              </>
            ),
          },
          {
            tag: '[1.5–1.6]',
            tone: 'sky',
            content: (
              <>
                <strong>Strict Drug Stewardship:</strong> <strong>NEVER</strong> give antidiarrhoeal medications (§1.6.1.1). Do <strong>NOT</strong> give routine antibiotics — reserve strictly for septicaemia, extra-intestinal spread, &lt;6m or immunocompromised/malnourished <em>Salmonella</em>, or specialist-advised pathogens.
              </>
            ),
          },
        ]}
      />

      {/* SECTION 2: DEHYDRATION, RED FLAGS & SHOCK TABLE */}
      <SectionCard
        id="assessment"
        tag="Fig 1"
        title="Assessing Clinical Dehydration, Red Flags & Shock"
        subtitle="(§1.2 · Table 1)"
        headerRight={
          <span className="text-[10.5px] sm:text-[11px] font-mono text-slate-500">
            If in Doubt, Manage as Red Flag Present
          </span>
        }
      >
        <div className="space-y-5">
          {/* Threshold Bars */}
          <div className="space-y-4">
            <SpectrumBar
              label="Expected Symptom Course"
              sublabel="days since onset (§1.1.1.3)"
              mobileBadge="Day 7 = Stool Test"
              mobileBadgeTone="amber"
              segments={[
                { label: 'Vomit: 1–2d (≤3d)', widthPct: 24, tone: 'sky' },
                { label: 'Diarrhoea: 5–7d (Usual)', widthPct: 36, tone: 'emerald' },
                { label: 'Day 7–14: Consider Stool Micro (§1.1.2)', widthPct: 40, tone: 'hatch-amber', borderLeft: 'amber' },
              ]}
              ticks={[
                { label: 'Day 0', align: 'left' },
                { label: 'Day 3', leftPct: 24, tone: 'sky', bold: true },
                { label: 'Day 7 Gate', leftPct: 60, tone: 'amber', bold: true },
                { label: 'Most stop ≤14d', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="Fluid Deficit Scale"
              sublabel="mL/kg replacement (§1.3)"
              segments={[
                { label: 'No Dehy: Maint (+ORS if HR)', widthPct: 28, tone: 'emerald' },
                { label: 'Clinical Dehy: 50 mL/kg (5%)', widthPct: 36, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: 'Shock: 10 Bolus + 100 mL/kg', widthPct: 36, tone: 'red', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '0%', align: 'left' },
                { label: '50 mL/kg', leftPct: 28, tone: 'amber', bold: true },
                { label: 'Shock (10%)', leftPct: 64, tone: 'red', bold: true },
                { label: '+ Maintenance Fluids', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="IV HyperNa⁺ Correction"
              sublabel="max Na⁺ fall / hr (§1.3.3.6)"
              segments={[
                { label: 'SAFE ZONE: <0.5 mmol/L per hour (Over 48h)', widthPct: 48, tone: 'emerald' },
                { label: 'DANGER (≥0.5 mmol/L/h): Cerebral Oedema Risk', widthPct: 52, tone: 'red', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '0 mmol/L/h', align: 'left' },
                { label: '0.5 mmol/L/h Max', leftPct: 48, tone: 'red', bold: true },
                { label: 'Isotonic IV + Urgent Expert Advice', align: 'right' },
              ]}
            />
          </div>

          {/* Mobile-First Flattened Dehydration/Shock Cards */}
          <div className="md:hidden print:hidden pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
            {DEHYDRATION_ROWS.map((row) => (
              <div
                key={row.feature}
                className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden text-[11px]"
              >
                <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white">
                  {row.feature}
                </div>
                <div className="divide-y divide-slate-200 dark:divide-slate-700">
                  <div className="px-3 py-1.5 bg-emerald-50/25 dark:bg-emerald-950/15 flex gap-2">
                    <span className="font-mono text-[9.5px] font-bold uppercase text-emerald-700 dark:text-emerald-400 w-16 shrink-0">None</span>
                    <span className="text-slate-700 dark:text-slate-300">{row.normal}</span>
                  </div>
                  <div
                    className={`px-3 py-1.5 flex gap-2 ${
                      row.dehydratedRedFlag
                        ? 'bg-red-50/35 dark:bg-red-950/20'
                        : 'bg-amber-50/30 dark:bg-amber-950/15'
                    }`}
                  >
                    <span className="font-mono text-[9.5px] font-bold uppercase text-amber-800 dark:text-amber-300 w-16 shrink-0">Dehy</span>
                    <span
                      className={
                        row.dehydratedRedFlag
                          ? 'font-semibold text-red-900 dark:text-red-300'
                          : 'text-slate-700 dark:text-slate-300'
                      }
                    >
                      {row.dehydrated}
                    </span>
                  </div>
                  <div className="px-3 py-1.5 bg-red-50/50 dark:bg-red-950/30 flex gap-2">
                    <span className="font-mono text-[9.5px] font-bold uppercase text-red-700 dark:text-red-400 w-16 shrink-0">Shock</span>
                    <span className="font-medium text-red-950 dark:text-red-200">{row.shock}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Dehydration & Shock Matrix Table */}
          <div className="hidden md:block print:block pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xs">
              <table className="w-full text-[11px] text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="font-mono text-[10px] uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
                    <th className="py-2 px-3 bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 w-36">Clinical Feature</th>
                    <th className="py-2 px-3 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 border-l border-slate-200 dark:border-slate-700 w-[26%]">No Clinical Dehydration</th>
                    <th className="py-2 px-3 bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-l border-slate-200 dark:border-slate-700 w-[31%]">
                      Clinical Dehydration <span className="text-red-700 dark:text-red-400">(⚑ = Red Flag)</span>
                    </th>
                    <th className="py-2 px-3 bg-red-50 dark:bg-red-950/60 text-red-900 dark:text-red-300 border-l border-slate-200 dark:border-slate-700">Clinical Shock (Emergency)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700 align-top">
                  {DEHYDRATION_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <td className="py-1.5 px-3 font-semibold bg-slate-50/70 dark:bg-slate-800/40 text-slate-900 dark:text-white">
                        {row.feature}
                      </td>
                      <td className="py-1.5 px-3 border-l border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                        {row.normal}
                      </td>
                      <td
                        className={`py-1.5 px-3 border-l border-slate-200 dark:border-slate-700 ${
                          row.dehydratedRedFlag
                            ? 'font-semibold text-red-900 dark:text-red-300 bg-red-50/25 dark:bg-red-950/15'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {row.dehydrated}
                      </td>
                      <td className="py-1.5 px-3 border-l border-slate-200 dark:border-slate-700 bg-red-50/40 dark:bg-red-950/25 font-medium text-red-950 dark:text-red-200">
                        {row.shock}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-3 rounded-xs bg-amber-50/60 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900 text-[11px] text-slate-700 dark:text-slate-300">
            <span className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300 mr-1.5">
              7 High-Risk Factors for Dehydration (§1.2.1.2)
            </span>
            <strong>(1)</strong> Age &lt;1 year (especially <strong>&lt;6 months</strong>); <strong>(2)</strong> Low birth weight infant; <strong>(3)</strong> <strong>&gt;5 diarrhoeal stools</strong> in past 24h; <strong>(4)</strong> <strong>&gt;2 vomits</strong> in past 24h; <strong>(5)</strong> Not offered or unable to tolerate supplementary fluids; <strong>(6)</strong> Stopped breastfeeding during illness; <strong>(7)</strong> Signs of malnutrition.
          </div>
        </div>
      </SectionCard>

      {/* SECTION 3: INTERACTIVE CLINICAL TOOLS */}
      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-4">
        {/* Tool 1A */}
        <ToolCard
          tag="Tool 1A"
          title="Hydration Status & Red Flag Triage"
          subtitle="(§1.2, §1.7)"
          onReset={() => setHyFlags({})}
          output={
            <ToolOutputBox
              tone={hyResult.tone}
              eyebrow="CG84 Clinical Disposition"
              title={hyResult.status}
              copyText={hyResult.copyText}
            >
              <div className="font-mono text-[10px] opacity-90">{hyResult.trigStr}</div>
              <p className="text-slate-800 dark:text-slate-100">{hyResult.plan}</p>
            </ToolOutputBox>
          }
        >
          <div>
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-red-700 dark:text-red-400 mb-1">
              1. Clinical Shock Signs (Immediate 999 / IV Bolus)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {HY_SHOCK_FLAGS.map((f) => (
                <FlagToggle
                  key={f.id}
                  label={f.label}
                  tone="red"
                  active={!!hyFlags[f.id]}
                  onToggle={() => toggleHy(f.id)}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
              2. Clinical Dehydration (⚑ = Red Flag for Progression)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {HY_DEHY_FLAGS.map((f) => (
                <FlagToggle
                  key={f.id}
                  label={f.label}
                  tone={f.red ? 'amber' : 'sky'}
                  active={!!hyFlags[f.id]}
                  onToggle={() => toggleHy(f.id)}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              3. High-Risk Factors &amp; Hypernatraemic Neuro Signs
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {HY_RISK_FLAGS.map((f) => (
                <FlagToggle
                  key={f.id}
                  label={f.label}
                  tone={f.type === 'hyper' ? 'red' : 'sky'}
                  active={!!hyFlags[f.id]}
                  onToggle={() => toggleHy(f.id)}
                />
              ))}
            </div>
          </div>
        </ToolCard>

        {/* Tool 1B */}
        <ToolCard
          tag="Tool 1B"
          tagTone="red"
          title="ORS & IV Fluid Volume Calculator"
          subtitle="(§1.3 · '22 Δ)"
          onReset={() => {
            setWt(10.0);
            setMode('ort');
          }}
          output={
            <ToolOutputBox
              tone={fluidResult.tone}
              eyebrow={`${wt.toFixed(1)} kg · Holliday–Segar + CG84 Deficit`}
              title={fluidResult.badge}
              copyText={fluidResult.copyText}
            >
              <div>{fluidResult.line1}</div>
              <div>{fluidResult.line2}</div>
            </ToolOutputBox>
          }
        >
          <RangeStepper
            label="1. Child Weight (kg)"
            hint="Holliday–Segar maintenance + CG84 deficit"
            value={wt}
            displayValue={`${wt.toFixed(1)} kg`}
            min={3.0}
            max={25.0}
            step={0.5}
            onChange={setWt}
            marks={['3 kg', '10 kg', '15 kg', '20 kg', '25 kg']}
          />

          <SegmentedControl
            label="2. Clinical Rehydration Pathway"
            options={FLUID_MODES}
            value={mode}
            onChange={setMode}
            cols={2}
            activeTone={mode === 'ort' ? 'emerald' : mode === 'iv_std' ? 'amber' : 'red'}
          />

          <div className="grid grid-cols-3 gap-1.5 text-center">
            {fluidResult.metrics.map((m) => (
              <div
                key={m.label}
                className="p-2 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/60"
              >
                <div className="text-[9.5px] font-mono uppercase text-slate-500 dark:text-slate-400 truncate">
                  {m.label}
                </div>
                <div className="font-mono font-bold text-xs text-ink-900 dark:text-sky-300 mt-0.5">
                  {m.value}
                </div>
              </div>
            ))}
          </div>
        </ToolCard>
      </section>

      {/* SECTION 4: FLUID MANAGEMENT & ROUTE ESCALATION ALGORITHM */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="CG84 Fluid Management & Route Escalation Algorithm"
        subtitle="(§1.3 & §1.7)"
        rootEyebrow="Initial Assessment (§1.1–1.2)"
        rootTitle="Exclude Alternative Serious Diagnoses (§1.1.1.4) · Classify Hydration Status via Table 1 · Screen for Hypernatraemia"
        urgentCallout={
          <>
            <strong>Unable to Drink / Persistent Vomiting?</strong> → Try <strong>NG Tube ORS</strong> before IV
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'shock', label: 'Shock' },
          { id: 'iv', label: 'IV Rehydration' },
          { id: 'ort', label: 'Oral / NG ORT' },
          { id: 'prevent', label: 'No Dehydration' },
        ]}
        branches={[
          {
            id: 'shock',
            stepTag: '1 · Clinical Shock',
            title: "Rapid 10 mL/kg NaCl ('22 Δ)",
            tone: 'red',
            body: (
              <ul className="space-y-1">
                <li>• Emergency 999 transfer &amp; IV/IO access</li>
                <li>
                  • Rapid <strong>10 mL/kg 0.9% NaCl</strong> bolus; repeat <strong>10 mL/kg</strong> if still shocked &amp; seek non-dehydration causes
                </li>
                <li>
                  • Follow with IV isotonic + <strong>100 mL/kg</strong> deficit
                </li>
              </ul>
            ),
            footer: <span className="font-mono text-[10px] text-red-800 dark:text-red-300">Check U&amp;Es, glucose, gas, Cl⁻</span>,
          },
          {
            id: 'iv',
            stepTag: '2 · Failed ORT / Deteriorating',
            title: 'Isotonic IV Rehydration',
            tone: 'orange',
            body: (
              <ul className="space-y-1">
                <li>• Trigger: Red-flag deterioration on ORT OR persistent vomiting of oral &amp; NG ORS</li>
                <li>
                  • Use <strong>0.9% NaCl</strong> (± 5% glucose): add <strong>50 mL/kg</strong> deficit to maintenance
                </li>
                <li>• Check U&amp;Es/glucose; add K⁺ once K⁺ known</li>
              </ul>
            ),
            footer: <span className="font-mono text-[10px] text-red-700 dark:text-red-400">If HyperNa⁺: replace over 48h</span>,
          },
          {
            id: 'ort',
            stepTag: '3 · Clinical Dehydration',
            title: 'Low-Osmolarity ORS (4h)',
            tone: 'amber',
            body: (
              <ul className="space-y-1">
                <li>
                  • Give <strong>50 mL/kg ORS</strong> (240–250 mOsm/L) over <strong>4h</strong> + maintenance in small frequent sips
                </li>
                <li>• Safe even in non-shocked hypernatraemia</li>
                <li>• Keep breastfeeding; pause solids during 4h</li>
              </ul>
            ),
            footer: <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">Red flags → closely monitor/refer</span>,
          },
          {
            id: 'prevent',
            stepTag: '4 · No Dehydration',
            title: 'Prevent & Home Care',
            tone: 'emerald',
            body: (
              <ul className="space-y-1">
                <li>• Continue breastfeeding, usual milk &amp; diet</li>
                <li>
                  • Offer supplemental <strong>ORS</strong> if high risk (§1.2.1.2)
                </li>
                <li>• Discourage fruit juices &amp; carbonated drinks</li>
              </ul>
            ),
            footer: <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">Safety net + 48h exclusion advice</span>,
          },
        ]}
        bottomContent={
          <div className="space-y-2 max-w-3xl mx-auto">
            <div className="border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 rounded-xs px-4 py-2.5 text-[11.5px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-ink-700 dark:text-sky-400 mr-1.5">
                Preventing Recurrence After Rehydration (§1.3.4)
              </span>
              Encourage breastfeeding, full-strength milk &amp; usual fluids. In high-risk children (<strong>&lt;1y</strong>, low birth weight, <strong>&gt;5 loose stools/24h</strong>, <strong>&gt;2 vomits/24h</strong>), consider giving <strong>5 mL/kg ORS</strong> after each large watery stool. Restart 4h ORT if dehydration recurs.
            </div>
            <div className="border border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/25 rounded-xs px-4 py-2 text-[11px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300 mr-1.5">
                Early IV-to-Oral Transition (§1.3.3.7)
              </span>
              Once IV rehydration is underway and shock/vomiting resolves, transition early to <strong>oral rehydration therapy (ORS)</strong> as soon as the child tolerates oral fluids — avoiding prolonged IV access and electrolyte drift.
            </div>
          </div>
        }
      />

      {/* SECTION 5: FLUIDS, ANTIBIOTICS & CONTRAINDICATIONS MATRIX */}
      <SectionCard
        id="pharmacology"
        tag="Fig 3"
        title="Fluids, Electrolytes, Antibiotics & Contraindicated Therapies"
        subtitle="(§1.3–1.6)"
        headerRight={
          <div className="flex flex-wrap items-center gap-2.5 text-[10.5px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs" />
              1st-Line Fluid
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-sky-600 rounded-xs" />
              Hospital IV/Abx
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-red-600 rounded-xs" />
              Avoid / Do Not Use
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
                  <strong>Status:</strong> {item.status}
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
                <th className="py-2.5 px-4 font-semibold w-56">Fluid / Therapy</th>
                <th className="py-2.5 px-3 font-semibold w-36">CG84 Status</th>
                <th className="py-2.5 px-3 font-semibold w-44">Dose / Gate</th>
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
                    {item.status}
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

        <div className="px-4 sm:px-5 py-3 bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 grid sm:grid-cols-2 gap-3 text-[11px] num">
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900">
            <div className="font-mono text-[10px] font-bold uppercase text-red-800 dark:text-red-300">
              Strict Antibiotic Criteria (§1.5.1.1–1.5.1.3)
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              <strong>Do NOT routinely give antibiotics.</strong> Give ONLY for: <strong>(1)</strong> suspected/confirmed septicaemia; <strong>(2)</strong> extra-intestinal bacterial spread; <strong>(3)</strong> <em>Salmonella</em> in <strong>&lt;6 months</strong> OR malnourished/immunocompromised; <strong>(4)</strong> <em>C. difficile</em>, cholera, shigellosis, or giardiasis (seek specialist advice). Always draw <strong>blood culture</strong> if giving abx.
            </p>
          </div>
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900">
            <div className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">
              Antiemetics &amp; Antidiarrhoeals (§1.6)
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              <strong>Do NOT use antidiarrhoeals</strong> (loperamide, bismuth, etc.) — risk of ileus &amp; masked fluid loss. CG84 does not routinely recommend antiemetics; where UK paediatric EDs use single-dose oral <strong>ondansetron</strong> (off-label/local protocol) to facilitate ORT, note transient diarrhoea increase &amp; QT caution.
            </p>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 6: ALTERNATIVE DIAGNOSES, STOOL MICROBIOLOGY & HYPERNATRAEMIA */}
      <section id="diagnosis" className="scroll-mt-16 grid lg:grid-cols-2 gap-4">
        <SectionCard
          tag="Fig 4A"
          title="Alternative Diagnoses & Stool Testing"
          subtitle="(§1.1)"
          headerRight={
            <span className="font-mono text-[10.5px] font-bold text-red-700 dark:text-red-400">
              Think Beyond Gastro
            </span>
          }
        >
          <div className="space-y-2.5 text-xs">
            <div className="p-2.5 rounded-xs border border-red-200 dark:border-red-900 bg-red-50/40 dark:bg-red-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-red-700 dark:text-red-400 mt-0.5 shrink-0">ALT</span>
              <div>
                <strong className="text-slate-900 dark:text-white">Surgical &amp; Non-Gastro Red Flags (§1.1.1.4):</strong> <strong>Bilious (green) vomit</strong>, severe/localised abdominal pain, abdominal distension or rebound tenderness (intussusception, appendicitis, volvulus); <strong>fever ≥38°C (&lt;3m) or ≥39°C (≥3m)</strong>; SOB/tachypnoea (DKA, pneumonia); altered GCS, neck stiffness, bulging fontanelle, or non-blanching rash (meningitis/sepsis).
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-amber-200 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-amber-800 dark:text-amber-300 mt-0.5 shrink-0">MUST</span>
              <div>
                <strong className="text-slate-900 dark:text-white">PERFORM Stool Microbiology (§1.1.2.1):</strong> <strong>(1)</strong> Suspected septicaemia; <strong>(2)</strong> <strong>Blood and/or mucus</strong> in stool; <strong>(3)</strong> Child is <strong>immunocompromised</strong>.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-sky-800 dark:text-sky-300 mt-0.5 shrink-0">CONS</span>
              <div>
                <strong className="text-slate-900 dark:text-white">CONSIDER Stool Microbiology (§1.1.2.2):</strong> <strong>(1)</strong> Recent <strong>travel abroad</strong>; <strong>(2)</strong> Diarrhoea <strong>not improved by day 7</strong>; <strong>(3)</strong> Uncertainty about the diagnosis of gastroenteritis.
              </div>
            </div>
            <div className="px-3 py-2 rounded-xs bg-red-50/70 dark:bg-red-950/35 border border-red-300 dark:border-red-800 text-[10.5px] text-red-950 dark:text-red-200">
              <strong>STEC / <em>E. coli</em> O157:H7 (&apos;19 Δ · §1.1.2.6):</strong> Seek specialist advice &amp; monitor closely for <strong>haemolytic uraemic syndrome (HUS)</strong> (pallor, oliguria, ↓Hb, ↓platelets, ↑creatinine). Notify public health authorities for suspected outbreaks.
            </div>
          </div>
        </SectionCard>

        <SectionCard
          tag="Fig 4B"
          tagTone="amber"
          title="Hypernatraemic Dehydration & Lab Gate"
          subtitle="(§1.2.1.4, §1.2.2)"
          headerRight={
            <span className="font-mono text-[10.5px] font-bold text-amber-800 dark:text-amber-300">
              Slow 48h IV Rule
            </span>
          }
        >
          <div className="space-y-3 text-xs">
            {/* Mobile-First Cards */}
            <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-700 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
              {HYPERNA_ROWS.map((r) => (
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

            {/* Desktop Table */}
            <div className="hidden md:block print:block overflow-x-auto">
              <table className="w-full table-fixed text-[10.5px] border-collapse text-left num">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 font-mono font-bold text-slate-700 dark:text-slate-200">
                    <th className="w-[126px] border border-slate-300 dark:border-slate-700 py-1.5 px-2">Clinical Domain</th>
                    <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-2">NICE CG84 Action Standard</th>
                  </tr>
                </thead>
                <tbody>
                  {HYPERNA_ROWS.map((r) => (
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

            <div className="p-2.5 rounded-xs bg-sky-50/70 dark:bg-sky-950/35 border border-sky-200 dark:border-sky-900 text-[10.5px] text-sky-950 dark:text-sky-200 leading-snug">
              <strong>Electrolyte Monitoring Rule (§1.3.3.5):</strong> Monitor plasma Na⁺, K⁺, urea, creatinine &amp; glucose regularly on IV therapy; add IV potassium supplementation once plasma K⁺ is known and urine output is established.
            </div>
          </div>
        </SectionCard>
      </section>

      {/* SECTION 7: NUTRITIONAL & MILK FEEDING MANAGEMENT BY PHASE */}
      <SectionCard
        id="nutrition"
        tag="Fig 5"
        title="Nutritional & Milk Feeding Management by Phase"
        subtitle="(§1.4)"
        headerRight={
          <span className="font-mono text-[10.5px] font-bold text-emerald-800 dark:text-emerald-300">
            Never Dilute Formula · Never Stop Breastfeeding
          </span>
        }
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'phase-1',
              badge: 'Phase 1 · Not Dehydrated',
              subtitle: 'Continue Diet',
              title: 'Normal Feeds + Prevent Losses',
              tone: 'emerald',
              items: [
                <>
                  <strong>Continue breastfeeding</strong> &amp; usual full-strength milk feeds.
                </>,
                <>Encourage normal fluid intake &amp; usual solid food as tolerated.</>,
                <>
                  Offer supplemental <strong>ORS</strong> if at increased risk of dehydration (§1.2.1.2).
                </>,
                <>
                  Discourage <strong>fruit juices &amp; fizzy drinks</strong> (hyperosmolar osmotic diarrhoea).
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">
                  No need to starve or dilute milk
                </span>
              ),
            },
            {
              id: 'phase-2',
              badge: 'Phase 2 · During 4h ORT',
              subtitle: 'Focus on ORS',
              title: 'Active Rehydration Window',
              tone: 'amber',
              items: [
                <>
                  <strong>Continue breastfeeding</strong> alongside ORS.
                </>,
                <>
                  <strong>Do NOT give solid foods</strong> during active 4-hour rehydration.
                </>,
                <>
                  In children <strong>with red flags</strong>: give ORS ONLY (no other oral fluids).
                </>,
                <>
                  In children <strong>without red flags</strong> who consistently refuse ORS: may supplement with usual milk or water (never fruit juice/fizzy drinks).
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">
                  Small sips / syringe every 5–10 min
                </span>
              ),
            },
            {
              id: 'phase-3',
              badge: 'Phase 3 · Post-Rehydration',
              subtitle: 'Immediate Refeed',
              title: 'Full-Strength Milk & Solids',
              tone: 'sky',
              items: [
                <>
                  Give <strong>full-strength milk straight away</strong> (do NOT dilute formula or switch routinely to lactose-free).
                </>,
                <>
                  <strong>Reintroduce usual solid food</strong> straight away.
                </>,
                <>
                  Keep avoiding <strong>fruit juices &amp; carbonated drinks</strong> until diarrhoea completely stops.
                </>,
                <>
                  High-risk children: give <strong>5 mL/kg ORS</strong> after each large watery stool.
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-sky-800 dark:text-sky-300">
                  Restart 4h ORT if dehydration recurs
                </span>
              ),
            },
          ]}
          bundleTitle="Practical Rehydration Execution & Reassessment Bundle"
          bundleItems={[
            <>
              <strong>Syringe / Spoon Method:</strong> Offer 5–10 mL every 5–10 min via oral syringe or teaspoon — gulping large volumes triggers reflex emesis.
            </>,
            <>
              <strong>NG Tube Bridge:</strong> If an alert dehydrated child refuses ORS or vomits orally, a fine-bore NG tube delivering continuous ORS avoids IV cannulation.
            </>,
            <>
              <strong>Track Clinical Signs:</strong> Reassess responsiveness, HR, RR, urine output, and weight frequently during 4h ORT; escalate immediately if red flags worsen.
            </>,
            <>
              <strong>Transient Lactose Issue:</strong> Routine lactose-free formula is NOT needed; consider only if prolonged watery diarrhoea persists (&gt;2 weeks) post-gastroenteritis.
            </>,
          ]}
        />
      </SectionCard>

      {/* SECTION 8: INFECTION CONTROL, EXCLUSIONS & PARENT ADVICE */}
      <SectionCard
        id="home-care"
        tag="Tbl 1"
        title="Infection Control, Exclusion Rules & Parent Advice"
        subtitle="(§1.8)"
        bodyClassName=""
      >
        {/* Mobile-First Cards */}
        <div className="md:hidden print:hidden divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {HOME_ADVICE_ROWS.map((r) => (
            <div key={r.domain} className="px-4 py-2.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-white">{r.domain}</span>
                <EvidencePill label={r.rule} tone={r.ruleTone} />
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                {r.instruction}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop Matrix Table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse min-w-[600px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2 px-4 font-semibold w-52">Advice Domain</th>
                <th className="py-2 px-3 font-semibold text-center w-32">CG84 Rule</th>
                <th className="py-2 px-4 font-semibold">Actionable Parent &amp; Carer Instruction (§1.8)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11.5px]">
              {HOME_ADVICE_ROWS.map((r) => (
                <tr key={r.domain}>
                  <td className="py-2 px-4 font-semibold text-slate-900 dark:text-white">
                    {r.domain}
                  </td>
                  <td className="py-2 px-3 text-center">
                    <EvidencePill label={r.rule} tone={r.ruleTone} />
                  </td>
                  <td className="py-2 px-4 text-slate-600 dark:text-slate-300 leading-snug">
                    {r.instruction}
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
                title: 'Why CG84 Prohibits Fruit Juices, Carbonated Drinks & Hypotonic IV Fluids',
                badge: 'Osmolarity',
                tone: 'amber',
                content: (
                  <>
                    Fruit juices and carbonated soft drinks have <strong>very high osmolarity</strong> (high sugar) and <strong>negligible sodium</strong>, drawing water osmotically into the gut lumen and worsening diarrhoea while risking hyponatraemia. Similarly, hospital IV therapy must use <strong>isotonic solutions (0.9% NaCl ± 5% glucose)</strong> rather than hypotonic fluids (e.g. 0.18% or 0.45% NaCl) because non-osmotic ADH release in acutely ill children causes fatal <strong>hospital-acquired hyponatraemic encephalopathy</strong> (aligned with NICE NG29).
                  </>
                ),
              },
              {
                title: 'E. coli O157:H7 (STEC) & Public Health Outbreak Notification (§1.1.2.4–1.1.2.6)',
                badge: 'HUS / UKHSA',
                tone: 'red',
                content: (
                  <>
                    Always ask about contacts, contaminated food/water, farm/petting-zoo exposure, and travel. Notify local <strong>public health authorities (UKHSA Health Protection Team)</strong> if an outbreak or notifiable pathogen (e.g. STEC, <em>Shigella</em>, typhoid/paratyphoid, cholera) is suspected. In STEC (<em>E. coli</em> O157:H7), <strong>antibiotics and antidiarrhoeals increase HUS risk</strong>; arrange specialist paediatric monitoring of FBC (haemolysis/thrombocytopenia) and renal function.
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
        title="Emergency, Secondary Care & Primary Care Escalation Triage"
        subtitle="(§1.7)"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Emergency 999 / Resus',
            tone: 'red',
            items: [
              <>
                <strong>Suspected or Confirmed Shock:</strong> Decreased consciousness, pale/mottled skin, cold extremities, weak pulses, prolonged CRT, or hypotension.
              </>,
              <>
                <strong>Hypernatraemic Crisis:</strong> Convulsions, coma, marked hypertonia/jitteriness → urgent IV resuscitation &amp; specialist input.
              </>,
              <>
                <strong>Surgical / Sepsis Emergency:</strong> Bilious (green) vomiting, peritonism/distension, non-blanching rash, neck stiffness, or bulging fontanelle.
              </>,
              <>
                <strong>Immediate Resus Action:</strong> Rapid <strong>10 mL/kg 0.9% NaCl</strong> IV/IO bolus (Oct 2022 Δ); repeat 10 mL/kg if still shocked.
              </>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'Face-to-Face / Paed Unit',
            tone: 'amber',
            items: [
              <>
                <strong>From Remote Triage:</strong> Refer for face-to-face review if clinical dehydration, high dehydration risk (§1.2.1.2), alternative serious dx, or unreliable social setting.
              </>,
              <>
                <strong>From Face-to-Face Review:</strong> Consider repeat review or secondary care referral if <strong>red flag signs</strong> present (Table 1) or alternative diagnosis suspected.
              </>,
              <>
                <strong>Failed Oral Therapy:</strong> Persistent vomiting or refusal of ORS requiring <strong>NG tube</strong> or <strong>IV fluid therapy</strong>.
              </>,
              <>
                <strong>High-Risk / Social Factors:</strong> Infants &lt;6 months with high losses, malnutrition, or family unable to safely administer/monitor ORT at home.
              </>,
            ],
          },
          {
            priorityLabel: 'Priority 3',
            title: 'Home Care + Safety Net',
            tone: 'slate',
            items: [
              <>
                Children with <strong>no clinical dehydration</strong> (or mild dehydration without red flags tolerating ORS in reliable home circumstances) can be safely managed at home.
              </>,
              <>
                Provide structured safety netting: how to spot red flags, how to access urgent care, ORS/feeding plan, and <strong>48h/2w exclusion advice</strong>.
              </>,
            ],
          },
        ]}
        sourceNote={
          <>
            Source: <em>NICE Clinical Guideline CG84: Diarrhoea and vomiting caused by gastroenteritis in under 5s: diagnosis and management</em> (Apr 2009; HUS updated Jan 2019; 10 mL/kg shock bolus updated Oct 2022). Cross-check NICE NG29 (Paediatric IV Fluids), NG143 (Fever &lt;5s), NG254 (Sepsis) &amp; BNFC.
          </>
        }
      />
    </div>
  );
}
