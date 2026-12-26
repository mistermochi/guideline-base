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

type DxaOption = 'none' | 'normal' | 'osteopenia' | 'osteoporosis';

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
    name: 'Oral NSAIDs',
    examples: 'Ibuprofen · Naproxen · Diclofenac · Celecoxib · Etoricoxib',
    tag: '1st-Line [A]',
    tagTone: 'emerald',
    role: 'LBP [A] & OA Knee',
    target: 'Lowest dose · Shortest time',
    note: 'Acute LBP VAS −7.29, RMDQ −2.02 [1+]. OA Knee SMD 0.33–0.52 (diclofenac 150 mg & etoricoxib ≥95% MCID prob). Assess GI, hepatic & cardiorenal toxicity.',
  },
  {
    name: 'Topical NSAIDs',
    examples: 'Diclofenac / Ketoprofen / Piroxicam Gel',
    tag: '1st-Line (OA)',
    tagTone: 'emerald',
    role: 'OA Knee Analgesia',
    target: 'Localized knee pain',
    note: 'Moderate effect vs placebo for OA knee pain (ES 0.37, 95% CI 0.24–0.49) and physical function (ES 0.35) with lower systemic toxicity.',
  },
  {
    name: 'Paracetamol',
    examples: 'Oral Paracetamol',
    tag: 'Conditional',
    tagTone: 'amber',
    role: 'No Safe Alternative',
    target: 'Selected LBP / OA patients',
    note: 'No superiority over placebo in acute LBP (chronic LBP trial lacking). Small benefit in OA knee (WMD −3.3 to −3.7/100; AAOS MID −0.27). Trial only if NSAIDs unsafe.',
  },
  {
    name: 'Intra-Articular Steroids',
    examples: 'Triamcinolone / Methylprednisolone IA',
    tag: 'Adjunct (OA)',
    tagTone: 'amber',
    role: 'Short-Term OA Flare',
    target: '1–6 wk pain relief',
    note: 'Moderate pain relief at 1–2 wks (SMD −0.48) & 4–6 wks (−0.41), small at 13 wks (−0.22), none at 26 wks; no ↑adverse events vs control.',
  },
  {
    name: 'Duloxetine / Antidepressants',
    examples: 'Duloxetine (SNRI) · TCA / Tetracyclics',
    tag: '2nd-Line (OA)',
    tagTone: 'amber',
    role: 'OA Knee · Selected cLBP',
    target: '10–13 wk trial (OA)',
    note: 'OA Knee: Duloxetine cuts pain MD −0.88 (0–10) & improves WOMAC function MD −4.25. Chronic LBP: TCAs inconsistent/small effect (SSRIs ineffective).',
  },
  {
    name: 'Opioids & Gabapentinoids',
    examples: 'Tramadol / Morphine · Gabapentin / Pregabalin',
    tag: 'Caution / Avoid',
    tagTone: 'red',
    role: 'Limited Role Only',
    target: 'Avoid routine use',
    note: 'Chronic LBP opioids: pain MD −10.1 (<20 MCID); OA knee: high AEs (RR 1.49) & dropouts (RR 3.76). Gabapentin NS (SMD −0.22); pregabalin inferior in cLBP.',
  },
  {
    name: 'Bisphosphonates',
    examples: 'Alendronate · Risedronate · Zoledronate',
    tag: 'Osteoporosis [A]',
    tagTone: 'sky',
    role: '1st-Line High Fx Risk',
    target: 'eGFR ≥30 mL/min',
    note: 'Hip fx RR 0.61 (Alen) / 0.73 (Ris) / 0.60 (Zol); Vert fx RR 0.57 / 0.61 / 0.38; Non-vert RR 0.84 / 0.78 / 0.79 [1+]. Contraindicated if eGFR <30; add Ca + Vit D.',
  },
  {
    name: 'Denosumab (RANKL mAb)',
    examples: '60 mg SC every 6 months (FREEDOM)',
    tag: 'Osteoporosis [A]',
    tagTone: 'sky',
    role: 'High Fx Risk / CKD',
    target: 'every 6 months adherence critical',
    note: 'Vert fx RR 0.32 (−68%), Hip HR 0.60 (−40%), Non-vert HR 0.80; BMD ↑9.2% spine / ↑6.0% hip at 36 mo. Pair with adequate Ca + Vit D.',
  },
  {
    name: 'Romosozumab & Teriparatide',
    examples: 'Sclerostin mAb (Evenity) · PTH Analogue',
    tag: 'Osteoporosis [A]',
    tagTone: 'sky',
    role: 'Very High Risk / Spec.',
    target: 'Anabolic bone builders',
    note: 'Romosozumab: Hip RR 0.44, Vert RR 0.33, Non-vert RR 0.67. Teriparatide: Vert RR 0.27, Non-vert RR 0.62 (Hip RR 0.64 NS).',
  },
  {
    name: 'SERMs (Raloxifene) & HRT',
    examples: 'Raloxifene 60 mg · Estrogen ± Progestogen',
    tag: 'Osteoporosis',
    tagTone: 'sky',
    role: 'Selected Postmenopause',
    target: 'Weigh VTE / CV / Breast',
    note: 'Raloxifene: Vert fx RR 0.59 (no hip/non-vert benefit). HRT: Hip RR 0.72, Vert 0.65; WHI ↑breast CA (+26% EPT), stroke (+41%), PE (+113%) vs DOPS lower CV risk early.',
  },
];

const BONE_TRAINING_ROWS = [
  {
    domain: 'Resistance & Impact Ex',
    badge: 'Grade B [1+]',
    tone: 'emerald' as ClinicalTone,
    rowBg: 'bg-emerald-50/40 dark:bg-emerald-950/25',
    protocol:
      'High-intensity resistance & impact (deadlift, press, squat) or ≥60 min 2–3×/wk × ≥7 mo',
    impact:
      'LIFTMOR: +2.9% lumbar BMD (vs −1.2%) & +0.3% femoral neck (vs −2.0%). Low-impact walking slows loss only.',
  },
  {
    domain: 'Fall Prevention',
    badge: 'Ch. 7.3.1c',
    tone: 'sky' as ClinicalTone,
    rowBg: 'bg-sky-50/50 dark:bg-sky-950/30',
    protocol:
      'Counsel all osteoporosis patients on fall risk, balance/home safety & avoid bone-loss drugs (steroids)',
    impact:
      'Women with fractures have 4× odds (OR 4.0, 95% CI 2.7–5.9) of prior fall history.',
  },
  {
    domain: 'Patient Education',
    badge: 'Ch. 3.1',
    tone: 'slate' as ClinicalTone,
    rowBg: 'bg-slate-50 dark:bg-slate-800/50',
    protocol:
      'Shared decision-making, pain coping skills, clear red-flag return advice, community leaflets',
    impact:
      'Sustains independence & post-discharge rehab; bridges primary care, pharmacies & NGOs.',
  },
  {
    domain: 'Carer Stress Relief',
    badge: 'Ch. 3.2',
    tone: 'amber' as ClinicalTone,
    rowBg: 'bg-amber-50/40 dark:bg-amber-950/25',
    protocol:
      'Screen for carer depression/burnout; train in care tasks; link to respite care, day programs, meal delivery & support groups',
    impact:
      'Prevents premature ending of homecare & avoids unnecessary institutionalization.',
  },
];

const PREVENTION_ROWS = [
  {
    domain: 'Physical Activity / Exercise',
    mobileBadge: 'LBP / Osteo [A]',
    mobileTone: 'ink' as ClinicalTone,
    lbp: '● [A]',
    lbpCls: 'text-emerald-700 dark:text-emerald-400 font-mono font-bold',
    oa: '● [A] Rx',
    oaCls: 'text-emerald-700 dark:text-emerald-400 font-mono font-bold',
    osteo: '● [A]',
    osteoCls: 'text-emerald-700 dark:text-emerald-400 font-mono font-bold',
    detail:
      'LBP: Exercise+ed RR 0.55, exercise alone RR 0.65 (ed alone 1.03, belts 1.01, insoles 1.01 = ineffective). Bone: ≥60 min 2–3×/wk × ≥7 mo (ES 0.15).',
  },
  {
    domain: 'Optimal Body Weight',
    mobileBadge: 'OA Knee [B]',
    mobileTone: 'emerald' as ClinicalTone,
    lbp: 'Modifiable',
    lbpCls: 'text-slate-500',
    oa: '● [B]',
    oaCls: 'text-sky-700 dark:text-sky-400 font-mono font-bold',
    osteo: 'Avoid <45kg',
    osteoCls: 'text-amber-700 dark:text-amber-400 font-mono',
    detail:
      "OA Knee: Overweight RR 2.45, obese RR 4.55 (+35% per 5 BMI; TKR RR 11.1 F / 6.2 M). Losing ~5.1 kg (≥2 BMI) cuts women's OA >50% (OR 0.46).",
  },
  {
    domain: 'Joint Protection & Posture',
    mobileBadge: 'OA Knee [B]',
    mobileTone: 'sky' as ClinicalTone,
    lbp: 'Posture',
    lbpCls: 'text-slate-500',
    oa: '● [B]',
    oaCls: 'text-sky-700 dark:text-sky-400 font-mono font-bold',
    osteo: 'Fall Prev.',
    osteoCls: 'text-slate-500',
    detail:
      'Avoid sports knee injuries (injury OR 3.8; ACL RR 3.89; cruciate HR 8.2; meniscal HR 7.6); limit prolonged squatting/kneeling; ergonomic posture.',
  },
  {
    domain: 'Diet, Calcium & Vitamin D',
    mobileBadge: 'Osteoporosis [A]',
    mobileTone: 'amber' as ClinicalTone,
    lbp: 'Balanced',
    lbpCls: 'text-slate-400',
    oa: '↓Sat Fat',
    oaCls: 'text-slate-500',
    osteo: '● [A]',
    osteoCls: 'text-emerald-700 dark:text-emerald-400 font-mono font-bold',
    detail:
      'Adequate Ca + Vit D + sunlight cuts total fx (RR 0.74) & hip fx (RR 0.61). Excess saturated fat linked to faster OA knee joint space narrowing.',
  },
  {
    domain: 'Smoking & Alcohol Cessation',
    mobileBadge: 'LBP & Osteo',
    mobileTone: 'slate' as ClinicalTone,
    lbp: '●',
    lbpCls: 'font-bold text-ink-900 dark:text-sky-300',
    oa: '—',
    oaCls: 'text-slate-300 dark:text-slate-600',
    osteo: '●',
    osteoCls: 'font-bold text-ink-900 dark:text-sky-300',
    detail:
      'Smoking ↑hip fx 84% (RR 1.84) & any fx 25% (RR 1.25). Alcohol >16 g/d (≥3 drinks/d) ↑hip fx (RR 1.68) & osteoporotic fx (RR 1.38).',
  },
];

const LBP_ITEMS = [
  {
    id: 'cauda' as const,
    label: 'Cauda Equina / Progressive Neuro Deficit',
    sublabel: 'Saddle numbness, bladder/bowel loss, worsening motor deficit',
  },
  {
    id: 'cancer' as const,
    label: 'Malignancy Suspicion',
    sublabel: 'Cancer Hx, unexplained wt loss, persistent/night pain',
  },
  {
    id: 'infect' as const,
    label: 'Spinal Infection Risk',
    sublabel: 'Documented fever, IVDU, recent bacteremia or spinal procedure',
  },
  {
    id: 'fracture' as const,
    label: 'Fracture / Systemic Red Flag',
    sublabel: 'Age >65y, osteoporosis/steroid risk, unresponsive >1 mo',
  },
  {
    id: 'chronic' as const,
    label: 'Chronic LBP (>12 wk) / Yellow Flags',
    sublabel: 'Psychosocial distress, nonorganic signs, work obstacles',
  },
];

export function HkMskPage() {
  // Tool 1A: OSTA & Osteoporosis Rx Triage
  const [ostaAge, setOstaAge] = useState(68);
  const [ostaWt, setOstaWt] = useState(52);
  const [ostaDxa, setOstaDxa] = useState<DxaOption>('none');
  const [ostaFlags, setOstaFlags] = useState({ fx: false, ckd: false, sec: false });

  const ostaResult = useMemo(() => {
    const ostaRaw = 0.2 * (ostaWt - ostaAge);
    const ostaDisp = ostaRaw.toFixed(1);
    const ostaTier = ostaRaw < -4 ? 'High Risk' : ostaRaw <= -1 ? 'Moderate Risk' : 'Low Risk';
    const lowWtNote = ostaWt < 45 ? ' Low body weight (<45 kg) risk factor present.' : '';
    const confirmedOsteo = ostaFlags.fx || ostaDxa === 'osteoporosis';

    let tone: 'emerald' | 'amber' | 'red' = 'emerald';
    let headline = 'Low OSTA Risk — Primary Prevention';
    let plan = '';

    if (confirmedOsteo) {
      tone = 'red';
      headline = ostaFlags.fx
        ? 'Clinical Osteoporosis (Fragility Fx)'
        : 'Osteoporosis (DXA T ≤−2.5)';
      const rxLine = ostaFlags.ckd
        ? 'AVOID bisphosphonates (eGFR <30 mL/min); consider Denosumab 60 mg SC every 6 months & refer specialist.'
        : 'Initiate anti-osteoporosis therapy [Grade A] (1st-line Bisphosphonate or Denosumab) + mandatory Ca & Vit D [A].';
      const refLine =
        ostaFlags.sec || (ostaFlags.fx && ostaDxa === 'normal')
          ? ' Refer specialist (secondary cause or fracture with normal BMD).'
          : '';
      plan = `${rxLine} Add resistance/impact exercise [B], fall prevention, & smoking/alcohol cessation.${refLine}${lowWtNote}`;
    } else if (ostaDxa === 'osteopenia' || ostaRaw < -4) {
      tone = ostaRaw < -4 ? 'red' : 'amber';
      headline =
        ostaDxa === 'none' ? 'Order DXA + Calculate FRAX' : 'Osteopenia — Stratify via FRAX';
      plan = `Calculate 10-yr fracture risk via FRAX & screen secondary causes (renal/liver labs). Start Ca + Vit D [A], resistance/impact exercise [B] & fall prevention. Consider pharmacological Rx [A] if high FRAX risk.${
        ostaFlags.ckd ? ' Note: eGFR <30 precludes bisphosphonates.' : ''
      }${ostaFlags.sec ? ' Refer specialist for suspected secondary cause.' : ''}${lowWtNote}`;
    } else if (ostaRaw <= -1) {
      tone = 'amber';
      headline = 'Moderate OSTA — Assess FRAX / DXA';
      plan = `Screen clinical risk factors (falls, menopause <45y, steroids, family Hx) & calculate FRAX; consider DXA. Counsel on Ca/Vit D [A], regular exercise [A/B], smoking & alcohol ≤16 g/d.${
        ostaFlags.sec ? ' Investigate/refer suspected secondary cause.' : ''
      }${lowWtNote}`;
    } else {
      tone = 'emerald';
      headline = 'Low OSTA Risk — Primary Prevention';
      plan = `Advise optimal physical activity [Grade A] (≥60 min 2–3×/wk resistance/multi-component), adequate dietary Ca + Vit D, smoking cessation, & alcohol ≤16 g/d.${
        ostaFlags.sec ? ' Evaluate suspected secondary bone loss.' : ''
      }`;
    }

    const eyebrow = `OSTA ${ostaDisp} (${ostaTier})`;
    const copyText = `HKRF Osteoporosis Triage: Age ${ostaAge}y, Wt ${ostaWt}kg, OSTA ${ostaDisp} (${ostaTier}), DXA: ${ostaDxa}${
      ostaFlags.fx ? ', Fragility Fx+' : ''
    }${ostaFlags.ckd ? ', eGFR <30' : ''}${
      ostaFlags.sec ? ', 2° Cause?' : ''
    }. Assessment: ${headline}. Plan: ${plan}`;

    return { tone, eyebrow, headline, plan, copyText };
  }, [ostaAge, ostaWt, ostaDxa, ostaFlags]);

  // Tool 1B: LBP Red Flag & Primary Care Triage
  const [lbpState, setLbpState] = useState({
    cauda: false,
    cancer: false,
    infect: false,
    fracture: false,
    chronic: false,
    nsaidRisk: false,
    intractable: false,
  });

  const lbpResult = useMemo(() => {
    const redCount = (['cauda', 'cancer', 'infect', 'fracture'] as const).filter(
      (k) => lbpState[k]
    ).length;
    const medAdvice = lbpState.nsaidRisk
      ? 'NSAIDs unsafe → prioritize non-pharm care; reasonable to trial paracetamol if no safe alternative.'
      : 'If non-pharm insufficient: Oral NSAID 1st-line [A] (lowest effective dose, shortest time).';

    let tone: 'emerald' | 'sky' | 'amber' | 'red' = 'emerald';
    let tier = 'Acute Non-Specific LBP';
    let plan = '';

    if (lbpState.cauda) {
      tone = 'red';
      tier = 'Immediate Surgical / ED';
      plan =
        'EMERGENCY REFERRAL: Suspected cauda equina or progressive neurological deficit requires immediate surgical evaluation & urgent MRI (Ch. 5.3.3).';
    } else if (lbpState.infect || lbpState.cancer || lbpState.fracture) {
      tone = 'red';
      tier = 'Targeted Imaging & Workup';
      const flags = [
        lbpState.cancer ? 'malignancy' : '',
        lbpState.infect ? 'spinal infection' : '',
        lbpState.fracture ? 'fracture/systemic' : '',
      ]
        .filter(Boolean)
        .join(', ');
      plan = `RED FLAG (${flags}): Order targeted imaging & laboratory workup; arrange urgent specialist assessment if infection or malignancy suspected.`;
    } else if (lbpState.intractable) {
      tone = 'amber';
      tier = 'Surgical Evaluation';
      plan = `Intractable LBP resistant to conservative care → refer specialist for surgical evaluation (Ch. 5.3.3). Continue MDT rehab & pain support. ${medAdvice}`;
    } else if (lbpState.chronic) {
      tone = 'sky';
      tier = 'Chronic LBP / Yellow Flags';
      plan = `Do NOT routinely image [A]. Advise structured exercise [A] (Pilates, McKenzie, core, functional restoration) + active self-mgmt + CBT/physio or MDT rehab for yellow flags. ${medAdvice}`;
    } else {
      tone = 'emerald';
      tier = 'Acute Non-Specific LBP';
      plan = `Do NOT routinely image [A]. Reassure, avoid bed rest, stay active & self-manage [A]; heat wrap helps at 5d. ${medAdvice}`;
    }

    const eyebrow = `${tier} · ${redCount} Red Flag${redCount === 1 ? '' : 's'}`;
    const copyText = `HKRF LBP Triage: ${tier} (${redCount} red flags${
      lbpState.chronic ? ', chronic/yellow flags' : ''
    }${lbpState.nsaidRisk ? ', NSAID CI' : ''}${
      lbpState.intractable ? ', intractable' : ''
    }). Plan: ${plan}`;

    return { tone, eyebrow, tier, plan, copyText };
  }, [lbpState]);

  return (
    <div className="space-y-5 sm:space-y-8">
      {/* SECTION 1: OVERVIEW */}
      <TopicOverview
        id="overview"
        sourceLine="Health Bureau, HKSAR · Hong Kong Reference Framework (First Edition, Dec 2022)"
        title="Common Musculoskeletal Problems in Primary Care — Clinical Reference Guide"
        audienceTag="LBP · OA Knee · Osteoporosis"
        tableHeading="Primary Care Rule"
        parameters={[
          { label: 'LBP 1st-Line', value: 'Stay Active [A]', sublabel: 'Avoid bed rest / X-ray', tone: 'emerald' },
          { label: 'Routine Imaging', value: 'Avoid LBP/OA', sublabel: 'LBP [A] / OA [B]', tone: 'red' },
          { label: 'LBP 1st-Line Drug', value: 'Oral NSAID [A]', sublabel: 'Lowest dose, shortest', tone: 'ink' },
          { label: 'OA Knee Core', value: 'Ex + ≥7.7% ↓Wt', sublabel: '10% ↓Wt → +28% func', tone: 'emerald' },
          { label: 'Osteoporosis Dx', value: 'DXA T ≤−2.5 / Fx', sublabel: 'Spine / prox femur', tone: 'amber' },
          { label: 'Bisphosph. Gate', value: 'eGFR ≥30 mL/min', sublabel: 'Check renal/liver labs', tone: 'slate' },
        ]}
        bottomLine={[
          {
            tag: '[Ch 5]',
            tone: 'emerald',
            content: (
              <>
                <strong>Low Back Pain (21.5% HK 30d prev; 52.4% in ≥85y):</strong> Reassure &amp; advise staying active/self-managing [A]; add structured exercise for chronic LBP [A]; oral NSAIDs 1st-line at lowest dose/shortest duration [A]. Do <em>not</em> routinely image [A].
              </>
            ),
          },
          {
            tag: '[Ch 6]',
            tone: 'sky',
            content: (
              <>
                <strong>OA Knee (Higher in Chinese women; 13% F / 7% M ≥80y in HK):</strong> Diagnose clinically — avoid routine X-rays [B]. Recommend physical exercise [A] &amp; weight loss (≥7.7–10%) if overweight/obese [A]; prevent via optimal weight &amp; avoiding knee injury [B].
              </>
            ),
          },
          {
            tag: '[Ch 7]',
            tone: 'amber',
            content: (
              <>
                <strong>Osteoporosis (45% F &amp; 13% M ≥65y in HK):</strong> Diagnose via DXA T ≤−2.5 or fragility fracture. Optimize Ca + Vit D [A], resistance/impact exercise [B], &amp; fall prevention; treat high fracture risk pharmacologically [A].
              </>
            ),
          },
          {
            tag: '[Ch 1–3]',
            tone: 'red',
            content: (
              <>
                <strong>Ageing HK &amp; Carer Care:</strong> 33.3% of HK will be ≥65y by 2039 (vs 18.4% in 2019). Shift from specialist-heavy care to empowered primary care, multidisciplinary teams, and proactive carer burnout prevention.
              </>
            ),
          },
        ]}
      />

      {/* SECTION 2: FIG 1 — DIAGNOSTIC CUTOFFS, DXA T-SCORE & OSTA */}
      <SectionCard
        id="diagnostics"
        tag="Fig 1"
        title="WHO Bone Density (DXA), OSTA Screening & Clinical Diagnosis Rules"
        subtitle="(Ch. 5–7)"
        headerRight={
          <span className="text-[10.5px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Lumbar Spine / Proximal Femur DXA · Clinical LBP &amp; OA
          </span>
        }
      >
        <div className="space-y-5">
          <div className="space-y-4">
            <SpectrumBar
              label="WHO DXA T-Score"
              sublabel="Spine / Proximal Femur"
              mobileBadge="Gold Standard"
              mobileBadgeTone="red"
              segments={[
                { label: 'Osteoporosis ≤ −2.5', widthPct: 36, tone: 'red' },
                { label: 'Osteopenia −2.5 to −1.0', widthPct: 34, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: 'Normal ≥ −1.0', widthPct: 30, tone: 'emerald', borderLeft: 'white' },
              ]}
              ticks={[
                { label: 'High Fx Risk', align: 'left' },
                { label: '−2.5 SD', leftPct: 36, bold: true, tone: 'red' },
                { label: '−1.0 SD', leftPct: 70, bold: true, tone: 'amber' },
                { label: 'Or Fragility Fx*', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="OSTA Index (Asians)"
              sublabel="0.2 × (Weight kg − Age)"
              segments={[
                { label: 'High Risk < −4 (DXA)', widthPct: 32, tone: 'red' },
                { label: 'Moderate −4 to −1', widthPct: 34, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: 'Low Risk > −1', widthPct: 34, tone: 'emerald', borderLeft: 'white' },
              ]}
              ticks={[
                { label: 'Older / <45 kg', align: 'left' },
                { label: '−4', leftPct: 32, bold: true, tone: 'red' },
                { label: '−1', leftPct: 66, bold: true, tone: 'amber' },
                { label: 'Pair w/ FRAX', align: 'right' },
              ]}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] num">
            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between gap-2">
                <span>Diagnostic &amp; Imaging Rules</span>
                <span className="font-mono text-red-700 dark:text-red-400">Avoid Routine Scans</span>
              </div>
              <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                <div className="p-2.5 rounded-xs bg-red-50/70 dark:bg-red-950/35 border border-red-300 dark:border-red-800">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-xs text-red-800 dark:text-red-300">
                      OSTEOPOROSIS (Ch. 7.2)
                    </span>
                    <span className="font-mono text-[10px] font-bold text-red-700 dark:text-red-400">
                      DXA T ≤−2.5 or Fx
                    </span>
                  </div>
                  <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">
                    Clinical diagnosis valid with <strong>fragility fracture</strong> (spine, hip, wrist, humerus, rib, pelvis). Use <strong>FRAX / OSTA</strong>; check labs (renal/liver; <strong>eGFR &lt;30</strong> precludes bisphosphonates).
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-xs bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-300 dark:border-emerald-800">
                    <div className="font-mono font-bold text-xs text-emerald-800 dark:text-emerald-300">
                      LBP [Grade A]
                    </div>
                    <div className="font-mono text-[9.5px] text-slate-500 dark:text-slate-400">
                      No routine X-ray / MRI
                    </div>
                    <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">
                      Image <strong>only</strong> if red flags or likely to change management.
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xs bg-sky-50/60 dark:bg-sky-950/25 border border-sky-300 dark:border-sky-800">
                    <div className="font-mono font-bold text-xs text-sky-800 dark:text-sky-300">
                      OA KNEE [Grade B]
                    </div>
                    <div className="font-mono text-[9.5px] text-slate-500 dark:text-slate-400">
                      Clinical diagnosis
                    </div>
                    <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">
                      Only 10% clinical–X-ray agreement; rule out atypical mimics.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Hong Kong Epidemiology &amp; Risk Drivers (Ch. 1, 5–7)
              </div>
              <ul className="p-3 space-y-1.5 text-slate-700 dark:text-slate-300 leading-snug">
                <li>
                  • <strong>LBP (Ch. 1.2, 5.1):</strong> Lifetime 58–84%; HK 30d prev <strong>21.5%</strong> (≥15y) rising to <strong>52.4%</strong> (≥85y). Risks: smoking, obesity, occupation, psychological distress, low activity.
                </li>
                <li>
                  • <strong>OA Knee (Ch. 1.2, 6.1):</strong> HK ≥80y: <strong>13% F / 7% M</strong> (Chinese women higher than Caucasian). Risks: obesity (RR 4.55; +35%/5 BMI), ACL/meniscal tear (HR 8.2/7.6), squatting/kneeling.
                </li>
                <li>
                  • <strong>Osteoporosis (Ch. 1.2, 7.1):</strong> CUHK ≥65y: <strong>45% F / 13% M</strong> (+42%/47% osteopenia). Higher hip fx incidence in HK/East Asia than US/Europe.
                </li>
                <li>
                  • <strong>Bone Risks:</strong> Weight <strong>&lt;45 kg</strong>, menopause &lt;40/40–45y, smoking (hip fx RR 1.84), alcohol <strong>&gt;16 g/d</strong> (≥3 drinks/d, hip RR 1.68), prior falls (OR 4.0), steroids.
                </li>
              </ul>
            </div>
          </div>

          <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-snug">
            <strong>*Note:</strong> Fragility fracture (fall from standing height or less) establishes a clinical diagnosis of osteoporosis even prior to DXA. In OA knee, Kellgren–Lawrence ≥2 asymptomatic findings are frequent in middle-aged/elderly adults — always exclude sepsis, tumour, meniscal root tear, or SONK.
          </p>
        </div>
      </SectionCard>

      {/* SECTION 3: INTERACTIVE TOOLS */}
      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <ToolCard
          tag="Tool 1A"
          title="OSTA & Osteoporosis Rx Triage"
          subtitle="(Ch. 7)"
          onReset={() => {
            setOstaAge(68);
            setOstaWt(52);
            setOstaDxa('none');
            setOstaFlags({ fx: false, ckd: false, sec: false });
          }}
          output={
            <ToolOutputBox
              tone={ostaResult.tone}
              eyebrow={ostaResult.eyebrow}
              title={ostaResult.headline}
              copyText={ostaResult.copyText}
            >
              <p>{ostaResult.plan}</p>
            </ToolOutputBox>
          }
        >
          <RangeStepper
            label="1. Patient Age (Years)"
            hint="OSTA validated for Asian adults"
            value={ostaAge}
            min={40}
            max={95}
            onChange={setOstaAge}
          />
          <RangeStepper
            label="2. Body Weight (kg)"
            hint="HKRF risk factor if <45 kg"
            value={ostaWt}
            min={30}
            max={110}
            onChange={setOstaWt}
          />
          <SegmentedControl<DxaOption>
            label="3. DXA T-Score (If Available)"
            value={ostaDxa}
            onChange={setOstaDxa}
            cols={4}
            activeTone={ostaDxa === 'osteoporosis' ? 'red' : 'ink'}
            options={[
              { value: 'none', label: 'No DXA' },
              { value: 'normal', label: 'T ≥−1.0' },
              { value: 'osteopenia', label: '−1 to −2.5' },
              { value: 'osteoporosis', label: 'T ≤−2.5' },
            ]}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
            <FlagToggle
              label="Fragility Fx"
              sublabel="Clinical Dx"
              active={ostaFlags.fx}
              tone="red"
              onToggle={() => setOstaFlags((p) => ({ ...p, fx: !p.fx }))}
            />
            <FlagToggle
              label="eGFR <30"
              sublabel="No bisphosph."
              active={ostaFlags.ckd}
              tone="amber"
              onToggle={() => setOstaFlags((p) => ({ ...p, ckd: !p.ckd }))}
            />
            <FlagToggle
              label="2° Cause?"
              sublabel="Screen / refer"
              active={ostaFlags.sec}
              tone="sky"
              onToggle={() => setOstaFlags((p) => ({ ...p, sec: !p.sec }))}
            />
          </div>
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          tagTone="red"
          title="LBP Red Flag & Primary Care Triage"
          subtitle="(Ch. 5)"
          onReset={() =>
            setLbpState({
              cauda: false,
              cancer: false,
              infect: false,
              fracture: false,
              chronic: false,
              nsaidRisk: false,
              intractable: false,
            })
          }
          output={
            <ToolOutputBox
              tone={lbpResult.tone}
              eyebrow={lbpResult.eyebrow}
              title={lbpResult.tier}
              copyText={lbpResult.copyText}
            >
              <p>{lbpResult.plan}</p>
            </ToolOutputBox>
          }
        >
          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            {LBP_ITEMS.map((item, idx) => (
              <YesNoRow
                key={item.id}
                label={
                  <span>
                    <span className="font-mono text-ink-700 dark:text-sky-400 mr-1">
                      {idx + 1}.
                    </span>
                    <strong className="text-slate-900 dark:text-white">{item.label}</strong>
                  </span>
                }
                sublabel={item.sublabel}
                value={lbpState[item.id]}
                onToggle={() =>
                  setLbpState((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                }
              />
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-1.5">
            <FlagToggle
              label="NSAID Contraindicated"
              sublabel="GI, liver, or cardiorenal risk"
              active={lbpState.nsaidRisk}
              tone="amber"
              onToggle={() => setLbpState((p) => ({ ...p, nsaidRisk: !p.nsaidRisk }))}
            />
            <FlagToggle
              label="Intractable / Failed Rx"
              sublabel="Resistant to conservative care"
              active={lbpState.intractable}
              tone="red"
              onToggle={() => setLbpState((p) => ({ ...p, intractable: !p.intractable }))}
            />
          </div>
        </ToolCard>
      </section>

      {/* SECTION 4: FIG 2 — PRIMARY CARE MANAGEMENT ALGORITHM */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="Primary Care Management Algorithm — LBP, OA Knee & Osteoporosis"
        subtitle="(Ch. 5–7)"
        rootEyebrow="Patient-Centred Primary Care Foundation (All 3 Conditions)"
        rootTitle="Holistic Assessment · Shared Decision-Making · Dispel Misconceptions · Non-Pharmacological First · Empower Carers"
        urgentCallout={
          <>
            <strong>Red Flags / Sepsis / Cauda Equina?</strong> → Urgent Imaging / Specialist
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'lbpacute', label: 'Acute LBP' },
          { id: 'lbpchronic', label: 'Chronic LBP' },
          { id: 'oaknee', label: 'OA Knee' },
          { id: 'osteoporosis', label: 'Osteoporosis' },
        ]}
        branches={[
          {
            id: 'lbpacute',
            stepTag: 'Ch. 5 · Acute LBP',
            title: 'Reassure & Stay Active [A]',
            tone: 'emerald',
            body: (
              <ul className="space-y-1">
                <li>• Avoid bed rest; continue usual work/activity; heat wrap helps at 5d</li>
                <li>
                  • Do <strong>not</strong> offer routine X-ray/MRI [A]
                </li>
                <li>
                  • If inadequate: <strong>Oral NSAID [A]</strong> (lowest dose, shortest time)
                </li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">
                58% pain ↓ &amp; 82% RTW in 1 mo
              </span>
            ),
          },
          {
            id: 'lbpchronic',
            stepTag: 'Ch. 5 · Chronic LBP',
            title: 'Exercise + Self-Mgmt [A]',
            tone: 'sky',
            body: (
              <ul className="space-y-1">
                <li>
                  • Staying active alone insufficient; add <strong>Pilates / McKenzie / core</strong> [A]
                </li>
                <li>• Self-mgmt (face-to-face or internet)</li>
                <li>
                  • Yellow flags → <strong>CBT + physio</strong> or <strong>MDT rehab</strong>; oral NSAID if needed
                </li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-sky-800 dark:text-sky-300">
                Avoid routine opioids / gabapentin
              </span>
            ),
          },
          {
            id: 'oaknee',
            stepTag: 'Ch. 6 · OA Knee',
            title: 'Exercise [A] + ↓Weight [A]',
            tone: 'amber',
            body: (
              <ul className="space-y-1">
                <li>• Clinical Dx (no routine X-ray [B]); counter &quot;exercise harms joint&quot; myth</li>
                <li>
                  • Target <strong>≥7.7–10% weight loss</strong> if overweight/obese
                </li>
                <li>
                  • Meds: <strong>Topical/Oral NSAID</strong>, IA steroid (1–6 wk), or <strong>Duloxetine</strong>
                </li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">
                Refer surgery if end-stage / failed Rx
              </span>
            ),
          },
          {
            id: 'osteoporosis',
            stepTag: 'Ch. 7 · Osteoporosis',
            title: 'Ca/Vit D + Bone Rx [A]',
            tone: 'red',
            body: (
              <ul className="space-y-1">
                <li>
                  • Lifestyle first: <strong>Ca + Vit D [A]</strong>, resistance/impact ex [B], fall prev
                </li>
                <li>• Stop smoking &amp; alcohol &gt;16 g/d; minimize glucocorticoids</li>
                <li>
                  • High fx risk → <strong>Bisphosphonate</strong> (eGFR ≥30), <strong>Denosumab</strong>, or specialist Rx
                </li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-red-700 dark:text-red-400">
                Always pair drug Rx w/ Ca + Vit D
              </span>
            ),
          },
        ]}
        bottomContent={
          <div className="space-y-2">
            <div className="border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 rounded-xs px-4 py-2.5 text-[11.5px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-ink-700 dark:text-sky-400 mr-1.5">
                Imaging Stewardship Rule
              </span>
              Routine imaging does <strong>not</strong> improve outcomes in non-specific LBP [Grade A] and has poor clinical–radiological concordance (10%) in typical OA knee [Grade B]. Order targeted imaging <strong>only</strong> for red flags, atypical knee mimics, or pre-operative planning.
            </div>
            <div className="border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/25 rounded-xs px-4 py-2 text-[11px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300 mr-1.5">
                Grade A Core Evidence Summary
              </span>
              <strong>Physical activity</strong> prevents LBP &amp; bone loss · <strong>Staying active + self-management</strong> (LBP) · <strong>Structured exercise</strong> (chronic LBP &amp; OA knee) · <strong>Weight loss</strong> (OA knee) · <strong>Oral NSAIDs</strong> (LBP 1st-line) · <strong>Ca/Vit D &amp; anti-osteoporosis therapy</strong> (high fracture risk).
            </div>
          </div>
        }
      />

      {/* SECTION 5: FIG 3 — PHARMACOTHERAPY MATRIX */}
      <SectionCard
        id="pharmacology"
        tag="Fig 3"
        title="MSK Analgesics & Anti-Osteoporosis Pharmacotherapy Matrix"
        subtitle="(Ch. 5.3.2, 6.3.2, 7.3.2)"
        bodyClassName="p-0"
        headerRight={
          <div className="flex items-center gap-2.5 text-[10.5px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs" />
              1st-Line
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-sky-600 rounded-xs" />
              Osteoporosis Rx
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-amber-500 rounded-xs" />
              2nd-Line / Caution
            </span>
          </div>
        }
      >
        {/* Mobile-First Flattened Drug Cards */}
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

        {/* Desktop & Print Table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse num min-w-[760px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-4 font-semibold w-52">Class / Prototype Agents</th>
                <th className="py-2.5 px-3 font-semibold w-36">HKRF Role</th>
                <th className="py-2.5 px-3 font-semibold w-40">Target / Threshold</th>
                <th className="py-2.5 px-3 font-semibold">HKRF Evidence Metrics &amp; Safety Monitoring</th>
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

        {/* Evidence Caveats Footer */}
        <div className="px-4 sm:px-5 py-3 bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 grid sm:grid-cols-2 gap-3 text-[11px] num">
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900">
            <div className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">
              Intra-Articular Hyaluronic Acid (OA Knee · Ch. 6.3.2f)
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              RCT meta-analysis showed <strong>no clinically significant pain reduction</strong> (WMD −3.62, 95% CI −5.57 to −1.68) because even the lower bound failed to reach the minimum clinically important improvement (WMD −8.3).
            </p>
          </div>
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900">
            <div className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300">
              Mandatory Calcium + Vitamin D Adjunct (Ch. 7.3.1–7.3.2)
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              <strong>All</strong> patients receiving pharmacological osteoporosis therapy must receive Ca + Vit D supplementation if dietary intake is inadequate. Combined Ca+Vit D reduces total fractures (<strong>RR 0.74</strong>) and hip fractures (<strong>RR 0.61</strong>) [1++].
            </p>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 6: FIG 4A & 4B — NON-PHARM & CARER EMPOWERMENT */}
      <section id="nonpharm-empower" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard
          tag="Fig 4A"
          title="LBP & OA Knee Non-Pharm Evidence"
          subtitle="(Ch. 5–6)"
          headerRight={
            <span className="font-mono text-[10.5px] font-bold text-emerald-700 dark:text-emerald-400">
              Grade A Core
            </span>
          }
          bodyClassName="p-4 flex-1 flex flex-col justify-between space-y-2.5 text-xs"
          className="flex flex-col"
        >
          <div className="space-y-2">
            <div className="p-2.5 rounded-xs border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0">01</span>
              <div className="leading-snug text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Chronic LBP Exercise [A] &amp; Self-Mgmt:</strong> Exercise cuts pain <strong>−6.8 to −18.7/100</strong> (sustained 12 mo: −11.8); <strong>Pilates, McKenzie &amp; functional restoration</strong> perform best. Self-mgmt (face-to-face or internet) improves pain/disability &gt;26 wks. <em>Acute LBP:</em> stay active + heat wrap (specific exercise not superior to usual care).
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 mt-0.5 shrink-0">02</span>
              <div className="leading-snug text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">LBP Adjuncts (Yellow Flags / Persistent):</strong> <strong>CBT + physio</strong> (pain SMD 0.92, function 1.01) &amp; <strong>MDT rehab</strong> (benefits ≥12 mo). Spinal manipulation (acute pain −9.95; transient soreness 50–67%), acupuncture (small pain relief), massage (chronic short-term), diet coaching (↓pain interference).
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-sky-800 dark:text-sky-300 mt-0.5 shrink-0">03</span>
              <div className="leading-snug text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">OA Knee Exercise &amp; Weight Loss [A]:</strong> Exercise reduces pain <strong>12/100</strong> &amp; improves function <strong>10/100</strong> (safe 3–30 mo: walking, cycling, Tai Chi, strengthening — no ↑structural OA or ↑TKR). Weight loss <strong>≥7.7%</strong> meets WOMAC MCID; <strong>10% ↓weight</strong> improves function by <strong>28%</strong>.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 mt-0.5 shrink-0">04</span>
              <div className="leading-snug text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">OA Knee Conditional Adjuncts (Ch. 6.3.1c):</strong> Manual therapy (needs ≥4 wks), low-level laser (pain −14.2 to −23.2), ESWT, heat (pain), CBT (SMD −0.22), PEMF (function). <em>Weak/inconclusive:</em> knee braces, insoles, TENS (4%), walking aids (use if poor balance), ↓saturated fat diet.
              </div>
            </div>
          </div>
          <div className="px-3 py-2 rounded-xs bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-[10.5px] text-amber-900 dark:text-amber-200">
            <strong>Counter Misconceptions (Ch. 6.3.1):</strong> Explicitly ask OA knee patients about their beliefs — address the common myth that &quot;exercise wears out or worsens knee OA&quot; to boost adherence to non-surgical care.
          </div>
        </SectionCard>

        <SectionCard
          tag="Fig 4B"
          title="Bone Training & Carer Empowerment"
          subtitle="(Ch. 3, 7)"
          headerRight={
            <span className="font-mono text-[10.5px] font-bold text-ink-800 dark:text-sky-300">
              Holistic Support
            </span>
          }
          bodyClassName="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2.5"
          className="flex flex-col"
        >
          {/* Mobile stacked cards */}
          <div className="md:hidden print:hidden space-y-2 text-xs num">
            {BONE_TRAINING_ROWS.map((row) => (
              <div
                key={row.domain}
                className="border border-slate-200 dark:border-slate-700 rounded-xs p-2.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">{row.domain}</span>
                  <EvidencePill label={row.badge} tone={row.tone} />
                </div>
                <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
                  <strong>Protocol:</strong> {row.protocol}
                </p>
                <p className="text-[10.5px] text-slate-600 dark:text-slate-400 leading-snug">
                  <strong>Impact:</strong> {row.impact}
                </p>
              </div>
            ))}
          </div>

          {/* Desktop & Print compact table */}
          <div className="hidden md:block print:block">
            <table className="w-full table-fixed text-[10.5px] border-collapse text-left num">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 font-mono font-bold text-slate-700 dark:text-slate-200">
                  <th className="w-[118px] border border-slate-300 dark:border-slate-700 py-1.5 px-2">Domain</th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-2">HKRF Recommendation / Protocol</th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-2">Evidence / Impact</th>
                </tr>
              </thead>
              <tbody>
                {BONE_TRAINING_ROWS.map((row) => (
                  <tr key={row.domain}>
                    <td className={`border border-slate-300 dark:border-slate-700 px-2 py-2 align-top ${row.rowBg}`}>
                      <div className="font-bold text-slate-900 dark:text-white">{row.domain}</div>
                      <div className="mt-1">
                        <EvidencePill label={row.badge} tone={row.tone} />
                      </div>
                    </td>
                    <td className="border border-slate-300 dark:border-slate-700 px-2 py-2 align-top text-slate-700 dark:text-slate-300 leading-snug">
                      {row.protocol}
                    </td>
                    <td className="border border-slate-300 dark:border-slate-700 px-2 py-2 align-top text-slate-600 dark:text-slate-300 leading-snug">
                      {row.impact}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
            <strong>Sex Difference in Bone Exercise:</strong> Postmenopausal women respond well to multi-component/resistance training; men show smaller BMD changes with exercise alone.
          </p>
        </SectionCard>
      </section>

      {/* SECTION 7: FIG 5 — ASSESSMENT & RED-FLAG DIFFERENTIAL */}
      <SectionCard
        id="assessment-redflags"
        tag="Fig 5"
        tagTone="red"
        title="Structured Primary Care Assessment & Red-Flag Differential"
        subtitle="(Ch. 5.2, 6.2, 7.2)"
        headerRight={
          <span className="font-mono text-[10.5px] font-bold text-amber-800 dark:text-amber-300">
            Rule Out Serious Pathology First
          </span>
        }
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'lbp-assess',
              badge: 'Low Back Pain',
              subtitle: 'Ch. 5.2 · Red & Yellow Flags',
              title: 'Distinguish serious/nerve-root disease from mechanical LBP',
              tone: 'emerald',
              items: [
                <>
                  <strong>History &amp; Exam:</strong> Clinical, disability &amp; work impact; inspect, palpate, ROM + neuro exam (SLR).
                </>,
                <>
                  <strong>Systemic Red Flags:</strong> Cancer Hx, age &gt;65y, weight loss, &gt;1 mo / persistent / night pain, unresponsive Rx, fever, IVDU, bacteremia, spinal procedure.
                </>,
                <>
                  <strong>Psychosocial:</strong> Nonorganic signs → screen distress &amp; obstacles to return to work.
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">
                  No routine imaging unless alters Rx [A]
                </span>
              ),
            },
            {
              id: 'oa-assess',
              badge: 'OA Knee',
              subtitle: 'Ch. 6.2 · Exclude Mimics',
              title: 'Middle-aged/older w/ pain, stiffness, weakness or deformity',
              tone: 'amber',
              items: [
                <>
                  <strong>Holistic Impact:</strong> Assess function, QoL, work, mood, sleep, relationships, leisure &amp; expectations.
                </>,
                <>
                  <strong>Life / Limb Threatening:</strong> Rule out joint infection (septic arthritis), malignancy &amp; locally aggressive MSK tumour.
                </>,
                <>
                  <strong>Joint Threatening (Rapid OA):</strong> Rule out meniscal root tear, full-thickness/width radial tear, and spontaneous osteonecrosis (SONK).
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">
                  Typical presentation = Clinical Dx [B]
                </span>
              ),
            },
            {
              id: 'osteo-assess',
              badge: 'Osteoporosis',
              subtitle: 'Ch. 7.2 · Silent Until Fx',
              title: 'Identify high fracture risk, 2° causes & drug contraindications',
              tone: 'red',
              items: [
                <>
                  <strong>Diagnosis:</strong> DXA lumbar spine/proximal femur T ≤−2.5 OR fragility fracture (spine, hip, wrist, humerus, rib, pelvis).
                </>,
                <>
                  <strong>Risk Tools:</strong> Free online <strong>FRAX</strong> calculator or <strong>OSTA</strong> (age &amp; weight) + measure height/weight &amp; fall risk.
                </>,
                <>
                  <strong>Lab Workup:</strong> Exclude secondary causes (renal/liver) &amp; verify <strong>eGFR ≥30 mL/min</strong> before bisphosphonates.
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-red-800 dark:text-red-300">
                  Check comorbidities, smoking &amp; alcohol
                </span>
              ),
            },
          ]}
          bundleTitle="HKRF Integrated Primary Care & Continuity Bundle (Ch. 2, 3 & 8)"
          bundleItems={[
            <>
              <strong>Family Doctor Continuity:</strong> First-contact, holistic management of MSK symptoms, mood/depression &amp; concurrent chronic diseases.
            </>,
            <>
              <strong>Multidisciplinary Team:</strong> Coordinate nurses, physiotherapists, occupational therapists, dietitians &amp; pharmacists in the community.
            </>,
            <>
              <strong>Early Functional Support:</strong> Address work obstacles &amp; disability early to prevent work loss, isolation &amp; chronicity.
            </>,
            <>
              <strong>Primary–Secondary Interface:</strong> Use local triage protocols &amp; GPs with special MSK interest to ease specialist clinic queues.
            </>,
          ]}
        />
      </SectionCard>

      {/* SECTION 8: TABLE 1 — PREVENTION & LIFESTYLE MATRIX */}
      <SectionCard
        id="prevention"
        tag="Tbl 1"
        title="Primary Prevention & Modifiable Risk Matrix"
        subtitle="(Ch. 5.1, 6.1, 7.1)"
        bodyClassName="p-0"
      >
        {/* Mobile-First Flattened List */}
        <div className="md:hidden print:hidden divide-y divide-slate-100 dark:divide-slate-800 text-xs num">
          {PREVENTION_ROWS.map((row) => (
            <div key={row.domain} className="px-4 py-2.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-white">{row.domain}</span>
                <EvidencePill label={row.mobileBadge} tone={row.mobileTone} />
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                {row.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop & Print Matrix Table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse min-w-[600px] num">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2 px-4 font-semibold w-52">Prevention Domain</th>
                <th className="py-2 px-3 font-semibold text-center w-20">LBP</th>
                <th className="py-2 px-3 font-semibold text-center w-24">OA Knee</th>
                <th className="py-2 px-3 font-semibold text-center w-24">Osteoporosis</th>
                <th className="py-2 px-4 font-semibold">Actionable HKRF Standard &amp; Quantitative Evidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11.5px]">
              {PREVENTION_ROWS.map((row) => (
                <tr key={row.domain}>
                  <td className="py-2 px-4 font-semibold text-slate-900 dark:text-white">
                    {row.domain}
                  </td>
                  <td className={`py-2 px-3 text-center text-[10px] ${row.lbpCls}`}>{row.lbp}</td>
                  <td className={`py-2 px-3 text-center text-[10px] ${row.oaCls}`}>{row.oa}</td>
                  <td className={`py-2 px-3 text-center text-[10px] ${row.osteoCls}`}>
                    {row.osteo}
                  </td>
                  <td className="py-2 px-4 text-slate-600 dark:text-slate-300 leading-snug">
                    {row.detail}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800">
          <CollapsiblePearls
            items={[
              {
                title: 'Prognosis & Natural History: Acute vs Chronic Low Back Pain (Ch. 5.3.1)',
                badge: 'Ch. 5.3.1',
                tone: 'emerald',
                content: (
                  <p>
                    <strong>Acute LBP:</strong> Rapid improvement occurs within 1 month — mean <strong>58% reduction in pain</strong>, <strong>58% reduction in disability</strong>, and <strong>82% return to work</strong> among those initially off work [2+]. Advising bed rest offers no pain advantage over staying active (SMD 0.0) and worsens function slightly; 7 vs 2 days bed rest increases work absence (5.6 vs 3.1 days, p=0.01) [1++]. <strong>Chronic LBP:</strong> Cumulative probability of being pain-free is 35% at 9 months and 42% at 12 months; 47% recover from pain-related disability by 12 months [2+].
                  </p>
                ),
              },
              {
                title: 'Hong Kong Population Burden & Global GBD Context (Ch. 1.1–1.2)',
                badge: 'HK Epi',
                tone: 'sky',
                content: (
                  <p>
                    Globally, 1.71 billion people live with MSK conditions (149 million YLDs, 17% of all YLDs), with LBP as the single leading cause of disability. In Hong Kong, residents aged ≥65y are projected to jump from <strong>18.4% (2019) to 33.3% (2039)</strong>. Local data show 21.5% 30-day LBP prevalence (rising from 5.1% in ages 15–24 to 52.4% in ≥85y), higher symptomatic/radiographic OA knee in Chinese women than Caucasians (Beijing ≥60y: 42.8% radiographic / 15.0% symptomatic women vs 21.5% / 5.6% men), and <strong>45% osteoporosis / 42% osteopenia in HK women ≥65y</strong> (13% / 47% in men ≥65y).
                  </p>
                ),
              },
            ]}
          />
        </div>
      </SectionCard>

      {/* SECTION 9: TABLE 2 — REFERRAL TRIAGE */}
      <ReferralTriage
        id="referrals"
        tag="Tbl 2"
        title="Emergency, Surgical & Specialist Referral Triage Matrix"
        subtitle="(Ch. 5.3.3, 6.3.3, 7.3.3)"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Immediate / Urgent ED',
            tone: 'red',
            items: [
              <>
                <strong>LBP Surgical Emergencies:</strong> Suspected <strong>cauda equina syndrome</strong> or <strong>severe / worsening neurological deficits</strong> (immediate surgical evaluation).
              </>,
              <>
                <strong>Spinal Infection / Malignancy:</strong> Fever, IVDU, recent bacteremia/spinal procedure, or suspected spinal metastasis / unstable fracture.
              </>,
              <>
                <strong>Life / Limb-Threatening Knee:</strong> Suspected <strong>septic arthritis</strong>, malignancy, or locally aggressive musculoskeletal tumour.
              </>,
              <>
                <strong>Joint-Threatening Knee / Acute Fx:</strong> Meniscal root tear, full-thickness radial tear, <strong>SONK</strong>, or acute hip/pelvic/unstable fragility fracture.
              </>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'Orthopaedics / Endocrine',
            tone: 'amber',
            items: [
              <>
                <strong>LBP Elective Surgery:</strong> Intractable LBP resistant to appropriate conservative &amp; multidisciplinary rehabilitation.
              </>,
              <>
                <strong>OA Knee Surgery:</strong> Persistent symptoms despite non-operative care or <strong>end-stage OA knee</strong> for surgical/arthroplasty evaluation.
              </>,
              <>
                <strong>Osteoporosis — Severe / Refractory:</strong> Unexpectedly severe/unusual features, <strong>inadequate response</strong> despite compliance, or <strong>fractures despite Rx / normal BMD</strong>.
              </>,
              <>
                <strong>Osteoporosis — Complex / Secondary:</strong> Secondary cause suspected/identified, contraindications to standard Rx (e.g. eGFR &lt;30), complex comorbidities, or serious AEs.
              </>,
            ],
          },
          {
            priorityLabel: 'Routine / MDT',
            title: 'Community Primary Care',
            tone: 'slate',
            items: [
              <>
                Manage uncomplicated LBP, typical OA knee, and primary osteoporosis in primary care with physiotherapists, occupational therapists, dietitians, pharmacists, nurses, primary care doctors with special MSK interest, and NGO/charity carer support services.
              </>,
            ],
          },
        ]}
        sourceNote={
          <>
            Source: <em>Health Bureau, HKSAR. Hong Kong Reference Framework for Common Musculoskeletal Problems in Primary Care Settings</em> (First Edition, December 2022).
          </>
        }
      />
    </div>
  );
}
