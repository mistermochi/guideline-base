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

interface KdigoDrug {
  name: string;
  examples: string;
  tag: 'Iron (G5HD 1st)' | 'Iron (ND/PD)' | 'ESA (1st-Line)' | 'HIF-PHI (Alt)';
  regimen: string;
  role: string;
  note: string;
}

const DRUG_DATA: KdigoDrug[] = [
  {
    name: 'IV Iron — Low-Dose / HD Standard',
    examples: 'Iron Sucrose · Sodium Ferric Gluconate',
    tag: 'Iron (G5HD 1st)',
    regimen: '100–200 mg IV/dose (HD: 400 mg/mo)',
    role: 'G5HD 1st-Line [2D]',
    note: 'Core agent of PIVOTAL trial (400 mg/mo iron sucrose). Very low anaphylaxis rate; requires multiple sessions for 1,000 mg ND-CKD repletion.',
  },
  {
    name: 'IV Iron — High-Dose / Single-Session',
    examples: 'Ferric Derisomaltose (FDI) · Ferric Carboxymaltose (FCM) · Ferumoxytol',
    tag: 'Iron (ND/PD)',
    regimen: '510–1,000 mg IV in 1–2 infusions',
    role: 'ND-CKD / G5PD Option',
    note: 'Ideal for outpatient ND-CKD/PD (spares veins & visits). FCM carries significant FGF23-mediated hypophosphatemia risk; Ferumoxytol affects MRI signal.',
  },
  {
    name: 'Oral Iron Formulations',
    examples: 'Ferrous Sulfate/Fumarate · Ferric Citrate · Ferric Maltol',
    tag: 'Iron (ND/PD)',
    regimen: '60–200 mg elem./d (or alt-day)',
    role: 'ND-CKD / G5PD [2D]',
    note: 'Alternate-day dosing improves absorption & GI tolerance. Ferric citrate also binds phosphate in CKD. Switch to IV if no response or intolerant at 1–3 mo.',
  },
  {
    name: 'Short-Acting ESAs',
    examples: 'Epoetin alfa · Epoetin beta (incl. biosimilars)',
    tag: 'ESA (1st-Line)',
    regimen: '50–$1 units/kg 1–3×/wk (SC or IV)',
    role: '1st-Line [2D]',
    note: 'SC preferred in ND-CKD & PD (20–30% lower dose than IV); IV or SC in HD. Monitor BP & Hb q2–4 wks; target Hb <11.5 g/dL [1D].',
  },
  {
    name: 'Long-Acting ESAs',
    examples: 'Darbepoetin alfa · Methoxy PEG-epoetin beta (CERA)',
    tag: 'ESA (1st-Line)',
    regimen: 'Darb every 1–2 weeks (up to every 4 weeks); CERA every 2–4 weeks',
    role: '1st-Line [2D]',
    note: 'Less frequent outpatient dosing improves convenience in ND-CKD/PD. No proven mortality difference between short- vs long-acting ESAs.',
  },
  {
    name: 'HIF-PHIs (Oral)',
    examples: 'Daprodustat · Vadadustat · Roxadustat · Molidustat · Enarodustat · Desidustat',
    tag: 'HIF-PHI (Alt)',
    regimen: 'Oral daily or 3×/wk (agent-specific)',
    role: '2nd-Line Alt [2D]',
    note: 'Stimulates endogenous EPO & lowers hepcidin. Consider for oral preference, no cold chain, or ESA hyporesponse trial. Stop at 3–4 mo if poor response. Check local license.',
  },
];

const TAG_TONE = (tag: KdigoDrug['tag']) =>
  tag === 'Iron (G5HD 1st)' ? 'emerald' : tag === 'Iron (ND/PD)' ? 'sky' : tag === 'ESA (1st-Line)' ? 'ink' : 'amber';

export function KdigoAnemiaPage() {
  // Tool 1A: Decision Engine
  const [mod, setMod] = useState<'nd' | 'pd' | 'hd'>('nd');
  const [hb, setHb] = useState(9.4);
  const [fer, setFer] = useState(180);
  const [tsat, setTsat] = useState(20);
  const [infection, setInfection] = useState(false);
  const [sympTx, setSympTx] = useState(false);
  const [thromb, setThromb] = useState(false);

  const decResult = useMemo(() => {
    const isHD = mod === 'hd';
    let ironTag = '';
    let ironPlan = '';
    let ironMeetsStart = false;

    if (infection) {
      ironTag = 'SUSPEND IRON (Infection)';
      ironPlan = 'Pause IV/oral iron during active systemic infection (PP). Re-evaluate ferritin & TSAT after infection resolves.';
    } else if (fer > 700 || tsat >= 40) {
      if (fer > 700 && tsat < 20 && hb < 10.0) {
        ironTag = 'HOLD ROUTINE (Caution Trial)';
        ironPlan = 'Ferritin >700 ng/mL: withhold routine iron (PP 2.2), though a cautious trial may be considered given TSAT <20% + severe anaemia/high ESA need.';
      } else {
        ironTag = 'WITHHOLD IRON (PP 2.2)';
        ironPlan = `Ferritin >700 or TSAT ≥40%: withhold routine iron therapy to avoid iron overload; recheck in ${isHD ? '1 mo' : '3 mo'}.`;
      }
    } else if (fer < 45) {
      ironMeetsStart = true;
      ironTag = 'SEVERE SYSTEMIC ID';
      ironPlan = `${isHD ? 'Start IV iron immediately [2D]' : 'Start oral or IV iron immediately [2D]'} AND evaluate for occult GI / urologic / gynecologic blood loss (ferritin <45 ng/mL)!`;
    } else if (isHD && fer <= 500 && tsat <= 30) {
      ironMeetsStart = true;
      ironTag = 'START PROACTIVE IV IRON [2D]';
      ironPlan = 'CKD G5HD meets Rec 2.1 (Fer ≤500 & TSAT ≤30%): initiate IV over oral iron [2D] using proactive monthly regimen (PIVOTAL; hold >700 or ≥40%).';
    } else if (!isHD && ((fer < 100 && tsat < 40) || (fer >= 100 && fer < 300 && tsat < 25))) {
      ironMeetsStart = true;
      ironTag = fer < 100 ? 'SYSTEMIC ID → START IRON [2D]' : 'IRON-RESTRICTED → START IRON [2D]';
      ironPlan = `${mod === 'pd' ? 'CKD G5PD' : 'ND-CKD'} meets Rec 2.3: start oral or IV iron based on values/tolerability [2D]. Switch oral → IV if no response at 1–3 mo.`;
    } else if (isHD && fer <= 700 && tsat < 40) {
      ironTag = 'PROACTIVE HD MAINT.';
      ironPlan = 'Above initial start cutoff (500/30%) but below PIVOTAL hold cap (700/40%): may continue proactive maintenance IV iron if already established, monitoring monthly.';
    } else {
      ironTag = 'IRON ADEQUATE';
      ironPlan = `Does not meet ${isHD ? 'G5HD' : 'ND/PD'} iron initiation thresholds. Recheck Hb, ferritin & TSAT ${isHD ? 'monthly' : 'q3–6 mo'}.`;
    }

    // ESA / HIF-PHI Decision
    const startCut = isHD || mod === 'pd' ? 10.0 : 10.0;
    let esaTag = '';
    let esaPlan = '';
    let tone: 'emerald' | 'sky' | 'amber' | 'red' = 'emerald';

    if (hb >= 11.5) {
      esaTag = 'HOLD / REDUCE ESA [1D]';
      esaPlan = 'Hb ≥11.5 g/dL exceeds KDIGO 2026 adult ceiling [Rec 3.3.1 (1D)]: reduce or hold ESA/HIF-PHI to avoid stroke/VTE/thrombosis harm.';
      tone = 'red';
    } else if (thromb) {
      esaTag = 'SUSPEND / CAUTION (Thromb/Ca)';
      esaPlan = 'Active stroke/VTE/AVF thrombosis or curative-intent cancer: suspend ESA/HIF-PHI immediately and avoid HIF-PHI; individualize with hematology/oncology.';
      tone = 'amber';
    } else if (hb > startCut) {
      esaTag = 'MAINTAIN / NO NEW ESA';
      esaPlan = `Hb ${hb.toFixed(1)} g/dL is inside maintenance window (10.0–11.4 g/dL). Do not start new ESA/HIF-PHI; continue current lowest dose if already treated.`;
      tone = 'emerald';
    } else if (ironMeetsStart && hb >= 8.5) {
      esaTag = 'REPLETE IRON FIRST';
      esaPlan = `Correct iron deficiency before starting ESA (Hb ${hb.toFixed(1)} g/dL). If Hb remains ≤${isHD || mod === 'pd' ? '9.0–10.0' : '8.5–10.0'} after iron repletion, start ESA 1st-line [2D].`;
      tone = 'amber';
    } else {
      const startGate = isHD || mod === 'pd' ? 'G5D ≤9.0–10.0' : 'ND-CKD ≤8.5–10.0';
      esaTag = 'INITIATE ESA 1ST-LINE [2D]';
      esaPlan = `Meets ${startGate} threshold: start ESA (preferred over HIF-PHI [Rec 3.1.1]) at lowest dose (${isHD ? 'IV or SC' : 'SC'}), monitor Hb q2–4 wks, target <11.5 [1D].${hb < 8.0 && sympTx ? ' Assess need for symptom-driven RBC transfusion (avoid if transplant candidate unless unstable).' : ''}`;
      tone = 'sky';
    }

    const modLabel = mod === 'hd' ? 'CKD G5HD' : mod === 'pd' ? 'CKD G5PD' : 'ND-CKD';
    const copyText = `KDIGO 2026 Anaemia Assessment (${modLabel}; Hb ${hb.toFixed(1)} g/dL, Ferritin ${fer} ng/mL, TSAT ${tsat}%): Iron — ${ironTag}: ${ironPlan} Stimulant — ${esaTag}: ${esaPlan}`;
    return { ironTag, ironPlan, esaTag, esaPlan, tone, copyText };
  }, [mod, hb, fer, tsat, infection, sympTx, thromb]);

  // Tool 1B: IV Iron Deficit (Ganzoni / PIVOTAL)
  const [ironStage, setIronStage] = useState<'g3' | 'g4' | 'g5nd' | 'g5hd'>('g4');
  const [wt, setWt] = useState(70);
  const [actHb, setActHb] = useState(9.2);
  const [tgtHb, setTgtHb] = useState(11.0);

  const ironCalc = useMemo(() => {
    const safeTgt = Math.max(actHb, tgtHb);
    const hbDiff = Math.max(0, safeTgt - actHb);
    const rawDeficit = Math.round(wt * hbDiff * 2.4 + 500);
    const roundedDeficit = Math.round(rawDeficit / 100) * 100;
    const sucroseDoses = Math.max(1, Math.ceil(roundedDeficit / 200));
    const stageLabels = { g3: 'CKD G3', g4: 'CKD G4', g5nd: 'G5 / PD', g5hd: 'G5HD' };
    const monLabels = { g3: '≥1× / yr', g4: 'q6 mo', g5nd: 'q3 mo', g5hd: 'Monthly' };
    const highDoseText =
      roundedDeficit <= 1000
        ? '1 infusion (1,000 mg)'
        : `2 infusions (1,000 + ${Math.min(1000, roundedDeficit - 1000)} mg)`;
    const copyText =
      ironStage === 'g5hd'
        ? `KDIGO 2026 CKD G5HD Iron Plan: Proactive IV iron preferred (PIVOTAL: iron sucrose 400 mg/month IV — 100 mg/wk or 200 mg every 2 weeks); hold if ferritin >700 ng/mL, TSAT ≥40%, or active infection. Monitor monthly.`
        : `KDIGO 2026 ${stageLabels[ironStage]} Iron Deficit (Ganzoni; ${wt} kg, Hb ${actHb.toFixed(1)} → ${safeTgt.toFixed(1)} g/dL): ~${roundedDeficit} mg IV total (${sucroseDoses} × 200 mg iron sucrose OR ${highDoseText} FDI/FCM). Monitor: ${monLabels[ironStage]}.`;
    return {
      roundedDeficit,
      sucroseDoses,
      highDoseText,
      stageLabel: stageLabels[ironStage],
      monLabel: monLabels[ironStage],
      copyText,
    };
  }, [ironStage, wt, actHb, tgtHb]);

  const [drugFilter, setDrugFilter] = useState<'all' | KdigoDrug['tag']>('all');
  const filteredDrugs = useMemo(
    () => (drugFilter === 'all' ? DRUG_DATA : DRUG_DATA.filter((d) => d.tag === drugFilter)),
    [drugFilter]
  );

  return (
    <div className="space-y-5 sm:space-y-8">
      <TopicOverview
        sourceLine="Kidney Disease: Improving Global Outcomes (KDIGO) · Kidney Int 2026;109(1S):S1–S99"
        title="Management of Anaemia in Chronic Kidney Disease — Clinical Reference Guide"
        audienceTag="ND-CKD · G5PD · G5HD · Paed"
        parameters={[
          { label: 'Adult Anaemia Dx', value: '<13 M / <12 F', sublabel: 'g/dL (WHO)', tone: 'ink' },
          { label: 'G5HD Iron Start', value: '≤500 & ≤30%', sublabel: '[2D] PIVOTAL', tone: 'emerald' },
          { label: 'ND-CKD / PD Iron', value: '<100(<40%)/<300(<25%)', sublabel: '[2D] 2026 Δ', tone: 'sky' },
          { label: 'Hold Iron Limit', value: '>700 or ≥40%', sublabel: 'PP 2.2 safety', tone: 'amber' },
          { label: 'ESA Start (1st-Line)', value: '≤9–10 D / 8.5–10 ND', sublabel: 'ESA > HIF-PHI [2D]', tone: 'slate' },
          { label: 'Adult ESA Ceiling', value: '<11.5 g/dL', sublabel: '[1D] Strong Rec', tone: 'red' },
        ]}
        bottomLine={[
          {
            tag: '[Ch 2]',
            tone: 'emerald',
            content: (
              <>
                <strong>Proactive IV Iron in HD (PIVOTAL):</strong> Start IV iron in CKD G5HD at <strong>ferritin ≤500 &amp; TSAT ≤30%</strong> [2D]; proactive monthly dosing improves CV outcomes &amp; cuts ESA dose. Pause if <strong>ferritin &gt;700</strong>, <strong>TSAT ≥40%</strong>, or <strong>active infection</strong>.
              </>
            ),
          },
          {
            tag: '[2026 Δ]',
            tone: 'sky',
            content: (
              <>
                <strong>New ND-CKD / PD Iron Gates:</strong> Start oral or IV iron if <strong>ferritin &lt;100 &amp; TSAT &lt;40%</strong>, OR <strong>ferritin 100–299 &amp; TSAT &lt;25%</strong> [2D]. Always check for occult GI/GU bleeding if <strong>ferritin &lt;45 ng/mL</strong> or MCV &lt;80 fL.
              </>
            ),
          },
          {
            tag: '[Rec 3.1.1]',
            tone: 'amber',
            content: (
              <>
                <strong>ESAs First-Line Over HIF-PHIs [2D]:</strong> Correct reversible causes first. Initiate <strong>ESA</strong> (lowest effective dose) before considering <strong>HIF-PHIs</strong> (reserved for oral preference, ESA intolerance, no refrigeration, or hyporesponse trial).
              </>
            ),
          },
          {
            tag: '[1D / Ch 4]',
            tone: 'red',
            content: (
              <>
                <strong>Strict Ceiling &amp; Transfusion Restraint:</strong> Target <strong>Hb &lt;11.5 g/dL</strong> in adults on ESAs/HIF-PHIs [1D]. Base RBC transfusions on clinical symptoms — <strong>strictly minimize in kidney transplant candidates</strong> to prevent HLA allosensitization.
              </>
            ),
          },
        ]}
      />

      {/* FIG 1: THRESHOLDS & IRON STATES */}
      <SectionCard
        id="diagnosis-iron"
        tag="Fig 1"
        title="Diagnostic Cutoffs, Iron Thresholds & 2026 Nomenclature"
        subtitle="(Ch. 1–2)"
        headerRight={
          <span className="text-[10.5px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Basic Panel: CBC · Retics · Ferritin · TSAT
          </span>
        }
      >
        <div className="space-y-5">
          <div className="space-y-4">
            <SpectrumBar
              label="Serum Ferritin Zones"
              sublabel="ng/mL (mcg/L) · Ch. 2"
              mobileBadge="<45 = Bleed W/U"
              mobileBadgeTone="red"
              segments={[
                { label: '<45 Severe', widthPct: 16, tone: 'red', borderLeft: 'none', title: 'Severe ID: GI/GU bleed workup' },
                { label: '<100', widthPct: 14, tone: 'emerald', title: 'Treat ND/PD/HD' },
                { label: '100–299*', widthPct: 22, tone: 'emerald', title: 'ND/PD if TSAT <25%; HD if TSAT <=30%' },
                { label: '300–500 HD', widthPct: 18, tone: 'sky', title: 'HD start if TSAT <=30%' },
                { label: '501–700', widthPct: 14, tone: 'hatch-amber', borderLeft: 'amber', title: 'Proactive HD maintenance ceiling' },
                { label: '>700 HOLD', widthPct: 16, tone: 'dark-slate', title: 'Withhold routine iron' },
              ]}
              ticks={[
                { label: '45', align: 'left', bold: true, tone: 'red' },
                { label: '100', leftPct: 30 },
                { label: '300', leftPct: 52 },
                { label: '500', leftPct: 70, bold: true, tone: 'sky' },
                { label: '700', leftPct: 84, bold: true, tone: 'amber' },
                { label: '*ND/PD: TSAT<25%', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="Adult Hb Target Window"
              sublabel="g/dL (ESA / HIF-PHI)"
              segments={[
                { label: '<8.5–9: Treat', widthPct: 22, tone: 'orange', borderLeft: 'none' },
                { label: '8.5–10: Initiate ESA', widthPct: 26, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '10–11.4: Safe Maint.', widthPct: 26, tone: 'emerald', borderLeft: 'white' },
                { label: '≥11.5: AVOID [1D]', widthPct: 26, tone: 'red', borderLeft: 'white' },
              ]}
              ticks={[
                { label: 'Transfuse only if Sx', align: 'left' },
                { label: '10.0', leftPct: 48, bold: true, tone: 'amber' },
                { label: '11.5 g/dL [1D]', leftPct: 74, bold: true, tone: 'red' },
                { label: 'Dx: <12 F / <13 M', align: 'right' },
              ]}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] num">
            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between">
                <span>2026 Renamed Iron Deficiency States</span>
                <span className="font-mono text-amber-700 dark:text-amber-400">Ch. 1 Fig 2</span>
              </div>
              <div className="p-2.5 space-y-2 flex-1">
                <div className="p-2.5 rounded-xs bg-red-50/60 dark:bg-red-950/30 border border-red-200 dark:border-red-900">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">Systemic Iron Deficiency</span>
                    <span className="font-mono text-[9.5px] text-slate-500">formerly &ldquo;Absolute ID&rdquo;</span>
                  </div>
                  <p className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1 leading-snug">
                    Depleted total body iron stores (↓ferritin &amp; ↓TSAT). Driven by GI/HD blood loss, poor intake, &amp; PPI/binder malabsorption. <strong>If ferritin &lt;45 ng/mL or MCV &lt;80 fL → work up bleeding source!</strong>
                  </p>
                </div>
                <div className="p-2.5 rounded-xs bg-sky-50/60 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">Iron-Restricted Erythropoiesis</span>
                    <span className="font-mono text-[9.5px] text-slate-500">formerly &ldquo;Functional ID&rdquo;</span>
                  </div>
                  <p className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1 leading-snug">
                    Adequate/elevated ferritin but inadequate iron delivery to marrow (↓TSAT). Driven by <strong>elevated hepcidin</strong> (inflammation/↓clearance) &amp; accelerated ESA-driven marrow demand.
                  </p>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Comprehensive Anaemia Evaluation (Ch. 1 · 2026 Δ)
              </div>
              <ul className="p-3 space-y-1.5 text-slate-700 dark:text-slate-300 leading-snug">
                <li>• <strong>Core Initial Panel (All Patients):</strong> <strong>CBC</strong> (Hb, MCV, WBC, Plt), <strong>reticulocyte count</strong>, <strong>serum ferritin</strong>, and <strong>TSAT</strong>. <em>(Hb preferred over Hct.)</em></li>
                <li>• <strong>2026 Change (B12 &amp; Folate):</strong> No longer mandatory for every initial screen — test selectively if <strong>macrocytosis</strong>, malnutrition, frailty, metformin use, or unexplained anaemia.</li>
                <li>• <strong>Expanded Panel (If Cause Unclear / Hyporesponse):</strong> Peripheral smear, LDH &amp; haptoglobin, CRP, LFTs, <strong>SPEP/SFLC/Bence-Jones</strong>, TSH, PTH, stool parasites.</li>
                <li>• <strong>Paediatric WHO Cutoffs:</strong> 0.5–4y <strong>&lt;11.0</strong> · 5–11y <strong>&lt;11.5</strong> · 12–14y <strong>&lt;$1$2/dL</strong>.</li>
              </ul>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* INTERACTIVE TOOLS */}
      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <ToolCard
          tag="Tool 1A"
          title="Iron & ESA / HIF-PHI Decision Engine"
          subtitle="(Ch. 2–3)"
          onReset={() => {
            setMod('nd');
            setHb(9.4);
            setFer(180);
            setTsat(20);
            setInfection(false);
            setSympTx(false);
            setThromb(false);
          }}
          output={
            <ToolOutputBox
              tone={decResult.tone}
              eyebrow={`${decResult.esaTag} · ${decResult.ironTag}`}
              title={`Iron: ${decResult.ironTag}`}
              copyText={decResult.copyText}
            >
              <p><strong className="font-mono text-[10px] uppercase text-ink-800 dark:text-sky-300 mr-1">Iron:</strong>{decResult.ironPlan}</p>
              <p><strong className="font-mono text-[10px] uppercase text-ink-800 dark:text-sky-300 mr-1">ESA/HIF:</strong>{decResult.esaPlan}</p>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="1. Adult CKD Modality"
            value={mod}
            onChange={setMod}
            options={[
              { value: 'nd', label: 'ND-CKD', sublabel: 'G3–G5' },
              { value: 'pd', label: 'CKD G5PD', sublabel: 'Peritoneal' },
              { value: 'hd', label: 'CKD G5HD', sublabel: 'Hemodialysis' },
            ]}
          />
          <RangeStepper
            label="2. Haemoglobin (g/dL)"
            value={hb}
            displayValue={hb.toFixed(1)}
            min={6.0}
            max={13.5}
            step={0.1}
            onChange={setHb}
          />
          <div className="grid sm:grid-cols-2 gap-2">
            <RangeStepper
              label="3. Ferritin (ng/mL)"
              compact
              value={fer}
              displayValue={String(fer)}
              min={10}
              max={900}
              step={5}
              onChange={setFer}
              marks={['10', '45', '300', '700', '900']}
            />
            <RangeStepper
              label="4. TSAT (%)"
              compact
              value={tsat}
              displayValue={`${tsat}%`}
              min={5}
              max={55}
              step={1}
              onChange={setTsat}
              marks={['5%', '20%', '30%', '40%', '55%']}
            />
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <FlagToggle label="Active Infection" active={infection} tone="red" onToggle={() => setInfection((v) => !v)} />
            <FlagToggle label="Sx / Tx Cand." active={sympTx} tone="sky" onToggle={() => setSympTx((v) => !v)} />
            <FlagToggle label="Stroke/VTE/Ca" active={thromb} tone="amber" onToggle={() => setThromb((v) => !v)} />
          </div>
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          title="IV Iron Deficit (Ganzoni) & Lab Schedule"
          subtitle="(Ch. 1–2)"
          onReset={() => {
            setIronStage('g4');
            setWt(70);
            setActHb(9.2);
            setTgtHb(11.0);
          }}
          output={
            <ToolOutputBox
              tone={ironStage === 'g5hd' ? 'emerald' : 'sky'}
              eyebrow={
                ironStage === 'g5hd'
                  ? 'CKD G5HD · Proactive Protocol (PIVOTAL)'
                  : `${ironCalc.stageLabel} · Ganzoni Estimate`
              }
              title={
                ironStage === 'g5hd'
                  ? '400 mg / month IV (hold >700 / ≥40%)'
                  : `~${ironCalc.roundedDeficit.toLocaleString()} mg IV total iron deficit`
              }
              copyText={ironCalc.copyText}
            >
              <div className="grid grid-cols-2 gap-1.5 font-mono text-[10.5px] my-1">
                <div className="px-2 py-1 rounded-xs bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700">
                  <div className="text-[9px] font-sans text-slate-500">Lab Interval</div>
                  <div className="font-bold text-slate-900 dark:text-white">{ironCalc.monLabel}</div>
                </div>
                <div className="px-2 py-1 rounded-xs bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700">
                  <div className="text-[9px] font-sans text-slate-500">
                    {ironStage === 'g5hd' ? 'Ganzoni Ref' : 'Iron Sucrose 200mg'}
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {ironStage === 'g5hd'
                      ? `~${ironCalc.roundedDeficit} mg`
                      : `${ironCalc.sucroseDoses} doses`}
                  </div>
                </div>
              </div>
              <p>
                {ironStage === 'g5hd'
                  ? 'In HD, proactive monthly IV iron (e.g., 100 mg/wk or 200 mg every 2 weeks) is preferred over reactive dosing (PP 2.1); avoid oral iron [2D].'
                  : `High-dose option (FDI/FCM): ${ironCalc.highDoseText}. Recheck ferritin/TSAT ≥1–2 wks post-infusion to avoid false elevation.`}
              </p>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="1. CKD Stage (Sets Monitoring & Regimen)"
            cols={4}
            value={ironStage}
            onChange={setIronStage}
            options={[
              { value: 'g3', label: 'CKD G3', sublabel: '≥1× / yr' },
              { value: 'g4', label: 'CKD G4', sublabel: 'q6 mo' },
              { value: 'g5nd', label: 'G5 / PD', sublabel: 'q3 mo' },
              { value: 'g5hd', label: 'G5HD', sublabel: 'Monthly' },
            ]}
          />
          <RangeStepper
            label="2. Body Weight (kg)"
            hint="Ganzoni: Wt × (Target − Actual Hb) × 2.4 + 500 mg"
            value={wt}
            displayValue={`${wt} kg`}
            min={35}
            max={130}
            step={5}
            onChange={setWt}
          />
          <div className="grid sm:grid-cols-2 gap-2">
            <RangeStepper
              label="3. Actual Hb (g/dL)"
              compact
              value={actHb}
              displayValue={actHb.toFixed(1)}
              min={6.5}
              max={11.4}
              step={0.1}
              onChange={(v) => {
                setActHb(v);
                if (tgtHb < v) setTgtHb(Math.min(11.4, v));
              }}
            />
            <RangeStepper
              label="4. Target Hb (≤11.4 [1D])"
              compact
              value={tgtHb}
              displayValue={tgtHb.toFixed(1)}
              min={10.0}
              max={11.4}
              step={0.1}
              onChange={setTgtHb}
            />
          </div>
        </ToolCard>
      </section>

      {/* FIG 2: ALGORITHM FLOWCHART */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="Stepwise Anaemia Management Algorithm"
        subtitle="(Ch. 1–3 Central Illustration)"
        rootEyebrow="Step 1 · Diagnose & Rule Out Reversible Causes (Ch. 1)"
        rootTitle="Hb <13 M / <12 F → CBC, Retics, Ferritin, TSAT · Correct Bleeding, Inflammation, Hyper-PTH, Hypothyroid & Deficits First"
        urgentCallout={
          <>
            <strong>Ferritin &lt;45 ng/mL?</strong> → Treat ID + GI / GU / Gyn Bleeding Workup
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'hd', label: 'CKD G5HD' },
          { id: 'ndpd', label: 'ND-CKD / PD' },
          { id: 'esa', label: 'ESA 1st-Line' },
          { id: 'hif', label: 'HIF-PHI Alt' },
        ]}
        branches={[
          {
            id: 'hd',
            stepTag: 'Iron · Ch. 2',
            title: 'CKD G5HD [2D]',
            subtitle: 'Proactive IV Iron Preferred',
            tone: 'emerald',
            body: (
              <ul className="space-y-1">
                <li>• Start if <strong>Fer ≤500 &amp; TSAT ≤30%</strong></li>
                <li>• IV over oral iron (Rec 2.2 [2D])</li>
                <li>• Proactive (e.g., 400 mg/mo) cuts MACE/HF &amp; ESA dose (PIVOTAL)</li>
              </ul>
            ),
            footer: <span>Check iron q1–3 mo</span>,
          },
          {
            id: 'ndpd',
            stepTag: 'Iron · Ch. 2',
            title: 'ND-CKD / PD [2D]',
            subtitle: 'Oral or IV Iron (Shared)',
            tone: 'sky',
            body: (
              <ul className="space-y-1">
                <li>• Start if <strong>Fer &lt;100 &amp; TSAT &lt;40%</strong></li>
                <li>• OR <strong>Fer 100–299 &amp; TSAT &lt;25%</strong></li>
                <li>• Switch oral → IV if intolerant or poor response at 1–3 mo</li>
              </ul>
            ),
            footer: <span>Check iron q3 mo</span>,
          },
          {
            id: 'esa',
            stepTag: '1st-Line · Ch. 3',
            title: 'ESA [2D / 1D]',
            subtitle: 'Preferred Over HIF-PHI',
            tone: 'ink',
            body: (
              <ul className="space-y-1">
                <li>• G5D: Start at <strong>Hb ≤9.0–10.0</strong></li>
                <li>• ND-CKD: Individualize (≤8.5–10)</li>
                <li>• Lowest effective dose; SC in ND/PD, IV or SC in HD; <strong>Target &lt;11.5 [1D]</strong></li>
              </ul>
            ),
            footer: <span>Monitor Hb q2–4 wks</span>,
          },
          {
            id: 'hif',
            stepTag: '2nd-Line · Ch. 3',
            title: 'HIF-PHI (Oral)',
            subtitle: 'Selected Alternative Only',
            tone: 'amber',
            body: (
              <ul className="space-y-1">
                <li>• Oral preference, no refrigeration, ESA intolerance, or hyporesponse trial</li>
                <li>• <strong>AVOID:</strong> Active cancer, recent CV/VTE, ADPKD, proliferative retinopathy</li>
                <li>• Stop at 3–4 mo if poor response</li>
              </ul>
            ),
            footer: <span>Same Hb &lt;11.5 cap</span>,
          },
        ]}
        bottomContent={
          <div className="grid md:grid-cols-2 gap-3 text-[11px]">
            <div className="p-3 rounded-xs border border-amber-300 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/25 text-slate-700 dark:text-slate-300">
              <div className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300 mb-1">
                Iron Safety Holds (PP 2.2)
              </div>
              Withhold routine iron if <strong>ferritin &gt;700 ng/mL</strong> or <strong>TSAT ≥40%</strong>, and suspend during <strong>active systemic infection</strong>. Exception: cautious trial if ferritin &gt;700 + TSAT &lt;20% with severe anaemia or high ESA demand.
            </div>
            <div className="p-3 rounded-xs border border-red-300 dark:border-red-800 bg-red-50/60 dark:bg-red-950/25 text-slate-700 dark:text-slate-300">
              <div className="font-mono text-[10px] font-bold uppercase text-red-700 dark:text-red-400 mb-1">
                ESA / HIF-PHI Suspension Rules
              </div>
              Suspend immediately during hospitalization for <strong>acute stroke, vascular access thrombosis, or VTE</strong> (individualize restart). Avoid sharp Hb rise &gt;1–2 g/dL/month. <strong>Never combine ESA + HIF-PHI!</strong>
            </div>
          </div>
        }
      />

      {/* FIG 3: PHARMACOLOGY MATRIX */}
      <SectionCard
        id="pharmacology"
        tag="Fig 3"
        title="Iron Formulations, ESAs & HIF-PHIs Prescribing Matrix"
        subtitle="(Ch. 2–3)"
        headerRight={
          <div className="no-print flex flex-wrap gap-1 text-[10.5px]">
            {(['all', 'Iron (G5HD 1st)', 'Iron (ND/PD)', 'ESA (1st-Line)', 'HIF-PHI (Alt)'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setDrugFilter(f)}
                className={`px-2 py-0.5 rounded-xs border font-medium transition cursor-pointer ${
                  drugFilter === f
                    ? 'bg-ink-900 text-white border-ink-900 dark:bg-sky-600 dark:border-sky-500'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {f === 'all' ? 'All (6)' : f}
              </button>
            ))}
          </div>
        }
      >
        {/* Mobile flattened cards */}
        <div className="md:hidden print:hidden space-y-2.5 num">
          {filteredDrugs.map((d) => (
            <div
              key={d.name}
              className="p-3 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/30 space-y-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-xs text-ink-900 dark:text-white leading-snug">{d.name}</div>
                  <div className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 leading-snug">{d.examples}</div>
                </div>
                <div className="shrink-0">
                  <EvidencePill label={d.tag} tone={TAG_TONE(d.tag)} />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-1.5 px-2.5 py-1.5 rounded-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[10.5px] leading-snug">
                <div>
                  <span className="font-mono text-[9.5px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1.5">Regimen:</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300">{d.regimen}</span>
                </div>
                <div>
                  <span className="font-mono text-[9.5px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1.5">Role:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{d.role}</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                <strong className="text-slate-800 dark:text-slate-200">Pearl / Safety:</strong> {d.note}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop & print table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse num">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="py-2 px-3 font-semibold">Class &amp; Agents</th>
                <th className="py-2 px-2 font-semibold">Tier</th>
                <th className="py-2 px-2 font-semibold">Typical Regimen</th>
                <th className="py-2 px-2 font-semibold">KDIGO Role</th>
                <th className="py-2 px-3 font-semibold">Key Pearl / Safety</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredDrugs.map((d) => (
                <tr key={d.name} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-3 align-top">
                    <div className="font-bold text-ink-900 dark:text-white">{d.name}</div>
                    <div className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400">{d.examples}</div>
                  </td>
                  <td className="py-2.5 px-2 align-top">
                    <EvidencePill label={d.tag} tone={TAG_TONE(d.tag)} />
                  </td>
                  <td className="py-2.5 px-2 align-top font-mono text-[11px] text-slate-700 dark:text-slate-300">{d.regimen}</td>
                  <td className="py-2.5 px-2 align-top font-medium text-slate-800 dark:text-slate-200">{d.role}</td>
                  <td className="py-2.5 px-3 align-top text-[11px] text-slate-600 dark:text-slate-300 leading-snug max-w-xs">{d.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* FIG 4A & 4B: HYPORESPONSE & ESA vs HIF-PHI SAFETY */}
      <section id="esa-hif-safety" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard tag="Fig 4A" title="ESA Hyporesponsiveness & PRCA" subtitle="(Ch. 3)" headerRight={<span className="font-mono text-[10px] text-red-700 dark:text-red-400">Avoid Dose Escalation</span>}>
          <div className="space-y-2 text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
              <strong className="font-mono text-ink-900 dark:text-sky-300 mr-1.5">01</strong>
              <strong>Acute vs Chronic (&gt;4 Mo):</strong> Failure to increase Hb after 1st month of weight-based ESA, or markedly escalated dose needed. Avoid escalating ESA &gt;2× standard dose (↑CV mortality).
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
              <strong className="font-mono text-ink-900 dark:text-sky-300 mr-1.5">02</strong>
              <strong>Cause Checklist:</strong> Iron deficiency (most common!), occult infection/catheter CRP, secondary hyper-PTH, occult GI bleed, under-dialysis, ACEi/ARB, B12/folate deficit, malignancy/myeloma.
            </div>
            <div className="p-2.5 rounded-xs border border-red-200 dark:border-red-900 bg-red-50/60 dark:bg-red-950/30">
              <strong className="font-mono text-red-700 dark:text-red-400 mr-1.5">03</strong>
              <strong>Suspect Anti-EPO PRCA:</strong> Sudden Hb drop &gt;0.5–1 g/dL/wk after &gt;8 wks ESA + <strong>retics &lt;10,000/µL</strong> with normal WBC/Plt. Confirm w/ anti-EPO antibodies &amp; marrow biopsy. Stop ALL ESAs permanently.
            </div>
            <div className="p-2.5 rounded-xs border border-amber-200 dark:border-amber-900 bg-amber-50/60 dark:bg-amber-950/25">
              <strong className="font-mono text-amber-800 dark:text-amber-300 mr-1.5">04</strong>
              <strong>2026 Rescue Option:</strong> If hyporesponsiveness persists despite fixing reversible causes, a monitored trial of a <strong>HIF-PHI</strong> may be considered — discontinue after 3–4 months if no response.
            </div>
          </div>
        </SectionCard>

        <SectionCard tag="Fig 4B" title="ESA vs HIF-PHI Safety Gate" subtitle="(Ch. 3 · Rec 3.1.1 [2D])">
          {/* Mobile flattened cards */}
          <div className="md:hidden print:hidden space-y-2 text-[11px] leading-snug num">
            {[
              {
                domain: 'Preferred',
                titleCls: 'text-ink-900 dark:text-white',
                esa: 'Default 1st-line [2D] in ND-CKD, G5PD, G5HD & children',
                hif: 'Oral preference, needle-phobia, no cold chain, ESA intolerance, hyporesponse trial',
              },
              {
                domain: 'Avoid / Contraind.',
                titleCls: 'text-red-700 dark:text-red-400',
                esa: 'Anti-EPO PRCA; active cancer w/ curative intent; acute stroke/VTE; uncontrolled HTN',
                hif: 'Active cancer (<2–5y remission), recent CV/VTE, ADPKD, proliferative retinopathy, PAH, children',
              },
              {
                domain: 'Caution',
                titleCls: 'text-amber-800 dark:text-amber-300',
                esa: 'Prior stroke/malignancy, high thrombotic vascular access',
                hif: 'Prior MI/stroke/VTE/AVF clot, hepatic impairment, GI binder interactions',
              },
              {
                domain: 'Targets & Labs',
                titleCls: 'text-ink-900 dark:text-white',
                esa: 'Hb <11.5 [1D]; q2–4 wks Hb, BP, iron',
                hif: 'Hb <11.5; check iron, K⁺, LFTs, TSH; stop at 3–4m if no resp.',
              },
            ].map((row) => (
              <div key={row.domain} className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/30 space-y-1.5">
                <div className={`font-bold text-[11px] ${row.titleCls}`}>{row.domain}</div>
                <div className="space-y-1 text-slate-700 dark:text-slate-300">
                  <div>
                    <span className="font-mono text-[9.5px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1.5">ESAs (1st):</span>
                    {row.esa}
                  </div>
                  <div>
                    <span className="font-mono text-[9.5px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1.5">HIF-PHIs (Alt):</span>
                    {row.hif}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop & print table */}
          <div className="hidden md:block print:block overflow-x-auto">
            <table className="w-full text-[11px] text-left border-collapse num">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-2 px-2.5 font-semibold">Domain</th>
                  <th className="py-2 px-2.5 font-semibold">ESAs (1st-Line)</th>
                  <th className="py-2 px-2.5 font-semibold">HIF-PHIs (Alternative)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr>
                  <td className="py-2 px-2.5 font-semibold">Preferred</td>
                  <td className="py-2 px-2.5 text-slate-700 dark:text-slate-300">Default 1st-line [2D] in ND-CKD, G5PD, G5HD &amp; children</td>
                  <td className="py-2 px-2.5 text-slate-700 dark:text-slate-300">Oral preference, needle-phobia, no cold chain, ESA intolerance, hyporesponse trial</td>
                </tr>
                <tr>
                  <td className="py-2 px-2.5 font-semibold text-red-700 dark:text-red-400">Avoid / Contraind.</td>
                  <td className="py-2 px-2.5 text-slate-700 dark:text-slate-300">Anti-EPO PRCA; active cancer w/ curative intent; acute stroke/VTE; uncontrolled HTN</td>
                  <td className="py-2 px-2.5 text-slate-700 dark:text-slate-300">Active cancer (&lt;2–5y remission), recent CV/VTE, ADPKD, proliferative retinopathy, PAH, children</td>
                </tr>
                <tr>
                  <td className="py-2 px-2.5 font-semibold text-amber-800 dark:text-amber-300">Caution</td>
                  <td className="py-2 px-2.5 text-slate-700 dark:text-slate-300">Prior stroke/malignancy, high thrombotic vascular access</td>
                  <td className="py-2 px-2.5 text-slate-700 dark:text-slate-300">Prior MI/stroke/VTE/AVF clot, hepatic impairment, GI binder interactions</td>
                </tr>
                <tr>
                  <td className="py-2 px-2.5 font-semibold">Targets &amp; Labs</td>
                  <td className="py-2 px-2.5 text-slate-700 dark:text-slate-300">Hb &lt;11.5 [1D]; q2–4 wks Hb, BP, iron</td>
                  <td className="py-2 px-2.5 text-slate-700 dark:text-slate-300">Hb &lt;11.5; check iron, K⁺, LFTs, TSH; stop at 3–4m if no resp.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-2.5 text-[10.5px] font-mono text-slate-500 dark:text-slate-400">
            Never co-administer ESA + HIF-PHI. Separate oral HIF-PHIs from Ca/Fe/sevelamer binders by ≥1–2 hours.
          </p>
        </SectionCard>
      </section>

      {/* FIG 5: RBC TRANSFUSIONS */}
      <SectionCard
        id="transfusions"
        tag="Fig 5"
        title="Restrictive Red Blood Cell (RBC) Transfusion Strategy"
        subtitle="(Ch. 4)"
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'chronic',
              badge: 'Avoid Routine',
              title: 'Chronic Non-Acute',
              tone: 'emerald',
              items: [
                <>Do NOT transfuse based on an arbitrary Hb cutoff alone — base on <strong>symptoms &amp; signs</strong>.</>,
                <>Prioritize proactive iron &amp; ESA therapy to prevent transfusion dependence.</>,
                <>Avoid volume overload (TACO), hyperkalemia &amp; iron overload. Single-unit policy.</>,
              ],
            },
            {
              id: 'tx',
              badge: 'High Priority Avoid',
              title: 'Transplant Eligible',
              tone: 'amber',
              items: [
                <>Even <strong>1 RBC unit</strong> triggers anti-HLA antibodies → prolonged waitlist &amp; ↑rejection risk.</>,
                <>Consider slightly earlier ESA initiation to maintain safe buffer.</>,
                <>If unavoidable: use <strong>leukoreduced RBCs</strong> &amp; notify transplant team to re-test PRA.</>,
              ],
            },
            {
              id: 'urgent',
              badge: 'Transfuse Now',
              title: 'Urgent / ESA-Ineffective',
              tone: 'red',
              items: [
                <><strong>Rapid stabilization:</strong> Acute haemorrhage, unstable coronary ischaemia, or severe symptomatic hypoxia.</>,
                <><strong>ESA ineffective / high-risk:</strong> Active curative-intent malignancy, prior stroke, or confirmed PRCA.</>,
                <>In HD: transfuse <strong>during dialysis</strong> to control K⁺ &amp; volume.</>,
              ],
            },
          ]}
          bundleTitle="Post-Transfusion Audit"
          bundleTone="slate"
          bundleItems={[
            <>Confirm whether iron repletion was adequate before the transfusion.</>,
            <>Exclude occult GI, urologic, or gynecologic blood loss.</>,
            <>Initiate or optimize ESA / maintenance anaemia therapy to prevent repeat events.</>,
          ]}
        />
      </SectionCard>

      {/* TBL 1: MONITORING & PEARLS */}
      <SectionCard id="monitoring-special" tag="Tbl 1" title="Anemia & Iron Monitoring Schedule" subtitle="(Ch. 1–3)">
        <div className="space-y-4">
          {/* Mobile flattened cards */}
          <div className="md:hidden print:hidden space-y-2 text-[11px] leading-snug num">
            {[
              {
                cohort: 'CKD G3 (Baseline / Stable)',
                hb: '≥ Annually',
                iron: '≥ Annually',
                note: 'Test at initial referral, whenever symptomatic, and annually thereafter.',
              },
              {
                cohort: 'CKD G4 (Non-Dialysis)',
                hb: 'q6 Months',
                iron: 'every 6 months (q3m on Fe)',
                note: 'Check ferritin/TSAT ≥1–2 wks after large IV iron infusion (avoids false elevation).',
              },
              {
                cohort: 'CKD G5 ND & G5PD',
                hb: 'q3 Months',
                iron: 'q3 Months',
                note: 'Screen proactively before dialysis start; evaluate transplant candidacy early.',
              },
              {
                cohort: 'CKD G5HD (Hemodialysis)',
                hb: 'Monthly (q1m)',
                iron: 'every 1–3 months',
                note: 'Monthly Hb/ferritin/TSAT during proactive IV iron (hold if >700 or ≥40%).',
              },
              {
                cohort: 'ESA / HIF-PHI Start or Titration',
                hb: 'q2–4 Weeks',
                iron: 'every 1–3 months',
                note: 'Track Hb slope (<1–2 g/dL/mo) & BP; stop HIF-PHI at 3–4 mo if insufficient response.',
              },
            ].map((row) => (
              <div key={row.cohort} className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/30 space-y-1.5">
                <div className="font-bold text-ink-900 dark:text-white">{row.cohort}</div>
                <div className="grid grid-cols-2 gap-2 px-2 py-1 rounded-xs bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-[10.5px]">
                  <div>
                    <span className="block text-[9px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">Haemoglobin</span>
                    <span className="font-mono font-semibold text-ink-900 dark:text-sky-300">{row.hb}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">Ferritin &amp; TSAT</span>
                    <span className="font-mono font-semibold text-ink-900 dark:text-sky-300">{row.iron}</span>
                  </div>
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
                  <th className="py-2 px-3 font-semibold">Patient Cohort / Phase</th>
                  <th className="py-2 px-2 font-semibold">Haemoglobin</th>
                  <th className="py-2 px-2 font-semibold">Ferritin &amp; TSAT</th>
                  <th className="py-2 px-3 font-semibold">Clinical Action &amp; Timing Pearl</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr>
                  <td className="py-2 px-3 font-semibold">CKD G3 (Baseline / Stable)</td>
                  <td className="py-2 px-2 font-mono">≥ Annually</td>
                  <td className="py-2 px-2 font-mono">≥ Annually</td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">Test at initial referral, whenever symptomatic, and annually thereafter.</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold">CKD G4 (Non-Dialysis)</td>
                  <td className="py-2 px-2 font-mono">q6 Months</td>
                  <td className="py-2 px-2 font-mono">every 6 months (q3m on Fe)</td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">Check ferritin/TSAT ≥1–2 wks after large IV iron infusion (avoids false elevation).</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold">CKD G5 ND &amp; G5PD</td>
                  <td className="py-2 px-2 font-mono">q3 Months</td>
                  <td className="py-2 px-2 font-mono">q3 Months</td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">Screen proactively before dialysis start; evaluate transplant candidacy early.</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold">CKD G5HD (Hemodialysis)</td>
                  <td className="py-2 px-2 font-mono">Monthly (q1m)</td>
                  <td className="py-2 px-2 font-mono">every 1–3 months</td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">Monthly Hb/ferritin/TSAT during proactive IV iron (hold if &gt;700 or ≥40%).</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold">ESA / HIF-PHI Start or Titration</td>
                  <td className="py-2 px-2 font-mono">q2–4 Weeks</td>
                  <td className="py-2 px-2 font-mono">every 1–3 months</td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">Track Hb slope (&lt;1–2 g/dL/mo) &amp; BP; stop HIF-PHI at 3–4 mo if insufficient response.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <CollapsiblePearls
            items={[
              {
                title: 'Paediatric CKD Anaemia & Kidney Transplant Recipients (Ch. 1–4)',
                badge: 'Paed / KTR',
                tone: 'sky',
                content:
                  'Children (<15y): WHO cutoffs 0.5–4y <11.0; 5–11y <11.5; 12–14y <$1$2/dL. Individualize ESA target (commonly 11.0–$1$2/dL, avoid >$1$2/dL) for growth & cognition; HIF-PHIs NOT recommended in children. KTRs: manage similar to ND-CKD; check immunosuppressants (MMF, azathioprine, mTORi), parvovirus B19, CMV, and rejection.',
              },
              {
                title: 'SGLT2 Inhibitors, Pregnancy & Heart Failure Interactions (2026 Commentary Pearls)',
                badge: '2026 Δ',
                tone: 'amber',
                content:
                  'SGLT2i raise Hb +0.5–0.7 g/dL via erythropoiesis/hemoconcentration and lower ferritin/hepcidin — verify iron status and watch Hb overshoot ≥11.5. CKD + HFrEF: IV iron improves functional capacity & cuts HF hospitalizations (ferritin <100 or 100–299 + TSAT <20%); avoid high-target ESA (RED-HF). Pregnancy: optimize iron & ESA if needed (avoid HIF-PHIs).',
              },
            ]}
          />
        </div>
      </SectionCard>

      <ReferralTriage
        tag="Tbl 2"
        title="Urgent Hold & Specialist Referral Triage Matrix"
        subtitle="(Ch. 1–4)"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Immediate ED / Hold Rx',
            tone: 'red',
            items: [
              <><strong>Acute Haemorrhage / Unstable Ischaemia:</strong> Emergency stabilization &amp; symptom-guided RBC transfusion</>,
              <><strong>Acute Stroke / VTE / AVF Thrombosis:</strong> Suspend ESA or HIF-PHI immediately; individualize restart</>,
              <><strong>Active Systemic Infection / Sepsis:</strong> Suspend IV/oral iron immediately until resolved</>,
              <><strong>Severe IV Iron Anaphylaxis:</strong> Stop infusion, IM adrenaline &amp; airway resuscitation</>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'GI / Heme / Nephrology',
            tone: 'amber',
            items: [
              <><strong>GI / Urology / Gynecology:</strong> Severe systemic ID (ferritin &lt;45 ng/mL or MCV &lt;80 fL), haematuria, or heavy menstrual bleeding</>,
              <><strong>Hematology:</strong> Suspected anti-EPO PRCA (retics &lt;10k/µL), hemolysis, pancytopenia, MDS, or abnormal SPEP/FLC</>,
              <><strong>Nephrology Anaemia Clinic:</strong> Chronic ESA hyporesponsiveness (&gt;4 mo), HIF-PHI review, or ND-CKD IV iron access</>,
              <><strong>Transplant Team:</strong> Any blood transfusion given to a waitlisted candidate (repeat HLA/PRA panel)</>,
            ],
          },
          {
            priorityLabel: 'Routine / MDT',
            title: 'CKD / Dialysis Care Team',
            tone: 'slate',
            items: [
              <>Coordinate nephrology nurses, renal pharmacists (ESA/HIF-PHI titration, binder spacing, cold-chain checks), and renal dietitians for shared decision-making and proactive iron protocols.</>,
            ],
          },
        ]}
        sourceNote={
          <>
            <strong>Source:</strong> KDIGO 2026 Clinical Practice Guideline for the Management of Anaemia in CKD, <em>Kidney Int</em> 2026;109(1S):S1–S99 &amp; Executive Summary (Jan 2026), kdigo.org.
          </>
        }
      />
    </div>
  );
}
