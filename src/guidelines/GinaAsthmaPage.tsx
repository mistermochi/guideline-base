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

const ICS_DATA = [
  { name: 'Budesonide (DPI)', tag: 'Track 1 MART', low: '200–400', med: '>400–800', high: '>800', lW: 28, mW: 34, hW: 38, note: 'Core Track 1 AIR/MART agent with formoterol (200/6 metered). Rinse mouth after use.' },
  { name: 'Beclometasone (Standard pMDI)', tag: 'Track 2', low: '200–500', med: '>500–1000', high: '>1000', lW: 30, mW: 34, hW: 36, note: 'Standard particle HFA pMDI; use with spacer to maximize lung deposition & cut thrush.' },
  { name: 'Beclometasone (Extrafine HFA)', tag: 'Track 1 MART', low: '100–200', med: '>200–400', high: '>400', lW: 30, mW: 34, hW: 36, note: '~2× potency vs standard BDP. Licensed with formoterol (100/6) for adult MART (≥18y).' },
  { name: 'Fluticasone Propionate (DPI/HFA)', tag: 'Track 2', low: '100–250', med: '>250–500', high: '>500', lW: 30, mW: 34, hW: 36, note: 'Not for MART (salmeterol has slower onset). Higher adrenal suppression risk at high doses.' },
  { name: 'Fluticasone Furoate (DPI)', tag: 'once daily Maint', low: '100 once daily', med: '100 once daily', high: '200 once daily', lW: 25, mW: 35, hW: 40, note: 'Convenient once-daily dosing (alone or with vilanterol / umeclidinium). Track 2 only.' },
  { name: 'Ciclesonide (Extrafine HFA)', tag: 'Prodrug', low: '80–160', med: '>160–320', high: '>320', lW: 30, mW: 34, hW: 36, note: 'Lung-activated prodrug with lower oropharyngeal candidiasis / dysphonia rates.' },
];

type MartDrugCfg = {
  label: string;
  icsName: string;
  icsPerPuff: number;
  forPerPuff: number;
  maxPuffs: number;
  lowMax: number;
  medMax: number;
};

const MART_CONFIG: Record<
  'adult' | 'paed',
  {
    label: string;
    drugs: Record<string, MartDrugCfg>;
    steps: Array<{ id: string; label: string; sub: string; maint: number }>;
  }
> = {
  adult: {
    label: 'Adults / ≥12y',
    drugs: {
      bud200: { label: 'BUD-FOR 200/6 (160/4.5 del)', icsName: 'Budesonide', icsPerPuff: 200, forPerPuff: 6, maxPuffs: 12, lowMax: 400, medMax: 800 },
      bdp100: { label: 'BDP-FOR 100/6 extrafine', icsName: 'Beclometasone (EF)', icsPerPuff: 100, forPerPuff: 6, maxPuffs: 8, lowMax: 200, medMax: 400 },
    },
    steps: [
      { id: 'air', label: 'Steps 1–2 AIR', sub: '0 + PRN', maint: 0 },
      { id: 'step3', label: 'Step 3 Low MART', sub: '1 BD + PRN', maint: 2 },
      { id: 'step4', label: 'Step 4 Med MART', sub: '2 BD + PRN', maint: 4 },
    ],
  },
  paed: {
    label: 'Children 6–11y (2026 Δ)',
    drugs: {
      bud100: { label: 'BUD-FOR 100/6 (80/4.5 del)', icsName: 'Budesonide', icsPerPuff: 100, forPerPuff: 6, maxPuffs: 8, lowMax: 200, medMax: 400 },
    },
    steps: [
      { id: 'air', label: 'Steps 1–2 AIR', sub: '0 + PRN', maint: 0 },
      { id: 'step3', label: 'Step 3 V-Low', sub: '1 once daily + PRN', maint: 1 },
      { id: 'step4', label: 'Step 4 Low MART', sub: '1 BD + PRN', maint: 2 },
    ],
  },
};

export function GinaAsthmaPage() {
  // Tool 1A: 4-Week Symptom Control Scorer
  const [ctrl, setCtrl] = useState({ q1: false, q2: false, q3: false, q4: false });
  const [risks, setRisks] = useState({ flare: false, saba: false });

  const ctrlResult = useMemo(() => {
    const score = Object.values(ctrl).filter(Boolean).length;
    const highRisk = risks.flare || risks.saba;
    let label = 'Well Controlled';
    let tone: 'emerald' | 'amber' | 'red' = 'emerald';
    let action = highRisk
      ? 'Symptoms controlled, BUT independent future risk present: do NOT step down — optimize ICS/MART, check adherence & triggers.'
      : 'Good symptom control & low reported risk. Maintain current ICS-containing regimen; may consider step-down after 3 months stable (cut ICS 25–50%; never stop ICS).';

    if (score >= 3) {
      label = 'Uncontrolled';
      tone = 'red';
      action = 'Check inhaler technique, adherence, diagnosis & triggers FIRST before stepping up controller (Track 1 MART preferred). Assess for severe asthma / biologics if Step 4–5.';
    } else if (score >= 1) {
      label = 'Partly Controlled';
      tone = 'amber';
      action = 'Review technique, adherence & modifiable risks (smoking, rhinitis, allergens). Consider step-up if persistent or if future risk flags present.';
    }

    const copyText = `GINA 2026 Control Score: ${score}/4 (${label})${highRisk ? ' + High Future Risk Flag' : ''}. Action: ${action}`;
    return { score, label, tone, action, copyText };
  }, [ctrl, risks]);

  // Tool 1B: Track 1 AIR / MART Daily Dose & Safety Cap Calculator
  const [martAge, setMartAge] = useState<'adult' | 'paed'>('adult');
  const [martDrug, setMartDrug] = useState<string>('bud200');
  const [martStep, setMartStep] = useState<string>('step3');
  const [martPrn, setMartPrn] = useState<number>(2);

  const handleMartAge = (age: 'adult' | 'paed') => {
    setMartAge(age);
    const cfg = MART_CONFIG[age];
    const firstDrug = Object.keys(cfg.drugs)[0];
    setMartDrug(firstDrug);
    if (!cfg.steps.some((s) => s.id === martStep)) setMartStep(cfg.steps[0].id);
    const d = cfg.drugs[firstDrug];
    if (martPrn > d.maxPuffs + 2) setMartPrn(d.maxPuffs);
  };

  const martCalc = useMemo(() => {
    const cfg = MART_CONFIG[martAge];
    const drug = cfg.drugs[martDrug] ?? Object.values(cfg.drugs)[0];
    const stepObj = cfg.steps.find((s) => s.id === martStep) ?? cfg.steps[0];
    const totalPuffs = stepObj.maint + martPrn;
    const totalIcs = totalPuffs * drug.icsPerPuff;
    const totalForm = totalPuffs * drug.forPerPuff;
    const pct = Math.round((totalPuffs / drug.maxPuffs) * 100);
    const maxSafePrn = Math.max(0, drug.maxPuffs - stepObj.maint);
    const icsTier = totalIcs > drug.medMax ? 'High' : totalIcs > drug.lowMax ? 'Med' : 'Low';

    let tone: 'emerald' | 'amber' | 'red' = 'emerald';
    let barCls = 'bg-emerald-600';
    let msg = 'Within GINA 2026 daily safety cap. Remind patient to rinse mouth & spit after maintenance doses.';

    if (totalPuffs > drug.maxPuffs) {
      tone = 'red';
      barCls = 'bg-red-700';
      msg = `EXCEEDS DAILY CAP (${drug.maxPuffs} puffs / ${drug.maxPuffs * drug.forPerPuff} mcg formoterol). Assess urgently for acute exacerbation (Fig 5); avoid extra formoterol.`;
    } else if (totalPuffs >= Math.ceil(drug.maxPuffs * 0.75)) {
      tone = 'amber';
      barCls = 'bg-amber-500';
      msg = `Approaching daily cap (${totalPuffs}/${drug.maxPuffs} puffs). Same-day clinical review advised if needing near-maximum doses; assess for flare or step-up.`;
    } else if (martPrn >= 4) {
      tone = 'amber';
      barCls = 'bg-amber-500';
      msg = `Frequent PRN reliever (${martPrn}/d). Check inhaler technique/adherence and consider stepping up maintenance.`;
    }

    const copyText = `GINA 2026 MART Calc (${cfg.label}, ${drug.label}, ${stepObj.label}, ${martPrn} PRN): ${totalPuffs}/${drug.maxPuffs} puffs (${pct}% cap), ${drug.icsName} ${totalIcs} mcg/d (${icsTier}), Formoterol ${totalForm} mcg/d. ${msg}`;
    return { cfg, drug, stepObj, totalPuffs, totalIcs, totalForm, pct, barPct: Math.min(100, pct), maxSafePrn, icsTier, tone, barCls, msg, copyText };
  }, [martAge, martDrug, martStep, martPrn]);

  return (
    <div className="space-y-5 sm:space-y-8">
      <TopicOverview
        sourceLine="Global Initiative for Asthma (GINA) · Strategy Report May 2026 & Summary Guide Jul 2026"
        title="Asthma Management & Prevention — Clinical Reference Guide"
        audienceTag="Adults ≥12y + Paed 6–11y"
        parameters={[
          { label: 'Track 1 Reliever', value: 'ICS-Formoterol', sublabel: 'Preferred [Ev A]', tone: 'ink' },
          { label: 'SABA-Only Rule', value: 'NEVER ≥12y', sublabel: '↑Death & flare risk [A]', tone: 'red' },
          { label: 'Adult BDR Cutoff', value: '≥12% & ≥200 mL', sublabel: 'Retains 2005 rule', tone: 'slate' },
          { label: 'MART Daily Cap', value: '12 Bud / 8 BDP', sublabel: 'Puffs / 24h max', tone: 'slate' },
          { label: 'Acute O₂ (2026)', value: '92–95%', sublabel: 'Only if SpO₂ <92%', tone: 'amber' },
          { label: 'Acute Adult OCS', value: 'Pred 40–50 mg', sublabel: '5–7d (1 mg/kg)', tone: 'slate' },
        ]}
        bottomLine={[
          {
            tag: '[Ev A]',
            tone: 'emerald',
            content: (
              <>
                <strong>Anti-Inflammatory Reliever First:</strong> All adults &amp; adolescents need ICS-containing therapy. <strong>Track 1 (ICS-formoterol)</strong> is preferred across Steps 1–5 to cut severe exacerbations vs SABA reliever.
              </>
            ),
          },
          {
            tag: '[Ch 1–2]',
            tone: 'sky',
            content: (
              <>
                <strong>Confirm &amp; Assess Twice:</strong> 25–35% of primary care asthma diagnoses are unconfirmed — document objective airflow variability. Assess <strong>both symptom control &amp; future risk</strong> at every visit.
              </>
            ),
          },
          {
            tag: '[2026 Δ]',
            tone: 'amber',
            content: (
              <>
                <strong>2026 Acute &amp; Paed Shifts:</strong> Conservative SABA dosing in acute care, O₂ only if <strong>SpO₂ &lt;92%</strong>, ICS-formoterol option in mild acute flares, and <strong>AIR budesonide-formoterol</strong> added for ages 6–11y (Steps 1–2).
              </>
            ),
          },
          {
            tag: '[Ch 8–9]',
            tone: 'red',
            content: (
              <>
                <strong>OCS Stewardship:</strong> Any exacerbation requiring OCS or urgent care is a red flag — discharge on ICS (preferably <strong>MART</strong>), optimize technique, and refer early for <strong>biologics</strong> rather than maintenance OCS.
              </>
            ),
          },
        ]}
      />

      {/* FIG 1 */}
      <SectionCard
        id="diagnosis-control"
        tag="Fig 1"
        title="Objective Diagnosis, Control Score & Risk Thresholds"
        subtitle="(Ch. 1–2 · Box 1-2)"
        headerRight={<span className="text-[10.5px] font-mono text-slate-500">Typical Symptoms + Variable Airflow Limitation</span>}
      >
        <div className="space-y-5">
          <div className="space-y-4">
            <SpectrumBar
              label="Post-BD Spirometry (BDR)"
              sublabel="Retains 2005 rule (2026)"
              mobileBadge="≥12% & 200 mL"
              mobileBadgeTone="emerald"
              segments={[
                { label: '<12% (Repeat if Sx / try PEF)', widthPct: 50, tone: 'slate', borderLeft: 'none' },
                { label: 'POSITIVE: ↑FEV₁/FVC ≥12% & ≥200 mL*', widthPct: 50, tone: 'emerald', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '0%', align: 'left' },
                { label: '12% (+200 mL)', leftPct: 50, bold: true, tone: 'emerald' },
                { label: '*Child: ≥12% pred', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="2-Wk Diurnal PEF Var."
              sublabel="Twice-daily (best of 3)"
              segments={[
                { label: '≤10% Normal', widthPct: 40, tone: 'slate', borderLeft: 'none' },
                { label: '>10%', widthPct: 12, tone: 'hatch-amber', borderLeft: 'emerald' },
                { label: 'POSITIVE (>10% Adult · >13% Child)', widthPct: 48, tone: 'emerald', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '0%', align: 'left' },
                { label: '10% Adult', leftPct: 40, bold: true, tone: 'emerald' },
                { label: '13% Child', leftPct: 52, bold: true, tone: 'ink' },
                { label: 'Post-BD PEF ≥20% (15% Ch)', align: 'right' },
              ]}
            />
            <div className="flex flex-col sm:grid sm:grid-cols-12 gap-1 sm:gap-3 sm:items-center">
              <div className="sm:col-span-3">
                <div className="font-semibold text-slate-900 dark:text-white leading-tight text-xs">Type 2 Biomarkers (T2)</div>
                <div className="text-[10px] font-mono text-slate-500">BEC /µL · FeNO ppb</div>
              </div>
              <div className="sm:col-span-9 grid grid-cols-3 gap-1.5 text-center font-mono">
                <div className="py-1.5 px-2 rounded-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-[10px] font-bold">Low T2</div>
                  <div className="text-[9.5px] text-slate-500">Does NOT rule out asthma</div>
                </div>
                <div className="py-1.5 px-2 rounded-xs bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800">
                  <div className="text-[10px] font-bold text-sky-800 dark:text-sky-300">BEC ≥150 · FeNO ≥20</div>
                  <div className="text-[9.5px] text-slate-600 dark:text-slate-300">Refractory T2 (on ICS)</div>
                </div>
                <div className="py-1.5 px-2 rounded-xs bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800">
                  <div className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300">BEC ≥300 · FeNO ≥25</div>
                  <div className="text-[9.5px] text-slate-600 dark:text-slate-300">Strong ICS / Biologic resp.</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] num">
            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col justify-between">
              <div>
                <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Asthma Symptom Control (Past 4 Weeks · Ch. 2)
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  <div className="px-3 py-1.5 flex justify-between"><span>1. Daytime symptoms <strong>&gt;2× / week</strong>?</span><span className="font-mono text-slate-400">Yes / No</span></div>
                  <div className="px-3 py-1.5 flex justify-between"><span>2. <strong>Any night waking</strong> due to asthma?</span><span className="font-mono text-slate-400">Yes / No</span></div>
                  <div className="px-3 py-1.5 flex justify-between"><span>3. <strong>SABA reliever</strong> needed <strong>&gt;2× / week</strong>?*</span><span className="font-mono text-slate-400">Yes / No</span></div>
                  <div className="px-3 py-1.5 flex justify-between"><span>4. <strong>Any activity limitation</strong>?</span><span className="font-mono text-slate-400">Yes / No</span></div>
                </div>
              </div>
              <div className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-slate-700 border-t border-slate-200 dark:border-slate-700 text-center font-mono text-[10px] font-bold">
                <div className="py-1.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300">0: Well Controlled</div>
                <div className="py-1.5 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300">1–2: Partly</div>
                <div className="py-1.5 bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-300">3–4: Uncontrolled</div>
              </div>
            </div>
            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
                High-Risk Predictors of Exacerbations
              </div>
              <ul className="p-3 space-y-1.5 text-slate-700 dark:text-slate-300 leading-snug">
                <li>• <strong>Prior Flare / ICU:</strong> ≥1 severe flare in last 12 mo, or <em>ever</em> intubated/ICU.</li>
                <li>• <strong>SABA Overuse:</strong> ≥3 canisters/yr (↑flare risk); <strong>≥12 canisters/yr</strong> (high mortality!).</li>
                <li>• <strong>Inadequate ICS:</strong> Not prescribed ICS, poor adherence, or incorrect technique.</li>
                <li>• <strong>Lung Function &amp; T2:</strong> FEV₁ <strong>&lt;60% pred</strong>, high BDR, high BEC/FeNO despite ICS.</li>
                <li>• <strong>Exposures / Comorbidities:</strong> Smoking/vaping, CRSwNP, GERD, food allergy, pregnancy.</li>
              </ul>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* INTERACTIVE TOOLS */}
      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <ToolCard
          tag="Tool 1A"
          title="4-Week Symptom Control Scorer"
          subtitle="(Ch. 2)"
          onReset={() => {
            setCtrl({ q1: false, q2: false, q3: false, q4: false });
            setRisks({ flare: false, saba: false });
          }}
          output={
            <ToolOutputBox
              tone={ctrlResult.tone}
              eyebrow={`Score: ${ctrlResult.score} / 4`}
              title={ctrlResult.label}
              copyText={ctrlResult.copyText}
            >
              <p>{ctrlResult.action}</p>
            </ToolOutputBox>
          }
        >
          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            <YesNoRow label="1. Daytime asthma symptoms >2× / week?" value={ctrl.q1} onToggle={() => setCtrl((p) => ({ ...p, q1: !p.q1 }))} />
            <YesNoRow label="2. Any night waking due to asthma?" value={ctrl.q2} onToggle={() => setCtrl((p) => ({ ...p, q2: !p.q2 }))} />
            <YesNoRow label="3. SABA reliever needed >2× / week?" sublabel="Not counting pre-exercise dose" value={ctrl.q3} onToggle={() => setCtrl((p) => ({ ...p, q3: !p.q3 }))} />
            <YesNoRow label="4. Any activity limitation due to asthma?" value={ctrl.q4} onToggle={() => setCtrl((p) => ({ ...p, q4: !p.q4 }))} />
          </div>
          <div>
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Independent Future Risk Flags
            </div>
            <div className="grid sm:grid-cols-2 gap-1.5">
              <FlagToggle label="≥1 Severe Flare / 12 mo" sublabel="Or ever ICU / intubated" active={risks.flare} tone="red" onToggle={() => setRisks((p) => ({ ...p, flare: !p.flare }))} />
              <FlagToggle label="SABA ≥3 canisters/yr" sublabel="≥12/yr = high death risk" active={risks.saba} tone="amber" onToggle={() => setRisks((p) => ({ ...p, saba: !p.saba }))} />
            </div>
          </div>
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          title="Track 1 AIR / MART Dose Calculator"
          subtitle="(Ch. 4)"
          onReset={() => {
            setMartAge('adult');
            setMartDrug('bud200');
            setMartStep('step3');
            setMartPrn(2);
          }}
          output={
            <ToolOutputBox
              tone={martCalc.tone}
              eyebrow={`24h Intake (${martCalc.stepObj.maint} Maint + ${martPrn} PRN) · ${martCalc.pct}% cap`}
              title={`${martCalc.totalPuffs} / ${martCalc.drug.maxPuffs} puffs max`}
              copyText={martCalc.copyText}
            >
              <div className="w-full h-2 rounded-xs bg-slate-200 dark:bg-slate-800 overflow-hidden border border-slate-300/60 dark:border-slate-700 my-1">
                <div className={`h-full transition-all duration-150 ${martCalc.barCls}`} style={{ width: `${martCalc.barPct}%` }} />
              </div>
              <div className="grid grid-cols-2 gap-1.5 font-mono text-[10.5px] my-1">
                <div className="px-2 py-1 rounded-xs bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700">
                  <div className="text-[9px] font-sans text-slate-500">{martCalc.drug.icsName}</div>
                  <div className="font-bold text-slate-900 dark:text-white">{martCalc.totalIcs} mcg/d <span className="text-ink-700 dark:text-sky-400">({martCalc.icsTier})</span></div>
                </div>
                <div className="px-2 py-1 rounded-xs bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700">
                  <div className="text-[9px] font-sans text-slate-500">Formoterol (Metered)</div>
                  <div className="font-bold text-slate-900 dark:text-white">{martCalc.totalForm} / {martCalc.drug.maxPuffs * martCalc.drug.forPerPuff} mcg</div>
                </div>
              </div>
              <p>{martCalc.msg}</p>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="1. Age Group"
            cols={2}
            value={martAge}
            onChange={handleMartAge}
            options={[
              { value: 'adult', label: 'Adults / ≥12y' },
              { value: 'paed', label: 'Children 6–11y (2026 Δ)' },
            ]}
          />
          <SegmentedControl
            label="2. ICS-Formoterol Formulation (Metered)"
            cols={Object.keys(martCalc.cfg.drugs).length === 1 ? 2 : 2}
            value={martDrug}
            onChange={(d) => {
              setMartDrug(d);
              const cfgDrug = martCalc.cfg.drugs[d];
              if (cfgDrug && martPrn > cfgDrug.maxPuffs + 2) setMartPrn(cfgDrug.maxPuffs);
            }}
            options={Object.entries(martCalc.cfg.drugs).map(([id, d]) => ({ value: id, label: d.label }))}
          />
          <SegmentedControl
            label="3. Track 1 Maintenance Regimen"
            cols={3}
            value={martStep}
            onChange={setMartStep}
            options={martCalc.cfg.steps.map((s) => ({ value: s.id, label: s.label, sublabel: s.sub }))}
          />
          <RangeStepper
            label="4. PRN Relief Puffs / 24h"
            hint={`Max safe PRN today: ${martCalc.maxSafePrn} puffs (Cap: ${martCalc.drug.maxPuffs}/24h)`}
            value={martPrn}
            min={0}
            max={martCalc.drug.maxPuffs + 2}
            step={1}
            onChange={setMartPrn}
          />
        </ToolCard>
      </section>

      {/* FIG 2 */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="Personalized Stepwise Treatment Algorithm"
        subtitle="(Adults & ≥12y · Ch. 4)"
        rootEyebrow="Assess — Adjust — Review Cycle (All Patients)"
        rootTitle="Confirm Asthma Diagnosis · Check Inhaler Technique & Adherence · Treat Modifiable Risks · Written Action Plan"
        urgentCallout={
          <>
            <strong>Presenting w/ Acute Flare?</strong> → Treat Exacerbation (Fig 5)
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 't1mild', label: 'Track 1: 1–2' },
          { id: 't1mart', label: 'Track 1: MART' },
          { id: 't2', label: 'Track 2 (Alt)' },
          { id: 'step5', label: 'Step 5' },
        ]}
        branches={[
          {
            id: 't1mild',
            stepTag: 'Track 1 · Pref',
            title: 'Steps 1–2: AIR',
            subtitle: 'As-Needed Low-Dose ICS-Formoterol',
            tone: 'emerald',
            body: (
              <ul className="space-y-1">
                <li>• Start if symptoms &lt;4–5 days/wk</li>
                <li>• Single inhaler delivers ICS with every relief puff</li>
                <li>• Cuts severe flares ≥60% vs SABA alone [Ev A]</li>
              </ul>
            ),
            footer: <span>Reliever: ICS-Formoterol</span>,
          },
          {
            id: 't1mart',
            stepTag: 'Track 1 · MART',
            title: 'Steps 3–4: MART',
            subtitle: 'ICS-Formoterol Maint. + Reliever',
            tone: 'ink',
            body: (
              <ul className="space-y-1">
                <li>• Step 3 (Low MART): Sx most days or waking ≥1×/wk</li>
                <li>• Step 4 (Med MART): Daily Sx + low lung function / flare</li>
                <li>• Do NOT mix MART w/ non-formoterol LABA</li>
              </ul>
            ),
            footer: <span>Single Inhaler MART [Ev A]</span>,
          },
          {
            id: 't2',
            stepTag: 'Track 2 · Alt',
            title: 'Steps 1–4: Fixed ICS / LABA',
            subtitle: 'Reliever: SABA or ICS-SABA',
            tone: 'amber',
            body: (
              <ul className="space-y-1">
                <li>• Step 1: Take ICS whenever SABA taken</li>
                <li>• Step 2: Daily low-dose ICS</li>
                <li>• Step 3–4: Low → Med/High ICS-LABA</li>
              </ul>
            ),
            footer: <span>Check adherence before Track 2</span>,
          },
          {
            id: 'step5',
            stepTag: 'Step 5 · Specialist',
            title: 'Add LAMA · Biologics',
            subtitle: 'Phenotype-Guided Care',
            tone: 'sky',
            body: (
              <ul className="space-y-1">
                <li>• Add-on LAMA (e.g., Bud-Form-Glyc ≥12y)</li>
                <li>• Type 2 biologic (IgE, IL-5/5R, IL-4Rα, TSLP)</li>
                <li>• High-dose ICS-LABA; OCS last resort</li>
              </ul>
            ),
            footer: <span>Azithromycin (adults) alt add-on</span>,
          },
        ]}
        bottomContent={
          <div className="grid md:grid-cols-2 gap-3 text-[11px]">
            <div className="p-3 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300">
              <div className="font-mono text-[10px] font-bold uppercase text-ink-900 dark:text-sky-300 mb-1">Step-Up / Step-Down</div>
              Before stepping up: verify diagnosis, technique, adherence &amp; triggers. Step-down after 3 months good control (cut ICS 25–50%; <strong>never stop ICS completely</strong>).
            </div>
            <div className="p-3 rounded-xs border border-amber-300 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/25 text-slate-700 dark:text-slate-300">
              <div className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300 mb-1">Children 6–11y (2026 Δ)</div>
              Steps 1–2: New 2026 option of <strong>AIR low-dose budesonide-formoterol</strong> (alt: ICS w/ SABA [Step 1] or daily low-dose ICS [Step 2]). Step 3: low MART; Step 4: med MART / specialist.
            </div>
          </div>
        }
      />

      {/* FIG 3: ICS DOSE EQUIVALENCE BARS */}
      <SectionCard
        id="ics-dosing"
        tag="Fig 3"
        title="ICS Total Daily Doses (Adults & ≥12y) & MART Caps"
        subtitle="(Ch. 4 Box 4-2)"
        headerRight={
          <div className="flex items-center gap-2 text-[10px] font-mono">
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-emerald-600/90" />Low</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-amber-500/90" />Med</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-red-700/90" />High</span>
          </div>
        }
      >
        <div className="space-y-3 num">
          {ICS_DATA.map((d) => (
            <div key={d.name} className="grid sm:grid-cols-12 gap-2 items-center pb-3 border-b border-slate-100 dark:border-slate-800 last:border-b-0 last:pb-0">
              <div className="sm:col-span-4">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-bold text-xs text-ink-900 dark:text-white">{d.name}</span>
                  <EvidencePill label={d.tag} tone={d.tag.includes('MART') ? 'emerald' : 'slate'} />
                </div>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">{d.note}</p>
              </div>
              <div className="sm:col-span-8">
                <div className="flex h-6 rounded-xs overflow-hidden border border-slate-300 dark:border-slate-700 font-mono text-[9.5px] sm:text-[10px] font-bold">
                  <div style={{ width: `${d.lW}%` }} className="bg-emerald-600/90 text-white flex items-center justify-center px-1">{d.low}</div>
                  <div style={{ width: `${d.mW}%` }} className="bg-amber-500/90 border-l border-white/60 text-amber-950 flex items-center justify-center px-1">{d.med}</div>
                  <div style={{ width: `${d.hW}%` }} className="bg-red-700/90 border-l border-white/60 text-white flex items-center justify-center px-1">{d.high}</div>
                </div>
                <div className="text-[9.5px] font-mono text-slate-400 mt-0.5 text-right">mcg / day (metered total daily dose)</div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* FIG 4A & 4B: SEVERE ASTHMA & BIOLOGICS */}
      <section id="severe-biologics" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard tag="Fig 4A" title="Severe Asthma Workup" subtitle="(Ch. 8)" headerRight={<span className="font-mono text-[10px] text-slate-500">Before Biologics</span>}>
          <div className="space-y-2 text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40"><strong className="font-mono text-ink-900 dark:text-sky-300 mr-1.5">01</strong><strong>Fix Basics First:</strong> Up to 80% of &ldquo;difficult&rdquo; asthma has poor technique, suboptimal adherence, triggers, or mimics (ILO/VCD, bronchiectasis, HF, COPD).</div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40"><strong className="font-mono text-ink-900 dark:text-sky-300 mr-1.5">02</strong><strong>Confirm Severe Asthma:</strong> Uncontrolled on optimized high-dose ICS-LABA for 3–6 mo after fixing modifiable factors.</div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40"><strong className="font-mono text-ink-900 dark:text-sky-300 mr-1.5">03</strong><strong>Type 2 Phenotype:</strong> BEC ≥150/µL, FeNO ≥20 ppb, sputum eos ≥2%, allergen-driven, or maint. OCS (repeat up to 3× on lowest OCS dose).</div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40"><strong className="font-mono text-ink-900 dark:text-sky-300 mr-1.5">04</strong><strong>Non-Biologic Add-Ons:</strong> LAMA (triple incl. bud-form-glyc ≥12y) or low-dose azithromycin (3×/wk, adults — check QTc &amp; NTM).</div>
            <p className="text-[10.5px] font-mono text-slate-500 pt-1">Trial gate: Assess response at 4 mo (extend 6–12 mo if partial). Taper OCS first; never stop ICS.</p>
          </div>
        </SectionCard>

        <SectionCard tag="Fig 4B" title="GINA 2026 Biologics Matrix" subtitle="(Step 5)" headerRight={<EvidencePill label="Depemokimab '26" tone="amber" />}>
          {/* Mobile flattened cards */}
          <div className="md:hidden print:hidden space-y-2 text-[11px] leading-snug num">
            {[
              {
                name: 'Anti-IgE',
                dose: 'Omalizumab* SC every 2–4 weeks (≥6y)',
                target: 'Allergic asthma; sensitized + total IgE in range',
                pearl: "CRSwNP, CSU. *Biosimilars added '26.",
              },
              {
                name: 'Anti-IL-5 / 5R',
                dose: 'Mepo every 4 weeks · Benra every 8 weeks · Depemokimab every 6 months',
                target: 'Severe eosinophilic; BEC ≥150–300 + flares',
                pearl: 'CRSwNP, EGPA. Depemokimab 100 mg SC every 6 months (≥12y).',
              },
              {
                name: 'Anti-IL-4Rα',
                dose: 'Dupilumab SC every 2 weeks (≥6y)',
                target: 'BEC ≥150 OR FeNO ≥25 OR OCS-dep.',
                pearl: 'AD, CRSwNP, EoE. Caution if BEC >1500/µL.',
              },
              {
                name: 'Anti-TSLP',
                dose: 'Tezepelumab SC every 4 weeks (≥12y)',
                target: 'T2-high OR T2-low (stronger if ↑BEC/FeNO)',
                pearl: 'Key option for severe non-T2 asthma.',
              },
            ].map((b) => (
              <div key={b.name} className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/30 space-y-1">
                <div>
                  <div className="font-bold text-ink-900 dark:text-white">{b.name}</div>
                  <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">{b.dose}</div>
                </div>
                <div className="text-slate-700 dark:text-slate-300">
                  <span className="font-mono text-[9.5px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1.5">Target:</span>
                  {b.target}
                </div>
                <div className="text-slate-700 dark:text-slate-300">
                  <span className="font-mono text-[9.5px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1.5">Pearl:</span>
                  {b.pearl}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop & print table */}
          <div className="hidden md:block print:block overflow-x-auto">
            <table className="w-full text-[11px] text-left border-collapse num">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-2 px-2.5 font-semibold">Class / Drug</th>
                  <th className="py-2 px-2 font-semibold">Target / Biomarker</th>
                  <th className="py-2 px-2.5 font-semibold">Comorbidity / Pearl</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr>
                  <td className="py-2 px-2.5"><strong className="text-ink-900 dark:text-white">Anti-IgE</strong><div className="font-mono text-[10px] text-slate-500">Omalizumab* SC every 2–4 weeks (≥6y)</div></td>
                  <td className="py-2 px-2 text-slate-700 dark:text-slate-300">Allergic asthma; sensitized + total IgE in range</td>
                  <td className="py-2 px-2.5 text-slate-700 dark:text-slate-300">CRSwNP, CSU. *Biosimilars added &apos;26.</td>
                </tr>
                <tr>
                  <td className="py-2 px-2.5"><strong className="text-ink-900 dark:text-white">Anti-IL-5 / 5R</strong><div className="font-mono text-[10px] text-slate-500">Mepo every 4 weeks · Benra every 8 weeks · Depemokimab every 6 months</div></td>
                  <td className="py-2 px-2 text-slate-700 dark:text-slate-300">Severe eosinophilic; BEC ≥150–300 + flares</td>
                  <td className="py-2 px-2.5 text-slate-700 dark:text-slate-300">CRSwNP, EGPA. Depemokimab 100 mg SC every 6 months (≥12y).</td>
                </tr>
                <tr>
                  <td className="py-2 px-2.5"><strong className="text-ink-900 dark:text-white">Anti-IL-4Rα</strong><div className="font-mono text-[10px] text-slate-500">Dupilumab SC every 2 weeks (≥6y)</div></td>
                  <td className="py-2 px-2 text-slate-700 dark:text-slate-300">BEC ≥150 OR FeNO ≥25 OR OCS-dep.</td>
                  <td className="py-2 px-2.5 text-slate-700 dark:text-slate-300">AD, CRSwNP, EoE. Caution if BEC &gt;1500/µL.</td>
                </tr>
                <tr>
                  <td className="py-2 px-2.5"><strong className="text-ink-900 dark:text-white">Anti-TSLP</strong><div className="font-mono text-[10px] text-slate-500">Tezepelumab SC every 4 weeks (≥12y)</div></td>
                  <td className="py-2 px-2 text-slate-700 dark:text-slate-300">T2-high OR T2-low (stronger if ↑BEC/FeNO)</td>
                  <td className="py-2 px-2.5 text-slate-700 dark:text-slate-300">Key option for severe non-T2 asthma.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-2.5 text-[10.5px] font-mono text-slate-500">Screen for helminth infection before starting Type 2 biologics in at-risk patients.</p>
        </SectionCard>
      </section>

      {/* FIG 5: ACUTE ASTHMA */}
      <SectionCard
        id="acute-asthma"
        tag="Fig 5"
        title="Acute Asthma Exacerbation Pathway — GINA 2026 Revised"
        subtitle="(Ch. 9 · ≥6 yrs)"
        headerRight={<span className="font-mono text-[10.5px] font-bold text-red-700 dark:text-red-400">Anaphylaxis + Asthma → IM Adrenaline FIRST</span>}
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'mild-mod',
              badge: 'SpO₂ ≥92% · PEF >50%',
              title: 'Mild to Moderate',
              tone: 'emerald',
              criteria: 'Talks in phrases, prefers sitting, not agitated, RR↑, HR 100–120, no accessory muscles.',
              items: [
                <><strong>2026 Δ:</strong> Conservative SABA via spacer (2–4 puffs, reassess), OR ICS-formoterol (mild ≥12y).</>,
                <><strong>Moderate:</strong> Add ipratropium + early oral prednisolone.</>,
                <>O₂ NOT needed if SpO₂ ≥92%.</>,
              ],
              footer: <span>Reassess symptoms, SpO₂ &amp; PEF every 1h</span>,
            },
            {
              id: 'severe',
              badge: 'SpO₂ <92% · PEF ≤50%',
              title: 'Severe Exacerbation',
              tone: 'amber',
              criteria: 'Talks in words, sits hunched, agitated, RR >30, HR >120, accessory muscle use.',
              items: [
                <>Transfer to ED while treating. Start O₂ if &lt;92%; <strong>target 92–95%</strong>.</>,
                <>SABA + Ipratropium via spacer (or O₂-driven neb).</>,
                <><strong>OCS ≤1h [Ev A]:</strong> Pred 1 mg/kg (max 50 mg) PO; consider IV MgSO₄ 2 g if refractory.</>,
              ],
              footer: <span>Avoid aminophylline &amp; routine abx</span>,
            },
            {
              id: 'lt',
              badge: 'ICU / 999 STAT',
              title: 'Life-Threatening',
              tone: 'red',
              criteria: 'Drowsy, confused, exhausted, cyanosis, bradycardia/hypotension, or silent chest. No PEF!',
              items: [
                <>Immediate Emergency Transfer / ICU.</>,
                <>High-flow controlled O₂ (target 92–95%) + repeated SABA + ipratropium.</>,
                <>IV corticosteroids + IV MgSO₄ + early senior airway/intubation assessment.</>,
              ],
              footer: <span>Oximetry overestimates in dark skin</span>,
            },
          ]}
          bundleTitle="GINA 2026 Mandatory Discharge & Follow-Up Bundle (When Stable & PEF >60–80% Best)"
          bundleItems={[
            <><strong>Controller Upgrade:</strong> Discharge ALL on ICS — preferably ICS-formoterol MART (≥12y). Reliever PRN only.</>,
            <><strong>OCS Course:</strong> Adult prednisolone 40–50 mg once daily × 5–7d (children 1–2 mg/kg max 40 mg × 3–5d). No taper if &lt;2 wks.</>,
            <><strong>Confirm Diagnosis:</strong> Record PEF/FEV₁ early &amp; pre-discharge if unconfirmed.</>,
            <><strong>Rapid Follow-Up:</strong> Review in 2–7 days (1–2d in children) — check technique, adherence &amp; Action Plan.</>,
          ]}
        />
      </SectionCard>

      {/* TBL 1 */}
      <SectionCard id="skills-special" tag="Tbl 1" title="Ongoing Review, Inhaler Skills & Special Contexts" subtitle="(Ch. 5–7)">
        <div className="space-y-4">
          {/* Mobile flattened cards */}
          <div className="md:hidden print:hidden space-y-2 text-[11px] leading-snug num">
            {[
              {
                title: 'Control, Adherence & Demo',
                badges: ['Dx / Post-Δ', 'Every Visit', 'q1–2 Yrs'],
                note: 'Physically observe technique; check SABA/MART refill frequency.',
              },
              {
                title: 'Written / Digital Action Plan',
                badges: ['Dx / Post-Δ', 'Post-Flare', 'q1–2 Yrs'],
                note: 'When/how to escalate ICS-formoterol or start OCS and seek urgent care.',
              },
              {
                title: 'Spirometry (FEV₁ / FVC)',
                badges: ['Dx & 3–6m', 'q1–2 Yrs'],
                note: 'Personal-best FEV₁ at 3–6 mo; repeat q1–2y (more often if severe/paed).',
              },
              {
                title: 'Pregnancy & Peri-Op Care',
                badges: ['q4–6w Preg'],
                note: 'Never stop ICS in pregnancy; defer step-down until postpartum.',
              },
            ].map((row) => (
              <div key={row.title} className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/30 space-y-1.5">
                <div className="font-bold text-ink-900 dark:text-white">{row.title}</div>
                <div className="flex flex-wrap gap-1">
                  {row.badges.map((b) => (
                    <span
                      key={b}
                      className="px-1.5 py-0.5 rounded-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[9.5px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {b}
                    </span>
                  ))}
                </div>
                <p className="text-slate-700 dark:text-slate-300">{row.note}</p>
              </div>
            ))}
          </div>

          {/* Desktop & print table */}
          <div className="hidden md:block print:block overflow-x-auto">
            <table className="w-full text-[11px] text-left border-collapse num">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-2 px-3 font-semibold">Review Domain</th>
                  <th className="py-2 px-2 text-center font-semibold">Dx / Post-Δ</th>
                  <th className="py-2 px-2 text-center font-semibold">Every Visit</th>
                  <th className="py-2 px-2 text-center font-semibold">q1–2 Yrs</th>
                  <th className="py-2 px-3 font-semibold">Actionable GINA 2026 Standard</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr><td className="py-2 px-3 font-semibold">Control, Adherence &amp; Demo</td><td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td><td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td><td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td><td className="py-2 px-3 text-slate-700 dark:text-slate-300">Physically observe technique; check SABA/MART refill frequency.</td></tr>
                <tr><td className="py-2 px-3 font-semibold">Written / Digital Action Plan</td><td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td><td className="py-2 px-2 text-center font-mono text-[10px] text-amber-800 dark:text-amber-300">Post-Flare</td><td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td><td className="py-2 px-3 text-slate-700 dark:text-slate-300">When/how to escalate ICS-formoterol or start OCS and seek urgent care.</td></tr>
                <tr><td className="py-2 px-3 font-semibold">Spirometry (FEV₁ / FVC)</td><td className="py-2 px-2 text-center font-mono text-[10px]">Dx &amp; 3–6m</td><td className="py-2 px-2 text-center text-slate-400">—</td><td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td><td className="py-2 px-3 text-slate-700 dark:text-slate-300">Personal-best FEV₁ at 3–6 mo; repeat q1–2y (more often if severe/paed).</td></tr>
                <tr><td className="py-2 px-3 font-semibold">Pregnancy &amp; Peri-Op Care</td><td className="py-2 px-2 text-center text-slate-400">—</td><td className="py-2 px-2 text-center font-mono text-[10px] text-sky-700 dark:text-sky-400">q4–6w Preg</td><td className="py-2 px-2 text-center text-slate-400">—</td><td className="py-2 px-3 text-slate-700 dark:text-slate-300">Never stop ICS in pregnancy; defer step-down until postpartum.</td></tr>
              </tbody>
            </table>
          </div>
          <CollapsiblePearls
            items={[
              {
                title: '2026 Inhaler Technique & Environmental Stewardship Pearls (Ch. 5)',
                badge: '2026',
                tone: 'emerald',
                content:
                  'Shake pMDI immediately before every individual actuation. Routine maintenance: slow deep single breath + 5–10s hold; acute dyspnea / young children: tidal breathing (5–6 normal breaths/puff). Rinse mouth & spit after ICS. Consider lower-carbon DPIs when adequate inspiratory flow & patient preference align.',
              },
              {
                title: 'Asthma–COPD Overlap (ACO), EIB & NSAID-Exacerbated Disease (Ch. 6–7)',
                badge: 'Ch. 6–7',
                tone: 'sky',
                content:
                  'Features of both asthma & COPD: treat as asthma first — ALWAYS include ICS (never LABA/LAMA monotherapy). Exercise-induced bronchoconstriction: prevent with regular ICS or pre-exercise low-dose ICS-formoterol.',
              },
            ]}
          />
        </div>
      </SectionCard>

      <ReferralTriage
        tag="Tbl 2"
        title="Emergency & Specialist Referral Triage Matrix"
        subtitle="(Ch. 3, 8 & 9)"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Immediate ED / ICU',
            tone: 'red',
            items: [
              <><strong>Life-Threatening:</strong> Drowsiness, confusion, exhaustion, cyanosis, or silent chest</>,
              <><strong>Severe Exacerbation:</strong> Talks in words, RR &gt;30, HR &gt;120, SpO₂ &lt;92%, or PEF ≤50% best/pred</>,
              <><strong>Poor Initial Response:</strong> Worsening or failing to improve within 1–2 hrs of bronchodilator + OCS</>,
              <><strong>Concomitant Anaphylaxis:</strong> IM adrenaline immediately, then bronchodilators &amp; transfer</>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'Respiratory / Severe Clinic',
            tone: 'amber',
            items: [
              <><strong>Difficult / Severe Asthma:</strong> Persistent uncontrolled Sx or flares at Step 4–5 (biologics review)</>,
              <><strong>OCS Burden:</strong> ≥2 OCS courses/yr, any hospitalization, prior ICU/intubation, or maint. OCS</>,
              <><strong>Diagnostic Uncertainty:</strong> ACO, occupational asthma, bronchiectasis, ABPA, EGPA, ILO</>,
              <><strong>Special Cases:</strong> Severe CRSwNP/NERD, adverse drug reactions, declining lung function</>,
            ],
          },
          {
            priorityLabel: 'Routine / MDT',
            title: 'Primary Care Asthma Team',
            tone: 'slate',
            items: [
              <>Coordinate asthma nurses &amp; pharmacists for hands-on inhaler/spacer coaching, written Action Plans, smoking/vaping cessation, weight reduction, and allergen/air-quality mitigation.</>,
            ],
          },
        ]}
        sourceNote={
          <>
            <strong>Source:</strong> Global Initiative for Asthma (GINA). Global Strategy for Asthma Management and Prevention, 2026 (Updated May 2026) &amp; Summary Guide (Jul 2026), ginasthma.org.
          </>
        }
      />
    </div>
  );
}
