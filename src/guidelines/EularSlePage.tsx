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

type SledaiOpt = '0' | '1_4' | 'gt4';
type PgaOpt = 'lt05' | '05_10' | 'gt10';
type PredOpt = '0' | 'le5' | '5_75' | 'gt75';
type RegScenario = 'mild' | 'mod' | 'sev' | 'ln' | 'itp';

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
    name: 'Hydroxychloroquine (HCQ)',
    regimen: '5 mg/kg real BW/d (max 400 mg/d)',
    tag: '1st-Line / Core',
    tagTone: 'emerald',
    role: 'All SLE [1b/A]',
    target: 'Universal Backbone',
    note: 'Cuts flares, damage, thrombosis & mortality. Baseline SD-OCT/VF within 1 yr, then annually after 5 yrs (earlier if CKD/dose >5 mg/kg). Safe in pregnancy.',
  },
  {
    name: 'Glucocorticoids (IV MP / Pred)',
    regimen: 'IV MP 125–1000 mg ×1–3d; PO → ≤5 mg/d',
    tag: '1st-Line / Core',
    tagTone: 'emerald',
    role: 'Bridge Therapy [2b/B]',
    target: 'Acute Flares / Induction',
    note: "Use 0.3–0.5 mg/kg/d post-pulse (avoid routine 1 mg/kg). Taper maintenance to ≤5 mg/d ('23 Δ) and withdraw whenever possible.",
  },
  {
    name: 'Methotrexate (MTX)',
    regimen: '15–25 mg/wk PO/SC + Folic Acid',
    tag: '1st-Line / Core',
    tagTone: 'emerald',
    role: '1st-Line csDMARD [1b/B]',
    target: 'Skin & Joint SLE',
    note: 'Strong steroid-sparing agent for arthritis & cutaneous SLE. Monitor CBC/LFTs; teratogenic (stop ≥1–3 mo pre-conception).',
  },
  {
    name: 'Azathioprine (AZA)',
    regimen: '2–3 mg/kg/d PO',
    tag: '1st-Line / Core',
    tagTone: 'emerald',
    role: 'csDMARD / Maint [2b/B]',
    target: 'Mod SLE · Pregnancy-Safe',
    note: 'Check TPMT/NUDT15 before starting; monitor CBC/LFTs. Preferred pregnancy-safe immunosuppressant for SLE & LN maintenance.',
  },
  {
    name: 'Mycophenolate (MMF / MPA)',
    regimen: '2–3 g/d MMF (1440–2160 mg/d MPA)',
    tag: 'LN / Severe',
    tagTone: 'amber',
    role: 'Core LN & Organ [1a/A]',
    target: 'LN · Severe Extra-Renal',
    note: 'Backbone of 2025 LN combination regimens. Monitor GI tolerance & CBC; teratogenic (stop ≥6 wks pre-conception).',
  },
  {
    name: 'Belimumab (Anti-BLyS)',
    regimen: '10 mg/kg IV every 4 weeks or 200 mg SC/wk',
    tag: 'Biologic',
    tagTone: 'sky',
    role: 'Early SLE & LN [1a/A]',
    target: 'Mod–Sev SLE · Active LN',
    note: "No prior csDMARD failure required ('23 Δ). LN SC loading: 400 mg/wk ×4w. Monitor infections & psychiatric mood.",
  },
  {
    name: 'Anifrolumab (Anti-IFNAR1)',
    regimen: '300 mg IV every 4 weeks',
    tag: 'Biologic',
    tagTone: 'sky',
    role: 'Early Mod–Sev SLE [1a/A]',
    target: 'Skin / Joint / Steroid-Spare',
    note: 'Strong mucocutaneous & joint efficacy with rapid GC sparing. Elevated herpes zoster risk — administer RZV vaccine.',
  },
  {
    name: 'Obinutuzumab (Anti-CD20 II)',
    regimen: '1000 mg IV D1, Wk 2, 24, 26 (±52)',
    tag: 'Biologic',
    tagTone: 'sky',
    role: '2025 LN Combo [1b/A]',
    target: 'Active Proliferative LN',
    note: 'Added in EULAR 2025 LN update (REGENCY trial) with MMF. Screen Hep B/C, check IgG, update vaccines pre-infusion.',
  },
  {
    name: 'Voclosporin / Tacrolimus (CNI)',
    regimen: 'Voclo 23.7 mg BD | Tac (4–6 ng/mL)',
    tag: 'LN / Severe',
    tagTone: 'amber',
    role: '2025 LN Combo [1b/A]',
    target: 'Nephrotic LN / Class V',
    note: 'Rapid proteinuria drop with MMF. Avoid voclosporin if baseline eGFR ≤45 or in pregnancy; Tacrolimus is pregnancy-safe.',
  },
  {
    name: 'Cyclophosphamide & Rituximab',
    regimen: 'Euro-Lupus 500mg every 2 weeks×6 | RTX 1g D1/15',
    tag: 'LN / Severe',
    tagTone: 'amber',
    role: 'Severe / Refractory [1a/A]',
    target: 'RPGN · NPSLE · Severe ITP',
    note: 'NIH IV CYC (0.5–0.75 g/m² ×6m) for RPGN; Rituximab for refractory SLE/LN/ITP. Check nadir WBC, fertility, PJP & HBV.',
  },
];

interface PreventionRow {
  domain: string;
  badge: string;
  badgeTone: ClinicalTone;
  allSle: string;
  onIs: string;
  highRisk: string;
  guidance: string;
}

const PREVENTION_ROWS: PreventionRow[] = [
  {
    domain: 'Photoprotection & Smoking',
    badge: 'All SLE',
    badgeTone: 'ink',
    allSle: '●',
    onIs: '●',
    highRisk: '●',
    guidance:
      'Broad-spectrum SPF ≥50 (UVA/UVB) daily; smoking worsens cutaneous SLE, CV risk, and blunts HCQ efficacy.',
  },
  {
    domain: 'Vaccinations',
    badge: 'RZV / PCV20–21',
    badgeTone: 'emerald',
    allSle: '●',
    onIs: 'No Live',
    highRisk: '●',
    guidance:
      'Inactivated Flu, PCV20/21, Recombinant Zoster (RZV) esp. before anifrolumab/biologics, COVID-19, HPV. Avoid live vaccines on IS/biologics.',
  },
  {
    domain: 'CV & Thrombotic Risk (2022)',
    badge: 'BP <130/80 (<120 LN)',
    badgeTone: 'sky',
    allSle: '●',
    onIs: '●',
    highRisk: '<120/80',
    guidance:
      'BP target <130/80 (<120/80 in LN), lipid/statin management, screen aPL at baseline, low-dose aspirin in high-risk aPL.',
  },
  {
    domain: 'Bone Health & Ophthalmic',
    badge: 'DEXA · OCT/VF',
    badgeTone: 'amber',
    allSle: 'OCT/VF',
    onIs: 'DEXA',
    highRisk: '●',
    guidance:
      'Ca/Vit D, DEXA if GC ≥3m, bisphosphonate if high fracture risk; baseline & yr-5 SD-OCT/VF on HCQ.',
  },
  {
    domain: 'Exercise, Fatigue & Pregnancy',
    badge: '≥6m Quiescent',
    badgeTone: 'slate',
    allSle: '●',
    onIs: '●',
    highRisk: '≥6m Quiet',
    guidance:
      'Supervised aerobic/resistance exercise, psychological/fatigue care, preconception counseling (aim ≥6m quiescent SLE + switch off teratogens).',
  },
];

function computeHcqSchedule(weight: number, ckdRisk: boolean) {
  const factor = ckdRisk ? 3.5 : 5.0;
  const rawDaily = Math.min(400, Math.round(weight * factor));
  const maxWeekly = rawDaily * 7;
  const tabsPerWeek = Math.max(4, Math.min(14, Math.floor(maxWeekly / 200)));
  const avgDaily = Math.round((tabsPerWeek * 200) / 7);

  let schedule = '';
  if (tabsPerWeek === 14) {
    schedule = '400 mg once daily (2 tabs daily)';
  } else if (tabsPerWeek > 7) {
    const d400 = tabsPerWeek - 7;
    const d200 = 7 - d400;
    schedule = `400 mg × ${d400}d + 200 mg × ${d200}d / wk`;
  } else if (tabsPerWeek === 7) {
    schedule = '200 mg once daily (1 tab daily)';
  } else {
    schedule = `200 mg × ${tabsPerWeek}d / wk`;
  }
  return { rawDaily, avgDaily, schedule };
}

export function EularSlePage() {
  // Tool 1A: HCQ Weight Doser & DORIS / LLDAS Target Checker
  const [weight, setWeight] = useState(64);
  const [sledai, setSledai] = useState<SledaiOpt>('0');
  const [pga, setPga] = useState<PgaOpt>('lt05');
  const [pred, setPred] = useState<PredOpt>('le5');
  const [ckdRisk, setCkdRisk] = useState(false);

  const resetHcq = () => {
    setWeight(64);
    setSledai('0');
    setPga('lt05');
    setPred('le5');
    setCkdRisk(false);
  };

  const hcqOut = useMemo(() => {
    const isDoris = sledai === '0' && pga === 'lt05' && (pred === '0' || pred === 'le5');
    const isLldas = !isDoris && sledai !== 'gt4' && pga !== 'gt10' && pred !== 'gt75';

    let statusLabel = 'Active / Uncontrolled';
    let tone: 'emerald' | 'sky' | 'red' = 'red';
    let advice =
      'Disease not at target: escalate csDMARD (MTX/AZA/MMF) and/or add early biologic (belimumab/anifrolumab); use IV MP pulse if flaring to minimize oral GC.';

    if (isDoris) {
      statusLabel = 'DORIS Remission';
      tone = 'emerald';
      advice =
        pred === '0'
          ? 'Optimal GC-free DORIS Remission. Maintain HCQ indefinitely; after ≥3–5 yrs sustained remission consider gradual IS/biologic taper.'
          : 'DORIS Remission achieved on ≤5 mg/d GC. Attempt gradual GC withdrawal while maintaining HCQ and stable IS/biologic.';
    } else if (isLldas) {
      statusLabel = 'LLDAS (Aim Remission)';
      tone = 'sky';
      advice =
        pred === '5_75'
          ? 'Meets LLDAS, but EULAR 2023 urges tapering GC to ≤5 mg/day. Optimize steroid-sparing IS or biologic to reach DORIS Remission.'
          : 'Acceptable LLDAS alternative target; continue optimizing therapy to achieve DORIS Remission (SLEDAI 0, PGA <0.5).';
    }

    const hcq = computeHcqSchedule(weight, ckdRisk);
    const retinaNote = ckdRisk
      ? 'CKD/Retinal Risk: Reduced HCQ target (~3.5 mg/kg) + annual SD-OCT/VF screening early.'
      : 'Retinal Screen: Baseline SD-OCT/VF within 1 yr, then annually after 5 yrs.';

    const copyText = `EULAR T2T & HCQ Doser (${weight} kg${
      ckdRisk ? ', CKD/Retinal Risk' : ''
    }): Status = ${statusLabel}. HCQ Target ≤${hcq.rawDaily} mg/d → Practical: ${hcq.schedule} (~${hcq.avgDaily} mg/d avg). ${advice}`;

    return { statusLabel, tone, hcq, advice, retinaNote, copyText };
  }, [weight, sledai, pga, pred, ckdRisk]);

  // Tool 1B: EULAR 2023/2025 Organ Regimen & LN Selector
  const [scenario, setScenario] = useState<RegScenario>('ln');
  const [highRiskLn, setHighRiskLn] = useState(false);
  const [pregnancy, setPregnancy] = useState(false);
  const [refractory, setRefractory] = useState(false);
  const [poorAdh, setPoorAdh] = useState(false);

  const resetRegimen = () => {
    setScenario('ln');
    setHighRiskLn(false);
    setPregnancy(false);
    setRefractory(false);
    setPoorAdh(false);
  };

  const regOut = useMemo(() => {
    let tone: 'emerald' | 'sky' | 'red' = 'emerald';
    let badge = '';
    let rx = '';
    let detail = '';
    const alerts: string[] = [];

    if (scenario === 'mild') {
      badge = 'Mild SLE (Rec 1–3)';
      tone = 'emerald';
      rx = 'HCQ 5 mg/kg/d + Topical GC/CNI ± Short Low-Dose Oral GC Bridge';
      detail = refractory
        ? 'If refractory or GC >5 mg/d: escalate to MTX/AZA or early biologic (belimumab/anifrolumab).'
        : 'Taper oral GC off completely once controlled; add SPF ≥50 and smoking cessation.';
    } else if (scenario === 'mod') {
      badge = 'Moderate SLE (Rec 3–4)';
      tone = 'sky';
      rx = pregnancy
        ? 'HCQ + Azathioprine (2–3 mg/kg/d) + Low-Dose Prednisone (≤5–7.5 mg/d)'
        : 'HCQ + csDMARD (MTX / AZA / MMF) and/or Early Biologic (Belimumab or Anifrolumab)';
      detail = poorAdh
        ? 'Prefer IV Belimumab (10 mg/kg every 4 weeks) or IV Anifrolumab (300 mg every 4 weeks) to ensure adherence.'
        : 'Use IV MP pulse (125–500 mg ×1–3d) if flaring to enable rapid oral GC taper to ≤5 mg/d.';
    } else if (scenario === 'sev') {
      badge = 'Severe / NPSLE (Rec 6)';
      tone = 'red';
      rx = pregnancy
        ? 'IV MP Pulses (250–1000 mg ×1–3d) + Azathioprine / Tacrolimus (or IVIG/RTX if life-threatening)'
        : `IV MP Pulses (250–1000 mg ×1–3d) + ${
            refractory ? 'Rituximab (1000 mg D1/15) or IV CYC' : 'IV CYC (Euro-Lupus/NIH) or MMF'
          }`;
      detail =
        'Exclude CNS infection/thrombosis first. Do NOT use belimumab/anifrolumab as standalone rescue in severe acute CNS lupus.';
    } else if (scenario === 'ln') {
      badge = '2025 Active LN (Triple)';
      tone = 'red';
      if (pregnancy) {
        rx = 'IV MP Pulses + Azathioprine + Tacrolimus (trough 4–6 ng/mL) + HCQ + Low-Dose Aspirin';
        detail =
          'Joint Rheum–MFM–Nephro MDT. Avoid MMF, CYC, voclosporin, ACEi/ARB, and SGLT2i during pregnancy.';
      } else if (highRiskLn) {
        rx =
          'IV MP Pulses + High-Dose NIH IV CYC (0.5–0.75 g/m² ×6m) or MMF + CNI/Belimumab/Obinutuzumab';
        detail =
          'RPGN / crescents / nephrotic UPCR ≥3 g/g: aggressive induction + rapid GC taper (≤5 mg by 4–6m) + RAASi & SGLT2i.';
      } else if (poorAdh) {
        rx =
          'IV MP Pulses + Euro-Lupus IV CYC (500 mg every 2 weeks ×6) + IV Belimumab (or MMF + Obinutuzumab)';
        detail =
          'Supervised IV induction overcomes oral adherence barriers; switch CYC → MMF/AZA maintenance for ≥3 yrs.';
      } else {
        rx =
          'IV MP Pulses + Upfront Triple: MMF + Belimumab, MMF + Voclosporin/Tac, or MMF + Obinutuzumab';
        detail =
          'Rapid oral GC taper to ≤5 mg/day by 4–6 months. Check 3 mo (↓25%), 6 mo (↓50%), 12 mo (UPCR <79 mg/mmol). Add RAASi + SGLT2i.';
      }
    } else {
      badge = 'Severe ITP <30k (Rec 7)';
      tone = 'red';
      rx = 'High-Dose GC (IV MP Pulses) ± IVIG + Rituximab (1000 mg D1/15)';
      detail = pregnancy
        ? 'Pregnancy-safe acute rescue: High-dose GC + IVIG; maintenance AZA or cyclosporine/tacrolimus.'
        : 'Maintenance: Rituximab, AZA, MMF, or cyclosporine. Exclude TTP/TMA and drug-induced thrombocytopenia.';
    }

    if (pregnancy) {
      alerts.push(
        'TERATOGEN FILTER ON: Avoid MMF, MTX, CYC, Voclosporin, ACEi/ARB, SGLT2i. Continue HCQ + start LDA.'
      );
    }
    if (refractory && scenario === 'ln') {
      alerts.push(
        'Refractory LN: Verify adherence/HCQ levels, repeat kidney biopsy, switch combination or add Rituximab/Obinutuzumab.'
      );
    }

    const copyText = `EULAR 2023/2025 Regimen (${badge}): ${rx}. ${detail}${
      alerts.length ? ` Alerts: ${alerts.join(' ')}` : ''
    }`;

    return { tone, badge, rx, detail, alerts, copyText };
  }, [scenario, highRiskLn, pregnancy, refractory, poorAdh]);

  return (
    <div className="space-y-5 sm:space-y-7">
      {/* SECTION 1: OVERVIEW */}
      <TopicOverview
        id="overview"
        sourceLine="European Alliance of Associations for Rheumatology (EULAR) · 2023 SLE & 2025 Kidney Updates"
        title="Systemic Lupus Erythematosus (SLE) & Lupus Nephritis — Clinical Reference Guide"
        audienceTag="Adults · Treat-to-Target + Organ Strategy"
        tableHeading="Standard Rule"
        parameters={[
          { label: 'HCQ Target', value: '5 mg/kg/d', sublabel: 'Real BW; max 400 mg', tone: 'ink' },
          { label: "GC Maint ('23 Δ)", value: '≤5 mg/day', sublabel: 'Pred eq → withdraw', tone: 'red' },
          { label: 'T2T Goal', value: 'DORIS / LLDAS', sublabel: 'Remission preferred', tone: 'emerald' },
          { label: 'Early Biologics', value: 'BEL / ANIF', sublabel: 'No prior IS required', tone: 'slate' },
          { label: 'LN Biopsy Gate', value: 'UPCR ≥57 mg/mmol', sublabel: 'or haematuria/↓GFR', tone: 'amber' },
          { label: "LN 12m ('25 Δ)", value: 'UPCR <79 mg/mmol', sublabel: '↓25% 3m · ↓50% 6m', tone: 'slate' },
        ]}
        bottomLine={[
          {
            tag: '[23 Δ]',
            tone: 'amber',
            content: (
              <>
                <strong>GC ≤5 mg/day &amp; Bridge Mindset:</strong> Reduce maintenance glucocorticoids to <strong>≤5 mg/day</strong> prednisone-equivalent (down from 7.5 mg) and withdraw when possible; use <strong>IV MP pulses (125–1000 mg ×1–3d)</strong> in mod–sev flares to enable lower oral starting doses.
              </>
            ),
          },
          {
            tag: '[1b/A]',
            tone: 'emerald',
            content: (
              <>
                <strong>Universal HCQ Backbone:</strong> Prescribe <strong>hydroxychloroquine</strong> for ALL SLE patients (target <strong>5 mg/kg real BW/day</strong>, individualized to flare vs retinal risk) — never withdraw during remission or pregnancy unless toxic.
              </>
            ),
          },
          {
            tag: '[1a/A]',
            tone: 'sky',
            content: (
              <>
                <strong>Early Biologics Without Mandatory csDMARD Failure:</strong> Add immunomodulators (MTX/AZA/MMF) and/or <strong>belimumab</strong> or <strong>anifrolumab</strong> early when HCQ/low-dose GC fails to control disease or allow GC tapering (no hierarchy between BEL &amp; ANIF).
              </>
            ),
          },
          {
            tag: '[25 LN]',
            tone: 'red',
            content: (
              <>
                <strong>Upfront Triple Therapy in Lupus Nephritis:</strong> EULAR 2025 favors upfront combination therapy for active LN (Class III/IV ± V or V): <strong>MMF/Euro-Lupus CYC + belimumab</strong>, <strong>MMF + voclosporin/tacrolimus</strong>, or <strong>MMF + obinutuzumab</strong>, plus <strong>RAASi &amp; SGLT2i</strong> kidney protection.
              </>
            ),
          },
        ]}
      />

      {/* SECTION 2: FIG 1 — TREAT-TO-TARGET, GC ZONES & LN MILESTONES */}
      <SectionCard
        id="targets-severity"
        tag="Fig 1"
        title="Treat-to-Target (DORIS / LLDAS), GC Dose Zones & LN Milestones"
        subtitle="(EULAR 2023 / 2025)"
        headerRight={
          <span className="text-[10.5px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Minimize Damage · Steroid-Sparing Focus
          </span>
        }
      >
        <div className="space-y-5">
          <div className="space-y-4">
            <SpectrumBar
              label="Prednisone-Eq Zones"
              sublabel="Daily oral mg/day"
              mobileBadge="Cap ≤5 mg"
              mobileBadgeTone="sky"
              segments={[
                { label: '0: Off GC', widthPct: 18, tone: 'emerald' },
                { label: "≤5: Maint ('23 Δ)", widthPct: 24, tone: 'sky', borderLeft: 'white' },
                { label: '5.1–7.5: Bridge', widthPct: 20, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '7.6–30: Short', widthPct: 20, tone: 'orange', borderLeft: 'white' },
                { label: '>30: IV Pulse', widthPct: 18, tone: 'red', borderLeft: 'white' },
              ]}
              ticks={[
                { label: 'Goal: 0', align: 'left' },
                { label: '5 mg/d', leftPct: 42, bold: true, tone: 'sky' },
                { label: '7.5', leftPct: 62 },
                { label: '30 mg', leftPct: 82 },
                { label: 'Prefer IV MP', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="2025 LN Milestones"
              sublabel="Post-initiation UPCR"
              segments={[
                { label: '3 mo: ≥25% ↓ UPCR', widthPct: 30, tone: 'sky' },
                { label: '6 mo: ≥50% ↓ UPCR', widthPct: 35, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '12 mo: UPCR <79 mg/mmol', widthPct: 35, tone: 'emerald', borderLeft: 'white' },
              ]}
              ticks={[
                { label: 'Start', align: 'left' },
                { label: '3 mo', leftPct: 30, bold: true, tone: 'sky' },
                { label: '6 mo', leftPct: 65, bold: true, tone: 'amber' },
                { label: '12 mo (<0.5–0.7 g/g)', align: 'right', bold: true, tone: 'emerald' },
              ]}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] num">
            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between">
                <span>Treat-to-Target: DORIS vs LLDAS</span>
                <span className="font-mono text-emerald-700 dark:text-emerald-400">Aim Remission</span>
              </div>
              <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                <div className="p-2.5 rounded-xs bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-300 dark:border-emerald-800">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-xs text-emerald-800 dark:text-emerald-300">
                      DORIS Remission (Primary Target)
                    </span>
                    <span className="font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                      Pred ≤5 mg/d
                    </span>
                  </div>
                  <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">
                    Clinical SLEDAI-2K = <strong>0</strong>, PGA <strong>&lt;0.5</strong> (0–3), Prednisone <strong>≤5 mg/day</strong> (stable antimalarials, IS &amp; biologics allowed; serology not required to normalize).
                  </div>
                </div>
                <div className="p-2.5 rounded-xs bg-sky-50/60 dark:bg-sky-950/25 border border-sky-300 dark:border-sky-800">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-xs text-sky-800 dark:text-sky-300">
                      LLDAS (Alternative Target)
                    </span>
                    <span className="font-mono text-[10px] font-bold text-sky-700 dark:text-sky-400">
                      Pred ≤7.5 mg/d
                    </span>
                  </div>
                  <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">
                    SLEDAI-2K <strong>≤4</strong> (no major organ activity/new features), PGA <strong>≤1.0</strong>, Prednisone ≤7.5 mg/day (EULAR 2023 still urges tapering to <strong>≤5 mg/day</strong>).
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
                HCQ Individualization, Retinal Screening &amp; Monitoring
              </div>
              <ul className="p-3 space-y-1.5 text-slate-700 dark:text-slate-300 leading-snug">
                <li>
                  • <strong>Real Body Weight Target:</strong> <strong>5 mg/kg/day</strong> (briefly &gt;5 mg/kg up to 400 mg/d acceptable in severe active SLE, then reduce to minimize retinal risk).
                </li>
                <li>
                  • <strong>Retinal Screening (SD-OCT + VF):</strong> Baseline within 1 yr, then <strong>annually after 5 yrs</strong> (earlier if CKD/eGFR &lt;60, dose &gt;5 mg/kg, tamoxifen, or maculopathy).
                </li>
                <li>
                  • <strong>Whole-Blood HCQ Levels:</strong> Useful to verify adherence and guide individualized dose adjustments.
                </li>
                <li>
                  • <strong>Routine Monitoring:</strong> Check urinalysis/UPCR, anti-dsDNA, C3/C4, CBC, and eGFR every <strong>3–6 mo</strong> (more frequently if active, young, male, or high serologic activity).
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
          title="HCQ Weight Doser & DORIS / LLDAS Checker"
          subtitle="(Recs 1–2)"
          onReset={resetHcq}
          output={
            <ToolOutputBox
              tone={hcqOut.tone}
              eyebrow={hcqOut.statusLabel}
              title={
                <span className="font-mono text-[11px] text-ink-900 dark:text-sky-300">
                  HCQ ≤{hcqOut.hcq.rawDaily} mg/d → {hcqOut.hcq.schedule}{' '}
                  <span className="font-normal text-slate-500 dark:text-slate-400">
                    (~{hcqOut.hcq.avgDaily} mg/d)
                  </span>
                </span>
              }
              copyText={hcqOut.copyText}
            >
              <p>{hcqOut.advice}</p>
              <p className="pt-1.5 mt-1.5 border-t border-slate-200/70 dark:border-slate-700/70 font-mono text-[10px]">
                {hcqOut.retinaNote}
              </p>
            </ToolOutputBox>
          }
        >
          <RangeStepper
            label="1. Real Body Weight (kg)"
            hint="Target 5 mg/kg/d (max 400 mg/d)"
            value={weight}
            displayValue={`${weight} kg`}
            min={35}
            max={120}
            step={2}
            onChange={setWeight}
            marks={['35', '60', '80', '100', '120']}
          />

          <SegmentedControl
            label="2. Clinical SLEDAI-2K"
            cols={3}
            value={sledai}
            onChange={setSledai}
            options={[
              { value: '0', label: '0', sublabel: 'Inactive' },
              { value: '1_4', label: '1–4', sublabel: 'No Major' },
              { value: 'gt4', label: '>4 / Organ', sublabel: 'Active' },
            ]}
          />

          <SegmentedControl
            label="3. Physician Global Assessment (PGA 0–3)"
            cols={3}
            value={pga}
            onChange={setPga}
            options={[
              { value: 'lt05', label: '<0.5' },
              { value: '05_10', label: '0.5–1.0' },
              { value: 'gt10', label: '>1.0' },
            ]}
          />

          <div className="grid sm:grid-cols-12 gap-2 items-end">
            <div className="sm:col-span-8">
              <SegmentedControl
                label="4. Prednisone (mg/d)"
                cols={4}
                value={pred}
                onChange={setPred}
                options={[
                  { value: '0', label: '0' },
                  { value: 'le5', label: '≤5' },
                  { value: '5_75', label: '5.1–7.5' },
                  { value: 'gt75', label: '>7.5' },
                ]}
              />
            </div>
            <div className="sm:col-span-4">
              <FlagToggle
                label="CKD / Retina"
                sublabel="3.5 mg/kg cap"
                active={ckdRisk}
                tone="amber"
                onToggle={() => setCkdRisk((v) => !v)}
              />
            </div>
          </div>
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          tagTone="red"
          title="EULAR 2023/2025 Organ Regimen & LN Selector"
          subtitle="(Recs 3–9)"
          onReset={resetRegimen}
          output={
            <ToolOutputBox
              tone={regOut.tone}
              eyebrow={regOut.badge}
              title={regOut.rx}
              copyText={regOut.copyText}
            >
              <p>{regOut.detail}</p>
              {regOut.alerts.length > 0 && (
                <p className="pt-1.5 mt-1.5 border-t border-slate-200/70 dark:border-slate-700/70 font-mono text-[10px] text-red-700 dark:text-red-300">
                  {regOut.alerts.join(' · ')}
                </p>
              )}
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="1. Clinical Scenario"
            cols={3}
            value={scenario}
            onChange={setScenario}
            options={[
              { value: 'mild', label: 'Mild SLE', sublabel: 'Skin / Joints' },
              { value: 'mod', label: 'Mod SLE', sublabel: 'Persist / Serositis' },
              { value: 'sev', label: 'Severe / NPSLE', sublabel: 'Organ-Threat' },
              { value: 'ln', label: 'Active LN', sublabel: 'Class III/IV/V' },
              { value: 'itp', label: 'Severe ITP', sublabel: 'Plt <30k' },
            ]}
          />

          <div>
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              2. Clinical Modifiers
            </div>
            <div className="grid sm:grid-cols-2 gap-1.5">
              <FlagToggle
                label="High-Risk LN / RPGN"
                sublabel="↓eGFR, crescents, UPCR ≥3 g/g"
                active={highRiskLn}
                tone="amber"
                onToggle={() => setHighRiskLn((v) => !v)}
              />
              <FlagToggle
                label="Pregnancy / Planning"
                sublabel="Teratogen safety filter"
                active={pregnancy}
                tone="red"
                onToggle={() => setPregnancy((v) => !v)}
              />
              <FlagToggle
                label="Refractory / Failing IS"
                sublabel="Prior csDMARD failure"
                active={refractory}
                tone="amber"
                onToggle={() => setRefractory((v) => !v)}
              />
              <FlagToggle
                label="Poor Adherence / IV"
                sublabel="Prefer IV / supervised Rx"
                active={poorAdh}
                tone="sky"
                onToggle={() => setPoorAdh((v) => !v)}
              />
            </div>
          </div>
        </ToolCard>
      </section>

      {/* SECTION 4: FIG 2 — STEPWISE SLE & LUPUS NEPHRITIS ALGORITHM */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="Stepwise SLE & Lupus Nephritis Management Algorithm"
        subtitle="(EULAR 2023 / 2025)"
        rootEyebrow="Universal SLE Backbone (All Patients)"
        rootTitle="HCQ 5 mg/kg/d · SPF ≥50 · Vaccinations & CV/Bone Care · Minimize GC ≤5 mg/d → Withdraw"
        urgentCallout={
          <>
            <strong>Pregnancy / Planning?</strong> → Safe: HCQ, AZA, Tacrolimus, Pred ≤5–7.5, LDA (Avoid MMF, MTX, CYC, Voclo)
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'mild', label: 'Mild SLE' },
          { id: 'mod', label: 'Moderate SLE' },
          { id: 'sev', label: 'Severe / Organ' },
          { id: 'ln', label: "Lupus Nephritis ('25)" },
        ]}
        branches={[
          {
            id: 'mild',
            stepTag: 'Mild SLE (Skin / Joints)',
            title: 'HCQ ± Short Low-Dose GC',
            tone: 'emerald',
            body: (
              <ul className="space-y-1">
                <li>• Topical GC/CNI for skin; NSAIDs for mild arthritis</li>
                <li>• Low-dose oral GC bridge if needed → taper off</li>
                <li>• Escalate if unable to taper GC ≤5 mg/d</li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">
                Target DORIS Remission
              </span>
            ),
          },
          {
            id: 'mod',
            stepTag: 'Moderate SLE / GC-Dep',
            title: 'csDMARD and/or Biologic',
            tone: 'sky',
            body: (
              <ul className="space-y-1">
                <li>• <strong>csDMARD:</strong> MTX, AZA, or MMF</li>
                <li>• <strong>Early Biologic:</strong> <strong>Belimumab</strong> or <strong>Anifrolumab</strong> [1a/A] (no prior IS failure required)</li>
                <li>• IV MP pulse (125–500 mg) to speed GC taper</li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-sky-800 dark:text-sky-300">
                No hierarchy: BEL vs ANIF
              </span>
            ),
          },
          {
            id: 'sev',
            stepTag: 'Severe / Organ-Threatening',
            title: 'IV MP Pulse + CYC / MMF / RTX',
            tone: 'amber',
            body: (
              <ul className="space-y-1">
                <li>• <strong>IV MP:</strong> 250–1000 mg/d ×1–3d</li>
                <li>• <strong>Induction:</strong> IV CYC (Euro-Lupus or NIH) or MMF</li>
                <li>• <strong>Refractory / ITP / NPSLE:</strong> Consider <strong>Rituximab</strong> (± IVIG in ITP)</li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">
                Switch to MMF/AZA maintenance
              </span>
            ),
          },
          {
            id: 'ln',
            stepTag: 'Lupus Nephritis (2025 Δ)',
            title: 'Upfront Triple Combo Preferred',
            tone: 'red',
            body: (
              <ul className="space-y-1">
                <li>• IV MP pulse + rapid oral GC taper (≤5 mg by 4–6m)</li>
                <li>• <strong>MMF/CYC + Belimumab</strong>, <strong>MMF + Voclo/Tac</strong>, or <strong>MMF + Obinutuzumab</strong></li>
                <li>• Add <strong>RAASi + SGLT2i</strong>; treat ≥3 yrs</li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-red-700 dark:text-red-400">
                12 mo Goal: UPCR &lt;79 mg/mmol
              </span>
            ),
          },
        ]}
        bottomContent={
          <div className="space-y-2">
            <div className="border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/25 rounded-xs px-4 py-2 text-[11px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300 mr-1.5">
                De-Escalation &amp; Withdrawal Sequence (Rec 11)
              </span>
              Taper &amp; stop <strong>Glucocorticoids first</strong> → after ≥3–5 yrs sustained remission (≥3 yrs in LN), consider gradual tapering of immunosuppressants/biologics → <strong>Maintain HCQ indefinitely</strong>.
            </div>
            <div className="border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 rounded-xs px-4 py-2.5 text-[11.5px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-red-700 dark:text-red-400 mr-1.5">
                Critical Pitfalls
              </span>
              Never use belimumab or anifrolumab as standalone rescue in severe acute CNS lupus; avoid DOACs in triple-positive or arterial APS; avoid live vaccines on immunosuppressants/biologics.
            </div>
          </div>
        }
      />

      {/* SECTION 5: FIG 3 — IMMUNOMODULATORS, BIOLOGICS & LN DRUG MATRIX */}
      <SectionCard
        id="pharmacology"
        tag="Fig 3"
        title="SLE Immunomodulators, Biologics & LN Drug Matrix"
        subtitle="(EULAR 2023 / 2025)"
        bodyClassName="p-0"
        headerRight={
          <div className="flex items-center gap-2.5 text-[10.5px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs" />1st-Line / Core
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-sky-600 rounded-xs" />Biologic
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-amber-500 rounded-xs" />LN / Severe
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
                  <strong>Target:</strong> {item.target}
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
                <th className="py-2.5 px-3 font-semibold w-40">Target Phenotype</th>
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
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-900">
            <div className="font-mono text-[10px] font-bold uppercase text-sky-800 dark:text-sky-300">
              Belimumab vs Anifrolumab Selection (2023)
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              No formal hierarchy. Favor <strong>Belimumab</strong> if concurrent LN, high anti-dsDNA/low C3–C4, or SC self-injection preferred. Favor <strong>Anifrolumab</strong> for refractory mucocutaneous/joint disease (administer RZV vaccine to mitigate herpes zoster).
            </p>
          </div>
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900">
            <div className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300">
              Pregnancy Washout Quick Reference
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              Stop <strong>MMF ≥6 wks</strong>, <strong>MTX ≥1–3 mo</strong>, <strong>CYC ≥3 mo</strong> pre-conception; avoid <strong>voclosporin</strong> (alcohol excipient/teratogen). Switch to <strong>AZA</strong> or <strong>Tacrolimus</strong> + continue <strong>HCQ</strong> &amp; start low-dose aspirin by 12–16 wks.
            </p>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 6: FIG 4A & 4B — EULAR 2025 SLE WITH KIDNEY INVOLVEMENT */}
      <section id="lupus-nephritis" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard
          tag="Fig 4A"
          title="2025 LN Biopsy, Taper & Protection"
          subtitle="(2025 Δ)"
          headerRight={
            <span className="font-mono text-[10.5px] font-bold text-red-700 dark:text-red-400">
              Kidney Strategy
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
                  Timely Kidney Biopsy [2b/B]:
                </strong>{' '}
                Perform if persistent proteinuria <strong>≥0.5 g/24h (UPCR ≥57 mg/mmol)</strong>, glomerular haematuria, or unexplained ↓GFR. High vigilance in young (&lt;30y), men, persistent low C3/C4 + ↑dsDNA.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 mt-0.5 shrink-0">
                02
              </span>
              <div>
                <strong className="text-slate-900 dark:text-white">
                  Rapid Steroid Taper [2b/C]:
                </strong>{' '}
                IV MP pulses (500–2500 mg cumulative over 1–3d) → oral prednisone 0.3–0.7 mg/kg/d (25 mg/d with voclosporin) → <strong>≤5 mg/day by 4–6 months</strong> → slow withdrawal after sustained complete response.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-sky-800 dark:text-sky-300 mt-0.5 shrink-0">
                03
              </span>
              <div>
                <strong className="text-slate-900 dark:text-white">
                  Milestones &amp; ≥3-Year Maintenance [2b/B]:
                </strong>{' '}
                3 mo: stable GFR + ≥25%↓ UPCR; 6 mo: ≥50%↓ UPCR; 12 mo: <strong>UPCR &lt;79 mg/mmol</strong>. Continue therapy <strong>≥3 years</strong> (switch CYC → MMF or AZA). Repeat biopsy if refractory or relapsing.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 mt-0.5 shrink-0">
                04
              </span>
              <div>
                <strong className="text-slate-900 dark:text-white">
                  Non-Immune Kidney Protection [5/D]:
                </strong>{' '}
                <strong>RAAS blockade</strong> (ACEi/ARB) + <strong>SGLT2 inhibitor</strong> (add 6–12m after stabilization) + BP control (&lt;120/80) + statin + Na &lt;2 g/d + bone protection.
              </div>
            </div>
          </div>
          <div className="px-3 py-2 rounded-xs bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-[10.5px] text-amber-900 dark:text-amber-200">
            <strong>Unified 2025 Paradigm:</strong> EULAR 2025 removes rigid separation between Class III/IV and pure Class V membranous LN for combination selection; manage jointly via <strong>Rheumatology–Nephrology MDT</strong>.
          </div>
        </SectionCard>

        <SectionCard
          tag="Fig 4B"
          title="2025 LN Combination Regimen Matrix"
          subtitle="(Upfront Triple)"
          headerRight={
            <span className="font-mono text-[10.5px] font-bold text-ink-800 dark:text-sky-300">
              Class III / IV / V
            </span>
          }
          bodyClassName="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2.5"
        >
          {/* Mobile Flattened Cards */}
          <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden text-[11px] num">
            <div className="p-2.5 bg-emerald-50/30 dark:bg-emerald-950/15 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white">MMF/CYC + Belimumab</span>
                <EvidencePill label="[1b/A] BLISS-LN" tone="emerald" />
              </div>
              <p className="text-slate-700 dark:text-slate-300">
                Extra-renal flares, high relapse risk, preserved or reduced eGFR (pairs with Euro-Lupus CYC if adherence concerns).
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <strong>Monitor:</strong> Infections &amp; psychiatric mood; IV or SC (400 mg ×4w then 200 mg/wk).
              </p>
            </div>
            <div className="p-2.5 bg-sky-50/30 dark:bg-sky-950/15 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white">MMF + Voclo / Tac</span>
                <EvidencePill label="[1b/A] AURORA" tone="sky" />
              </div>
              <p className="text-slate-700 dark:text-slate-300">
                Heavy/nephrotic proteinuria (<strong>UPCR ≥3 g/g</strong>), Class V component, rapid proteinuria reduction.
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <strong>Caution:</strong> Avoid voclosporin if baseline <strong>eGFR ≤45</strong>; monitor BP, eGFR, K⁺; Tacrolimus is pregnancy-safe.
              </p>
            </div>
            <div className="p-2.5 bg-amber-50/30 dark:bg-amber-950/15 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white">MMF + Obinutuzumab</span>
                <EvidencePill label="[1b/A · 25 Δ]" tone="amber" />
              </div>
              <p className="text-slate-700 dark:text-slate-300">
                Active proliferative LN (REGENCY trial: higher complete renal response &amp; B-cell depletion).
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <strong>Monitor:</strong> Screen Hep B/C, IgG, infection prophylaxis, update vaccines pre-infusion.
              </p>
            </div>
            <div className="p-2.5 bg-slate-50/50 dark:bg-slate-800/30 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white">MMF / CYC Alone or NIH CYC</span>
                <EvidencePill label="[1a/A] RPGN" tone="slate" />
              </div>
              <p className="text-slate-700 dark:text-slate-300">
                Monotherapy only if lower risk/access limits; <strong>High-dose NIH IV CYC</strong> (0.5–0.75 g/m² ×6m) for <strong>RPGN / severe crescents</strong>.
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <strong>Monitor:</strong> Mesna/hydration, fertility counseling (GnRH agonist), nadir WBC &amp; PJP prophylaxis.
              </p>
            </div>
          </div>

          {/* Desktop & Print Table */}
          <div className="hidden md:block print:block overflow-x-auto">
            <table className="w-full table-fixed text-[10.5px] border-collapse text-left num">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 font-mono font-bold text-slate-700 dark:text-slate-200">
                  <th className="w-[118px] border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">
                    Regimen
                  </th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">
                    Best Clinical Fit
                  </th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">
                    Key Monitoring / Cautions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-emerald-50/40 dark:bg-emerald-950/25 px-1.5 py-2 align-top">
                    <div className="font-bold text-slate-900 dark:text-white">
                      MMF/CYC + Belimumab
                    </div>
                    <div className="font-mono text-[9.5px] text-emerald-800 dark:text-emerald-300">
                      [1b/A] BLISS-LN
                    </div>
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-700 dark:text-slate-300">
                    Extra-renal flares, high relapse risk, preserved or reduced eGFR (pairs with Euro-Lupus CYC if adherence concerns)
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-600 dark:text-slate-300">
                    Monitor infections &amp; psychiatric mood; IV or SC (400 mg ×4w then 200 mg/wk).
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-sky-50/50 dark:bg-sky-950/30 px-1.5 py-2 align-top">
                    <div className="font-bold text-slate-900 dark:text-white">MMF + Voclo / Tac</div>
                    <div className="font-mono text-[9.5px] text-sky-800 dark:text-sky-300">
                      [1b/A] AURORA
                    </div>
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-700 dark:text-slate-300">
                    Heavy/nephrotic proteinuria (<strong>UPCR ≥3 g/g</strong>), Class V component, rapid proteinuria reduction
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-600 dark:text-slate-300">
                    Avoid voclosporin if baseline <strong>eGFR ≤45</strong>; monitor BP, eGFR, K⁺; Tacrolimus is pregnancy-safe.
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-amber-50/50 dark:bg-amber-950/30 px-1.5 py-2 align-top">
                    <div className="font-bold text-slate-900 dark:text-white">
                      MMF + Obinutuzumab
                    </div>
                    <div className="font-mono text-[9.5px] text-amber-800 dark:text-amber-300">
                      [1b/A · 25 Δ]
                    </div>
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-700 dark:text-slate-300">
                    Active proliferative LN (REGENCY trial: higher complete renal response &amp; B-cell depletion)
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-600 dark:text-slate-300">
                    Screen Hep B/C, IgG, infection prophylaxis, update vaccines pre-infusion.
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 px-1.5 py-2 align-top">
                    <div className="font-bold text-slate-900 dark:text-white">
                      MMF / CYC Alone or NIH CYC
                    </div>
                    <div className="font-mono text-[9.5px] text-slate-500">[1a/A] RPGN</div>
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-700 dark:text-slate-300">
                    Monotherapy only if lower risk/access limits; <strong>High-dose NIH IV CYC</strong> (0.5–0.75 g/m² ×6m) for <strong>RPGN / severe crescents</strong>
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-600 dark:text-slate-300">
                    Mesna/hydration, fertility counseling (GnRH agonist), monitor nadir WBC &amp; PJP prophylaxis.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400">
            <strong>All LN Patients:</strong> Continue HCQ 5 mg/kg/d (adjust if eGFR &lt;30), check anti-dsDNA/C3/C4/UPCR regularly, and repeat biopsy if non-responsive at 6–12m.
          </p>
        </SectionCard>
      </section>

      {/* SECTION 7: FIG 5 — EXTRA-RENAL ORGAN-SPECIFIC PATHWAYS */}
      <SectionCard
        id="organ-specific"
        tag="Fig 5"
        tagTone="red"
        title="Extra-Renal Organ-Specific Pathways — Skin, NPSLE, Hematologic & APS"
        subtitle="(Recs 5–7, 12)"
        headerRight={
          <span className="font-mono text-[10.5px] font-bold text-amber-800 dark:text-amber-300">
            Always Exclude Infection &amp; Thrombotic Mimics
          </span>
        }
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'skin',
              badge: 'Cutaneous SLE',
              subtitle: 'SPF ≥50 + HCQ',
              title: 'Mucocutaneous SLE (Rec 5)',
              tone: 'emerald',
              items: [
                <>
                  <strong>1st-Line:</strong> Topical GC / topical CNI + <strong>HCQ</strong> [1a/A] ± short systemic GC.
                </>,
                <>
                  <strong>2nd-Line:</strong> <strong>MTX</strong> [1b/B], MMF, <strong>Anifrolumab</strong> [1a/A], or <strong>Belimumab</strong> [1a/B].
                </>,
                <>
                  <strong>Refractory:</strong> Quinacrine, dapsone, or lenalidomide/thalidomide (strict contraception).
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">
                  Smoking blunts HCQ skin response
                </span>
              ),
            },
            {
              id: 'npsle',
              badge: 'NPSLE',
              subtitle: 'Inflam vs Clot',
              title: 'Neuropsychiatric SLE (Rec 6)',
              tone: 'sky',
              items: [
                <>
                  Exclude CNS infection, metabolic, and drug mimics first (MRI + LP as needed).
                </>,
                <>
                  <strong>Inflammatory</strong> (seizures, psychosis, myelitis, optic neuritis): <strong>IV MP pulses + IS</strong> (IV CYC / AZA / MMF / RTX) [1b/A].
                </>,
                <>
                  <strong>Thrombotic / aPL</strong> (stroke, TIA): antiplatelet / anticoagulants [2b/C].
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-sky-800 dark:text-sky-300">
                  Avoid BEL/ANIF in severe acute CNS
                </span>
              ),
            },
            {
              id: 'heme',
              badge: 'Hematologic',
              subtitle: 'ITP <30k / AIHA',
              title: 'Severe Cytopenias (Rec 7)',
              tone: 'red',
              items: [
                <>
                  <strong>Acute Rescue:</strong> High-dose GC (incl. <strong>IV MP pulses</strong>) ± <strong>IVIG</strong> for rapid platelet/Hb rise.
                </>,
                <>
                  <strong>Immunosuppression:</strong> <strong>Rituximab</strong> [2b/B] and/or IV CYC for refractory/severe cases.
                </>,
                <>
                  <strong>Maintenance:</strong> RTX, AZA, MMF, or cyclosporine (avoid splenectomy if possible).
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-red-800 dark:text-red-300">
                  Exclude TTP/TMA &amp; drug-induced cytopenia
                </span>
              ),
            },
          ]}
          bundleTitle="Antiphospholipid Syndrome (APS) & Catastrophic APS (Rec 12)"
          bundleTone="ink"
          bundleItems={[
            <>
              <strong>High-Risk aPL (No Clot):</strong> Primary prevention with <strong>low-dose aspirin</strong> (75–100 mg/d) + control CV risk factors.
            </>,
            <>
              <strong>Thrombotic APS:</strong> Long-term <strong>VKA (INR 2–3)</strong>; <strong>avoid DOACs</strong> in triple-positive or arterial APS (higher recurrence).
            </>,
            <>
              <strong>Obstetric APS:</strong> Combine <strong>low-dose aspirin + prophylactic/therapeutic LMWH</strong> throughout pregnancy &amp; 6 wks postpartum.
            </>,
            <>
              <strong>Catastrophic APS (CAPS):</strong> Emergency triple therapy: <strong>Anticoagulation + High-dose GC + PLEX/IVIG</strong> (± eculizumab if TMA).
            </>,
          ]}
        />
      </SectionCard>

      {/* SECTION 8: TABLE 1 — NON-PHARM CARE, VACCINES, CV & BONE */}
      <SectionCard
        id="prevention-comorb"
        tag="Tbl 1"
        title="Non-Pharmacological Care, Vaccines, CV & Bone Protection"
        subtitle="(EULAR 2022–2023)"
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
                <th className="py-2 px-3 font-semibold text-center w-20">All SLE</th>
                <th className="py-2 px-3 font-semibold text-center w-24">On IS / Bio</th>
                <th className="py-2 px-3 font-semibold text-center w-24">LN / High-Risk</th>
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
                    {row.allSle}
                  </td>
                  <td className="py-2 px-3 text-center font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                    {row.onIs}
                  </td>
                  <td className="py-2 px-3 text-center font-mono text-[10px] font-bold text-red-700 dark:text-red-400">
                    {row.highRisk}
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
                title: 'Pregnancy, Preconception & Lactation Safety in SLE (EULAR Checklist)',
                badge: 'MFM Checklist',
                tone: 'amber',
                content: (
                  <>
                    Aim for <strong>≥6 months of quiescent SLE/LN</strong> prior to conception. <strong>Safe in pregnancy &amp; lactation:</strong> HCQ (continue throughout — reduces flares &amp; congenital heart block), AZA, Tacrolimus, Prednisone ≤5–7.5 mg/d, and low-dose aspirin (start 12–16 wks for preeclampsia prophylaxis). <strong>Screen anti-Ro/SSA &amp; anti-La/SSB</strong> (serial fetal echo 16–26 wks if positive) and <strong>aPL</strong>. <strong>Contraindicated:</strong> MMF, MTX, CYC, voclosporin, ACEi/ARB, SGLT2i.
                  </>
                ),
              },
              {
                title: 'Infection Prophylaxis (PJP, HBV/TB) & Biomarker / HCQ Level Monitoring',
                badge: 'Safety',
                tone: 'sky',
                content: (
                  <>
                    <strong>Screen HBV, HCV &amp; latent TB</strong> before biologics (especially anti-CD20 obinutuzumab/rituximab) or high-dose IS. Consider <strong>PJP prophylaxis</strong> (co-trimoxazole) during high-dose GC + CYC/MMF or lymphopenia (&lt;0.5 ×10⁹/L). <strong>Biomarkers:</strong> Rising anti-dsDNA and falling C3/C4 signal heightened flare risk (especially LN) — intensify clinical/urine monitoring, but do <em>not</em> escalate IS based on serology alone without clinical activity.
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
        title="Urgent Escalation, Biopsy & MDT Referral Triage Matrix"
        subtitle="(EULAR 2023 / 2025)"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Urgent / Inpatient',
            tone: 'red',
            items: [
              <>
                <strong>RPGN / Severe LN:</strong> Rapidly rising creatinine, nephrotic syndrome, or severe hypertension
              </>,
              <>
                <strong>Acute NPSLE:</strong> Seizures, psychosis, acute confusional state, transverse myelitis, or optic neuritis
              </>,
              <>
                <strong>Organ-Threatening Crisis:</strong> Diffuse alveolar haemorrhage, cardiac tamponade, severe ITP (&lt;30k/bleeding), or TTP/TMA
              </>,
              <>
                <strong>Catastrophic APS (CAPS) / Sepsis:</strong> Multi-organ thrombosis or febrile neutropenia / severe infection on IS
              </>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'Rheum / Nephro Rapid',
            tone: 'amber',
            items: [
              <>
                <strong>New Proteinuria / Active Sediment:</strong> UPCR ≥57 mg/mmol or glomerular haematuria → timely kidney biopsy
              </>,
              <>
                <strong>GC-Dependent / Relapsing SLE:</strong> Unable to taper prednisone ≤5 mg/d → add csDMARD and/or BEL/ANIF
              </>,
              <>
                <strong>Refractory LN:</strong> Failure to hit 3/6/12m UPCR milestones → verify adherence, repeat biopsy, switch combo
              </>,
              <>
                <strong>High-Risk Pregnancy:</strong> Preconception or newly pregnant SLE/LN/APS patient → Joint Rheum–MFM clinic
              </>,
            ],
          },
          {
            priorityLabel: 'Routine / MDT',
            title: 'Integrated Lupus Care',
            tone: 'slate',
            items: [
              <>
                Coordinate rheumatology and nephrology for unified SLE/LN follow-up.
              </>,
              <>
                Ophthalmology (baseline &amp; yr-5 SD-OCT/VF) and dermatology for cutaneous SLE.
              </>,
              <>
                Maternal-fetal medicine and cardiology for pregnancy &amp; CV risk care.
              </>,
              <>
                Clinical pharmacy for adherence, vaccines &amp; drug-interaction checks.
              </>,
            ],
          },
        ]}
        sourceNote={
          <>
            Sources:{' '}
            <em>
              Fanouriakis et al., EULAR recommendations for the management of SLE: 2023 update (Ann Rheum Dis 2024;83:15–29)
            </em>{' '}
            &amp;{' '}
            <em>
              EULAR recommendations for SLE with kidney involvement: 2025 update (Ann Rheum Dis 2026;85(1):75–90).
            </em>
          </>
        }
      />
    </div>
  );
}
