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

type PhaseOption = 'phase1' | 'phase2' | 'phase3' | 'remission';
type MtxTolerance = 'eligible' | 'intol' | 'none';

interface DrugRow {
  name: string;
  regimen: string;
  tag: string;
  tagTone: ClinicalTone;
  role: string;
  target: string;
  note: string;
}

const DRUG_DATA: DrugRow[] = [
  {
    name: 'Methotrexate (MTX)',
    regimen: '15→25 mg/wk PO/SC + Folic Acid ≥5 mg/wk',
    tag: '1st-Line csDMARD',
    tagTone: 'emerald',
    role: '1st-Line Anchor [1a/A]',
    target: 'Phase I & Combo Backbone',
    note: 'Switch PO→SC if GI nausea or suboptimal response. Monitor CBC/LFT/Cr. Teratogenic (stop 1–3m pre-conc); avoid full-dose co-trimoxazole.',
  },
  {
    name: 'Leflunomide (LEF)',
    regimen: '10–20 mg PO daily',
    tag: '1st-Line csDMARD',
    tagTone: 'emerald',
    role: '1st-Line Alt [1a/A]',
    target: 'MTX Contraindicated',
    note: 'Monitor CBC, LFTs, and BP. Highly teratogenic (requires cholestyramine washout to <0.02 mg/L). Avoid in progressive RA-ILD.',
  },
  {
    name: 'Sulfasalazine (SSZ)',
    regimen: '2–3 g/day PO (divided)',
    tag: '1st-Line csDMARD',
    tagTone: 'emerald',
    role: '1st-Line Alt [1a/A]',
    target: 'MTX CI · Pregnancy-Safe',
    note: 'Compatible with pregnancy & lactation (+ folate 5 mg/d). Monitor CBC/LFTs; caution in sulfa allergy or G6PD deficiency.',
  },
  {
    name: 'Short-Term Glucocorticoids',
    regimen: 'Low–mod PO / IM / IA; taper ≤3m',
    tag: 'JAKi / Adjunct',
    tagTone: 'amber',
    role: 'Bridging Only [1a/A]',
    target: 'Phase I / Acute Flares',
    note: 'Taper & discontinue as rapidly as clinically feasible. Must be fully stopped before any DMARD tapering in remission (Rec 9).',
  },
  {
    name: 'TNF Inhibitors (TNFi)',
    regimen: 'ADA, ETN, IFX, GOL, CZP (+ Biosimilars)',
    tag: 'bDMARD',
    tagTone: 'sky',
    role: 'Phase II/III [1a/A]',
    target: 'Combine w/ csDMARD',
    note: 'Screen LTBI & HBV. Certolizumab preferred in pregnancy. Avoid in NYHA III–IV HF or demyelinating disease. Biosimilars endorsed.',
  },
  {
    name: 'IL-6R Inhibitors',
    regimen: 'Tocilizumab (IV/SC), Sarilumab (SC)',
    tag: 'bDMARD',
    tagTone: 'sky',
    role: 'Phase II/III [1a/A]',
    target: 'Monotherapy Advantage',
    note: 'Superior to TNFi when csDMARD cannot be used. Normalizes CRP even during sepsis! Monitor CBC, LFTs, lipids; caution in diverticulitis.',
  },
  {
    name: 'Abatacept (CTLA4-Ig)',
    regimen: '125 mg SC/wk or IV every 4 weeks',
    tag: 'bDMARD',
    tagTone: 'sky',
    role: 'Phase II/III [1a/A]',
    target: 'RA-ILD · High Infection Risk',
    note: 'Favorable infection safety profile & preferred option in RA-ILD. Screen LTBI/HBV; avoid live vaccines.',
  },
  {
    name: 'Rituximab (Anti-CD20)',
    regimen: '1000 mg IV D1 & D15 (every 6 months PRN)',
    tag: 'bDMARD',
    tagTone: 'sky',
    role: 'Phase II/III [1a/A]',
    target: 'RF/ACPA+ · ILD · Lymphoma',
    note: 'Preferred in seropositive RA, RA-ILD, or prior lymphoma. Check HBsAg/anti-HBc (reactivation risk) & baseline IgG; vaccinate pre-infusion.',
  },
  {
    name: 'JAK Inhibitors (JAKi)',
    regimen: 'Bari, Tofa, Upa, Filgo (PO daily)',
    tag: 'JAKi / Adjunct',
    tagTone: 'amber',
    role: 'Risk-Gated [2a/B]',
    target: 'Mono Adv · Low CV/Ca Risk',
    note: 'Weigh age ≥65, smoking, MACE, malignancy & VTE before use. Give RZV vaccine (↑zoster). Monitor CBC, LFTs, lipids; avoid in pregnancy.',
  },
  {
    name: 'Hydroxychloroquine (HCQ)',
    regimen: '5 mg/kg real BW/d (max 400 mg)',
    tag: 'JAKi / Adjunct',
    tagTone: 'amber',
    role: 'Adjunct Only [1b/B]',
    target: 'Mild / Pregnancy / Combo',
    note: 'Weak structural protection alone — not a standalone substitute for MTX in moderate–severe RA. Baseline & yr-5 SD-OCT/VF retinal screen.',
  },
];

interface PreventionRow {
  domain: string;
  badge: string;
  badgeTone: ClinicalTone;
  early: string;
  active: string;
  remission: string;
  guidance: string;
}

const PREVENTION_ROWS: PreventionRow[] = [
  {
    domain: 'Smoking Cessation',
    badge: 'All RA',
    badgeTone: 'ink',
    early: '●',
    active: '●',
    remission: '●',
    guidance:
      'Drives ACPA positivity, erodes MTX/TNFi efficacy, and elevates JAKi MACE & cancer risk.',
  },
  {
    domain: 'EULAR Vaccinations',
    badge: 'RZV / PCV20–21',
    badgeTone: 'emerald',
    early: '●',
    active: 'No Live',
    remission: '●',
    guidance:
      'Annual Flu, PCV20/21, RZV (Shingrix) esp. before/on JAKi, RSV ≥50–60y, COVID-19; avoid live vaccines on b/tsDMARD; time pre-RTX or ≥6m post-RTX.',
  },
  {
    domain: 'CV Risk & Lipids',
    badge: 'SCORE2 ×1.5',
    badgeTone: 'sky',
    early: '●',
    active: '×1.5 Mult',
    remission: '●',
    guidance:
      'Apply 1.5× multiplier to CV risk calculators; statins/BP per general guidelines; note lipid paradox (LDL rises as inflammation resolves).',
  },
  {
    domain: 'Bone Health / Osteoporosis',
    badge: 'DEXA + FRAX',
    badgeTone: 'amber',
    early: 'FRAX',
    active: 'DEXA',
    remission: '●',
    guidance:
      'DEXA + FRAX; Ca/Vit D + bisphosphonate if GC ≥2.5–7.5 mg/d for ≥3 months.',
  },
  {
    domain: 'Exercise, Physio & OT',
    badge: 'Aerobic + Resist',
    badgeTone: 'slate',
    early: '●',
    active: '●',
    remission: '●',
    guidance:
      'Dynamic aerobic + resistance training is safe & anti-inflammatory; hand OT/splints; psychological & fatigue support.',
  },
];

export function EularRaPage() {
  // Tool 1A: CDAI / SDAI & Boolean 2.0 Calculator
  const [tjc, setTjc] = useState(1);
  const [sjc, setSjc] = useState(0);
  const [pga, setPga] = useState(1.5);
  const [ega, setEga] = useState(1.0);
  const [crp, setCrp] = useState(4);

  const resetCdai = () => {
    setTjc(1);
    setSjc(0);
    setPga(1.5);
    setEga(1.0);
    setCrp(4);
  };

  const cdaiOut = useMemo(() => {
    const cdai = Math.round((tjc + sjc + pga + ega) * 10) / 10;
    const sdai = Math.round((cdai + crp / 10) * 10) / 10;

    const cdaiCat =
      cdai <= 2.8
        ? { label: 'Remission', tone: 'emerald' as const }
        : cdai <= 10.0
        ? { label: 'LDA', tone: 'sky' as const }
        : cdai <= 22.0
        ? { label: 'Moderate', tone: 'amber' as const }
        : { label: 'High', tone: 'red' as const };

    const sdaiCat =
      sdai <= 3.3
        ? { label: 'Remission', tone: 'emerald' as const }
        : sdai <= 11.0
        ? { label: 'LDA', tone: 'sky' as const }
        : sdai <= 26.0
        ? { label: 'Moderate', tone: 'amber' as const }
        : { label: 'High', tone: 'red' as const };

    const failed: string[] = [];
    if (tjc > 1) failed.push(`TJC ${tjc}>1`);
    if (sjc > 1) failed.push(`SJC ${sjc}>1`);
    if (pga > 2) failed.push(`PGA ${pga}>2`);
    if (crp > 10) failed.push(`CRP ${crp}>10 mg/L`);
    const boolPass = failed.length === 0;

    let advice =
      'Target met (Remission). Maintain therapy; if sustained ≥6 mo off glucocorticoids, consider gradual DMARD dose reduction/interval spacing (Rec 9).';
    if (cdai > 22) {
      advice =
        'High Disease Activity: Escalate DMARD phase immediately if ≥3m without ≥50% improvement or ≥6m off target; consider short-term GC bridge.';
    } else if (cdai > 10) {
      advice =
        'Moderate Disease Activity: Target not met — optimize MTX (15→25 mg/wk PO/SC) or advance to Phase II bDMARD / Phase III switch per 3m/6m T2T rules.';
    } else if (cdai > 2.8) {
      advice =
        'Low Disease Activity (LDA): Acceptable alternative in long-standing RA; continue monitoring every 3–6 months and aim for remission if feasible.';
    }

    const copyText = `RA Activity (TJC ${tjc}, SJC ${sjc}, PGA ${pga}, EGA ${ega}, CRP ${crp} mg/L): CDAI ${cdai.toFixed(1)} (${cdaiCat.label}), SDAI ${sdai.toFixed(1)} (${sdaiCat.label}), Boolean 2.0: ${
      boolPass ? 'PASS' : `FAIL (${failed.join(', ')})`
    }. ${advice}`;

    return { cdai, sdai, cdaiCat, sdaiCat, failed, boolPass, advice, copyText };
  }, [tjc, sjc, pga, ega, crp]);

  // Tool 1B: EULAR 2025 Phase I–III & JAKi Risk-Gate Selector
  const [phase, setPhase] = useState<PhaseOption>('phase2');
  const [mtxTol, setMtxTol] = useState<MtxTolerance>('eligible');
  const [age65, setAge65] = useState(false);
  const [smoker, setSmoker] = useState(false);
  const [cvVte, setCvVte] = useState(false);
  const [malignancy, setMalignancy] = useState(false);
  const [pregnancy, setPregnancy] = useState(false);
  const [ildLymphoma, setIldLymphoma] = useState(false);

  const resetPhase = () => {
    setPhase('phase2');
    setMtxTol('eligible');
    setAge65(false);
    setSmoker(false);
    setCvVte(false);
    setMalignancy(false);
    setPregnancy(false);
    setIldLymphoma(false);
  };

  const phaseOut = useMemo(() => {
    const jakiRestricted = age65 || smoker || cvVte || malignancy || pregnancy;
    const jakiGateLabel = jakiRestricted ? 'JAKi Restricted' : 'JAKi Cleared';

    let tone: 'emerald' | 'sky' | 'amber' = 'sky';
    let badge = '';
    let rx = '';
    let detail = '';

    if (pregnancy) {
      badge = 'Pregnancy-Safe Pathway';
      tone = 'amber';
      rx =
        phase === 'phase1'
          ? 'Sulfasalazine (+ Folate 5 mg/d) and/or HCQ + Low-Dose Prednisone'
          : 'Certolizumab Pegol (minimal placental transfer) ± SSZ / HCQ';
      detail =
        'STOP MTX (1–3 mo pre-conception), LEF (cholestyramine washout <0.02 mg/L), JAKi, and IL-6i/RTX. Monitor tightly every 1–3 months.';
    } else if (phase === 'phase1') {
      badge = 'Phase I · Initial (Rec 4–5)';
      tone = 'emerald';
      rx =
        mtxTol === 'eligible'
          ? 'MTX 15→25 mg/wk (PO/SC) + Folic Acid ≥5 mg/wk + Short-Term GC Bridge'
          : 'Leflunomide 20 mg/d OR Sulfasalazine 2–3 g/d + Short-Term GC Bridge';
      detail =
        'Taper & discontinue GCs as rapidly as feasible (≤3m). Reassess at 3m (≥50% imp) & 6m (target).';
    } else if (phase === 'phase2') {
      badge = "Phase II · 2025 Δ (Rec 6–7)";
      tone = 'sky';
      if (ildLymphoma) {
        rx =
          'Add Rituximab, Abatacept, or Tocilizumab (avoid TNFi/LEF in progressive ILD; RTX preferred if prior lymphoma)';
        detail = 'Continue MTX if stable RA-ILD; coordinate HRCT/PFTs & antifibrotics w/ pulmonology.';
      } else if (mtxTol === 'none') {
        rx = jakiRestricted
          ? 'IL-6R Inhibitor Monotherapy (Tocilizumab / Sarilumab) — JAKi restricted by risk factors'
          : 'IL-6R Inhibitor (Tocilizumab / Sarilumab) OR JAKi Monotherapy (superior to TNFi mono)';
        detail = 'EULAR 2025 removes PPF gating — add bDMARD directly after csDMARD failure.';
      } else {
        rx = jakiRestricted
          ? 'Add bDMARD (TNFi, IL-6Ri, Abatacept, or Rituximab) + csDMARD (avoid JAKi unless no bDMARD option)'
          : 'Add bDMARD (TNFi, IL-6Ri, Abatacept, RTX) OR JAKi + csDMARD (MTX ≥7.5–10 mg/wk)';
        detail = 'PPF stratification removed in 2025. Endorse biosimilars for cost-effective Phase II access.';
      }
    } else if (phase === 'phase3') {
      badge = 'Phase III · Switch (Rec 8)';
      tone = 'amber';
      rx = jakiRestricted
        ? 'Switch to Another bDMARD (Different MoA or 2nd TNFi/IL-6Ri) — JAKi restricted'
        : 'Switch to Another bDMARD (Different MoA or 2nd TNFi/IL-6Ri) OR JAKi';
      detail =
        'Re-verify RA diagnosis, adherence, smoking, and screen for D2T RA (MSK US to confirm true synovitis).';
    } else {
      badge = 'Sustained Remission (Rec 9)';
      tone = 'emerald';
      rx = 'Ensure GCs Stopped First → Continue DMARDs w/ Gradual Dose Reduction or Interval Spacing';
      detail =
        'Requires ≥6 mo sustained remission off GCs. Avoid full DMARD cessation (>50% flare rate); re-escalate promptly if flare.';
    }

    const copyText = `EULAR 2025 Selector (${badge} | ${jakiGateLabel}): ${rx}. ${detail}`;
    return { tone, badge, jakiRestricted, jakiGateLabel, rx, detail, copyText };
  }, [phase, mtxTol, age65, smoker, cvVte, malignancy, pregnancy, ildLymphoma]);

  return (
    <div className="space-y-5 sm:space-y-7">
      {/* SECTION 1: OVERVIEW */}
      <TopicOverview
        id="overview"
        sourceLine="European Alliance of Associations for Rheumatology (EULAR) · 2025 Update (ARD 2026)"
        title="Rheumatoid Arthritis Management — EULAR 2025 Clinical Reference Guide"
        audienceTag="Adults · 5 Principles · 9 Recs"
        tableHeading="Standard Rule"
        parameters={[
          { label: 'Anchor DMARD', value: 'MTX 15→25 mg/wk', sublabel: 'PO/SC + Folic ≥5 mg/wk', tone: 'ink' },
          { label: 'Treat-to-Target', value: 'CDAI ≤2.8 / LDA', sublabel: 'SDAI ≤3.3 · Bool 2.0', tone: 'emerald' },
          { label: 'T2T Cadence', value: 'q1–3 mo', sublabel: 'Imp ≤3m; Target ≤6m', tone: 'slate' },
          { label: 'Bridging GC', value: 'Short-Term ≤3m', sublabel: 'Taper & stop first', tone: 'amber' },
          { label: "Phase II ('25 Δ)", value: 'Add bDMARD (All)', sublabel: 'No PPF stratification', tone: 'sky' },
          { label: 'JAKi Safety Gate', value: 'MACE / Ca / VTE', sublabel: 'Risk check required', tone: 'red' },
        ]}
        bottomLine={[
          {
            tag: '[25 Δ]',
            tone: 'amber',
            content: (
              <>
                <strong>Direct bDMARD After csDMARD Failure:</strong> EULAR 2025 removes poor prognostic factor stratification — failing MTX/csDMARD itself mandates adding a <strong>bDMARD</strong> (or JAKi after CV/malignancy/VTE risk review) [1a/A].
              </>
            ),
          },
          {
            tag: '[Rec 1–5]',
            tone: 'emerald',
            content: (
              <>
                <strong>MTX + Rapid-Stop Bridging GC:</strong> Start DMARDs immediately on diagnosis with <strong>MTX first</strong> (or LEF/SSZ if contraindicated) + short-term GCs tapered and discontinued as rapidly as clinically feasible [1a/A].
              </>
            ),
          },
          {
            tag: '[Rec 6–7]',
            tone: 'sky',
            content: (
              <>
                <strong>Combine w/ csDMARD &amp; Monotherapy Rule:</strong> Combine bDMARDs/JAKi with a csDMARD (MTX ≥7.5–10 mg/wk). If csDMARD cannot be used, <strong>IL-6R inhibitors</strong> (tocilizumab/sarilumab) and <strong>JAKi</strong> hold efficacy advantages [1a/A].
              </>
            ),
          },
          {
            tag: '[Rec 9]',
            tone: 'red',
            content: (
              <>
                <strong>Taper Carefully, Rarely Stop:</strong> Only after <strong>GCs are stopped</strong> and remission is sustained (≥6 mo), continue DMARDs and consider dose reduction or interval spacing — complete cessation triggers frequent flares [1b/A].
              </>
            ),
          },
        ]}
      />

      {/* SECTION 2: FIG 1 — DISEASE ACTIVITY INDICES & PRINCIPLES */}
      <SectionCard
        id="targets-scores"
        tag="Fig 1"
        title="Disease Activity Indices, Remission & Principles"
        subtitle="(Rec 1–3)"
        headerRight={
          <span className="text-[10.5px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Treat-to-Target · CDAI/SDAI Preferred Over DAS28
          </span>
        }
      >
        <div className="space-y-5">
          <div className="space-y-4">
            <SpectrumBar
              label="CDAI (0–76)"
              sublabel="TJC28+SJC28+PGA+EGA"
              mobileBadge="Rem ≤2.8"
              mobileBadgeTone="emerald"
              segments={[
                { label: 'Remission ≤2.8', widthPct: 22, tone: 'emerald' },
                { label: 'LDA >2.8–10', widthPct: 26, tone: 'sky', borderLeft: 'white' },
                { label: 'Moderate >10–22', widthPct: 26, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: 'High >22', widthPct: 26, tone: 'red', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '0', align: 'left' },
                { label: '2.8', leftPct: 22, bold: true, tone: 'emerald' },
                { label: '10', leftPct: 48, bold: true, tone: 'sky' },
                { label: '22', leftPct: 74, bold: true, tone: 'amber' },
                { label: '76 · Goal ≤2.8', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="SDAI (0–86)"
              sublabel="CDAI + CRP (mg/L ÷ 10)"
              segments={[
                { label: 'Remission ≤3.3', widthPct: 22, tone: 'emerald' },
                { label: 'LDA >3.3–11', widthPct: 26, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: 'Moderate >11–26', widthPct: 26, tone: 'orange', borderLeft: 'white' },
                { label: 'High >26', widthPct: 26, tone: 'red', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '0', align: 'left' },
                { label: '3.3', leftPct: 22, bold: true, tone: 'emerald' },
                { label: '11', leftPct: 48, bold: true, tone: 'amber' },
                { label: '26', leftPct: 74, bold: true, tone: 'orange' },
                { label: 'Avoid DAS28 alone', align: 'right' },
              ]}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] num">
            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between">
                <span>ACR/EULAR Boolean 2.0 &amp; T2T Milestones</span>
                <span className="font-mono text-emerald-700 dark:text-emerald-400">Rec 2–3</span>
              </div>
              <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                <div className="p-2.5 rounded-xs bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-300 dark:border-emerald-800">
                  <div className="font-mono font-bold text-xs text-emerald-800 dark:text-emerald-300">
                    Boolean 2.0 Remission (All 4 Required)
                  </div>
                  <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">
                    <strong>TJC28 ≤1</strong>, <strong>SJC28 ≤1</strong>, <strong>CRP ≤10 mg/L</strong>, and <strong>PGA ≤2</strong> (0–10 cm; updated from ≤1 in 2022). CDAI/SDAI are preferred over DAS28, especially on <strong>IL-6i / JAKi</strong> which suppress CRP independently of synovitis.
                  </div>
                </div>
                <div className="p-2.5 rounded-xs bg-sky-50/60 dark:bg-sky-950/25 border border-sky-300 dark:border-sky-800">
                  <div className="font-mono font-bold text-xs text-sky-800 dark:text-sky-300">
                    T2T Decision Checkpoints [5/D]
                  </div>
                  <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">
                    Monitor <strong>q1–3 mo</strong> in active RA. Require <strong>≥50% improvement by 3 months</strong> and <strong>target achieved (Remission/LDA) by 6 months</strong> — otherwise adjust therapy immediately.
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
                EULAR 2025 Overarching Principles (A–E) &amp; Pre-RA Note
              </div>
              <ul className="p-3 space-y-1.5 text-slate-700 dark:text-slate-300 leading-snug">
                <li>
                  • <strong>A (Shared Care):</strong> Aim for best care via shared decision-making between patient &amp; rheumatologist.
                </li>
                <li>
                  • <strong>B (Holistic):</strong> Base decisions on disease activity, safety, comorbidities, and structural damage progression.
                </li>
                <li>
                  • <strong>C (Specialist):</strong> Rheumatologists are the primary specialists caring for patients with RA.
                </li>
                <li>
                  • <strong>D (Access):</strong> Patients require access to multiple drug MoAs across their lifetime; <strong>E (Costs):</strong> Consider individual, medical &amp; societal costs (endorse biosimilars).
                </li>
                <li>
                  • <strong>Pre-RA Note (2025):</strong> Prevention trials in ACPA+ arthralgia remain immature for a formal DMARD recommendation.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 3: INTERACTIVE CALCULATORS */}
      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <ToolCard
          tag="Tool 1A"
          title="CDAI / SDAI & Boolean 2.0 Calculator"
          subtitle="(Rec 2–3)"
          onReset={resetCdai}
          output={
            <ToolOutputBox
              tone={cdaiOut.cdaiCat.tone}
              eyebrow={`CDAI ${cdaiOut.cdai.toFixed(1)} (${cdaiOut.cdaiCat.label}) · SDAI ${cdaiOut.sdai.toFixed(1)} (${cdaiOut.sdaiCat.label})`}
              title={
                <span className="flex flex-wrap items-center gap-1.5">
                  <EvidencePill
                    label={`Boolean 2.0: ${cdaiOut.boolPass ? 'PASS' : 'FAIL'}`}
                    tone={cdaiOut.boolPass ? 'emerald' : 'red'}
                  />
                  {!cdaiOut.boolPass && (
                    <span className="font-mono text-[10px] font-semibold text-red-700 dark:text-red-300">
                      {cdaiOut.failed.join(', ')}
                    </span>
                  )}
                </span>
              }
              copyText={cdaiOut.copyText}
            >
              <p>{cdaiOut.advice}</p>
            </ToolOutputBox>
          }
        >
          <RangeStepper
            label="TJC28 (Tender Joints)"
            value={tjc}
            displayValue={`${tjc}`}
            min={0}
            max={28}
            step={1}
            onChange={setTjc}
          />
          <RangeStepper
            label="SJC28 (Swollen Joints)"
            value={sjc}
            displayValue={`${sjc}`}
            min={0}
            max={28}
            step={1}
            onChange={setSjc}
          />
          <RangeStepper
            label="Patient Global (PGA 0–10)"
            value={pga}
            displayValue={`${pga.toFixed(1)} cm`}
            min={0}
            max={10}
            step={0.5}
            onChange={setPga}
          />
          <RangeStepper
            label="Evaluator Global (EGA 0–10)"
            value={ega}
            displayValue={`${ega.toFixed(1)} cm`}
            min={0}
            max={10}
            step={0.5}
            onChange={setEga}
          />
          <RangeStepper
            label="CRP (mg/L · Opt. for CDAI)"
            value={crp}
            displayValue={`${crp} mg/L`}
            min={0}
            max={150}
            step={1}
            onChange={setCrp}
          />
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          tagTone="red"
          title="Phase I–III & JAKi Risk-Gate Selector"
          subtitle="(Rec 4–9)"
          onReset={resetPhase}
          output={
            <ToolOutputBox
              tone={phaseOut.tone}
              eyebrow={`${phaseOut.badge} · ${phaseOut.jakiGateLabel}`}
              title={phaseOut.rx}
              copyText={phaseOut.copyText}
            >
              <div className="mb-1">
                <EvidencePill
                  label={phaseOut.jakiGateLabel}
                  tone={phaseOut.jakiRestricted ? 'red' : 'emerald'}
                />
              </div>
              <p>{phaseOut.detail}</p>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="1. Treatment Phase"
            cols={4}
            value={phase}
            onChange={setPhase}
            options={[
              { value: 'phase1', label: 'Phase I' },
              { value: 'phase2', label: 'Phase II' },
              { value: 'phase3', label: 'Phase III' },
              { value: 'remission', label: 'Remission' },
            ]}
          />

          <SegmentedControl
            label="2. csDMARD / MTX Tolerance"
            cols={3}
            value={mtxTol}
            onChange={setMtxTol}
            options={[
              { value: 'eligible', label: 'MTX Eligible' },
              { value: 'intol', label: 'MTX Intol / CI' },
              { value: 'none', label: 'No csDMARD' },
            ]}
          />

          <div>
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              3. JAKi Safety Risk Factors (ORAL Surveillance / EMA)
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <FlagToggle
                label="Age ≥65 years"
                active={age65}
                tone="red"
                onToggle={() => setAge65((v) => !v)}
              />
              <FlagToggle
                label="Current / Past Smoker"
                active={smoker}
                tone="red"
                onToggle={() => setSmoker((v) => !v)}
              />
              <FlagToggle
                label="CV / MACE / VTE Risk"
                active={cvVte}
                tone="red"
                onToggle={() => setCvVte((v) => !v)}
              />
              <FlagToggle
                label="Malignancy Risk / Hx"
                active={malignancy}
                tone="red"
                onToggle={() => setMalignancy((v) => !v)}
              />
            </div>
          </div>

          <div>
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              4. Special Context
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <FlagToggle
                label="Pregnancy / Planning"
                active={pregnancy}
                tone="amber"
                onToggle={() => setPregnancy((v) => !v)}
              />
              <FlagToggle
                label="RA-ILD / Prior Lymphoma"
                active={ildLymphoma}
                tone="amber"
                onToggle={() => setIldLymphoma((v) => !v)}
              />
            </div>
          </div>
        </ToolCard>
      </section>

      {/* SECTION 4: FIG 2 — 3-PHASE TREATMENT ALGORITHM */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="EULAR 2025 3-Phase Treatment Algorithm"
        subtitle="(Rec 1–9)"
        rootEyebrow="Diagnosis of RA → Start DMARD Immediately (Rec 1 · 1a/A)"
        rootTitle="Monitor every 1–3 months · Target: Sustained Remission (CDAI ≤2.8 / Boolean 2.0) or LDA"
        urgentCallout={
          <>
            <strong>No ≥50% Improvement at 3 Mo OR Target Not Met at 6 Mo?</strong> → Advance Phase Immediately!
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'phase1', label: 'Phase I (MTX+GC)' },
          { id: 'phase2', label: 'Phase II (bDMARD)' },
          { id: 'phase3', label: 'Phase III (Switch)' },
          { id: 'taper', label: 'Remission Taper' },
        ]}
        branches={[
          {
            id: 'phase1',
            stepTag: 'Phase I · Initial (Rec 4–5)',
            title: 'MTX + Short-Term GC',
            tone: 'emerald',
            body: (
              <ul className="space-y-1">
                <li>• <strong>MTX 15→25 mg/wk</strong> (+ folic acid ≥5 mg/wk)</li>
                <li>• <strong>LEF</strong> or <strong>SSZ</strong> if MTX contraindicated/intolerant</li>
                <li>• Short-term GC bridge → taper &amp; stop ≤3 mo</li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">
                Switch PO→SC MTX if GI/subopt
              </span>
            ),
          },
          {
            id: 'phase2',
            stepTag: "Phase II · '25 Δ (Rec 6–7)",
            title: 'Add bDMARD (All Patients)',
            tone: 'sky',
            body: (
              <ul className="space-y-1">
                <li>• <strong>PPF stratification removed</strong> — add bDMARD directly</li>
                <li>• <strong>JAKi</strong> only after MACE/malignancy/VTE risk check</li>
                <li>• Combine w/ csDMARD (if none → IL-6Ri or JAKi)</li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-sky-800 dark:text-sky-300">
                TNFi · IL-6Ri · ABA · RTX
              </span>
            ),
          },
          {
            id: 'phase3',
            stepTag: 'Phase III · Switch (Rec 8)',
            title: 'Switch bDMARD or JAKi',
            tone: 'amber',
            body: (
              <ul className="space-y-1">
                <li>• Switch to <strong>different MoA</strong> OR 2nd TNFi / 2nd IL-6Ri [3/C]</li>
                <li>• Or switch to <strong>JAKi</strong> (risk-checked)</li>
                <li>• Re-verify diagnosis, adherence &amp; D2T RA factors</li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">
                Screen for D2T RA if ≥2 MoAs fail
              </span>
            ),
          },
          {
            id: 'taper',
            stepTag: 'Remission Taper (Rec 9)',
            title: 'Stop GC First → Reduce Dose',
            tone: 'red',
            body: (
              <ul className="space-y-1">
                <li>• <strong>GC must be stopped</strong> before any DMARD taper</li>
                <li>• Sustained remission ≥6 mo → reduce dose / space interval</li>
                <li>• <strong>Avoid full cessation</strong> (&gt;50% flare rate)</li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-red-700 dark:text-red-400">
                Re-escalate promptly if flare
              </span>
            ),
          },
        ]}
        bottomContent={
          <div className="space-y-2">
            <div className="border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 rounded-xs px-4 py-2.5 text-[11.5px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300 mr-1.5">
                2025 Major Change — No PPF Stratification (Rec 6)
              </span>
              Failing an initial csDMARD strategy is itself a poor prognostic factor. Second csDMARD cycling is no longer standard — add a <strong>bDMARD directly</strong> (second csDMARD only if b/tsDMARDs are unavailable/unaffordable).
            </div>
            <div className="border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/25 rounded-xs px-4 py-2 text-[11px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300 mr-1.5">
                Monotherapy &amp; Combination Rule (Rec 7 · 1a/A)
              </span>
              Always combine bDMARDs/JAKi with a csDMARD (MTX ≥7.5–10 mg/wk boosts efficacy &amp; cuts anti-drug antibodies); if csDMARD is contraindicated/intolerant, <strong>IL-6R inhibitors</strong> and <strong>JAKi</strong> show superiority over TNFi monotherapy.
            </div>
          </div>
        }
      />

      {/* SECTION 5: FIG 3 — DMARD, BIOLOGIC & JAK INHIBITOR MATRIX */}
      <SectionCard
        id="pharmacology"
        tag="Fig 3"
        title="RA DMARD, Biologic & JAK Inhibitor Matrix"
        subtitle="(EULAR 2025)"
        bodyClassName="p-0"
        headerRight={
          <div className="flex items-center gap-2.5 text-[10.5px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs" />1st-Line csDMARD
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-sky-600 rounded-xs" />bDMARD
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-amber-500 rounded-xs" />JAKi / Adjunct
            </span>
          </div>
        }
      >
        {/* Mobile Flattened Cards */}
        <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-800">
          {DRUG_DATA.map((item) => (
            <div key={item.name} className="px-4 py-3 space-y-1.5 text-xs num">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white leading-tight">
                    {item.name}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    {item.regimen}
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
          <table className="w-full text-xs text-left border-collapse num min-w-[740px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-4 font-semibold w-56">Agent / Standard Dose</th>
                <th className="py-2.5 px-3 font-semibold w-36">EULAR Role</th>
                <th className="py-2.5 px-3 font-semibold w-40">Key Target / Gate</th>
                <th className="py-2.5 px-3 font-semibold">Clinical Pearls &amp; Safety Monitoring</th>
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
                      {item.regimen}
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

        <div className="px-4 sm:px-5 py-3 bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 grid sm:grid-cols-2 gap-3 text-[11px] num">
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900">
            <div className="font-mono text-[10px] font-bold uppercase text-red-700 dark:text-red-400">
              ORAL Surveillance &amp; EMA JAKi Safety Gate (Rec 6 · 2a/B)
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              Age <strong>≥65y</strong>, current/past long-term smoker, CV risk/MACE, VTE risk, or malignancy history → use <strong>JAKi only if no suitable bDMARD alternative</strong> exists.
            </p>
          </div>
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900">
            <div className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300">
              Biosimilars &amp; Cost Stewardship (Principle E)
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              Approved biosimilars (adalimumab, etanercept, infliximab, rituximab, tocilizumab) are clinically equivalent to originators and strongly endorsed to expand Phase II bDMARD access.
            </p>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 6: FIG 4A & 4B — JAKi SAFETY, RA-ILD & SCREENING MATRIX */}
      <section id="safety-special" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard
          tag="Fig 4A"
          title="JAKi Safety Gate, RA-ILD & Extra-Articular RA"
          headerRight={
            <span className="font-mono text-[10.5px] font-bold text-red-700 dark:text-red-400">
              Risk &amp; Organ
            </span>
          }
          bodyClassName="p-4 space-y-2.5 text-xs flex-1 flex flex-col justify-between"
        >
          <div className="space-y-2">
            <div className="p-2.5 rounded-xs border border-red-200 dark:border-red-900 bg-red-50/40 dark:bg-red-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-red-700 dark:text-red-400 mt-0.5 shrink-0">
                01
              </span>
              <div>
                <strong className="text-slate-900 dark:text-white">
                  JAKi Risk Stratification (Rec 6):
                </strong>{' '}
                Screen age ≥65, smoking, ASCVD/CV risk factors, VTE history, malignancy; vaccinate with <strong>RZV (Shingrix)</strong> due to ↑herpes zoster risk.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-sky-800 dark:text-sky-300 mt-0.5 shrink-0">
                02
              </span>
              <div>
                <strong className="text-slate-900 dark:text-white">RA-Associated ILD (RA-ILD):</strong>{' '}
                Screen symptomatic/high-risk patients with HRCT + PFTs. <strong>MTX does NOT cause fibrotic RA-ILD</strong> and may be protective (continue if stable); prefer <strong>Abatacept, Rituximab, Tocilizumab, or JAKi</strong> (avoid LEF/TNFi in progressive ILD); coordinate antifibrotics (nintedanib) w/ pulmonology.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 mt-0.5 shrink-0">
                03
              </span>
              <div>
                <strong className="text-slate-900 dark:text-white">
                  Accelerated Cardiovascular Risk:
                </strong>{' '}
                Apply EULAR <strong>1.5× multiplier</strong> to standard CV risk calculators (SCORE2); tight RA inflammation control itself lowers MACE.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 mt-0.5 shrink-0">
                04
              </span>
              <div>
                <strong className="text-slate-900 dark:text-white">
                  Extra-Articular &amp; Structural:
                </strong>{' '}
                Cervical spine atlantoaxial subluxation (flex/ext X-ray pre-intubation if neck pain/neuropathy), rheumatoid nodules, scleritis/vasculitis, Felty syndrome.
              </div>
            </div>
          </div>
          <div className="px-3 py-2 rounded-xs bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-[10.5px] text-amber-900 dark:text-amber-200">
            <strong>IL-6i Infection Alert:</strong> Tocilizumab &amp; sarilumab normalize CRP even during severe bacterial sepsis — rely on clinical exam, WBC, and procalcitonin.
          </div>
        </SectionCard>

        <SectionCard
          tag="Fig 4B"
          title="Pre-Treatment Screening, Labs & Pregnancy"
          headerRight={
            <span className="font-mono text-[10.5px] font-bold text-ink-800 dark:text-sky-300">
              Safety Matrix
            </span>
          }
          bodyClassName="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2.5"
        >
          {/* Mobile Flattened Cards */}
          <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden text-[11px] num">
            <div className="p-2.5 bg-red-50/30 dark:bg-red-950/15 space-y-1">
              <div className="font-bold text-slate-900 dark:text-white">Pre-b/tsDMARD Screen</div>
              <p className="text-slate-700 dark:text-slate-300">
                IGRA + CXR (latent TB), HBsAg + anti-HBc + anti-HBs, HCV, HIV, baseline CBC/LFT/lipids
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <strong>Gate:</strong> Treat LTBI before start; HBV antiviral prophylaxis if HBsAg+ or anti-HBc+ on RTX.
              </p>
            </div>
            <div className="p-2.5 bg-emerald-50/30 dark:bg-emerald-950/15 space-y-1">
              <div className="font-bold text-slate-900 dark:text-white">csDMARD Labs (MTX/LEF)</div>
              <p className="text-slate-700 dark:text-slate-300">
                CBC, ALT/AST, Cr q2–4 wks ×3m, then q8–12 wks
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <strong>Gate:</strong> Hold MTX if ALT &gt;3× ULN or ANC &lt;1.0; avoid full-dose co-trimoxazole.
              </p>
            </div>
            <div className="p-2.5 bg-sky-50/30 dark:bg-sky-950/15 space-y-1">
              <div className="font-bold text-slate-900 dark:text-white">b/tsDMARD Labs</div>
              <p className="text-slate-700 dark:text-slate-300">
                IL-6i/JAKi: CBC, LFT, lipids at 4–8 wks; RTX: IgG pre-cycle
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <strong>Gate:</strong> Note IL-6i blunts CRP; manage ↑LDL per CV risk; watch hypogammaglobulinemia on RTX.
              </p>
            </div>
            <div className="p-2.5 bg-amber-50/30 dark:bg-amber-950/15 space-y-1">
              <div className="font-bold text-slate-900 dark:text-white">Pregnancy &amp; Lactation</div>
              <p className="text-slate-700 dark:text-slate-300">
                <strong>Compatible:</strong> HCQ, SSZ (+ folate 5 mg/d), low-dose GC, TNFi (esp. Certolizumab)
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <strong>STOP:</strong> MTX (1–3m pre-conc), LEF (cholestyramine washout &lt;0.02 mg/L), JAKi, IL-6i/RTX.
              </p>
            </div>
          </div>

          {/* Desktop & Print Table */}
          <div className="hidden md:block print:block overflow-x-auto">
            <table className="w-full table-fixed text-[10.5px] border-collapse text-left num">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 font-mono font-bold text-slate-700 dark:text-slate-200">
                  <th className="w-[110px] border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">
                    Domain
                  </th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">
                    Mandatory Check / Cadence
                  </th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">
                    Actionable Gate
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-red-50/40 dark:bg-red-950/25 px-1.5 py-2 align-top font-bold text-slate-900 dark:text-white">
                    Pre-b/tsDMARD Screen
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-700 dark:text-slate-300">
                    IGRA + CXR (latent TB), HBsAg + anti-HBc + anti-HBs, HCV, HIV, baseline CBC/LFT/lipids
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-600 dark:text-slate-300">
                    Treat LTBI before start; HBV antiviral prophylaxis if HBsAg+ or anti-HBc+ on RTX.
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-emerald-50/40 dark:bg-emerald-950/25 px-1.5 py-2 align-top font-bold text-slate-900 dark:text-white">
                    csDMARD Labs (MTX/LEF)
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-700 dark:text-slate-300">
                    CBC, ALT/AST, Cr q2–4 wks ×3m, then q8–12 wks
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-600 dark:text-slate-300">
                    Hold MTX if ALT &gt;3× ULN or ANC &lt;1.0; avoid full-dose co-trimoxazole.
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-sky-50/40 dark:bg-sky-950/25 px-1.5 py-2 align-top font-bold text-slate-900 dark:text-white">
                    b/tsDMARD Labs
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-700 dark:text-slate-300">
                    IL-6i/JAKi: CBC, LFT, lipids at 4–8 wks; RTX: IgG pre-cycle
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-600 dark:text-slate-300">
                    Note IL-6i blunts CRP; manage ↑LDL per CV risk; watch hypogammaglobulinemia on RTX.
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-amber-50/40 dark:bg-amber-950/25 px-1.5 py-2 align-top font-bold text-slate-900 dark:text-white">
                    Pregnancy &amp; Lactation
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-700 dark:text-slate-300">
                    <strong>Compatible:</strong> HCQ, SSZ (+ folate 5 mg/d), low-dose GC, TNFi (esp. Certolizumab)
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-600 dark:text-slate-300">
                    <strong>STOP:</strong> MTX (1–3m pre-conc), LEF (cholestyramine washout &lt;0.02 mg/L), JAKi, IL-6i/RTX.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400">
            <strong>Certolizumab Pegol:</strong> Minimal-to-no placental transfer (Fc-free) — preferred TNFi throughout all trimesters &amp; lactation if active RA.
          </p>
        </SectionCard>
      </section>

      {/* SECTION 7: FIG 5 — D2T RA, FLARES & TAPERING BUNDLE */}
      <SectionCard
        id="d2t-flares"
        tag="Fig 5"
        tagTone="red"
        title="Difficult-to-Treat (D2T) RA, Flares & Tapering Bundle"
        subtitle="(EULAR D2T / Rec 9)"
        headerRight={
          <span className="font-mono text-[10.5px] font-bold text-amber-800 dark:text-amber-300">
            Verify True Synovitis Before Escalating
          </span>
        }
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'flare',
              badge: 'Acute RA Flare',
              subtitle: 'Short Bridge',
              title: 'Acute Inflammatory Flare Management',
              tone: 'emerald',
              items: [
                <>
                  Confirm true inflammatory flare (exclude <strong>septic arthritis</strong>, gout, trauma).
                </>,
                <>
                  Single <strong>IA steroid injection</strong> (1–2 joints) or brief oral/IM GC bridge.
                </>,
                <>
                  Optimize MTX route (<strong>PO→SC</strong>); never leave on chronic GC.
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">
                  Recurrent flares → advance DMARD phase
                </span>
              ),
            },
            {
              id: 'd2t-def',
              badge: 'EULAR D2T RA',
              subtitle: 'All 3 Required',
              title: 'Difficult-to-Treat RA Definition',
              tone: 'amber',
              items: [
                <>
                  <strong>1.</strong> Failure of <strong>≥2 b/tsDMARDs with different MoAs</strong> after csDMARD failure.
                </>,
                <>
                  <strong>2.</strong> Active/progressive disease (DAS28 &gt;3.2, CDAI &gt;10, GC ≥7.5 mg/d, rapid X-ray damage, or QoL-impairing symptoms).
                </>,
                <>
                  <strong>3.</strong> Management perceived as problematic by rheumatologist and/or patient.
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">
                  Triggers structured D2T workup
                </span>
              ),
            },
            {
              id: 'd2t-workup',
              badge: 'D2T Workup',
              subtitle: 'MSK US + MoA',
              title: 'Systematic D2T RA Evaluation',
              tone: 'red',
              items: [
                <>
                  Re-verify RA diagnosis (exclude PsA, crystal arthropathy, PMR, erosive OA).
                </>,
                <>
                  Use <strong>MSK ultrasound</strong> to separate true synovitis from fibromyalgia / central pain.
                </>,
                <>
                  Check adherence &amp; smoking; switch to unused MoA + holistic non-pharm care.
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-red-800 dark:text-red-300">
                  Treat comorbidities &amp; non-inflam pain
                </span>
              ),
            },
          ]}
          bundleTitle="EULAR 2025 DMARD Tapering Protocol in Sustained Remission (Rec 9 · 1b/A)"
          bundleTone="ink"
          bundleItems={[
            <>
              <strong>Stop GCs First:</strong> Complete glucocorticoid withdrawal is mandatory before any DMARD tapering.
            </>,
            <>
              <strong>Sustained Remission ≥6 Mo:</strong> Confirm stable remission (CDAI ≤2.8 / Boolean 2.0) on consecutive visits.
            </>,
            <>
              <strong>Reduce Dose / Space Interval:</strong> Taper bDMARD, JAKi, or csDMARD gradually (e.g., extend interval 50% or step down dose) via shared decision-making.
            </>,
            <>
              <strong>Avoid Full Stopping:</strong> Complete DMARD cessation causes flare in &gt;50% of patients; if flare occurs, immediately re-escalate to prior effective dose (most regain remission).
            </>,
          ]}
        />
      </SectionCard>

      {/* SECTION 8: TABLE 1 — VACCINES, CV PREVENTION & LIFESTYLE */}
      <SectionCard
        id="prevention-lifestyle"
        tag="Tbl 1"
        title="Vaccines, CV Prevention & Non-Pharmacological Care"
        subtitle="(EULAR Standards)"
        bodyClassName="p-0"
      >
        {/* Mobile Flattened List */}
        <div className="md:hidden print:hidden divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {PREVENTION_ROWS.map((row) => (
            <div key={row.domain} className="px-4 py-2.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-white">{row.domain}</span>
                <EvidencePill label={row.badge} tone={row.badgeTone} />
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                {row.guidance}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop & Print Table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse min-w-[600px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2 px-4 font-semibold w-52">Domain</th>
                <th className="py-2 px-3 font-semibold text-center w-20">Early RA</th>
                <th className="py-2 px-3 font-semibold text-center w-24">Active / b/ts</th>
                <th className="py-2 px-3 font-semibold text-center w-24">Remission</th>
                <th className="py-2 px-4 font-semibold">Actionable EULAR Standard</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11.5px]">
              {PREVENTION_ROWS.map((row) => (
                <tr key={row.domain}>
                  <td className="py-2 px-4 font-semibold text-slate-900 dark:text-white">
                    {row.domain}
                  </td>
                  <td className="py-2 px-3 text-center font-bold text-ink-900 dark:text-sky-300">
                    {row.early}
                  </td>
                  <td className="py-2 px-3 text-center font-mono text-[10px] font-bold text-sky-700 dark:text-sky-400">
                    {row.active}
                  </td>
                  <td className="py-2 px-3 text-center font-bold text-ink-900 dark:text-sky-300">
                    {row.remission}
                  </td>
                  <td className="py-2 px-4 text-slate-600 dark:text-slate-300">{row.guidance}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800">
          <CollapsiblePearls
            items={[
              {
                title: 'Methotrexate Optimization: Oral vs Subcutaneous Switching & Rescue Pearls',
                badge: 'Anchor DMARD',
                tone: 'emerald',
                content: (
                  <>
                    Split oral MTX dose or switch to <strong>subcutaneous (SC) MTX</strong> when ≥15–20 mg/wk fails or causes GI nausea — SC administration increases bioavailability by ~25–30%. Co-prescribe <strong>folic acid 5–10 mg/wk</strong> (not on MTX day) or folinic acid for mucositis/toxicity. <strong>Avoid full-dose co-trimoxazole</strong> due to severe pancytopenia risk.
                  </>
                ),
              },
              {
                title: 'Perioperative DMARD & Biologic Holding Guidance (ACR/EULAR Aligned)',
                badge: 'Periop',
                tone: 'sky',
                content: (
                  <>
                    <strong>Continue</strong> MTX, LEF, SSZ, and HCQ through elective arthroplasty. <strong>Hold bDMARDs</strong> for 1 dosing cycle pre-op and restart ~14 days post-op once the wound is healed. <strong>Hold JAKi</strong> 3–4 days pre-op. Avoid routine supraphysiologic stress-dose steroids if chronic prednisone is ≤5–10 mg/d.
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
        title="Emergency, Early Arthritis & MDT Referral Triage Matrix"
        subtitle="(EULAR 2025)"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Same-Day ED / Emergency',
            tone: 'red',
            items: [
              <>
                <strong>Suspected Septic Arthritis:</strong> Hot monoarthritis → <strong>arthrocentesis before antibiotics!</strong>
              </>,
              <>
                <strong>Acute Cervical Myelopathy:</strong> Atlantoaxial subluxation (gait instability, hyperreflexia, Lhermitte sign)
              </>,
              <>
                <strong>Systemic Rheumatoid Vasculitis:</strong> Scleritis, digital infarcts, or mononeuritis multiplex
              </>,
              <>
                <strong>Severe DMARD Toxicity:</strong> Acute pancytopenia / febrile neutropenia or acute MTX pneumonitis
              </>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'Urgent Rheum (≤6 Wks)',
            tone: 'amber',
            items: [
              <>
                <strong>Suspected Early Inflammatory Arthritis:</strong> Window of opportunity for immediate DMARD start
              </>,
              <>
                <strong>T2T Checkpoint Failure:</strong> &lt;50% improvement at 3m or target not met at 6m
              </>,
              <>
                <strong>D2T RA / Progressive RA-ILD:</strong> MoA switch or joint rheumatology–pulmonology MDT
              </>,
              <>
                <strong>Pregnancy Planning:</strong> Patients on teratogenic DMARDs (MTX, LEF, JAKi) needing safe switch
              </>,
            ],
          },
          {
            priorityLabel: 'Routine / MDT',
            title: 'Integrated RA Care',
            tone: 'slate',
            items: [
              <>
                Rheumatologist-led shared care (Principle C) across the disease course.
              </>,
              <>
                Specialist nurses, physiotherapists, occupational therapists &amp; podiatry.
              </>,
              <>
                Clinical pharmacists for DMARD lab monitoring, interactions &amp; adherence.
              </>,
              <>
                Cardiology partnership for accelerated CV risk (SCORE2 ×1.5).
              </>,
            ],
          },
        ]}
        sourceNote={
          <>
            Source:{' '}
            <em>
              Smolen JS, Edwards CJ, Konzett V, et al. EULAR recommendations for the management of rheumatoid arthritis with synthetic and biologic disease-modifying antirheumatic drugs: 2025 update. Ann Rheum Dis. 2026;85(6):991–1009 (DOI: 10.1016/j.ard.2026.01.023).
            </em>
          </>
        }
      />
    </div>
  );
}
