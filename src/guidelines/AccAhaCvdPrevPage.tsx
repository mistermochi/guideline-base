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

type CprAge = 'lt30' | '30to39' | '40to75' | 'gt75';
type AsaAge = 'lt40' | '40to59' | '60to70' | 'gt70';

interface EnhancerRow {
  name: string;
  sub: string;
  markers: string;
  tag: string;
  tone: ClinicalTone;
  note: string;
}

const ENHANCER_DATA: EnhancerRow[] = [
  {
    name: 'Family History of Premature ASCVD',
    sub: 'Sec 3.3.4',
    markers: '1st-deg relative: Men <55y, Women <65y (HR 1.5–2.5; higher in siblings)',
    tag: 'COR 1 / 2a',
    tone: 'emerald',
    note: 'Screen routinely in adults & children ≥2y (COR 1). Measure Lp(a), ApoB, fasting lipids & BP every 3 years (COR 1). Note: CAC = 0 may NOT fully de-risk very strong family history.',
  },
  {
    name: 'High-Risk Ancestry & SDOH',
    sub: 'Sec 3.3.6 / 3.1.1.1',
    markers: 'South Asian (2× risk), Filipino; Area Deprivation (ZIP/SDI)',
    tag: 'COR 1 / 2a',
    tone: 'emerald',
    note: 'Race is a social construct — removed from PREVENT. Assess SDOH (5A model, COR 1) & use Asian adiposity cutoffs (BMI ≥23, WC ≥80W/90M cm).',
  },
  {
    name: 'Lipid & Inflammatory Biomarkers',
    sub: 'Table 8',
    markers:
      'Lp(a) ≥125 nmol/L; ApoB ≥1.2 g/L; LDL 4.1–4.9 mmol/L; TG ≥2.0 non-fast / ≥1.7 fast mmol/L; hsCRP ≥2 mg/L (>1×)',
    tag: 'COR 2a',
    tone: 'amber',
    note: 'Measure Lp(a) at least ONCE in all adults. Elevated LDL 4.1–4.9 mmol/L carries +70% long-term CVD mortality even at low 10-y risk.',
  },
  {
    name: 'Female-Specific: APOs & Reproductive',
    sub: 'Sec 3.3.1 / Tbl 12',
    markers:
      'Preeclampsia (RR 2.87 CAD/HF), Gest HTN, GDM, Preterm, Abruption, Stillbirth, PMOS (PCOS), Endometriosis, Menarche ≤10/≥15y, Breast/GYN Cancer Rx',
    tag: 'COR 1 / 2a / 2b',
    tone: 'emerald',
    note: 'Take reproductive/OB history in all adults (COR 1); ≥2 APOs compound risk. Optimize RFs preconception & 4th trimester (3–12w postpartum, COR 2a). Consider CAC ages 40–60y w/ preeclampsia & <5% risk (COR 2b). Breastfeeding ≤12m is protective.',
  },
  {
    name: 'Perimenopause & Menopause Transition',
    sub: 'Sec 3.3.1.2',
    markers:
      'Early (<45y) / Premature (<40y) menopause, BSO, accelerated visceral fat & ↑LDL/Lp(a)',
    tag: 'COR 1 / COR 3 NB',
    tone: 'red',
    note: 'Reassess ASCVD risk at perimenopause/menopause & before MHT (COR 1). Oral MHT is NOT recommended solely for ASCVD prevention (COR 3: No Benefit, A). Prefer transdermal MHT or nonhormonal NK antagonists (fezolinetant, elinzanetant) if VMS Rx needed.',
  },
  {
    name: 'Male-Specific: Vasculogenic ED',
    sub: 'Sec 3.3.2',
    markers: 'ED w/ cardiometabolic RFs (excluding primary psychogenic or drug cause)',
    tag: 'COR 2a',
    tone: 'amber',
    note: 'Precedes clinical ASCVD by 2–5 years; use as enhancer at borderline 3–<5% risk. PDE5 inhibitors are safe. Low testosterone has inconclusive evidence as an independent enhancer.',
  },
  {
    name: 'People Living With HIV',
    sub: 'Sec 3.3.5 (REPRIEVE)',
    markers: 'Ages 40–75y on stable ART (+50–100% ASCVD risk)',
    tag: 'COR 1 (B-R)',
    tone: 'emerald',
    note: 'Statin therapy RECOMMENDED (COR 1, B-R; REPRIEVE pitavastatin 4 mg: −35% MACE, ↓noncalcified plaque). In adults <40y w/ borderline risk, treat HIV as risk enhancer (COR 2a).',
  },
  {
    name: 'Chronic Inflammatory & Autoimmune',
    sub: 'Sec 3.3.5',
    markers: 'RA (+50–100%), SLE, Psoriasis/PsA/AS (+50%), IBD (+25%), Multiple Sclerosis (+30%)',
    tag: 'COR 2a',
    tone: 'amber',
    note: 'Risk scores underestimate risk; note "lipid paradox" in active RA (low cholesterol despite high risk). Persistent hsCRP >3 mg/L in remission signals high risk; consider CAC.',
  },
];

const DIET_SCORES = [
  { name: 'DASH-Style', score: 100, cls: 'bg-emerald-600' },
  { name: 'Pescatarian', score: 92, cls: 'bg-emerald-600' },
  { name: 'Mediterranean', score: 89, cls: 'bg-emerald-600' },
  { name: 'Ovo / Lacto Vegetarian', score: 86, cls: 'bg-emerald-600' },
  { name: 'Vegan (>10% fat) & Low-Fat', score: 78, cls: 'bg-sky-600' },
  { name: 'Very-Low Fat (<10% fat)', score: 72, cls: 'bg-amber-500' },
  { name: 'Low Carbohydrate', score: 64, cls: 'bg-amber-500' },
  { name: 'Paleo', score: 53, cls: 'bg-red-600' },
  { name: 'Ketogenic (Very-Low Carb)', score: 31, cls: 'bg-red-700' },
];

const PEDIATRIC_ROWS = [
  {
    domain: 'BMI / BP / Lipids',
    detail:
      'BMI %ile ≥2y (COR 1) & BP ≥3y (COR 1) annually; Universal lipids 9–11y (COR 1) or age 2y if FH / premature ASCVD FH.',
  },
  {
    domain: 'Glycemia / Sleep',
    detail:
      'HbA1c/FPG ≥10y (or puberty) if BMI ≥85th + ≥1 DM RF (every 3 years, COR 2a). Sleep ≥1y annually (1–2y: 11–14h; 3–5y: 10–13h; 6–12y: 9–12h; 13–17y: 8–10h; COR 2a).',
  },
  {
    domain: 'Diet & Sodium',
    detail:
      'Breastfeed ~6 mo; healthy diet & replace SFA ≥1y (COR 1); avoid SSBs (COR 1); Na CDRR ≥6 mo: 1–3y <1200, 4–8y <1500, 9–13y <1800, 14–18y <2300 mg/d (COR 1).',
  },
  {
    domain: 'Activity & Smoke',
    detail:
      '3–5y: active all day; 6–17y: ≥60 min/d MVPA + muscle/bone 3d/wk (COR 1). Smoke-free home preconception; antismoking at 5y; screen tobacco/ENDS at ≥11y (COR 1).',
  },
];

const ASA_ITEMS = [
  {
    id: 'cacHigh' as const,
    kind: 'isch' as const,
    label: 'CAC >100 AU (esp. >300 AU)',
    sublabel: 'Modeling suggests greatest net benefit if bleeding risk low',
  },
  {
    id: 'highRisk' as const,
    kind: 'isch' as const,
    label: 'High PREVENT Risk / High PRS / Lp(a) rs3798220-C',
    sublabel: 'Elevated ischemic risk markers (note PREVENT also tracks bleed risk)',
  },
  {
    id: 'bleedMeds' as const,
    kind: 'bleed' as const,
    label: 'Anticoagulants, NSAIDs, or Systemic Steroids',
    sublabel: 'High GI / major bleeding risk',
  },
  {
    id: 'bleedHx' as const,
    kind: 'bleed' as const,
    label: 'Prior GI Bleed, Peptic Ulcer, or ICH',
    sublabel: 'Strong contraindication to primary prevention aspirin',
  },
  {
    id: 'bleedOrg' as const,
    kind: 'bleed' as const,
    label: 'CKD, Chronic Liver/Pancreatitis, Cancer, or ETOH',
    sublabel: 'Additional Fig 10 bleeding risk factors',
  },
];

export function AccAhaCvdPrevPage() {
  // Tool 1A: CPR Risk & CAC Decision Assistant
  const [cprAge, setCprAge] = useState<CprAge>('40to75');
  const [risk10, setRisk10] = useState(4.0);
  const [cprMods, setCprMods] = useState({
    severeOverride: false,
    diabetes: false,
    hivArt: false,
    enhancers: false,
    cacPos: false,
    cacZero: false,
  });

  const toggleCprMod = (key: keyof typeof cprMods) => {
    setCprMods((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (key === 'cacPos' && next.cacPos) next.cacZero = false;
      if (key === 'cacZero' && next.cacZero) next.cacPos = false;
      return next;
    });
  };

  const cprResult = useMemo(() => {
    let tone: 'emerald' | 'sky' | 'amber' | 'red' = 'emerald';
    let badge = '';
    let headline = '';
    let detail = '';
    const alerts: string[] = [];

    if (cprMods.severeOverride || cprMods.cacPos) {
      tone = 'red';
      badge = 'COR 1 / OVERRIDE';
      headline = 'Initiate / Intensify Preventive Pharmacotherapy + Optimal LE8';
      detail = cprMods.cacPos
        ? 'Subclinical atherosclerosis (CAC >0 or incidental NCCT CAC, COR 1 B-R) warrants LLT & risk factor optimization. Intensify if CAC ≥100 or ≥75th %ile.'
        : 'Severe dyslipidemia (LDL ≥4.9 mmol/L / FH) or ≥Stage 1 HTN requires direct guideline therapy regardless of PREVENT score.';
      alerts.push(
        'COR 3: Harm — Do NOT use a low PREVENT score to delay or avoid aggressive lifestyle/pharmacotherapy.'
      );
      if (cprMods.severeOverride && cprAge === '40to75' && !cprMods.cacPos) {
        alerts.push(
          'CAC may still be considered (COR 2b) to guide adjunctive intensification (e.g., PCSK9i if CAC >100).'
        );
      }
    } else if (cprMods.hivArt && cprAge === '40to75') {
      tone = 'sky';
      badge = 'COR 1 (B-R) — HIV';
      headline = 'Initiate Statin Therapy (REPRIEVE: −35% MACE)';
      detail =
        'People living with HIV aged 40–75y on stable ART are recommended for statin therapy (e.g., pitavastatin 4 mg) to prevent first ASCVD & plaque progression.';
    } else if (cprMods.diabetes && (cprAge === '40to75' || cprAge === 'gt75')) {
      tone = 'sky';
      badge = 'DIABETES / CKM ≥STG 2';
      headline = 'Moderate- to High-Intensity Statin + CKM Multifactorial Care';
      detail =
        'Target HbA1c <7%, BP <130/80, and add SGLT2i/GLP-1RA if PREVENT-CVD ≥7.5%. High-intensity statin (LDL <1.8 mmol/L) if ≥10% risk or multiple RFs.';
      if (cprAge === '40to75') {
        alerts.push(
          'CAC optional (COR 2b) to guide intensification; CAC = 0 does NOT justify deferring statin in diabetes.'
        );
      }
    } else if (cprAge === 'lt30') {
      tone = 'emerald';
      badge = 'YOUNG ADULT (<30y)';
      headline = "Optimize Life's Essential 8 + Assess Risk Enhancers (COR 2b)";
      detail =
        'PREVENT equations apply starting at age 30y. Assess family history, Lp(a), APOs, and traditional RFs. CAC scanning is NOT recommended <30y.';
    } else if (cprAge === 'gt75') {
      tone = 'amber';
      badge = 'OLDER ADULT (>75y)';
      headline = 'Shared Decision-Making: Weigh Frailty, Competing Risk & CAC (COR 2b)';
      detail = cprMods.cacZero
        ? 'CAC = 0 (<10 AU) is a strong negative predictor in >75y and supports conservative management / deferring statin.'
        : 'PREVENT is validated only to age 79y. Consider CAC (COR 2b) if Rx decision is uncertain; reasonable to withhold/deprescribe if limited life expectancy (COR 2a).';
    } else if (risk10 >= 10) {
      tone = 'red';
      badge = 'HIGH RISK (≥10%)';
      headline = 'Initiate Intensive LLT + Aggressive BP & CKM Optimization';
      detail =
        'High 10-y PREVENT-ASCVD risk warrants high-intensity statin & lifestyle optimization; also check PREVENT-CVD (≥7.5%) and PREVENT-HF (≥5%).';
    } else if (risk10 >= 5) {
      tone = 'sky';
      badge = 'INTERMEDIATE (5–<10%)';
      headline = cprMods.cacZero
        ? 'CAC = 0: Reasonable to Defer Statin via SDM (Unless Smoker/Strong FH)'
        : 'Initiate LLT (2026 Dyslipidemia) — CAC Score (COR 1A) if Uncertain';
      detail = cprMods.cacZero
        ? 'Repeat CAC in 3–5 years (COR 2a) if results would change preventive therapy.'
        : cprAge === '40to75'
        ? 'In adults 40–75y, CAC testing (COR 1A) strongly reclassifies risk if Rx decision/intensity remains uncertain; carotid plaque US (COR 2b) if CAC unavailable.'
        : 'In adults 30–39y, consider CAC (COR 2b) if ≥2 traditional RFs and decision uncertain.';
    } else if (risk10 >= 3) {
      tone = 'amber';
      badge = 'BORDERLINE (3–<5%)';
      headline = cprMods.cacZero
        ? 'CAC = 0: Focus on Lifestyle; Repeat CAC in 5–7y (COR 2a)'
        : cprMods.enhancers
        ? 'Risk Enhancers Present (COR 2a): Consider LLT or CAC Testing (COR 1A)'
        : 'Step 2: Screen Risk Enhancers (COR 2a) ± CAC Testing (40–75y, COR 1A)';
      detail =
        'Evaluate FH, South Asian/Filipino ancestry, AI/HIV, Lp(a)/ApoB/hsCRP, APOs/PMOS, or vasculogenic ED. Consider LLT if enhancers present or CAC >0.';
    } else {
      tone = 'emerald';
      badge = 'LOW 10-YR RISK (<3%)';
      headline = 'Calculate 30-Yr PREVENT-ASCVD (Ages 30–59y, COR 2a) + Lifestyle';
      detail =
        'Assess Risk Enhancers (COR 2b) for long-term perspective. Consider LLT if 30-y risk ≥10% or LDL 4.1–4.9 mmol/L. Select CAC (COR 2b) in 30–39y w/ ≥2 RFs or 40–60y w/ preeclampsia.';
    }

    if (cprMods.hivArt && cprAge === '30to39') {
      alerts.push(
        'HIV <40y: Treat as a Risk Enhancer (COR 2a) to guide surveillance, lifestyle, or CAC.'
      );
    }
    if (cprMods.enhancers && !cprMods.severeOverride && !cprMods.cacPos) {
      alerts.push(
        'Risk enhancer flagged: favors closer surveillance, lifestyle intensification, or CAC/LLT discussion.'
      );
    }

    const riskHint =
      cprAge === 'lt30'
        ? 'PREVENT begins at age 30y; use RF + enhancers'
        : risk10 < 3
        ? '<3.0%: Low 10-y Risk (check 30-y if 30–59y)'
        : risk10 < 5
        ? '3.0–<5.0%: Borderline Risk (Enhancers / CAC)'
        : risk10 < 10
        ? '5.0–<10.0%: Intermediate Risk (LLT Candidate)'
        : '≥10.0%: High Risk (Intensive Rx)';

    const copyText = `2026 ACC/AHA CPR Assistant (${cprAge}, 10y PREVENT-ASCVD ${
      cprAge === 'lt30' ? 'N/A' : `${risk10.toFixed(1)}%`
    }): [${badge}] ${headline}. ${detail}${
      alerts.length ? ` Notes: ${alerts.join(' ')}` : ''
    }`;

    return { tone, badge, headline, detail, alerts, riskHint, copyText };
  }, [cprAge, risk10, cprMods]);

  // Tool 1B: Primary Prevention Aspirin Triage
  const [asaAge, setAsaAge] = useState<AsaAge>('40to59');
  const [asaState, setAsaState] = useState({
    cacHigh: false,
    highRisk: false,
    bleedMeds: false,
    bleedHx: false,
    bleedOrg: false,
  });

  const asaResult = useMemo(() => {
    const anyBleed = asaState.bleedMeds || asaState.bleedHx || asaState.bleedOrg;
    const anyIsch = asaState.cacHigh || asaState.highRisk;

    let tone: 'emerald' | 'amber' | 'red' | 'slate' = 'emerald';
    let badge = 'ROUTINE ASPIRIN NOT SUPPORTED';
    let action =
      'Without elevated ischemic markers (e.g., CAC >100 AU or high-risk genetics), small MI benefit is counterbalanced by GI/extracranial bleeding.';
    let note = 'Deprescribe if CAC = 0 or low ischemic risk; focus on LE8, statins, and BP control.';

    if (asaAge === 'gt70') {
      tone = 'red';
      badge = 'COR 3: HARM (B-R) — DO NOT INITIATE';
      action =
        'Routine low-dose aspirin for primary prevention in adults >70y is HARMFUL (ASPREE: ↑major haemorrhage, ↑all-cause/cancer mortality, no ASCVD benefit).';
      note =
        'If already taking aspirin, weigh bleeding vs ischemic risk via SDM for deprescribing (Sec 6.4).';
    } else if (anyBleed) {
      tone = 'red';
      badge = 'AVOID / DEPRESCRIBE (HIGH BLEED RISK)';
      action =
        'Do NOT initiate primary prevention aspirin when bleeding risk factors are present. Deprescribing is appropriate if currently taking for primary prevention.';
      note =
        'Optimize statin, BP, and CKM therapies instead; see 2025 High BP Guideline separately for preeclampsia prevention.';
    } else if (asaAge === 'lt40') {
      tone = 'slate';
      badge = 'INSUFFICIENT DATA (<40y)';
      action =
        'Data remain insufficient to recommend primary prevention aspirin in adults <40 years of age.';
      note =
        'Prioritize lifestyle optimization and lipid/BP control (note: low-dose aspirin in pregnancy for preeclampsia prevention is separate).';
    } else if (anyIsch) {
      tone = 'amber';
      badge = 'COR 2b (A) — MAY CONSIDER VIA SDM';
      action = `Low-dose aspirin (75–100 mg PO daily) MAY be considered after SDM because high ischemic risk ${
        asaState.cacHigh ? '(CAC >100/300 AU) ' : ''
      }outweighs low bleeding risk.`;
      note =
        asaAge === '60to70'
          ? 'Caution age 60–70y: modeling suggests minimal/no net benefit >60y — ensure statin/BP are maximized first.'
          : 'Confirm absence of hidden bleeding risks and prioritize contemporary statin/BP control first.';
    }

    const copyText = `2026 ACC/AHA Primary Prevention Aspirin Triage (${asaAge}): [${badge}] ${action} ${note}`;
    return { tone, badge, action, note, copyText };
  }, [asaAge, asaState]);

  return (
    <div className="space-y-5 sm:space-y-8">
      {/* SECTION 1: OVERVIEW */}
      <TopicOverview
        id="overview"
        sourceLine="2026 ACC/AHA/AAFP/AANP/ACCP/ACOG/AMA/ASPC/PCNA · Khera et al. · Circulation 2026"
        title="Primary Prevention of Cardiovascular Disease — Clinical Reference Guide"
        audienceTag="Preconception · Youth · Adults · >75y"
        tableHeading="Standard Rule"
        parameters={[
          { label: 'PREVENT-ASCVD', value: '3–<5% / ≥5% / ≥10%', sublabel: '10y (30–79y); 30y (30–59y)', tone: 'ink' },
          { label: 'PREVENT-CVD / HF', value: 'CVD ≥7.5% · HF ≥5%', sublabel: 'HTN / CKM / Subclin HF', tone: 'emerald' },
          { label: 'CAC Scanning', value: '40–75y (COR 1A)', sublabel: 'Repeat 3–7y if 0', tone: 'slate' },
          { label: 'Diet & Sodium', value: 'Na <2300 (<1500)', sublabel: 'COR 1A; SFA → MUFA/PUFA', tone: 'amber' },
          { label: 'Exercise / Sleep', value: '150 min + 2d / 7–9h', sublabel: 'Youth 60 min/d · Resist 1B-R', tone: 'slate' },
          { label: 'Primary Aspirin', value: 'COR 3 Harm >70y', sublabel: 'Select 40–70y (COR 2b)', tone: 'red' },
        ]}
        bottomLine={[
          {
            tag: '[26 Δ]',
            tone: 'amber',
            content: (
              <>
                <strong>PREVENT Replaces PCE (CPR Framework):</strong> Race-free <strong>PREVENT</strong> equations estimate 10y risk (30–79y) &amp; 30y risk (30–59y if 10y &lt;3%), incorporating eGFR, BMI, and optional uACR/HbA1c/ZIP (SDI).
              </>
            ),
          },
          {
            tag: '[COR 1]',
            tone: 'emerald',
            content: (
              <>
                <strong>Upgraded Lifestyle &amp; Substances:</strong> Resistance exercise ≥2 d/wk (COR 1, B-R), Na &lt;2300 (ideal &lt;1500) mg/d (COR 1A), routine psychological health screening (COR 1), <strong>no alcohol initiation for CVH (COR 3: NB)</strong>, &amp; ENDS/marijuana/cocaine guidance.
              </>
            ),
          },
          {
            tag: '[SEX/HIV]',
            tone: 'sky',
            content: (
              <>
                <strong>Sex-Specific, APOs, MHT &amp; HIV:</strong> Expanded female enhancers (APOs, PMOS [formerly PCOS], menopause transition), male vasculogenic ED (COR 2a), <strong>oral MHT NOT for ASCVD (COR 3: NB)</strong>, &amp; <strong>statin for HIV 40–75y on ART (COR 1, B-R)</strong>.
              </>
            ),
          },
          {
            tag: '[LIFE]',
            tone: 'red',
            content: (
              <>
                <strong>Full Life-Course Scope:</strong> New Paediatric/Adolescent (preconception → 17y; universal lipids 9–11y) and Older Adult (&gt;75y frailty COR 2b, competing risk/deprescribing COR 2a, CAC COR 2b) sections; HTN/Lipid/CKM Rx moved to companion guidelines.
              </>
            ),
          },
        ]}
      />

      {/* SECTION 2: FIG 1 — PREVENT TIERS, CAC SPECTRUM & CKM SURVEILLANCE */}
      <SectionCard
        id="risk-thresholds"
        tag="Fig 1"
        title="PREVENT Risk Thresholds, CAC Spectrum & CKM Surveillance"
        subtitle="(Sec 3.1–3.2 / Tbl 5, 6, 9)"
        headerRight={
          <span className="text-[10.5px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Calculate · Personalize · Reclassify (CPR)
          </span>
        }
      >
        <div className="space-y-5">
          <div className="space-y-4">
            <SpectrumBar
              label="10-Year PREVENT-ASCVD"
              sublabel="Ages 30–79y (Lipid Rx)"
              mobileBadge="≥5% Initiate LLT"
              mobileBadgeTone="sky"
              segments={[
                { label: '<3%: Low (30y)', widthPct: 24, tone: 'emerald' },
                { label: '3–<5%: Borderline', widthPct: 22, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '5–<10%: Intermediate', widthPct: 29, tone: 'sky', borderLeft: 'white' },
                { label: '≥10%: High Risk', widthPct: 25, tone: 'red', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '0%', align: 'left' },
                { label: '3%', leftPct: 24, bold: true, tone: 'amber' },
                { label: '5% (LLT)', leftPct: 46, bold: true, tone: 'sky' },
                { label: '10%', leftPct: 75, bold: true, tone: 'red' },
                { label: '30y ≥10% consider LLT', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="CAC Score Action Bands"
              sublabel="Agatston Units (Sec 3.2.4)"
              segments={[
                { label: '0: Defer? (3–7y)', widthPct: 24, tone: 'emerald' },
                { label: '1–99: Favors LLT', widthPct: 26, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '100–299: High / BP / ASA', widthPct: 25, tone: 'amber', borderLeft: 'white' },
                { label: '≥300: Very High', widthPct: 25, tone: 'red', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '0 AU', align: 'left' },
                { label: '1', leftPct: 24, bold: true, tone: 'amber' },
                { label: '100 / ≥75th %ile', leftPct: 50, bold: true, tone: 'amber' },
                { label: '300 AU', leftPct: 75, bold: true, tone: 'red' },
                { label: 'Incidental NCCT = COR 1', align: 'right' },
              ]}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] num">
            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between gap-2">
                <span>Adult Surveillance by CKM Stage (Table 6)</span>
                <span className="font-mono text-ink-800 dark:text-sky-300">Lp(a) ×1 All Adults</span>
              </div>
              <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                <div className="p-2 rounded-xs bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900">
                  <div className="font-mono font-bold text-[10.5px] text-sky-900 dark:text-sky-200">
                    ALL ADULTS (Stages 0–4): BMI, Waist Circ &amp; BP Annually
                  </div>
                  <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-0.5">
                    BMI ≥25 (≥23 Asian); WC ≥88W/102M cm (≥80W/90M Asian). Automated upper-arm BP + home/ABPM preferred.
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[10px]">
                  <div className="p-2 rounded-xs bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900">
                    <div className="font-mono font-bold text-emerald-800 dark:text-emerald-300">CKM Stage 0</div>
                    <div className="text-slate-600 dark:text-slate-300 mt-0.5">
                      No RFs: Lipids, HbA1c/FPG, eGFR <strong>q5y</strong>.
                    </div>
                  </div>
                  <div className="p-2 rounded-xs bg-amber-50/60 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900">
                    <div className="font-mono font-bold text-amber-800 dark:text-amber-300">CKM Stage 1</div>
                    <div className="text-slate-600 dark:text-slate-300 mt-0.5">
                      Excess adiposity: Lipids, Glycemia, eGFR <strong>q2–3y</strong>.
                    </div>
                  </div>
                  <div className="p-2 rounded-xs bg-red-50/60 dark:bg-red-950/25 border border-red-200 dark:border-red-900">
                    <div className="font-mono font-bold text-red-800 dark:text-red-300">CKM Stg 2–4</div>
                    <div className="text-slate-600 dark:text-slate-300 mt-0.5">
                      Metabolic/CKD/CVD: Lipids, HbA1c, eGFR + <strong>uACR ≥annually</strong> (every 3–6 months if T2D/adv).
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Critical Risk Assessment Pitfalls &amp; Noncoronary Rules
              </div>
              <ul className="p-3 space-y-1.5 text-slate-700 dark:text-slate-300 leading-snug">
                <li>
                  • <strong className="text-red-700 dark:text-red-400">COR 3: Harm Override:</strong> Never let a low PREVENT score delay lifestyle/Rx in patients with <strong>CAC &gt;0</strong>, <strong>LDL ≥4.9 mmol/L</strong> (non-HDL &gt;5.7 mmol/L, ApoB &gt;1.4 g/L), or <strong>≥Stage 1 HTN</strong>.
                </li>
                <li>
                  • <strong>Incidental CAC on Noncardiac CT (COR 1, B-R):</strong> Always integrate into SDM (qualitative mild/mod/severe). However, <em>absence</em> of CAC on nongated CT does not exclude plaque.
                </li>
                <li>
                  • <strong>CAC = 0 Exceptions:</strong> Do not defer statin solely for CAC = 0 in <strong>FH/LDL ≥4.9 mmol/L, diabetes, active smoking, or very strong family history</strong>. Do not repeat CAC if already &gt;0 or on statin.
                </li>
                <li>
                  • <strong>Noncoronary Imaging (Tbl 10):</strong> <strong>Carotid plaque US</strong> is COR 2b if CAC unavailable; <strong>discourage</strong> routine CIMT, carotid stenosis screening, or average-risk ABI (ABI ok if high PAD risk).
                </li>
              </ul>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 3: INTERACTIVE TOOLS */}
      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <ToolCard
          tag="Tool 1A"
          title="CPR Risk & CAC Decision Assistant"
          subtitle="(PREVENT · Fig 4–6)"
          onReset={() => {
            setCprAge('40to75');
            setRisk10(4.0);
            setCprMods({
              severeOverride: false,
              diabetes: false,
              hivArt: false,
              enhancers: false,
              cacPos: false,
              cacZero: false,
            });
          }}
          output={
            <ToolOutputBox
              tone={cprResult.tone}
              eyebrow={cprResult.badge}
              title={cprResult.headline}
              copyText={cprResult.copyText}
            >
              <p>{cprResult.detail}</p>
              {cprResult.alerts.length > 0 && (
                <div className="pt-1 border-t border-slate-200/70 dark:border-slate-700/70 font-mono text-[10px] text-red-700 dark:text-red-300">
                  {cprResult.alerts.join(' · ')}
                </div>
              )}
            </ToolOutputBox>
          }
        >
          <SegmentedControl<CprAge>
            label="1. Adult Age Cohort"
            value={cprAge}
            onChange={setCprAge}
            cols={4}
            options={[
              { value: 'lt30', label: '18–29y' },
              { value: '30to39', label: '30–39y' },
              { value: '40to75', label: '40–75y' },
              { value: 'gt75', label: '>75y' },
            ]}
          />
          <div className={cprAge === 'lt30' ? 'opacity-50 pointer-events-none' : ''}>
            <RangeStepper
              label="2. 10-Yr PREVENT-ASCVD (%)"
              hint={cprResult.riskHint}
              value={risk10}
              displayValue={cprAge === 'lt30' ? 'N/A' : `${risk10.toFixed(1)}%`}
              min={0.5}
              max={20}
              step={0.5}
              onChange={setRisk10}
            />
          </div>
          <div>
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              3. Clinical Overrides, Risk Enhancers &amp; CAC
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <FlagToggle
                label="LDL ≥4.9 mmol/L / FH / HTN"
                active={cprMods.severeOverride}
                tone="red"
                onToggle={() => toggleCprMod('severeOverride')}
              />
              <FlagToggle
                label="Diabetes (T1D / T2D)"
                active={cprMods.diabetes}
                tone="sky"
                onToggle={() => toggleCprMod('diabetes')}
              />
              <FlagToggle
                label="HIV on Stable ART"
                active={cprMods.hivArt}
                tone="sky"
                onToggle={() => toggleCprMod('hivArt')}
              />
              <FlagToggle
                label="≥1 Risk Enhancer / APO"
                active={cprMods.enhancers}
                tone="amber"
                onToggle={() => toggleCprMod('enhancers')}
              />
              <FlagToggle
                label="Known / Incidental CAC >0"
                active={cprMods.cacPos}
                tone="red"
                onToggle={() => toggleCprMod('cacPos')}
              />
              <FlagToggle
                label="Recent CAC = 0"
                active={cprMods.cacZero}
                tone="emerald"
                onToggle={() => toggleCprMod('cacZero')}
              />
            </div>
          </div>
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          tagTone="red"
          title="Primary Prevention Aspirin Triage"
          subtitle="(Sec 7.5 & Fig 10)"
          onReset={() => {
            setAsaAge('40to59');
            setAsaState({
              cacHigh: false,
              highRisk: false,
              bleedMeds: false,
              bleedHx: false,
              bleedOrg: false,
            });
          }}
          output={
            <ToolOutputBox
              tone={asaResult.tone}
              eyebrow={asaResult.badge}
              title={asaResult.action}
              copyText={asaResult.copyText}
            >
              <div className="font-mono text-[10px] text-ink-800 dark:text-sky-300">
                {asaResult.note}
              </div>
            </ToolOutputBox>
          }
        >
          <SegmentedControl<AsaAge>
            label="Patient Age Cohort (No Prior ASCVD)"
            value={asaAge}
            onChange={setAsaAge}
            cols={4}
            activeTone={asaAge === 'gt70' ? 'red' : 'ink'}
            options={[
              { value: 'lt40', label: '<40y' },
              { value: '40to59', label: '40–59y' },
              { value: '60to70', label: '60–70y' },
              { value: 'gt70', label: '>70y' },
            ]}
          />
          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            {ASA_ITEMS.map((item) => (
              <YesNoRow
                key={item.id}
                label={
                  <span>
                    <span
                      className={`font-mono text-[9.5px] font-bold mr-1 ${
                        item.kind === 'isch'
                          ? 'text-sky-700 dark:text-sky-400'
                          : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      [{item.kind === 'isch' ? 'ISCH' : 'BLEED'}]
                    </span>
                    <strong className="text-slate-900 dark:text-white">{item.label}</strong>
                  </span>
                }
                sublabel={item.sublabel}
                value={asaState[item.id]}
                onToggle={() =>
                  setAsaState((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                }
              />
            ))}
          </div>
        </ToolCard>
      </section>

      {/* SECTION 4: FIG 2 — CPR RISK ASSESSMENT FLOWCHART */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="CPR Risk Assessment & Companion Guidelines Flowchart"
        subtitle="(Fig 1, 4, 5 & 6)"
        rootEyebrow="Foundational Life-Course Cycle (All Patients · COR 1)"
        rootTitle="Assess Life's Essential 8 & SDOH (5A Model) · Take Sex-Specific & Family History · Conduct Clinician-Patient Risk Discussion"
        urgentCallout={
          <>
            <strong>Known CAC &gt;0, LDL ≥4.9 mmol/L, or ≥Stage 1 HTN?</strong> → Never defer Rx for low PREVENT (<strong>COR 3: Harm</strong>)
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'low', label: '<30y / Low' },
          { id: 'border', label: 'Borderline' },
          { id: 'interm', label: 'Intermediate' },
          { id: 'high', label: 'High / Override' },
        ]}
        branches={[
          {
            id: 'low',
            stepTag: '<30y & Low (<3% 10y)',
            title: '30-Yr Risk & Enhancers',
            tone: 'emerald',
            body: (
              <ul className="space-y-1">
                <li>
                  • <strong>Ages 30–59y:</strong> Estimate <strong>30-y PREVENT-ASCVD</strong> (COR 2a); consider LLT if ≥10%
                </li>
                <li>
                  • Assess <strong>Risk Enhancers</strong> (COR 2b) for long-term CVH focus
                </li>
                <li>
                  • <strong>Select CAC (COR 2b):</strong> Ages 30–39y w/ ≥2 RFs or 40–60y w/ preeclampsia
                </li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">
                Focus: Ideal LE8 &amp; surveillance
              </span>
            ),
          },
          {
            id: 'border',
            stepTag: 'Borderline (3% to <5%)',
            title: 'Personalize → Reclassify',
            tone: 'amber',
            body: (
              <ul className="space-y-1">
                <li>
                  • <strong>Step 2 (COR 2a):</strong> Evaluate <strong>Risk Enhancers</strong> (FH, Ancestry, AI/HIV, Lp(a)/ApoB/hsCRP, APOs, ED)
                </li>
                <li>
                  • <strong>Step 3 (COR 1A):</strong> If Rx uncertain (ages 40–75y), obtain <strong>CAC score</strong>
                </li>
                <li>• Consider LLT if enhancers present or CAC &gt;0</li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">
                CAC=0: May defer; repeat 3–7y (2a)
              </span>
            ),
          },
          {
            id: 'interm',
            stepTag: 'Intermediate (5% to <10%)',
            title: 'Initiate LLT / CAC if Uncertain',
            tone: 'sky',
            body: (
              <ul className="space-y-1">
                <li>
                  • <strong>Initiate Statin / LLT</strong> per 2026 Dyslipidemia Guideline
                </li>
                <li>
                  • <strong>Step 3 (COR 1A):</strong> Obtain <strong>CAC</strong> (40–75y) if uncertainty persists re initiation or intensity
                </li>
                <li>
                  • Alternative: <strong>Carotid plaque US</strong> (COR 2b) if CAC unavailable
                </li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-sky-800 dark:text-sky-300">
                CAC ≥100 or ≥75th %ile → Intensify
              </span>
            ),
          },
          {
            id: 'high',
            stepTag: 'High (≥10%) & Overrides',
            title: 'Intensive Rx & HIV/DM Rules',
            tone: 'red',
            body: (
              <ul className="space-y-1">
                <li>
                  • <strong>High Risk (≥10%):</strong> Intensive LLT + multifactorial CKM/BP control
                </li>
                <li>
                  • <strong>HIV 40–75y on ART:</strong> Statin <strong>COR 1 (B-R)</strong> (REPRIEVE)
                </li>
                <li>
                  • <strong>DM / FH (40–75y):</strong> Statin indicated; CAC optional for intensification (COR 2b)
                </li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-red-700 dark:text-red-400">
                Age &gt;75y: SDM + Frailty / CAC (2b)
              </span>
            ),
          },
        ]}
        bottomContent={
          <div className="space-y-2">
            <div className="border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 rounded-xs px-4 py-2.5 text-[11.5px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-ink-900 dark:text-sky-300 mr-1.5">
                Companion PREVENT-CVD &amp; PREVENT-HF Triggers (Table 9)
              </span>
              <strong>2025 High BP:</strong> Initiate Rx in Stage 1 HTN (130–139/80–89) immediately if <strong>PREVENT-CVD ≥7.5%</strong> (or after 3–6m lifestyle if &lt;7.5%); goal <strong>&lt;130/80</strong> (encourage &lt;120 systolic). <strong>2026 CKM:</strong> Initiate <strong>SGLT2i or GLP-1RA</strong> in T2D if <strong>PREVENT-CVD ≥7.5%</strong>; evaluate subclinical HF if <strong>PREVENT-HF ≥5%</strong>.
            </div>
            <div className="border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/25 rounded-xs px-4 py-2 text-[11px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300 mr-1.5">
                Incidental CAC &amp; Repeat Testing Rule
              </span>
              Report &amp; act on <strong>incidental CAC on noncardiac CT (COR 1, B-R)</strong>. For initial <strong>CAC = 0</strong> (ages 40–75y), repeat in <strong>3–5y (intermediate)</strong> or <strong>5–7y (low/borderline)</strong> only if it will alter therapy (COR 2a).
            </div>
          </div>
        }
      />

      {/* SECTION 5: FIG 3 — RISK ENHANCERS & SPECIAL POPULATIONS MATRIX */}
      <SectionCard
        id="risk-enhancers"
        tag="Fig 3"
        title="Risk Enhancers, Sex-Specific Markers & Special Populations"
        subtitle="(Sec 3.2.3 & 3.3 / Tbl 8, 12–14)"
        bodyClassName="p-0"
        headerRight={
          <div className="flex items-center gap-2.5 text-[10.5px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs" />
              COR 1
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-amber-500 rounded-xs" />
              COR 2a / 2b
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-red-600 rounded-xs" />
              COR 3 / Alert
            </span>
          </div>
        }
      >
        {/* Mobile-First Flattened Cards */}
        <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-800">
          {ENHANCER_DATA.map((item) => (
            <div key={item.name} className="px-4 py-3 space-y-1.5 text-xs num">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white leading-tight">
                    {item.name}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    {item.sub}
                  </div>
                </div>
                <EvidencePill label={item.tag} tone={item.tone} />
              </div>
              <div className="px-2 py-1 rounded-xs bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200 font-mono text-[10px] leading-snug">
                {item.markers}
              </div>
              <p className="text-[10.5px] text-slate-600 dark:text-slate-300 leading-snug">
                {item.note}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop & Print Matrix Table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse num min-w-[760px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-4 font-semibold w-52">Domain / Condition</th>
                <th className="py-2.5 px-3 font-semibold w-48">Specific Markers / Cutoffs</th>
                <th className="py-2.5 px-3 font-semibold w-32">COR / Trigger</th>
                <th className="py-2.5 px-3 font-semibold">Clinical Action &amp; 2026 Nuances</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {ENHANCER_DATA.map((item) => (
                <tr key={item.name} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-4 align-top">
                    <div className="font-semibold text-slate-900 dark:text-white leading-tight">
                      {item.name}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.sub}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[10.5px] text-ink-800 dark:text-sky-300 align-top leading-snug">
                    {item.markers}
                  </td>
                  <td className="py-2.5 px-3 align-top">
                    <EvidencePill label={item.tag} tone={item.tone} />
                  </td>
                  <td className="py-2.5 px-3 text-[11px] text-slate-600 dark:text-slate-300 leading-snug align-top">
                    {item.note}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Bar: Vaccines & SGM */}
        <div className="px-4 sm:px-5 py-3 bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 grid sm:grid-cols-2 gap-3 text-[11px] num">
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-900">
            <div className="font-mono text-[10px] font-bold uppercase text-sky-800 dark:text-sky-300">
              Infectious Triggers &amp; Vaccinations (Table 14)
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              <strong>Influenza</strong> (4% IHD PAR), <strong>RSV</strong>, <strong>Pneumococcal</strong> (↓MI/CV death &gt;65y), <strong>Herpes Zoster</strong> (↓MI w/ vaccine), <strong>HPV</strong> (4× risk normalized by vaccine in women), and <strong>COVID-19</strong> elevate ASCVD risk; discuss preventive vaccination &amp; oral hygiene.
            </p>
          </div>
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900">
            <div className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">
              Sexual &amp; Gender Minority (SGM) Care (Sec 3.3.3 / Tbl 13)
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              Higher rates of tobacco, alcohol, mental health stress, obesity (lesbian/bisexual women), and care barriers. In transgender adults on <strong>GAHT</strong>, monitor lipids (esp. TG), insulin resistance, and visceral adiposity proactively.
            </p>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 6: FIG 4A & 4B — HEALTH BEHAVIORS */}
      <section id="behaviors" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard
          tag="Fig 4A"
          title="Heart-Healthy Diets & Alignment"
          subtitle="(Sec 4.1 / Fig 9)"
          headerRight={
            <span className="font-mono text-[10.5px] font-bold text-emerald-700 dark:text-emerald-400">
              COR 1A Nutrition
            </span>
          }
          bodyClassName="p-4 space-y-3 text-xs flex-1 flex flex-col justify-between num"
          className="flex flex-col"
        >
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Alignment With AHA Dietary Guidance (0–100 Score)
            </div>
            <div className="space-y-1.5">
              {DIET_SCORES.map((d) => (
                <div key={d.name} className="grid grid-cols-12 items-center gap-2 text-[10.5px]">
                  <div className="col-span-5 text-slate-700 dark:text-slate-300 font-medium truncate">
                    {d.name}
                  </div>
                  <div className="col-span-6 h-3.5 bg-slate-100 dark:bg-slate-800 rounded-xs overflow-hidden border border-slate-200 dark:border-slate-700">
                    <div className={`h-full ${d.cls}`} style={{ width: `${d.score}%` }} />
                  </div>
                  <div className="col-span-1 text-right font-mono font-bold text-slate-800 dark:text-slate-200">
                    {d.score}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
            <div>
              • <strong>Core Pattern (COR 1A / 1B-R):</strong> Minimally processed vegetables, fruits, legumes, whole grains, nuts, fish/seafood, unsaturated fats, &amp; optional low-fat/fat-free dairy (PREDIMED ~30% ↓CVD).
            </div>
            <div>
              • <strong>Saturated Fat Swap (COR 1A):</strong> Replace 1% energy SFA with MUFA (<strong>−0.04 mmol/L LDL</strong>) or PUFA (<strong>−0.05 mmol/L LDL</strong>); swap butter/tallow/coconut/palm oil for nontropical plant oils.
            </div>
            <div>
              • <strong>Sodium &amp; Added Sugars (COR 1A / 1B-NR):</strong> Limit Na <strong>&lt;2300 mg/d</strong> (ideal <strong>&lt;1500 mg/d</strong> for BP; consider K+ salt substitutes at home); limit SSBs &amp; added sugars (+8% CVD mortality per 1 SSB/d).
            </div>
            <div>
              • <strong>Clinical FAQs (Tbl 15):</strong> <strong>Unfiltered coffee</strong> (espresso/boiled) raises LDL ~0.31 mmol/L (filtered does not); prioritize <strong>plant &gt; animal protein</strong>; minimize ultraprocessed foods; dark chocolate has no appreciable CVD benefit at typical intake.
            </div>
          </div>
        </SectionCard>

        <SectionCard
          tag="Fig 4B"
          title="Activity, Substances, Mind & Sleep"
          subtitle="(Sec 4.2–4.5)"
          headerRight={
            <span className="font-mono text-[10.5px] font-bold text-ink-800 dark:text-sky-300">
              Life&apos;s Essential 8
            </span>
          }
          bodyClassName="p-4 space-y-2.5 text-xs flex-1 flex flex-col justify-between"
          className="flex flex-col"
        >
          <div className="space-y-2">
            <div className="p-2.5 rounded-xs border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-emerald-800 dark:text-emerald-300 mt-0.5 shrink-0">
                ACT
              </span>
              <div className="leading-snug text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Aerobic + Resistance (COR 1):</strong> <strong>≥150 min/wk</strong> moderate (3–5.9 METs) or <strong>≥75 min/wk</strong> vigorous (≥6 METs) + <strong>≥2 d/wk resistance training (COR 1, B-R; 30–60 min/wk)</strong>. Counsel routinely (NNT ~12); <em>&quot;some is better than none&quot;</em> (COR 2a).
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-red-200 dark:border-red-900 bg-red-50/40 dark:bg-red-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-red-700 dark:text-red-400 mt-0.5 shrink-0">
                SUB
              </span>
              <div className="leading-snug text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Tobacco, ENDS, Alcohol &amp; Drugs (Sec 4.3):</strong> Screen every visit &amp; pair behavioral + FDA Rx (<strong>COR 1A</strong>). <strong>ENDS abstinence</strong> if not for cessation (COR 2a; counsel youth on gateway risk). <strong>Do NOT initiate alcohol for CVH (COR 3: NB)</strong>; counsel heavy (≥3–4/d) &amp; binge (≥5) drinking (COR 1). <strong>Cocaine abstinence (COR 1)</strong>; <strong>regular/frequent marijuana abstinence (COR 2a)</strong>.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-sky-800 dark:text-sky-300 mt-0.5 shrink-0">
                MIND
              </span>
              <div className="leading-snug text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Psychological Health (COR 1, B-NR):</strong> Routinely screen adults <em>and</em> children/adolescents for depression (<strong>PHQ-2/9, CDI</strong>), anxiety (<strong>GAD-7, MASC</strong>), stress (<strong>PSS</strong>), trauma (<strong>PCL-5</strong>), and loneliness (<strong>UCLA</strong>); offer CBT, mindfulness &amp; collaborative care.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 mt-0.5 shrink-0">
                SLP
              </span>
              <div className="leading-snug text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Sleep Health &amp; OSA (COR 2a, B-NR):</strong> Target <strong>7–9 h/night</strong> in adults (PSQI ≤5, ESS ≤10, RU-SATED; insomnia ↑MI ~40%). Screen <strong>OSA</strong> (STOP-BANG/Berlin) in obesity &amp; CKM syndrome; CPAP improves BP/glycemia/TG.
              </div>
            </div>
          </div>
          <div className="px-3 py-2 rounded-xs bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-[10.5px] text-amber-900 dark:text-amber-200">
            <strong>Alcohol &amp; BP Update:</strong> Even 1 drink/day incrementally raises BP and hypertension risk; Mendelian randomization shows no CAD protection.
          </div>
        </SectionCard>
      </section>

      {/* SECTION 7: FIG 5 — TOBACCO CESSATION RX & COMPANION TARGETS */}
      <SectionCard
        id="pharmacotherapy"
        tag="Fig 5"
        title="Tobacco Cessation Pharmacotherapy & Companion Prevention Goals"
        subtitle="(Tbl 17 & Sec 7.1–7.4)"
        headerRight={
          <span className="font-mono text-[10.5px] font-bold text-emerald-700 dark:text-emerald-400">
            7 FDA First-Line Aids · Treat ≥3–6 Mo
          </span>
        }
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'nrt',
              badge: 'OTC / Rx',
              title: 'Nicotine Patch + Short-Acting NRT',
              tone: 'emerald',
              items: [
                <>
                  <strong>Patch:</strong> 21 mg (≥10 cig/d) or 14 mg (&lt;10 cig/d) daily; remove at bedtime if vivid dreams/insomnia.
                </>,
                <>
                  <strong>Lozenge / Gum (2 or 4 mg):</strong> 4 mg if 1st cig ≤30m of waking; park gum; no food/drink 15m prior.
                </>,
                <>
                  <strong>Inhaler (10 mg) / Nasal Spray (0.5 mg):</strong> Rx only; fastest delivery w/ spray; add PRN to patch for cravings.
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">
                  Use ≥3 mo; keep using even after a slip
                </span>
              ),
            },
            {
              id: 'varenicline',
              badge: 'Rx Only',
              title: 'Varenicline (Dual Action)',
              tone: 'sky',
              items: [
                <>
                  <strong>Titration:</strong> Days 1–3: 0.5 mg once daily → Days 4–7: 0.5 mg BD → Day 8+: <strong>1 mg PO BD</strong> (3–6 mo).
                </>,
                <>
                  <strong>Administration:</strong> Start 1–4 wk before flexible quit date; take with food &amp; full glass of water (↓nausea).
                </>,
                <>
                  <strong>Safety Note:</strong> Prior FDA boxed warning removed; psychiatric AEs no higher than other aids.
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-sky-800 dark:text-sky-300">
                  Relieves withdrawal + blocks reward
                </span>
              ),
            },
            {
              id: 'bupropion',
              badge: 'Rx Only',
              title: 'Bupropion SR',
              tone: 'amber',
              items: [
                <>
                  <strong>Dosing:</strong> 150 mg PO once daily × 3d, then <strong>150 mg PO BD</strong> for 3–6 mo; start 1–2 wk before quit date.
                </>,
                <>
                  <strong>Advantage:</strong> Oral pill; may attenuate post-cessation weight gain while taking therapy.
                </>,
                <>
                  <strong>Contraindication:</strong> Lowers seizure threshold — <strong>avoid in seizure disorder or binge drinking</strong>.
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">
                  Pair all Rx w/ behavioral counseling (COR 1A)
                </span>
              ),
            },
          ]}
          bundleTitle="Cross-Guideline Risk Factor Targets (2025 High BP · 2026 CKM · 2026 Dyslipidemia)"
          bundleItems={[
            <>
              <strong>Obesity (2026 CKM):</strong> Overweight BMI 25–29.9 (23–27.4 Asian); Obesity ≥30 (≥27.5 Asian). Multifaceted diet, exercise, RDN, pharmacotherapy (GLP-1RA), or surgery.
            </>,
            <>
              <strong>Hypertension (2025 BP):</strong> Start 2 first-line drugs (pref. SPC) if ≥140/90; start Rx at ≥130/80 if DM/CKD/<strong>PREVENT-CVD ≥7.5%</strong> (or after 3–6m lifestyle). Goal <strong>&lt;130/80</strong> (&lt;120 SBP).
            </>,
            <>
              <strong>Diabetes (2026 CKM):</strong> T2D is ≥CKM Stage 2 (Stage 3 if subclin CVD/adv CKD/PREVENT-CVD ≥20%). Target <strong>HbA1c &lt;7%</strong>, BP &lt;130/80, statin (40–75y), &amp; <strong>SGLT2i/GLP-1RA if PREVENT-CVD ≥7.5%</strong>.
            </>,
            <>
              <strong>Dyslipidemia (2026 Lipid):</strong> Measure <strong>Lp(a) ≥1×</strong> in all adults. Start LLT if <strong>PREVENT-ASCVD ≥5%</strong> (consider 3–&lt;5%, 30y ≥10%, or LDL 4.1–4.9 mmol/L); dual % LDL reduction + LDL goal.
            </>,
          ]}
        />
      </SectionCard>

      {/* SECTION 8: TABLE 1 — LIFE-COURSE PREVENTION */}
      <SectionCard
        id="life-course"
        tag="Tbl 1"
        title="Life-Course Prevention: Paediatrics (<18y) & Older Adults (>75y)"
        subtitle="(Sec 5 & Sec 6 · NEW 2026)"
        bodyClassName="p-0"
        headerRight={
          <span className="font-mono text-[10.5px] font-bold text-ink-800 dark:text-sky-300">
            Preconception → Frailty &amp; Deprescribing
          </span>
        }
      >
        <div className="grid lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 text-xs num">
          {/* Panel A: Paediatrics */}
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] font-bold uppercase text-emerald-800 dark:text-emerald-300">
                Children &amp; Adolescents (Preconception – 17y)
              </span>
              <span className="font-mono text-[10px] text-slate-500">Sec 5.1–5.5</span>
            </div>

            {/* Mobile stacked cards */}
            <div className="md:hidden print:hidden space-y-2">
              {PEDIATRIC_ROWS.map((row) => (
                <div
                  key={row.domain}
                  className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40"
                >
                  <div className="font-mono text-[10px] font-bold text-ink-900 dark:text-sky-300 uppercase">
                    {row.domain}
                  </div>
                  <p className="text-[11px] text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
                    {row.detail}
                  </p>
                </div>
              ))}
            </div>

            {/* Desktop & Print Table */}
            <div className="hidden md:block print:block">
              <table className="w-full text-[10.5px] border-collapse text-left">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 font-mono text-slate-600 dark:text-slate-300">
                    <th className="border border-slate-200 dark:border-slate-700 py-1 px-2 w-28">
                      Domain
                    </th>
                    <th className="border border-slate-200 dark:border-slate-700 py-1 px-2">
                      2026 Age Trigger &amp; Standard
                    </th>
                  </tr>
                </thead>
                <tbody className="text-slate-700 dark:text-slate-300">
                  {PEDIATRIC_ROWS.map((row) => (
                    <tr key={row.domain}>
                      <td className="border border-slate-200 dark:border-slate-700 py-1.5 px-2 font-semibold text-slate-900 dark:text-white align-top">
                        {row.domain}
                      </td>
                      <td className="border border-slate-200 dark:border-slate-700 py-1.5 px-2 leading-snug">
                        {row.detail}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-2.5 rounded-xs bg-red-50/50 dark:bg-red-950/25 border border-red-200 dark:border-red-900 text-[10.5px]">
              <div className="font-mono font-bold text-red-800 dark:text-red-300 uppercase text-[10px]">
                High-Risk Paediatric Conditions (Table 22 · COR 2a)
              </div>
              <div className="text-slate-700 dark:text-slate-300 mt-1 space-y-0.5 leading-snug">
                <div>
                  <strong>High Risk:</strong> HoFH, ESRD/CKD, T1D/T2D, Kawasaki w/ persistent large aneurysms, transplant vasculopathy, cancer SCT survivor (LDL goal &lt;2.6 mmol/L; FH &lt;3.4 mmol/L).
                </div>
                <div>
                  <strong>Moderate / At Risk:</strong> Severe obesity, HeFH, confirmed HTN, coarctation, ↑Lp(a), nephrotic, radiation/cardiotoxic chemo, MASLD, PMOS, JIA/SLE/IBD, HIV, &gt;4 ACEs.
                </div>
              </div>
            </div>
          </div>

          {/* Panel B: Older Adults */}
          <div className="p-4 space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] font-bold uppercase text-ink-900 dark:text-sky-300">
                  Older Adults (&gt;75y): Frailty &amp; Deprescribing
                </span>
                <span className="font-mono text-[10px] text-slate-500">Sec 6.1–6.4 / Tbl 23</span>
              </div>

              <div className="space-y-2 text-[11px] text-slate-700 dark:text-slate-300">
                <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-slate-900 dark:text-white">
                      Risk Assessment &amp; CAC (&gt;75y)
                    </strong>
                    <EvidencePill label="COR 2b" tone="amber" />
                  </div>
                  <p className="mt-0.5 leading-snug">
                    PREVENT is validated only to age 79y. When initiation of preventive Rx is uncertain &gt;75y, <strong>CAC scoring</strong> may guide SDM (CAC = 0 or &lt;10 is the strongest negative predictor of near-term events).
                  </p>
                </div>

                <div className="p-2.5 rounded-xs border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/25">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-slate-900 dark:text-white">
                      Frailty (Fried ≥3/5 Domains)
                    </strong>
                    <EvidencePill label="COR 2b" tone="amber" />
                  </div>
                  <p className="mt-0.5 leading-snug">
                    Unintentional weight loss, weakness, exhaustion, slowness, low activity. Initiation or continuation of pharmacotherapy may still be reasonable (SPRINT/HYVET/SHEP showed BP benefit regardless of frailty).
                  </p>
                </div>

                <div className="p-2.5 rounded-xs border border-amber-300 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/30">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-slate-900 dark:text-white">
                      Competing Risk &amp; Deprescribing
                    </strong>
                    <EvidencePill label="COR 2a" tone="amber" />
                  </div>
                  <p className="mt-0.5 leading-snug">
                    Reasonable to <strong>withhold / not intensify (COR 2a)</strong> or <strong>deprescribe (COR 2a)</strong> primary prevention meds when multimorbidity (≥2 chronic conditions), dementia, functional decline, or limited life expectancy (&lt;1–2.5y statin time-to-benefit) outweigh benefit. Use <strong>AGS Beers Criteria</strong> &amp; avoid routine aspirin &gt;70y (<strong>COR 3: Harm</strong>).
                  </p>
                </div>
              </div>
            </div>

            <div className="p-2.5 rounded-xs bg-emerald-50/50 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900 text-[10.5px] text-slate-700 dark:text-slate-300 leading-snug">
              <strong>Diet &amp; Exercise &gt;60y:</strong> Mediterranean diet (PREDIMED) reduces ASCVD identically in ≥70y vs &lt;70y; address taste/chewing/social isolation with RDN. Any-intensity activity + strength training lowers ASCVD mortality; tailor to mobility.
            </div>
          </div>
        </div>

        <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800">
          <CollapsiblePearls
            items={[
              {
                title: "Social Determinants of Health (SDOH · COR 1) & Life's Essential 8 Actionable Interventions (Table 4)",
                badge: 'SDOH 5A',
                tone: 'emerald',
                content: (
                  <p>
                    Screen 5 HHS SDOH domains (healthcare access, economic stability, education, neighborhood/built environment, social context) at every encounter using the <strong>5A model (Assess, Advise, Agree, Assist, Arrange)</strong>. Actionable remedies: produce prescriptions / medically tailored meals / RDN &amp; food assistance (Eat Better); safe local/home activity &amp; exercise physiologist (Be Active); phone/text quitlines &amp; stress coping (Quit Tobacco); sleep-environment aids &amp; sleep medicine (Healthy Sleep); medication assistance plans for GLP-1RAs/LLTs, home BP cuffs, and pharmacist-assisted HTN management.
                  </p>
                ),
              },
              {
                title: 'Shared Decision-Making Scenarios (Table 7) & Emerging Risk Tools (Table 11)',
                badge: 'SDM / Gaps',
                tone: 'sky',
                content: (
                  <p>
                    <strong>High-Value SDM Scenarios (COR 1):</strong> Borderline ASCVD risk, aspirin (40–70y), adults &lt;40y with high lifetime risk, older adults (&gt;75y) or frailty/multimorbidity, statin intolerance, strong medication beliefs, and smoking cessation pharmacotherapy. <strong>Emerging Tools (Research Gaps, Tbl 11):</strong> Femoral artery plaque ultrasound (PESA), extracoronary aortic/valvular calcification on CT, <strong>breast arterial calcification (BAC) on mammography</strong> (~1 in 6 women; independently linked to CHD/stroke), polygenic risk scores (PRS), and coronary CTA for noncalcified plaque — promising but currently lack standardized thresholds or RCT-guided outcome data.
                  </p>
                ),
              },
            ]}
          />
        </div>
      </SectionCard>

      {/* SECTION 9: TABLE 2 — REFERRAL TRIAGE */}
      <ReferralTriage
        id="action-triage"
        tag="Tbl 2"
        title="Preventive Escalation, Safety Safeguards & Multidisciplinary Referral Matrix"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Mandatory Rx & Harm Guards',
            tone: 'red',
            items: [
              <>
                <strong>No Delay Despite Low PREVENT (COR 3: Harm):</strong> Treat LDL ≥4.9 mmol/L / FH, ≥Stage 1 HTN, or known CAC &gt;0 promptly.
              </>,
              <>
                <strong>HIV 40–75y on Stable ART (COR 1, B-R):</strong> Initiate statin therapy (pitavastatin/REPRIEVE evidence).
              </>,
              <>
                <strong>Harm Safeguards (COR 3):</strong> Stop/avoid routine primary aspirin &gt;70y; avoid oral MHT solely for ASCVD; do not advise starting alcohol for CVH.
              </>,
              <>
                <strong>Homozygous FH / High-Risk Youth:</strong> Immediate paediatric preventive cardiology referral — do not delay lipid Rx.
              </>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'Targeted Testing & Specialty',
            tone: 'amber',
            items: [
              <>
                <strong>CAC / Imaging Clinic:</strong> Borderline/intermediate uncertainty (40–75y, COR 1A), incidental NCCT CAC (COR 1), preeclampsia 40–60y (2b), &gt;75y (2b).
              </>,
              <>
                <strong>Postpartum &quot;4th Trimester&quot; (3–12w):</strong> Structured OB-to-primary care / cardio-obstetrics transition after any APO (preeclampsia, GDM, preterm).
              </>,
              <>
                <strong>Sleep &amp; Behavioral Medicine:</strong> Sleep specialist for suspected OSA in obesity/CKM (COR 2a); CBT / psychology for PHQ/GAD/PTSD/loneliness (COR 1).
              </>,
              <>
                <strong>Preventive Cardiology / Lipid Clinic:</strong> Severe FH, very high Lp(a) (≥125 nmol/L), statin intolerance, or CAC ≥300 intensification.
              </>,
            ],
          },
          {
            priorityLabel: 'Priority 3 / MDT',
            title: 'Team-Based Life-Course Care',
            tone: 'slate',
            items: [
              <>
                Coordinate <strong>Registered Dietitian Nutritionists (RDNs)</strong>, <strong>Clinical Pharmacists</strong> (HTN/lipid adherence &amp; deprescribing), <strong>Exercise Physiologists</strong>, <strong>Social Workers / Community Health Workers</strong> (SDOH &amp; navigation), and structured <strong>paediatric-to-adult care transitions</strong>.
              </>,
            ],
          },
        ]}
        sourceNote={
          <>
            Source: <em>Khera A, et al. 2026 ACC/AHA/AAFP/AANP/ACCP/ACOG/AMA/ASPC/PCNA Guideline on the Primary Prevention of CVD</em>, Circulation. 2026;154. doi:10.1161/CIR.0000000000001498.
          </>
        }
      />
    </div>
  );
}
