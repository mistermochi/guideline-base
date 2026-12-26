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

type TimingOption = 'active' | 'lt12h' | '12to72h' | 'gt72h';
type EcgAcuteOption = 'normal' | 'abnormal' | 'unavail';
type EcgStableOption = 'normal' | 'abnormal';
type StageOption = 'initial' | 'ctca_uncertain' | 'func_inconc';

interface DiagnosticRow {
  modality: string;
  role: string;
  roleTone: ClinicalTone;
  setting: string;
  keyPerformance: string;
  caveat: string;
}

const DIAGNOSTIC_MATRIX: DiagnosticRow[] = [
  {
    modality: '64-Slice (or higher) CTCA',
    role: '1st-Line',
    roleTone: 'emerald',
    setting: 'Typical/atypical angina OR non-anginal + ST-T/Q waves (no prior CAD)',
    keyPerformance: 'High NPV to exclude obstructive CAD; direct anatomical view of plaques & stenosis.',
    caveat: 'Heavy calcification, arrhythmia, or high HR can limit interpretability → functional test or HeartFlow FFRCT.',
  },
  {
    modality: 'Stress Echocardiography',
    role: '2nd-Line',
    roleTone: 'sky',
    setting: 'Uncertain CTCA, OR known CAD needing inducible ischaemia test',
    keyPerformance: 'Exercise or dobutamine; detects regional wall-motion abnormality without radiation.',
    caveat: 'Dependent on acoustic windows and operator expertise; submaximal HR lowers sensitivity.',
  },
  {
    modality: 'MPS with SPECT',
    role: '2nd-Line',
    roleTone: 'sky',
    setting: 'Uncertain CTCA, OR known CAD needing perfusion assessment',
    keyPerformance: 'Maps reversible vs fixed myocardial perfusion defects across coronary territories.',
    caveat: 'Involves ionising radiation; balanced multivessel disease may cause false-negative scan.',
  },
  {
    modality: 'Stress CMR (First-Pass Perfusion)',
    role: '2nd-Line',
    roleTone: 'sky',
    setting: 'Uncertain CTCA, OR known CAD (ischaemia ± viability)',
    keyPerformance: 'High spatial resolution; no radiation; assesses scar/LGE and microvascular dysfunction.',
    caveat: 'Less widely available; check MR-conditional devices, severe claustrophobia, or gadolinium eGFR rules.',
  },
  {
    modality: 'HeartFlow FFRCT (MTG32)',
    role: 'Adjunct',
    roleTone: 'amber',
    setting: 'Stable chest pain after CTCA showing 40–90% stenosis / uncertain significance',
    keyPerformance: 'Non-invasive computational FFR from existing CTCA data — avoids extra scan or ICA.',
    caveat: 'Requires good-quality CTCA dataset; not validated for CABG/stents or acute ACS.',
  },
  {
    modality: 'Invasive Coronary Angiography (ICA)',
    role: '3rd-Line',
    roleTone: 'orange',
    setting: 'Inconclusive non-invasive functional imaging OR high-risk CAD needing revascularisation',
    keyPerformance: 'Gold-standard anatomical test enabling immediate FFR/iFR & PCI when indicated.',
    caveat: 'Do NOT use as 1st-line test in stable chest pain. Discuss risks (bleeding, stroke, renal injury) first.',
  },
  {
    modality: 'Resting 12-Lead ECG',
    role: 'Core Screen',
    roleTone: 'ink',
    setting: 'ALL patients with acute or recent-onset suspected cardiac chest pain',
    keyPerformance: 'Mandatory in acute triage (STEMI/NSTEMI/arrhythmia) & detects pathological Q / ST-T changes.',
    caveat: 'A normal resting ECG does NOT exclude ACS or stable CAD; repeat if symptoms recur.',
  },
  {
    modality: 'Exercise ECG (ETT)',
    role: 'Avoid New Dx',
    roleTone: 'red',
    setting: 'Do NOT use to diagnose/exclude stable angina in patients without confirmed CAD',
    keyPerformance: 'Lower sensitivity/specificity than CTCA or stress imaging; superseded in 2016 update.',
    caveat: 'Permitted ONLY to assess myocardial ischaemia in patients with already CONFIRMED CAD.',
  },
];

export function NiceCg95Page() {
  // Tool 1A: Acute Chest Pain & Suspected ACS Triage
  const [timing, setTiming] = useState<TimingOption>('active');
  const [ecgAcute, setEcgAcute] = useState<EcgAcuteOption>('abnormal');
  const [pain15, setPain15] = useState(true);
  const [autonomic, setAutonomic] = useState(false);
  const [unstable, setUnstable] = useState(false);
  const [abrupt, setAbrupt] = useState(false);
  const [spo2, setSpo2] = useState(96);
  const [copdRisk, setCopdRisk] = useState(false);

  const resetAcute = () => {
    setTiming('active');
    setEcgAcute('abnormal');
    setPain15(true);
    setAutonomic(false);
    setUnstable(false);
    setAbrupt(false);
    setSpo2(96);
    setCopdRisk(false);
  };

  const acuteOut = useMemo(() => {
    const hasHighRiskFeatures = pain15 || autonomic || unstable || abrupt;
    const targetLow = copdRisk ? 88 : 94;
    const targetHigh = copdRisk ? 92 : 98;
    const needsO2 = spo2 < targetLow;
    const o2Advice = needsO2
      ? `SpO₂ ${spo2}% is BELOW target (${targetLow}–${targetHigh}%): give supplemental O₂ titrated to ${targetLow}–${targetHigh}% (avoid hyperoxia).`
      : `SpO₂ ${spo2}% is AT/ABOVE ${targetLow}%: do NOT give routine supplemental O₂ (target ${targetLow}–${targetHigh}%).`;

    if (abrupt) {
      const copyText = `NICE CG95 Acute Triage: Abrupt-onset severe chest pain + ${timing} / ECG ${ecgAcute}. EMERGENCY 999 — exclude acute aortic dissection, PE, tension pneumothorax, or ACS. ${o2Advice}`;
      return {
        tone: 'red' as const,
        eyebrow: 'Priority 1 · Emergency 999',
        title: 'Immediate 999 Transfer — Rule Out Catastrophic Mimic & ACS',
        disposition: 'Abrupt tearing/maximal-onset pain mandates urgent ED transfer; consider acute aortic dissection (check bilateral BP, pulses, widened mediastinum) alongside ACS/PE before giving antiplatelets/anticoagulation if dissection is strongly suspected.',
        bundle: 'Monitor vitals/ECG continuously, secure IV access, treat pain with IV opioid + antiemetic as appropriate, and hold aspirin only if aortic dissection is strongly suspected awaiting senior/ED review.',
        o2Advice,
        copyText,
      };
    }

    if (timing === 'active' || ecgAcute === 'abnormal' || unstable) {
      const copyText = `NICE CG95 Acute Triage: ${timing === 'active' ? 'Ongoing pain' : timing} | ECG: ${ecgAcute} | High-risk modifiers: ${[pain15 && '>15 min', autonomic && 'autonomic', unstable && 'unstable/syncope'].filter(Boolean).join(', ') || 'none'}. EMERGENCY 999 — arrange urgent hospital transfer for suspected ACS. Give aspirin 300 mg (unless CI), GTN/IV opioid PRN. ${o2Advice}`;
      return {
        tone: 'red' as const,
        eyebrow: 'Priority 1 · Emergency 999',
        title: 'Immediate 999 Transfer — Suspected Acute Coronary Syndrome',
        disposition: 'Do NOT wait for troponin results in primary care or delay transfer. Perform a 12-lead ECG urgently (do not delay 999 if unavailable).',
        bundle: 'Offer chewed aspirin 300 mg (unless allergic/clear GI bleed CI), GTN for pain relief (do NOT use GTN response to diagnose/exclude ACS), IV opioid + antiemetic for severe ongoing pain, and keep under continuous monitoring.',
        o2Advice,
        copyText,
      };
    }

    if (timing === 'lt12h') {
      const copyText = `NICE CG95 Acute Triage: Resolved pain <12h ago, normal resting 12-lead ECG. Same-day urgent hospital assessment for high-sensitivity troponin (DG40) & ACS rule-out. ${o2Advice}`;
      return {
        tone: 'amber' as const,
        eyebrow: 'Priority 2 · Same-Day Hospital Assessment',
        title: 'Urgent Same-Day ED / Acute Medicine Referral (ACS Rule-Out)',
        disposition: 'Pain-free <12 hours with a normal resting ECG still requires same-day hospital evaluation for serial/single hs-troponin (DG40), clinical risk assessment, and repeat ECG if symptoms recur.',
        bundle: 'Provide aspirin 300 mg if suspected ACS and no contraindications; advise patient not to drive themselves. Note high-risk features present: ' + (hasHighRiskFeatures ? 'YES — lower threshold for 999.' : 'none flagged.'),
        o2Advice,
        copyText,
      };
    }

    if (timing === '12to72h') {
      const copyText = `NICE CG95 Acute Triage: Pain-free, last episode 12–72h ago, normal ECG. Same-day clinical assessment (troponin/specialist input; escalate to ED if any recurrent pain or complications). ${o2Advice}`;
      return {
        tone: 'amber' as const,
        eyebrow: 'Priority 2 · Same-Day Urgent Assessment',
        title: 'Same-Day Clinical Review (12–72 Hours Post-Episode)',
        disposition: 'Assess urgently the same day for suspected recent ACS, complications (e.g., pulmonary oedema, syncope, heart failure), and high-sensitivity troponin testing. Refer to hospital if ACS remains suspected.',
        bundle: 'Do NOT diagnose/exclude ACS based on GTN response or sex/ethnicity. Safety-net strictly for 999 if chest pain recurs or lasts >15 min.',
        o2Advice,
        copyText,
      };
    }

    const copyText = `NICE CG95 Acute Triage: Pain-free >72h, normal resting ECG, no high-risk modifiers. Routine detailed clinical assessment, resting ECG & troponin/RACPC referral if cardiac origin still suspected. ${o2Advice}`;
    return {
      tone: 'emerald' as const,
      eyebrow: 'Routine / Outpatient Evaluation',
      title: 'Detailed Clinical Assessment ± Rapid Access Chest Pain Clinic',
      disposition: 'If pain-free >72 hours with normal ECG and no signs of heart failure, shock, or arrhythmia, complete a thorough clinical assessment in primary care; measure troponin only if recent ACS still suspected, otherwise use Tool 1B (Stable Chest Pain pathway).',
      bundle: 'Ensure blood pressure, lipids, HbA1c, FBC (anaemia), and thyroid function are checked. Safety-net clearly for emergency 999 if new/recurrent pain develops.',
      o2Advice,
      copyText,
    };
  }, [timing, ecgAcute, pain15, autonomic, unstable, abrupt, spo2, copdRisk]);

  // Tool 1B: Stable Chest Pain & Diagnostic Test Selector
  const [knownCad, setKnownCad] = useState(false);
  const [constricting, setConstricting] = useState(true);
  const [exertional, setExertional] = useState(true);
  const [relieved, setRelieved] = useState(true);
  const [ecgStable, setEcgStable] = useState<EcgStableOption>('normal');
  const [stage, setStage] = useState<StageOption>('initial');

  const resetStable = () => {
    setKnownCad(false);
    setConstricting(true);
    setExertional(true);
    setRelieved(true);
    setEcgStable('normal');
    setStage('initial');
  };

  const stableOut = useMemo(() => {
    const score = (constricting ? 1 : 0) + (exertional ? 1 : 0) + (relieved ? 1 : 0);
    const label = score === 3 ? 'Typical Angina (3/3)' : score === 2 ? 'Atypical Angina (2/3)' : `Non-Anginal (${score}/3)`;

    if (knownCad) {
      const test =
        stage === 'initial'
          ? 'Non-invasive Functional Imaging (Stress Echo / MPS-SPECT / Stress CMR) OR Exercise ECG'
          : stage === 'func_inconc'
          ? 'Invasive Coronary Angiography (ICA)'
          : 'Non-invasive Functional Imaging (if prior anatomy uncertain)';
      const copyText = `NICE CG95 Stable Pathway (Confirmed CAD · ${label}): ${test}. Note: Exercise ECG is permitted ONLY because CAD is already confirmed.`;
      return {
        tone: 'sky' as const,
        score,
        label,
        eyebrow: 'Confirmed CAD Pathway',
        title: test,
        detail:
          'When CAD is already confirmed and chest pain is not clearly non-anginal, offer non-invasive functional imaging to assess inducible ischaemia (Exercise ECG may be used as an alternative ONLY in confirmed CAD).',
        note: 'Exclude unstable angina first. Optimise secondary prevention (statin, antiplatelet, ACEi/BB, GTN) alongside CG126.',
        copyText,
      };
    }

    if (score <= 1 && ecgStable === 'normal' && stage === 'initial') {
      const copyText = `NICE CG95 Stable Pathway (${label}, Normal ECG): Do NOT investigate routinely for CAD. Consider non-cardiac causes (GI, MSK, respiratory, anxiety).`;
      return {
        tone: 'emerald' as const,
        score,
        label,
        eyebrow: 'No Routine CAD Testing',
        title: 'Do NOT Offer Routine Diagnostic Testing for CAD',
        detail:
          'Non-anginal chest pain (0–1/3 features) with a normal resting 12-lead ECG makes stable angina unlikely. Explore non-cardiac causes unless clinical judgement strongly raises suspicion (e.g., high baseline risk).',
        note: 'Do NOT use calcium-score-only CT or exercise ECG to rule out CAD. Safety-net for 999 if acute/exertional symptoms develop.',
        copyText,
      };
    }

    if (stage === 'initial') {
      const copyText = `NICE CG95 Stable Pathway (${label}, ECG ${ecgStable === 'abnormal' ? 'ST-T/Q changes' : 'normal'}): 1st-Line = 64-slice (or higher) CTCA. Do NOT use pre-test prob table, Ca-score-only, or exercise ECG.`;
      return {
        tone: 'emerald' as const,
        score,
        label,
        eyebrow: '1st-Line Diagnostic Test (2016 CG95)',
        title: '64-Slice (or Higher) CT Coronary Angiography (CTCA)',
        detail:
          score <= 1
            ? 'Because resting ECG shows ST-T or Q-wave changes suggestive of ischaemia/prior MI, offer 64-slice CTCA even with non-anginal symptom score.'
            : 'All patients with typical or atypical angina and no confirmed CAD proceed directly to 64-slice CTCA (2016 update abolished the pre-test probability table and calcium-score-only pathway).',
        note: 'Provide interim GTN + aspirin 75 mg once daily only while awaiting testing if suspected angina and no contraindications (CG126).',
        copyText,
      };
    }

    if (stage === 'ctca_uncertain') {
      const copyText = `NICE CG95 Stable Pathway (${label}): CTCA uncertain / non-diagnostic / 40–90% stenosis → Offer HeartFlow FFRCT (MTG32) OR non-invasive functional imaging (Stress Echo, MPS-SPECT, or Stress CMR).`;
      return {
        tone: 'amber' as const,
        score,
        label,
        eyebrow: '2nd-Line Functional Escalation',
        title: 'Non-Invasive Functional Imaging OR HeartFlow FFRCT (MTG32)',
        detail:
          'When CTCA shows coronary artery disease of uncertain functional significance (typically 40–90% stenosis) or is non-diagnostic, perform HeartFlow FFRCT on the existing CTCA dataset (if suitable) or order stress echo, MPS-SPECT, or stress CMR.',
        note: 'Choose functional modality based on local availability, acoustic windows, radiation profile, and LV/viability needs.',
        copyText,
      };
    }

    const copyText = `NICE CG95 Stable Pathway (${label}): Inconclusive non-invasive functional imaging → Offer Invasive Coronary Angiography (ICA) as 3rd-line test.`;
    return {
      tone: 'orange' as const,
      score,
      label,
      eyebrow: '3rd-Line Invasive Escalation',
      title: 'Invasive Coronary Angiography (ICA)',
      detail:
        'Offer ICA as 3rd-line testing only if results of non-invasive functional imaging are inconclusive, OR directly discuss ICA when severe high-risk CAD requiring revascularisation is identified.',
      note: 'Counsel on procedural risks (access bleeding, arrhythmia, stroke, renal injury) and revascularisation goals before consent.',
      copyText,
    };
  }, [knownCad, constricting, exertional, relieved, ecgStable, stage]);

  return (
    <div className="space-y-5">
      {/* Hero / Overview */}
      <TopicOverview
        id="overview"
        sourceLine="NICE CG95 (Published Mar 2010 · Updated Nov 2016) · Linked DG40, NG185, CG126 & MTG32"
        title="Recent-Onset Chest Pain of Suspected Cardiac Origin"
        audienceTag="Primary Care · ED · Cardiology"
        tableHeading="Core Rule"
        parameters={[
          { label: 'Emergency 999', value: 'Active / <12h', sublabel: 'Abnorm ECG or high-risk', tone: 'red' },
          { label: 'Suspected ACS', value: 'Aspirin 300 mg', sublabel: 'Chewed + 12-lead ECG', tone: 'ink' },
          { label: 'O₂ Target', value: '94–98%', sublabel: '88–92% if COPD risk', tone: 'sky' },
          { label: 'Stable 1st-Line', value: '64-Slice CTCA', sublabel: 'All typ / atyp / ECG Δ', tone: 'emerald' },
        ]}
        bottomLine={[
          {
            tag: '2016 Δ',
            tone: 'amber',
            content: (
              <>
                <strong>Pre-test probability table &amp; calcium-score-only pathway abolished.</strong> Offer <strong>64-slice (or higher) CTCA</strong> 1st-line for typical/atypical angina or non-anginal pain with ST-T/Q-wave ECG changes.
              </>
            ),
          },
          {
            tag: 'NO GTN DX',
            tone: 'red',
            content: (
              <>
                <strong>Do NOT use GTN response</strong> to diagnose or exclude ACS or stable angina. Do <strong>NOT</strong> assess ACS differently by sex or ethnic group.
              </>
            ),
          },
          {
            tag: 'OXYGEN',
            tone: 'sky',
            content: (
              <>
                <strong>No routine supplemental O₂</strong> if SpO₂ ≥94%. Target <strong>94–98%</strong> (or <strong>88–92%</strong> in COPD/hypercapnic risk) to avoid hyperoxic vasoconstriction.
              </>
            ),
          },
          {
            tag: 'ETT RULE',
            tone: 'emerald',
            content: (
              <>
                <strong>Do NOT use exercise ECG</strong> to diagnose or exclude stable angina in patients without confirmed CAD (permitted <em>only</em> in already-confirmed CAD).
              </>
            ),
          },
        ]}
      />

      {/* Section 2: Spectrum & Typicality Classification */}
      <SectionCard
        id="triage-typicality"
        tag="Fig 1"
        title="Acute Timing Windows & Anginal Typicality Spectrum"
        subtitle="(CG95 §1.2–1.3)"
      >
        <div className="space-y-4">
          <SpectrumBar
            label="Acute Pain Timing"
            sublabel="Last episode → action"
            mobileBadge="Active = 999"
            mobileBadgeTone="red"
            segments={[
              { label: 'Active / Abnorm ECG → 999', widthPct: 32, tone: 'red', title: 'Immediate 999 transfer' },
              { label: '<12h (Norm ECG) → Same-Day Hosp', widthPct: 24, tone: 'orange', title: 'Urgent hospital assessment' },
              { label: '12–72h → Same-Day Review', widthPct: 22, tone: 'amber', title: 'Same-day clinical assessment' },
              { label: '>72h → Routine / RACPC', widthPct: 22, tone: 'emerald', title: 'Routine clinical & stable workup' },
            ]}
            ticks={[
              { label: '0h (Now)', align: 'left', tone: 'red', bold: true },
              { label: '12h', leftPct: 32 },
              { label: '72h', leftPct: 56 },
              { label: '>72h pain-free', align: 'right', tone: 'emerald', bold: true },
            ]}
          />

          <SpectrumBar
            label="Stable Symptom Score"
            sublabel="3 anginal features"
            mobileBadge="≥2/3 = CTCA"
            mobileBadgeTone="emerald"
            segments={[
              { label: '0–1/3 Non-Anginal (Norm ECG = No Test)', widthPct: 36, tone: 'slate', title: 'No routine CAD test unless ECG abnormal' },
              { label: '2/3 Atypical → 64-Slice CTCA', widthPct: 32, tone: 'sky', title: 'Offer 64-slice CTCA' },
              { label: '3/3 Typical → 64-Slice CTCA', widthPct: 32, tone: 'emerald', title: 'Offer 64-slice CTCA' },
            ]}
            ticks={[
              { label: '0/3', align: 'left' },
              { label: '1/3 (+ECG Δ → CTCA)', leftPct: 36, tone: 'amber', bold: true },
              { label: '2/3', leftPct: 68 },
              { label: '3/3', align: 'right', tone: 'emerald', bold: true },
            ]}
          />

          <div className="grid sm:grid-cols-3 gap-2.5 text-[11px] pt-1">
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
              <div className="font-mono text-[10px] font-bold uppercase text-ink-900 dark:text-sky-300">Feature 1 · Character</div>
              <p className="text-slate-700 dark:text-slate-300 mt-1 leading-snug">
                Constricting discomfort in the front of the chest, or in the neck, shoulders, jaw, or arms.
              </p>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
              <div className="font-mono text-[10px] font-bold uppercase text-ink-900 dark:text-sky-300">Feature 2 · Provocation</div>
              <p className="text-slate-700 dark:text-slate-300 mt-1 leading-snug">
                Precipitated by physical exertion (or emotional stress / cold weather).
              </p>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
              <div className="font-mono text-[10px] font-bold uppercase text-ink-900 dark:text-sky-300">Feature 3 · Relief</div>
              <p className="text-slate-700 dark:text-slate-300 mt-1 leading-snug">
                Relieved by rest or GTN within about <strong>5 minutes</strong>.
              </p>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Section 3: Interactive Tools */}
      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-4">
        <ToolCard
          tag="Tool 1A"
          tagTone="red"
          title="Acute Chest Pain & Suspected ACS Triage"
          subtitle="(§1.2)"
          onReset={resetAcute}
          output={
            <ToolOutputBox
              tone={acuteOut.tone}
              eyebrow={acuteOut.eyebrow}
              title={acuteOut.title}
              copyText={acuteOut.copyText}
            >
              <p>{acuteOut.disposition}</p>
              <p className="font-medium text-slate-900 dark:text-white">{acuteOut.bundle}</p>
              <p className="font-mono text-[10.5px] pt-1 border-t border-slate-300/60 dark:border-slate-700/70">
                {acuteOut.o2Advice}
              </p>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="Pain Timing Since Last Episode"
            cols={4}
            activeTone="red"
            value={timing}
            onChange={setTiming}
            options={[
              { value: 'active', label: 'Active Now' },
              { value: 'lt12h', label: '<12h Ago' },
              { value: '12to72h', label: '12–72h' },
              { value: 'gt72h', label: '>72h Ago' },
            ]}
          />
          <SegmentedControl
            label="Resting 12-Lead ECG"
            cols={3}
            value={ecgAcute}
            onChange={setEcgAcute}
            options={[
              { value: 'normal', label: 'Normal', sublabel: 'No acute Δ' },
              { value: 'abnormal', label: 'Abnormal', sublabel: 'ST / T / Q / LBBB' },
              { value: 'unavail', label: 'Unavailable', sublabel: 'Do not delay 999' },
            ]}
          />
          <div className="grid grid-cols-2 gap-1.5">
            <FlagToggle
              label="Pain >15 min"
              sublabel="Prolonged ACS risk"
              active={pain15}
              tone="amber"
              onToggle={() => setPain15((v) => !v)}
            />
            <FlagToggle
              label="Autonomic Sx"
              sublabel="Sweat / nausea / pallor"
              active={autonomic}
              tone="amber"
              onToggle={() => setAutonomic((v) => !v)}
            />
            <FlagToggle
              label="Unstable / Shock"
              sublabel="Syncope, HF, ↓BP"
              active={unstable}
              tone="red"
              onToggle={() => setUnstable((v) => !v)}
            />
            <FlagToggle
              label="Abrupt Maximal"
              sublabel="Dissection / PE mimic"
              active={abrupt}
              tone="red"
              onToggle={() => setAbrupt((v) => !v)}
            />
          </div>
          <RangeStepper
            label="Oxygen Saturation (SpO₂)"
            hint={copdRisk ? 'COPD target 88–92%' : 'Standard target 94–98%'}
            value={spo2}
            displayValue={`${spo2}%`}
            min={82}
            max={100}
            onChange={setSpo2}
            marks={['82%', '88%', '94%', '98%', '100%']}
          />
          <FlagToggle
            label="COPD / Chronic Hypercapnic Risk"
            sublabel="Adjusts O₂ target to 88–92% (avoid hypercapnia)"
            active={copdRisk}
            tone="sky"
            onToggle={() => setCopdRisk((v) => !v)}
          />
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          title="Stable Chest Pain & Diagnostic Test Selector"
          subtitle="(§1.3 · 2016 Δ)"
          onReset={resetStable}
          output={
            <ToolOutputBox
              tone={stableOut.tone}
              eyebrow={`${stableOut.eyebrow} · ${stableOut.label}`}
              title={stableOut.title}
              copyText={stableOut.copyText}
            >
              <p>{stableOut.detail}</p>
              <p className="text-[10.5px] opacity-85 pt-1 border-t border-slate-300/60 dark:border-slate-700/70">
                {stableOut.note}
              </p>
            </ToolOutputBox>
          }
        >
          <FlagToggle
            label="Already Confirmed CAD"
            sublabel="Prior MI, PCI, CABG, or angiographic stenosis"
            active={knownCad}
            tone="sky"
            onToggle={() => setKnownCad((v) => !v)}
          />
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            <YesNoRow
              label="1. Constricting chest / neck / jaw / arm discomfort"
              value={constricting}
              onToggle={() => setConstricting((v) => !v)}
            />
            <YesNoRow
              label="2. Precipitated by physical exertion"
              value={exertional}
              onToggle={() => setExertional((v) => !v)}
            />
            <YesNoRow
              label="3. Relieved by rest or GTN within ~5 min"
              value={relieved}
              onToggle={() => setRelieved((v) => !v)}
            />
          </div>
          <SegmentedControl
            label="Resting 12-Lead ECG"
            cols={2}
            value={ecgStable}
            onChange={setEcgStable}
            options={[
              { value: 'normal', label: 'Normal ECG', sublabel: 'No ST-T / Q-wave Δ' },
              { value: 'abnormal', label: 'ST-T or Q Waves', sublabel: 'Suggests ischaemia/MI' },
            ]}
          />
          <SegmentedControl
            label="Diagnostic Stage"
            cols={3}
            activeTone="emerald"
            value={stage}
            onChange={setStage}
            options={[
              { value: 'initial', label: 'Initial Test' },
              { value: 'ctca_uncertain', label: 'CTCA Uncertain' },
              { value: 'func_inconc', label: 'Func Inconc.' },
            ]}
          />
        </ToolCard>
      </section>

      {/* Section 4: Algorithm Flowchart */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="Stepwise Chest Pain Diagnostic & Escalation Flowchart"
        subtitle="(CG95 2016 · DG40 · MTG32)"
        rootEyebrow="Entry · New / Recent-Onset Chest Pain"
        rootTitle="Take focused history (character, onset, duration, risk) + urgent 12-lead ECG + vitals & SpO₂"
        urgentCallout={
          <>
            <strong>Abrupt tearing / syncope / shock?</strong> Call <strong>999</strong> immediately — rule out aortic dissection, PE, tension pneumothorax &amp; ACS.
          </>
        }
        tabs={[
          { id: 'all', label: 'All Paths' },
          { id: 'acute', label: 'Acute / ACS' },
          { id: 'ctca', label: '1st-Line CTCA' },
          { id: 'escalate', label: '2nd / 3rd-Line' },
        ]}
        branches={[
          {
            id: 'acute',
            stepTag: 'Path A · Acute',
            title: 'Suspected ACS / Unstable',
            subtitle: 'Active pain, abnormal ECG, or <72h',
            tone: 'red',
            body: (
              <>
                <p>• Active pain / abnormal ECG / haemodynamic instability → <strong>Immediate 999</strong>.</p>
                <p>• Pain-free <strong>&lt;12h</strong> (normal ECG) → same-day hospital ACS rule-out + hs-troponin (DG40).</p>
                <p>• Aspirin 300 mg chewed, GTN PRN, IV opioid + antiemetic if severe, titrated O₂ if hypoxic.</p>
              </>
            ),
            footer: 'Do NOT wait for troponin in primary care.',
          },
          {
            id: 'ctca',
            stepTag: 'Path B · Stable 1st-Line',
            title: '64-Slice CTCA',
            subtitle: 'No confirmed CAD · RACPC',
            tone: 'emerald',
            body: (
              <>
                <p>• <strong>Typical (3/3)</strong> or <strong>atypical (2/3)</strong> angina → direct 64-slice CTCA.</p>
                <p>• <strong>Non-anginal (0–1/3) + ST-T or Q waves</strong> → offer 64-slice CTCA.</p>
                <p>• Non-anginal + normal ECG → explore non-cardiac causes (no routine CAD test).</p>
              </>
            ),
            footer: '2016 Δ: Ca-score-only & ETT removed for new dx.',
          },
          {
            id: 'escalate',
            stepTag: 'Path C · 2nd / 3rd-Line',
            title: 'Functional → HeartFlow → ICA',
            subtitle: 'Uncertain CTCA or confirmed CAD',
            tone: 'sky',
            body: (
              <>
                <p>• <strong>CTCA uncertain (40–90% stenosis):</strong> HeartFlow FFRCT (MTG32) OR stress echo / MPS-SPECT / stress CMR.</p>
                <p>• <strong>Confirmed CAD:</strong> functional imaging (or ETT) for new angina symptoms.</p>
                <p>• <strong>Inconclusive functional test:</strong> 3rd-line <strong>ICA</strong>.</p>
              </>
            ),
            footer: 'Discuss revascularisation risks before ICA.',
          },
        ]}
        footnote="Note: Resting ECG is mandatory but a normal tracing never excludes ACS or stable CAD. Treat interim suspected stable angina per NICE CG126 while awaiting imaging."
      />

      {/* Section 5: Diagnostics Matrix (Mobile flattened cards + Desktop table) */}
      <SectionCard
        id="diagnostics"
        tag="Fig 3"
        title="Cardiac Diagnostic Test & Modality Matrix"
        subtitle="(8 modalities · CG95 & MTG32)"
      >
        {/* Mobile Flattened Cards */}
        <div className="md:hidden print:hidden space-y-2.5">
          {DIAGNOSTIC_MATRIX.map((row) => (
            <div
              key={row.modality}
              className="p-3 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 space-y-1.5 text-[11px] num"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="font-bold text-xs text-slate-900 dark:text-white leading-snug">
                  {row.modality}
                </div>
                <EvidencePill label={row.role} tone={row.roleTone} />
              </div>
              <div className="text-slate-700 dark:text-slate-300 leading-snug">
                <span className="font-semibold text-slate-900 dark:text-white">Indication: </span>
                {row.setting}
              </div>
              <div className="text-slate-700 dark:text-slate-300 leading-snug">
                <span className="font-semibold text-slate-900 dark:text-white">Strength: </span>
                {row.keyPerformance}
              </div>
              <div className="text-[10.5px] text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-200/80 dark:border-slate-700/70">
                <span className="font-semibold">Caveat: </span>
                {row.caveat}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse num">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="py-2 px-3 font-semibold">Modality</th>
                <th className="py-2 px-3 font-semibold">CG95 Role</th>
                <th className="py-2 px-3 font-semibold">Primary Indication</th>
                <th className="py-2 px-3 font-semibold">Key Strengths</th>
                <th className="py-2 px-3 font-semibold">Key Caveats / Limits</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-[11px]">
              {DIAGNOSTIC_MATRIX.map((row) => (
                <tr key={row.modality} className="bg-white dark:bg-slate-900 align-top">
                  <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                    {row.modality}
                  </td>
                  <td className="py-2.5 px-3">
                    <EvidencePill label={row.role} tone={row.roleTone} />
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{row.setting}</td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{row.keyPerformance}</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{row.caveat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Section 6: Immediate ACS Bundle & DG40 HS-Troponin */}
      <SectionCard
        id="troponin-acs"
        tag="Fig 4"
        tagTone="sky"
        title="Immediate ACS Bundle & High-Sensitivity Troponin (DG40)"
        subtitle="(Hospital & Primary Care Handoff)"
      >
        <div className="grid md:grid-cols-2 gap-3 text-[11px] num">
          <div className="p-3.5 rounded-xs border border-red-200 dark:border-red-900 bg-red-50/40 dark:bg-red-950/25 space-y-2">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-red-700 dark:text-red-400">
              Fig 4A · Immediate Acute ACS Bundle
            </div>
            <ul className="space-y-1.5 text-slate-700 dark:text-slate-300 leading-snug">
              <li>• <strong>Pain Relief:</strong> Offer sublingual/buccal GTN + titrated IV opioid (e.g., morphine) with antiemetic as soon as possible.</li>
              <li>• <strong>Antiplatelet:</strong> Single loading dose of <strong>aspirin 300 mg</strong> chewed (unless clear allergy or active GI bleed).</li>
              <li>• <strong>Targeted O₂:</strong> Only if SpO₂ &lt;94% (target <strong>94–98%</strong>; COPD/hypercapnic risk <strong>88–92%</strong>).</li>
              <li>• <strong>Monitoring &amp; ECG:</strong> Continuous pulse oximetry, BP, HR &amp; rhythm; urgent 12-lead ECG (repeat if pain changes).</li>
            </ul>
          </div>

          <div className="p-3.5 rounded-xs border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/25 space-y-2">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
              Fig 4B · High-Sensitivity Troponin (NICE DG40)
            </div>
            <ul className="space-y-1.5 text-slate-700 dark:text-slate-300 leading-snug">
              <li>• <strong>Single Rule-Out:</strong> HS-troponin below Limit of Detection (LoD) at presentation if pain onset was <strong>≥3 hours</strong> ago (assay-specific).</li>
              <li>• <strong>Early Serial Protocol:</strong> 0h + 1–3h delta hs-troponin (e.g., 0/1h or 0/2h/3h validated algorithm) to rule in/out NSTEMI.</li>
              <li>• <strong>Standard Troponin:</strong> Repeat at <strong>10–12 hours</strong> after symptom onset if using non-HS assay.</li>
              <li>• <strong>Non-ACS Elevations:</strong> Interpret alongside clinical picture — rises occur in PE, sepsis, HF, myocarditis, CKD, tachyarrhythmia &amp; stroke.</li>
            </ul>
          </div>
        </div>
      </SectionCard>

      {/* Section 7: Differentials & Life-Threatening Mimics */}
      <SectionCard
        id="differentials"
        tag="Fig 5"
        tagTone="amber"
        title="ACS, Life-Threatening Mimics & Interim Stable Care"
        subtitle="(Linked NG185 · CG126)"
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'acs',
              badge: 'NG185',
              title: 'Acute Coronary Syndrome',
              subtitle: 'STEMI / NSTEMI / UA',
              tone: 'red',
              items: [
                'Central crushing/constricting pain >15 min ± diaphoresis, nausea, dyspnoea, syncope.',
                'ECG: ST elevation/LBBB → emergency PPCI pathway; ST depression/T-wave inversion → NSTEMI protocol.',
                'Avoid attributing atypical symptoms in women, older adults, or diabetes to benign causes.',
              ],
            },
            {
              id: 'mimics',
              badge: 'Critical',
              title: 'Life-Threatening Mimics',
              subtitle: 'Do not miss',
              tone: 'amber',
              items: [
                <><strong>Aortic Dissection:</strong> Abrupt tearing back/chest pain, pulse/BP deficit, widened mediastinum.</>,
                <><strong>Pulmonary Embolism:</strong> Pleuritic pain, tachycardia, hypoxia, Wells score, D-dimer/CTPA.</>,
                <><strong>Tension Pneumothorax / Boerhaave:</strong> Unilateral absent breath sounds / post-emesis mediastinal air.</>,
                <><strong>Pericarditis / Tamponade:</strong> Positional pain relieved leaning forward, saddle ST↑, PR↓.</>,
              ],
            },
            {
              id: 'interim',
              badge: 'CG126',
              title: 'Interim Stable Angina Care',
              subtitle: 'Awaiting CTCA / RACPC',
              tone: 'emerald',
              items: [
                'Offer short-acting GTN spray/tablets for symptom relief + instruction on repeat dose at 5 min (call 999 if persists).',
                'Consider daily aspirin 75 mg once daily unless contraindicated while awaiting confirmation.',
                'Address smoking, BP, lipids, glycaemia & explain testing timeline clearly.',
              ],
            },
          ]}
        />
      </SectionCard>

      {/* Section 8: Baseline Workup & Clinical Pearls */}
      <SectionCard
        id="workup-info"
        tag="Table 1"
        title="Baseline Investigations & Key Editorial Pearls"
        subtitle="(CG95 §1.2–1.3)"
      >
        <CollapsiblePearls
          defaultOpenFirst
          items={[
            {
              title: 'Why the 2016 CG95 Update Abolished Pre-Test Probability Tables',
              badge: '2016 Δ',
              tone: 'amber',
              content:
                'Prior Diamond-Forrester tables overestimated obstructive CAD in contemporary primary care populations. CG95 (2016) replaced them with symptom typicality + resting ECG gating directly into 64-slice CTCA — cutting unnecessary invasive angiograms and removing the calcium-score-only pathway.',
            },
            {
              title: 'Essential Primary Care Baseline Labs (Non-Acute / RACPC)',
              badge: 'Workup',
              tone: 'sky',
              content:
                'Check resting 12-lead ECG, BP, FBC (exclude anaemia), fasting/non-fasting lipid profile, HbA1c, U&Es/eGFR (contrast safety for CTCA), and thyroid function (TFTs). Order chest X-ray only when respiratory/aortic/alternative pathology is suspected.',
            },
            {
              title: 'Equity, Sex & Ethnicity in Chest Pain Assessment',
              badge: 'Safety',
              tone: 'red',
              content:
                'Do NOT use different diagnostic criteria or lower escalation thresholds for women, South Asian, Black, or older patients. Women and people with diabetes may present with dyspnoea, fatigue, nausea, epigastric discomfort, or jaw/back pain alongside chest symptoms.',
            },
            {
              title: 'Patient Information & 999 Safety-Netting Script',
              badge: 'Counselling',
              tone: 'emerald',
              content:
                'Give clear written advice: if chest pain returns, spreads to jaw/arm/back, comes with sweating/breathlessness/light-headedness, or does not settle after 2 doses of GTN 5 minutes apart, call 999 immediately — do NOT drive yourself to hospital.',
            },
          ]}
        />
      </SectionCard>

      {/* Section 9: Referral Triage */}
      <ReferralTriage
        title="Escalation, Same-Day Assessment & RACPC Referral Triage"
        columns={[
          {
            priorityLabel: 'Priority 1 · 999',
            title: 'Immediate Emergency Ambulance',
            tone: 'red',
            items: [
              'Active/ongoing chest pain suspected of ACS.',
              'Abnormal resting 12-lead ECG (ST elevation, depression, new LBBB, malignant arrhythmia).',
              'Syncope, pulmonary oedema, hypotension, shock, or hypoxia.',
              'Abrupt maximal/tearing pain (suspected aortic dissection) or acute PE/pneumothorax.',
            ],
          },
          {
            priorityLabel: 'Priority 2 · Same-Day',
            title: 'Urgent Hospital / ED Assessment',
            tone: 'amber',
            items: [
              'Pain-free <12 hours ago with a normal resting ECG (needs hs-troponin & ACS rule-out).',
              'Pain-free 12–72 hours ago with suspected recent ACS or high-risk features.',
              'Rapidly escalating (crescendo) angina frequency or pain at minimal exertion/rest.',
            ],
          },
          {
            priorityLabel: 'Routine · RACPC',
            title: 'Outpatient Chest Pain Pathway',
            tone: 'slate',
            items: [
              'Stable typical or atypical angina → Rapid Access Chest Pain Clinic (target ~2 weeks) for 64-slice CTCA.',
              'Non-anginal pain with abnormal ST-T / Q-wave ECG changes → CTCA referral.',
              'Non-anginal pain with normal ECG → primary care non-cardiac workup & CV prevention.',
            ],
          },
        ]}
        sourceNote="Source: NICE CG95 (Mar 2010, updated Nov 2016) · DG40 · NG185 · CG126 · MTG32 (HeartFlow FFRCT)."
      />
    </div>
  );
}
