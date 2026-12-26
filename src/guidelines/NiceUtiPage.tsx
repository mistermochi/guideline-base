import { useMemo, useState } from 'react';
import {
  AlgorithmFlowchart,
  CollapsiblePearls,
  EvidencePill,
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
  FlagToggle,
} from '../components/clinical';

interface UtiDrug {
  name: string;
  examples: string;
  tag: '1st-Line' | '2nd-Line / IV' | 'Prophylaxis';
  role: string;
  target: string;
  note: string;
}

const DRUG_DATA: UtiDrug[] = [
  {
    name: 'Nitrofurantoin',
    examples: '100 mg MR BD (or 50 mg QID)',
    tag: '1st-Line',
    role: 'Lower UTI (3d W / 7d M&Preg)',
    target: 'eGFR ≥45 · Avoid at Term',
    note: 'Never use for pyelonephritis. Contraindicated if eGFR <30; 30–44 short course only if resistant. Monitor LFT/lungs if long-term.',
  },
  {
    name: 'Trimethoprim',
    examples: '200 mg PO BD',
    tag: '1st-Line',
    role: 'Lower UTI (Low Resistance)',
    target: 'Avoid 1st Trim · Adj eGFR <30',
    note: 'Folate antagonist — avoid in 1st trimester pregnancy. Watch hyperkalaemia (esp. with ACEi/ARB/spironolactone) & raised Cr.',
  },
  {
    name: 'Pivmecillinam',
    examples: '400 mg stat, then 200 mg TDS (3d)',
    tag: '2nd-Line / IV',
    role: '2nd-Line Lower UTI',
    target: 'Penicillin · Safe eGFR ≥10',
    note: 'Extended-spectrum penicillin with low E. coli resistance. Take with plenty of water while upright (oesophageal ulceration risk).',
  },
  {
    name: 'Fosfomycin',
    examples: '3 g Single-Dose Sachet',
    tag: '2nd-Line / IV',
    role: '2nd-Line Lower (Women)',
    target: 'Avoid if eGFR <10',
    note: 'Convenient single-dose option for uncomplicated lower UTI in non-pregnant women; take on empty stomach before bedtime.',
  },
  {
    name: 'Cefalexin',
    examples: '500 mg BD–TDS (7–10d Pyelo / 7d Preg)',
    tag: '1st-Line',
    role: '1st-Line Pyelo & Preg',
    target: 'Safe in Pregnancy · Adj eGFR',
    note: 'Preferred 1st-line oral agent for acute pyelonephritis in pregnancy and non-pregnant adults. Adjust interval if eGFR <30.',
  },
  {
    name: 'Co-amoxiclav',
    examples: '500/125 mg PO TDS (7–10d)',
    tag: '1st-Line',
    role: '1st-Line Pyelo / 2nd Cath',
    target: 'Penicillin · Only if Susceptible',
    note: 'Broad-spectrum; higher C. difficile risk. Check culture sensitivities and avoid in penicillin allergy or cholestatic jaundice history.',
  },
  {
    name: 'Ciprofloxacin',
    examples: '500 mg PO BD (7d Pyelo)',
    tag: '2nd-Line / IV',
    role: '2nd-Line / MHRA Restricted',
    target: 'Avoid in Pregnancy · Last Resort',
    note: '2024 MHRA Restriction: ONLY when no other recommended antibiotic is appropriate (tendonitis, neuropathy, CNS/psychiatric risk).',
  },
  {
    name: 'IV Cefuroxime / Ceftriaxone / Gentamicin',
    examples: 'Per Local Hospital Sepsis Formulary',
    tag: '2nd-Line / IV',
    role: 'Severe Pyelo / Urosepsis',
    target: 'Check Renal / Gent Levels',
    note: 'First-line IV options for patients unable to take oral therapy or with sepsis. Review IV-to-oral switch at 48 hours.',
  },
  {
    name: 'Methenamine Hippurate',
    examples: '1 g PO BD',
    tag: 'Prophylaxis',
    role: "Recurrent UTI (NG112 '24 Δ)",
    target: 'eGFR ≥10 · No Cath / Upper',
    note: 'Non-antibiotic urinary antiseptic (ALTAR trial). Alternative to daily low-dose Abx in recurrent uncomplicated UTI; review at 6m.',
  },
  {
    name: 'Vaginal Oestrogen',
    examples: 'Estradiol / Estriol Topical Cream / Pessary',
    tag: 'Prophylaxis',
    role: '1st-Line Post-Menop rUTI',
    target: 'Peri / Post-Menopausal',
    note: 'Restores vaginal lactobacilli & pH with minimal systemic absorption. Review at 12m. Do NOT prescribe oral HRT solely for rUTI.',
  },
];

const DRUG_TAG_TONE = (tag: UtiDrug['tag']) =>
  tag === '1st-Line' ? 'emerald' : tag === 'Prophylaxis' ? 'amber' : 'sky';

export function NiceUtiPage() {
  // Tool 1A: Adult UTI Prescribing & Renal-Safe Selector
  const [syndrome, setSyndrome] = useState<'lower' | 'pyelo' | 'cath'>('lower');
  const [group, setGroup] = useState<'woman' | 'preg' | 'man'>('woman');
  const [egfr, setEgfr] = useState(75);
  const [penAllergy, setPenAllergy] = useState(false);
  const [atTerm, setAtTerm] = useState(false);
  const [firstTrim, setFirstTrim] = useState(false);
  const [unwell, setUnwell] = useState(false);

  const handleGroupChange = (val: 'woman' | 'preg' | 'man') => {
    setGroup(val);
    if (val !== 'preg') {
      setAtTerm(false);
      setFirstTrim(false);
    }
  };

  const toggleMod = (key: 'penAllergy' | 'unwell' | 'firstTrim' | 'atTerm') => {
    if (key === 'penAllergy') setPenAllergy((v) => !v);
    if (key === 'unwell') setUnwell((v) => !v);
    if (key === 'firstTrim') {
      if (group !== 'preg') setGroup('preg');
      setFirstTrim((v) => {
        if (!v) setAtTerm(false);
        return !v;
      });
    }
    if (key === 'atTerm') {
      if (group !== 'preg') setGroup('preg');
      setAtTerm((v) => {
        if (!v) setFirstTrim(false);
        return !v;
      });
    }
  };

  const adultResult = useMemo(() => {
    const isPreg = group === 'preg';
    const isMan = group === 'man';
    const nitroOk = egfr >= 45 && !(isPreg && atTerm);
    let badge = 'NG109 Lower UTI';
    let tone: 'emerald' | 'sky' | 'amber' | 'red' = 'emerald';
    let firstLine = '';
    let secondLine = '';
    const alerts: string[] = [];

    if (unwell) {
      badge = 'URGENT ADMIT / IV';
      tone = 'red';
      firstLine = 'Admit Hospital: IV Cefuroxime / Ceftriaxone / Co-amox / Gentamicin';
      secondLine = 'Check NEWS2, Sepsis 6, blood cultures, MSU/CSU & urgent renal US for obstruction.';
      if (penAllergy)
        alerts.push('Penicillin allergy: avoid Co-amoxiclav; use Gentamicin or Aztreonam/local non-β-lactam IV protocol.');
      if (syndrome === 'cath')
        alerts.push('Catheter >7d: remove/change catheter without delaying IV antibiotics.');
    } else if (syndrome === 'pyelo') {
      badge = 'NG111 Pyelonephritis';
      tone = 'sky';
      if (isPreg) {
        firstLine = penAllergy
          ? 'Discuss Microbiology / Admit IV (avoid Co-amox/FQ)'
          : 'Cefalexin 500 mg BD–TDS × 7–10d (1st-line)';
        secondLine = 'Low threshold to admit pregnant women with pyelonephritis; IV Cefuroxime if unwell.';
      } else {
        firstLine = penAllergy
          ? 'Trimethoprim 200 mg BD × 14d (if susceptible) or Ciprofloxacin 500 mg BD × 7d (MHRA restricted)'
          : 'Cefalexin 500 mg BD–TDS × 7–10d OR Co-amoxiclav 500/125 mg TDS × 7–10d';
        secondLine = 'Send mandatory MSU before Rx; review at 48h & tailor to sensitivities.';
      }
      alerts.push('Never use Nitrofurantoin for pyelonephritis (poor renal tissue penetration).');
      if (egfr < 45)
        alerts.push('Check BNF renal dose adjustments for Cefalexin / Co-amoxiclav / Trimethoprim.');
    } else if (syndrome === 'cath') {
      badge = 'NG113 Catheter UTI';
      tone = 'amber';
      if (nitroOk) {
        firstLine = 'Nitrofurantoin 100 mg MR BD × 7d OR Trimethoprim 200 mg BD × 7d (if no upper UTI)';
      } else {
        firstLine = penAllergy
          ? 'Trimethoprim 200 mg BD × 7d (check sensitivities) or Microbiology'
          : 'Trimethoprim 200 mg BD × 7d OR Amoxicillin 500 mg TDS × 7d (if susceptible)';
        alerts.push(egfr < 30 ? 'eGFR <30: Nitrofurantoin CONTRAINDICATED.' : 'eGFR 30–44: avoid routine Nitrofurantoin if alternatives suitable.');
      }
      secondLine = 'Do NOT dipstick. Remove/change catheter if in situ >7d (sample from new catheter) without delaying antibiotics.';
      if (isPreg && firstTrim) alerts.push('1st Trimester: AVOID Trimethoprim (folate antagonist).');
      if (isPreg && atTerm) alerts.push('At term (≥36w): AVOID Nitrofurantoin (neonatal haemolysis risk).');
    } else {
      const dur = isPreg || isMan ? '7d' : '3d';
      if (isPreg) {
        badge = 'NG109 Pregnancy (7d)';
        tone = 'sky';
        if (nitroOk) {
          firstLine = `Nitrofurantoin 100 mg MR BD × ${dur}`;
          secondLine = penAllergy
            ? '2nd-line: Discuss microbiology if β-lactam allergy.'
            : `2nd-line: Cefalexin 500 mg BD × ${dur} OR Amoxicillin 500 mg TDS (if susceptible).`;
        } else {
          firstLine = penAllergy
            ? 'Discuss microbiology (Nitro avoided & Pen allergy)'
            : `Cefalexin 500 mg BD × ${dur} (or Amoxicillin if susceptible)`;
          secondLine = 'Send MSU before Rx and repeat MSU as test-of-cure after completion.';
        }
        if (atTerm) alerts.push('At term (≥36w): AVOID Nitrofurantoin (neonatal haemolysis risk).');
        if (firstTrim) alerts.push('1st Trimester: AVOID Trimethoprim (folate antagonist).');
      } else {
        badge = isMan ? 'NG109 Man (7d)' : 'NG109 Woman (3d)';
        if (nitroOk) {
          firstLine = `Nitrofurantoin 100 mg MR BD × ${dur} OR Trimethoprim 200 mg BD × ${dur} (low resistance)`;
          secondLine = isMan
            ? 'Always send MSU; consider acute prostatitis (NG110 — 14d).'
            : `2nd-line: ${penAllergy ? 'Fosfomycin 3 g single dose' : 'Pivmecillinam 400mg stat then 200mg TDS × 3d or Fosfomycin 3 g stat'}.`;
        } else {
          firstLine = `Trimethoprim 200 mg BD × ${dur} (if low resistance)${!penAllergy && !isMan ? ' OR Pivmecillinam 3d' : ''}`;
          secondLine = isMan
            ? 'eGFR <45: avoid Nitrofurantoin; send MSU & check local sensitivities.'
            : '2nd-line: Fosfomycin 3 g single dose (if eGFR ≥10).';
          alerts.push(
            egfr < 30
              ? 'eGFR <30: Nitrofurantoin CONTRAINDICATED.'
              : 'eGFR 30–44: Nitrofurantoin short course ONLY if resistant to alternatives.'
          );
        }
      }
    }

    const copyText = `NICE UTI Selector (${badge}, eGFR ${egfr}${penAllergy ? ', Pen Allergy' : ''}): 1st-Line: ${firstLine}. ${secondLine}${alerts.length ? ' Alerts: ' + alerts.join(' ') : ''}`;
    return { badge, tone, firstLine, secondLine, alerts, copyText };
  }, [syndrome, group, egfr, penAllergy, atTerm, firstTrim, unwell]);

  // Tool 1B: Paediatric (<16y) UTI & NG224 Imaging Triage
  const [paedAge, setPaedAge] = useState<'lt3m' | '3to6m' | '6mto3y' | 'ge3y'>('3to6m');
  const [paedFlags, setPaedFlags] = useState({
    ill: false,
    nitrite: false,
    leuk: false,
    atypical: false,
    recurrent: false,
  });

  const paedResult = useMemo(() => {
    const isAtypOrRec = paedFlags.atypical || paedFlags.recurrent;
    let triage = 'UTI UNLIKELY / OBSERVE';
    let tone: 'red' | 'amber' | 'sky' | 'emerald' = 'emerald';
    let action = 'Negative dipstick (no nitrite, no LE) makes UTI unlikely in ≥3m; seek alternative cause of fever/illness. Culture only if high clinical suspicion or recurrent.';

    if (paedAge === 'lt3m' || paedFlags.ill) {
      triage = 'URGENT PAEDIATRIC REFERRAL';
      tone = 'red';
      action = 'Refer immediately to paediatric specialist for urgent assessment, urine culture (do not delay for dipstick in <3m), and parenteral antibiotics.';
    } else if (paedFlags.nitrite) {
      triage = 'TREAT AS UTI + CULTURE';
      tone = 'amber';
      action = 'Start oral Abx (Lower 3d: Trimethoprim / Nitrofurantoin ≥3m; Upper 7–10d: Cefalexin / Co-amoxiclav). Send urgent urine culture.';
    } else if (paedFlags.leuk) {
      triage = 'SEND CULTURE (HOLD RX UNLESS Sx)';
      tone = 'sky';
      action = 'Isolated leukocyte esterase: send urgent urine culture; start antibiotics only if clinical evidence of UTI (e.g. fever/dysuria/unwell).';
    }

    let imaging = 'No routine imaging needed for typical single UTI responding <48h.';
    if (paedAge === 'lt3m' || paedAge === '3to6m') {
      imaging = isAtypOrRec
        ? 'NG224 (<6m Atypical/Recurrent): Acute US + DMSA (4–6 mo) + MCUG.'
        : 'NG224 (<6m Typical, resp. <48h): Renal US within 6 weeks (no DMSA/MCUG if normal).';
    } else if (paedAge === '6mto3y') {
      imaging = isAtypOrRec
        ? 'NG224 (6m–<3y Atypical/Recurrent): Acute US (atypical) / 6-wk US (recurrent) + DMSA (4–6 mo); consider MCUG if dilatation, poor flow, non-E. coli, or FH VUR.'
        : 'NG224 (6m–<3y Typical): No routine imaging required.';
    } else if (isAtypOrRec) {
      imaging = paedFlags.recurrent
        ? 'NG224 (≥3y Recurrent): 6-week US + DMSA (4–6 mo).'
        : 'NG224 (≥3y Atypical): Acute renal US (no routine DMSA/MCUG unless recurrent).';
    }

    const copyText = `NG224 Paediatric UTI Triage (Age: ${paedAge}${isAtypOrRec ? ', Atypical/Recurrent' : ''}): ${triage}. ${action} Imaging: ${imaging}`;
    return { triage, tone, action, imaging, copyText };
  }, [paedAge, paedFlags]);

  // Drug filter
  const [drugFilter, setDrugFilter] = useState<'all' | UtiDrug['tag']>('all');
  const filteredDrugs = useMemo(
    () => (drugFilter === 'all' ? DRUG_DATA : DRUG_DATA.filter((d) => d.tag === drugFilter)),
    [drugFilter]
  );

  return (
    <div className="space-y-5 sm:space-y-8">
      {/* SECTION 1: TOPIC OVERVIEW */}
      <TopicOverview
        sourceLine="National Institute for Health and Care Excellence (NICE) · NG109 · NG111 · NG112 ('24 Δ) · NG113 · NG224 · QS90"
        title="Urinary Tract Infection (UTI) Diagnosis, Prescribing & Prevention — Clinical Reference Guide"
        audienceTag="Adults · Pregnancy · Under-16s"
        parameters={[
          { label: 'Lower UTI 1st-Line', value: 'Nitro 100mg MR BD', sublabel: '3d W / 7d M & Preg', tone: 'ink' },
          { label: 'Nitro eGFR Gate', value: 'eGFR ≥45 mL/min', sublabel: '30–44 short course only', tone: 'emerald' },
          { label: 'Pyelonephritis', value: 'Cefalexin / Co-amox', sublabel: '7–10d oral', tone: 'slate' },
          { label: "Recurrent ('24 Δ)", value: 'Methenamine 1g BD', sublabel: 'Non-Abx alt (NG112)', tone: 'amber' },
          { label: 'Dipstick Ban', value: 'No Dip ≥65y / Cath', sublabel: 'QS90 diagnostic rule', tone: 'red' },
          { label: 'Paediatric (<16y)', value: 'Ref <3m / Dip ≥3m', sublabel: 'NG224 age gates', tone: 'slate' },
        ]}
        bottomLine={[
          {
            tag: '[24 Δ]',
            tone: 'amber',
            content: (
              <>
                <strong>NG112 Non-Antibiotic Prophylaxis:</strong> <strong>Methenamine hippurate 1 g BD</strong> is now recommended as a daily non-antibiotic alternative for recurrent UTI alongside <strong>vaginal oestrogen</strong> for peri/post-menopausal women.
              </>
            ),
          },
          {
            tag: '[QS90]',
            tone: 'red',
            content: (
              <>
                <strong>No Dipsticks in ≥65y or Catheters:</strong> Diagnose on new clinical symptoms/signs and exclude other causes of delirium/sepsis; <strong>never treat asymptomatic bacteriuria</strong> outside pregnancy.
              </>
            ),
          },
          {
            tag: '[NG109/111]',
            tone: 'emerald',
            content: (
              <>
                <strong>Renal, Pregnancy &amp; MHRA Gates:</strong> Nitrofurantoin 1st-line if <strong>eGFR ≥45</strong> (avoid at term); Trimethoprim if low resistance (avoid 1st trimester); <strong>MHRA restricts fluoroquinolones</strong> strictly to last resort.
              </>
            ),
          },
          {
            tag: '[NG224]',
            tone: 'sky',
            content: (
              <>
                <strong>Paediatric (&lt;16y) Age Rules:</strong> Infants <strong>&lt;3 months</strong> with suspected UTI require immediate paediatric specialist referral; ≥3 months use dipstick + culture rules and NG224 imaging schedules.
              </>
            ),
          },
        ]}
      />

      {/* SECTION 2: FIG 1 — eGFR THRESHOLDS & DIAGNOSTIC MATRIX */}
      <SectionCard
        id="diagnosis"
        tag="Fig 1"
        title="eGFR Thresholds, Paediatric Age Gates & Diagnostic Matrix"
        subtitle="(NG109 / NG224 / QS90)"
        headerRight={
          <span className="text-[10.5px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Clinical Symptoms First · Culture When Indicated
          </span>
        }
      >
        <div className="space-y-5">
          <div className="space-y-4">
            <SpectrumBar
              label="Nitrofurantoin eGFR Gate"
              sublabel="eGFR mL/min/1.73m²"
              mobileBadge="≥45 1st-Line"
              mobileBadgeTone="emerald"
              segments={[
                { label: '<30: Contraindicated', widthPct: 26, tone: 'red', borderLeft: 'none' },
                { label: '30–44: Short (3–7d) ONLY if res.', widthPct: 28, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '≥45: Safe 1st-Line', widthPct: 46, tone: 'emerald', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '0', align: 'left' },
                { label: '30', leftPct: 26, bold: true, tone: 'red' },
                { label: '45 mL/min', leftPct: 54, bold: true, tone: 'emerald' },
                { label: 'Avoid at term (≥36w)', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="Paediatric Age Gates"
              sublabel="NG224 (<16 years)"
              segments={[
                { label: '<3m: Urgent Paed Ref', widthPct: 24, tone: 'red', borderLeft: 'none' },
                { label: '3m – <3y: Dip + Urgent Culture', widthPct: 36, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '≥3y: Dip Guides Rx & Culture', widthPct: 40, tone: 'emerald', borderLeft: 'white' },
              ]}
              ticks={[
                { label: 'Birth', align: 'left' },
                { label: '3 mo', leftPct: 24, bold: true, tone: 'red' },
                { label: '3 yr', leftPct: 60, bold: true, tone: 'amber' },
                { label: 'Clean-catch preferred', align: 'right' },
              ]}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] num">
            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between">
                <span>Adult Diagnostic &amp; Dipstick Matrix (QS90 / UKHSA)</span>
                <span className="font-mono text-red-700 dark:text-red-400">No Dip ≥65y</span>
              </div>
              <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                <div className="p-2.5 rounded-xs bg-red-50/70 dark:bg-red-950/35 border border-red-300 dark:border-red-800">
                  <div className="font-mono font-bold text-xs text-red-800 dark:text-red-300">
                    DO NOT DIPSTICK — ≥65y &amp; Catheterised
                  </div>
                  <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">
                    Diagnose on new symptoms/signs; exclude other sepsis/delirium causes; send MSU/CSU culture if symptomatic.
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-xs bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-300 dark:border-emerald-800">
                    <div className="font-mono font-bold text-xs text-emerald-800 dark:text-emerald-300">
                      Women &lt;65y
                    </div>
                    <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">
                      ≥2–3 key symptoms (dysuria, new nocturia, cloudy urine) &amp; no vaginal discharge → UTI likely without dipstick.
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xs bg-sky-50/60 dark:bg-sky-950/25 border border-sky-300 dark:border-sky-800">
                    <div className="font-mono font-bold text-xs text-sky-800 dark:text-sky-300">
                      Always Culture
                    </div>
                    <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">
                      Pregnancy, all men, pyelonephritis, catheterised, failed Rx, recurrent UTI, or suspected resistance.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Key Diagnostic Pearls &amp; Pitfalls (NG109 / NG111 / NG224)
              </div>
              <ul className="p-3 space-y-1.5 text-slate-700 dark:text-slate-300 leading-snug">
                <li>• <strong>Asymptomatic Bacteriuria (ASB):</strong> Treat <strong>ONLY in pregnancy</strong> (send repeat MSU to confirm). Never treat ASB in non-pregnant women, men, elderly, or catheterised patients.</li>
                <li>• <strong>Pregnancy Safety Gates:</strong> Avoid <strong>trimethoprim in 1st trimester</strong> (folate antagonist — teratogenic risk); avoid <strong>nitrofurantoin at term</strong> (≥36w — neonatal haemolysis risk).</li>
                <li>• <strong>Men with UTI Symptoms:</strong> Always send MSU before Rx; consider <strong>acute bacterial prostatitis (NG110 — 14d Rx)</strong>, urethritis/STI, or bladder outflow obstruction.</li>
                <li>• <strong>Paediatric Urine Collection (NG224):</strong> Use <strong>clean-catch</strong> urine sample (or urine collection pads if unable). <strong>Never</strong> use cotton wool balls, gauze, or sanitary towels.</li>
              </ul>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 3: INTERACTIVE CLINICAL TOOLS */}
      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <ToolCard
          tag="Tool 1A"
          title="Adult UTI Prescribing & Renal-Safe Selector"
          subtitle="(NG109/111/113)"
          onReset={() => {
            setSyndrome('lower');
            setGroup('woman');
            setEgfr(75);
            setPenAllergy(false);
            setAtTerm(false);
            setFirstTrim(false);
            setUnwell(false);
          }}
          output={
            <ToolOutputBox
              tone={adultResult.tone}
              eyebrow={adultResult.badge}
              title={adultResult.firstLine}
              copyText={adultResult.copyText}
            >
              <p>{adultResult.secondLine}</p>
              {adultResult.alerts.length > 0 && (
                <div className="pt-1.5 mt-1.5 border-t border-slate-200/70 dark:border-slate-700/70 text-[10px] font-mono text-red-700 dark:text-red-300 leading-snug">
                  {adultResult.alerts.join(' · ')}
                </div>
              )}
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="1. Clinical Syndrome"
            value={syndrome}
            onChange={setSyndrome}
            options={[
              { value: 'lower', label: 'Lower UTI', sublabel: 'NG109' },
              { value: 'pyelo', label: 'Pyelonephritis', sublabel: 'NG111' },
              { value: 'cath', label: 'Catheter UTI', sublabel: 'NG113' },
            ]}
          />
          <SegmentedControl
            label="2. Patient Group"
            value={group}
            onChange={handleGroupChange}
            options={[
              { value: 'woman', label: 'Non-Preg Woman', sublabel: '3d lower' },
              { value: 'preg', label: 'Pregnant', sublabel: '7d + culture' },
              { value: 'man', label: 'Man', sublabel: '7d + culture' },
            ]}
          />
          <RangeStepper
            label="3. eGFR (mL/min/1.73m²)"
            hint={
              egfr < 30
                ? '<30: Nitrofurantoin CONTRAINDICATED'
                : egfr < 45
                ? '30–44: Nitro short course ONLY if resistant'
                : '≥45: Nitrofurantoin safe 1st-line'
            }
            value={egfr}
            min={15}
            max={100}
            step={5}
            onChange={setEgfr}
          />
          <div>
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              4. Clinical Modifiers
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <FlagToggle
                label="Penicillin Allergy"
                sublabel="Avoid β-lactams"
                active={penAllergy}
                tone="amber"
                onToggle={() => toggleMod('penAllergy')}
              />
              <FlagToggle
                label="Sepsis / Vomiting"
                sublabel="NEWS2 ≥5 / unable PO"
                active={unwell}
                tone="red"
                onToggle={() => toggleMod('unwell')}
              />
              <FlagToggle
                label="1st Trimester"
                sublabel="Avoid Trimethoprim"
                active={firstTrim}
                tone="amber"
                onToggle={() => toggleMod('firstTrim')}
              />
              <FlagToggle
                label="At Term (≥36w)"
                sublabel="Avoid Nitrofurantoin"
                active={atTerm}
                tone="amber"
                onToggle={() => toggleMod('atTerm')}
              />
            </div>
          </div>
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          tagTone="red"
          title="Paediatric (<16y) UTI & NG224 Imaging Triage"
          subtitle="(NG224)"
          onReset={() => {
            setPaedAge('3to6m');
            setPaedFlags({ ill: false, nitrite: false, leuk: false, atypical: false, recurrent: false });
          }}
          output={
            <ToolOutputBox
              tone={paedResult.tone}
              eyebrow={`NG224 Triage · ${paedAge}`}
              title={paedResult.triage}
              copyText={paedResult.copyText}
            >
              <p>{paedResult.action}</p>
              <p className="pt-1.5 mt-1 border-t border-slate-200/70 dark:border-slate-700/70 font-mono text-[10px]">
                <strong>Imaging:</strong> {paedResult.imaging}
              </p>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="Child Age Group"
            cols={4}
            activeTone={paedAge === 'lt3m' ? 'red' : 'ink'}
            value={paedAge}
            onChange={setPaedAge}
            options={[
              { value: 'lt3m', label: '<3 mo' },
              { value: '3to6m', label: '3–<6 mo' },
              { value: '6mto3y', label: '6m–<3 yr' },
              { value: 'ge3y', label: '≥3 yr' },
            ]}
          />
          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            <YesNoRow
              label={<span><span className="font-mono text-ink-700 dark:text-sky-400 mr-1">1.</span>Seriously ill / sepsis red flags</span>}
              sublabel="Shock, toxic, unable to tolerate oral"
              value={paedFlags.ill}
              onToggle={() => setPaedFlags((p) => ({ ...p, ill: !p.ill }))}
            />
            <YesNoRow
              label={<span><span className="font-mono text-ink-700 dark:text-sky-400 mr-1">2.</span>Dipstick Nitrite Positive</span>}
              sublabel="Strong bacteriuria signal"
              value={paedFlags.nitrite}
              onToggle={() => setPaedFlags((p) => ({ ...p, nitrite: !p.nitrite }))}
            />
            <YesNoRow
              label={<span><span className="font-mono text-ink-700 dark:text-sky-400 mr-1">3.</span>Dipstick Leukocyte Esterase Positive</span>}
              sublabel="Isolated LE requires culture"
              value={paedFlags.leuk}
              onToggle={() => setPaedFlags((p) => ({ ...p, leuk: !p.leuk }))}
            />
            <YesNoRow
              label={<span><span className="font-mono text-ink-700 dark:text-sky-400 mr-1">4.</span>Atypical UTI Feature</span>}
              sublabel="Non-E. coli, poor flow, mass, ↑Cr, no resp 48h"
              value={paedFlags.atypical}
              onToggle={() => setPaedFlags((p) => ({ ...p, atypical: !p.atypical }))}
            />
            <YesNoRow
              label={<span><span className="font-mono text-ink-700 dark:text-sky-400 mr-1">5.</span>Recurrent UTI</span>}
              sublabel="≥2 upper, 1 upper + ≥1 lower, or ≥3 lower"
              value={paedFlags.recurrent}
              onToggle={() => setPaedFlags((p) => ({ ...p, recurrent: !p.recurrent }))}
            />
          </div>
        </ToolCard>
      </section>

      {/* SECTION 4: FIG 2 — PRESCRIBING FLOWCHART */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="NICE UTI Prescribing & Stewardship Flowchart"
        subtitle="(NG109–NG113)"
        rootEyebrow="Assessment, Culture & Stewardship Cycle (All Patients)"
        rootTitle="Exclude Sepsis / Obstruction · Check eGFR & Pregnancy · Send MSU / CSU When Indicated · Review Culture at 48h"
        urgentCallout={
          <>
            <strong>Sepsis / Vomiting / Unable to Take Oral?</strong> → Immediate Hospital Admission &amp; IV Antibiotics
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'lower', label: 'Lower UTI' },
          { id: 'pyelo', label: 'Pyelonephritis' },
          { id: 'cath', label: 'Catheter UTI' },
          { id: 'recur', label: "Recurrent ('24 Δ)" },
        ]}
        branches={[
          {
            id: 'lower',
            stepTag: 'NG109',
            title: 'Lower UTI',
            subtitle: 'Nitro 100mg MR BD / Trimeth',
            tone: 'emerald',
            body: (
              <ul className="space-y-1">
                <li>• Duration: Women <strong>3d</strong>; Men &amp; Pregnancy <strong>7d</strong></li>
                <li>• Nitro: eGFR ≥45 (avoid at term)</li>
                <li>• Trimethoprim 200mg BD: low resistance (avoid 1st trim)</li>
                <li>• Back-up Rx option if mild non-pregnant woman</li>
              </ul>
            ),
            footer: <span><strong>2nd-line:</strong> Pivmecillinam / Fosfomycin</span>,
          },
          {
            id: 'pyelo',
            stepTag: 'NG111',
            title: 'Acute Pyelonephritis',
            subtitle: 'Cefalexin / Co-amoxiclav',
            tone: 'sky',
            body: (
              <ul className="space-y-1">
                <li>• Mandatory MSU before starting Rx</li>
                <li>• Oral 1st-line: Cefalexin 500mg BD–TDS or Co-amoxiclav 500/125 TDS (<strong>7–10d</strong>)</li>
                <li>• Pregnancy: Cefalexin 1st-line oral</li>
                <li>• IV Rx: if severely unwell / vomiting</li>
              </ul>
            ),
            footer: <span className="text-red-700 dark:text-red-400 font-semibold">Never use Nitrofurantoin for pyelo</span>,
          },
          {
            id: 'cath',
            stepTag: 'NG113',
            title: 'Catheter UTI',
            subtitle: 'Change Cath >7d + 7–10d Rx',
            tone: 'amber',
            body: (
              <ul className="space-y-1">
                <li>• <strong>Never dipstick</strong> catheterised patients</li>
                <li>• Remove/change catheter if in situ &gt;7d (sample from new catheter)</li>
                <li>• Lower: Nitro / Trimeth / Amox 7d</li>
                <li>• Upper: Cefalexin / Co-amox 7–10d</li>
              </ul>
            ),
            footer: <span>Do not delay Abx to change cath</span>,
          },
          {
            id: 'recur',
            stepTag: "NG112 · '24 Δ",
            title: 'Recurrent UTI',
            subtitle: 'Oestrogen → Methenamine',
            tone: 'ink',
            body: (
              <ul className="space-y-1">
                <li>• ≥2 UTIs in 6m or ≥3 in 12m</li>
                <li>• 1st: Behavioural + Vaginal Oestrogen (peri/post-menopausal)</li>
                <li>• 2nd: Single-dose Abx OR <strong>Methenamine hippurate 1g BD</strong></li>
                <li>• Daily Abx last resort (review 6m)</li>
              </ul>
            ),
            footer: <span>Refer men / structural / haematuria</span>,
          },
        ]}
        bottomContent={
          <div className="grid md:grid-cols-2 gap-3 text-[11px]">
            <div className="p-3 rounded-xs border border-red-300 dark:border-red-800 bg-red-50/60 dark:bg-red-950/30 text-slate-700 dark:text-slate-300">
              <div className="font-mono text-[10px] font-bold uppercase text-red-700 dark:text-red-400 mb-1">
                MHRA Fluoroquinolone Restriction (2024)
              </div>
              Prescribe ciprofloxacin or ofloxacin <strong>ONLY</strong> when other commonly recommended antibiotics are inappropriate (resistance, allergy, or intolerance) due to disabling, long-lasting tendon, musculoskeletal, nervous system, and psychiatric adverse reactions.
            </div>
            <div className="p-3 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300">
              <div className="font-mono text-[10px] font-bold uppercase text-ink-900 dark:text-sky-300 mb-1">
                Back-Up Prescriptions &amp; 48-Hour Review Rule
              </div>
              Consider a back-up (delayed) antibiotic prescription for non-pregnant women with mild lower UTI; advise return if symptoms worsen or fail to improve within <strong>48 hours</strong>, and always tailor therapy to culture sensitivities.
            </div>
          </div>
        }
      />

      {/* SECTION 5: ANTIMICROBIALS & DOSING MATRIX */}
      <SectionCard
        id="pharmacology"
        tag="Fig 3"
        title="NICE UTI Antimicrobial & Prophylaxis Dosing Matrix"
        subtitle="(NG109–NG113)"
        headerRight={
          <div className="no-print flex flex-wrap gap-1 text-[10.5px]">
            {(['all', '1st-Line', '2nd-Line / IV', 'Prophylaxis'] as const).map((f) => (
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
                {f === 'all' ? `All (${DRUG_DATA.length})` : f}
              </button>
            ))}
          </div>
        }
      >
        {/* Mobile stacked cards */}
        <div className="md:hidden print:hidden space-y-2 num">
          {filteredDrugs.map((d) => (
            <div key={d.name} className="p-3 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/30 space-y-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-xs text-ink-900 dark:text-white">{d.name}</div>
                  <div className="font-mono text-[10.5px] text-slate-600 dark:text-slate-300">{d.examples}</div>
                </div>
                <EvidencePill label={d.tag} tone={DRUG_TAG_TONE(d.tag)} />
              </div>
              <div className="flex flex-wrap gap-x-3 text-[10.5px] font-mono text-slate-700 dark:text-slate-300">
                <span><strong>Role:</strong> {d.role}</span>
                <span><strong>Gate:</strong> {d.target}</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">{d.note}</p>
            </div>
          ))}
        </div>

        {/* Desktop & print table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse num">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="py-2 px-3 font-semibold">Agent &amp; Dose</th>
                <th className="py-2 px-2 font-semibold">Tier</th>
                <th className="py-2 px-2 font-semibold">Clinical Role</th>
                <th className="py-2 px-2 font-semibold">Renal / Safety Gate</th>
                <th className="py-2 px-3 font-semibold">Key Clinical Note</th>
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
                    <EvidencePill label={d.tag} tone={DRUG_TAG_TONE(d.tag)} />
                  </td>
                  <td className="py-2.5 px-2 align-top font-medium text-slate-800 dark:text-slate-200">{d.role}</td>
                  <td className="py-2.5 px-2 align-top font-mono text-[11px] text-slate-700 dark:text-slate-300">{d.target}</td>
                  <td className="py-2.5 px-3 align-top text-[11px] text-slate-600 dark:text-slate-300 leading-snug max-w-xs">{d.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* SECTION 6: SPECIAL ADULT GROUPS & PAEDIATRIC IMAGING */}
      <section id="special-populations" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard tag="Fig 4A" title="Special Adult Groups" subtitle="(NG109 / NG113 / QS90)">
          <div className="space-y-2 text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
              <strong className="font-mono text-ink-900 dark:text-sky-300 mr-1.5">01</strong>
              <strong>Pregnancy &amp; ASB:</strong> Screen at booking; treat confirmed asymptomatic bacteriuria (2× MSUs) × 7d. Send test-of-cure MSU after completion. Avoid trimethoprim 1st trim; avoid nitrofurantoin at term (≥36w).
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
              <strong className="font-mono text-ink-900 dark:text-sky-300 mr-1.5">02</strong>
              <strong>Men with UTI:</strong> Always send MSU before starting 7-day oral therapy. Actively assess for <strong>acute bacterial prostatitis (NG110 — 14 days)</strong>, STI/urethritis, or prostatic outflow obstruction.
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
              <strong className="font-mono text-ink-900 dark:text-sky-300 mr-1.5">03</strong>
              <strong>Frail Elderly ≥65y (QS90):</strong> Never use urine dipsticks (high ASB prevalence). Investigate acute delirium/confusion systematically (<strong>PINCHME</strong>) rather than attributing non-specific decline to UTI.
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
              <strong className="font-mono text-ink-900 dark:text-sky-300 mr-1.5">04</strong>
              <strong>Indwelling Catheters (NG113):</strong> No dipsticks; remove or replace catheter if in situ &gt;7 days (without delaying antibiotics). Do not give prophylactic antibiotics for routine changes unless traumatic or history of symptomatic UTI after change.
            </div>
            <div className="pt-2 text-[10.5px] font-mono text-slate-500 dark:text-slate-400">
              <strong>QS90 Rule:</strong> Never treat asymptomatic bacteriuria outside pregnancy — drives MDR organisms &amp; <em>C. difficile</em>.
            </div>
          </div>
        </SectionCard>

        <SectionCard tag="Fig 4B" title="Paediatric (<16y) UTI Imaging Schedule" subtitle="(NG224)">
          {/* Mobile flattened cards */}
          <div className="md:hidden print:hidden space-y-2 text-[11px] leading-snug num">
            {[
              {
                age: '<6 months',
                ageCls: 'text-red-700 dark:text-red-400',
                typical: <>US within <strong>6 weeks</strong> (no DMSA or MCUG if normal)</>,
                atypical: <>Acute US + DMSA (4–6m) + <strong>MCUG</strong></>,
              },
              {
                age: '6m – <3 yr',
                ageCls: 'text-amber-800 dark:text-amber-300',
                typical: <>No routine imaging</>,
                atypical: <>Acute US (atypical) / 6-wk US (recurrent) + DMSA (4–6m); consider MCUG if dilatation, poor flow, non-<em>E. coli</em>, or FH VUR</>,
              },
              {
                age: '≥3 years',
                ageCls: 'text-emerald-700 dark:text-emerald-400',
                typical: <>No routine imaging</>,
                atypical: <>Acute US (atypical) / 6-wk US (recurrent) + DMSA (4–6m, recurrent only)</>,
              },
            ].map((row) => (
              <div key={row.age} className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/30 space-y-1">
                <div className={`font-mono font-bold text-xs ${row.ageCls}`}>{row.age}</div>
                <div className="text-slate-700 dark:text-slate-300">
                  <span className="font-mono text-[9.5px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1.5">Typical (&lt;48h):</span>
                  {row.typical}
                </div>
                <div className="text-slate-700 dark:text-slate-300">
                  <span className="font-mono text-[9.5px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1.5">Atypical / Recurrent:</span>
                  {row.atypical}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop & print table */}
          <div className="hidden md:block print:block overflow-x-auto">
            <table className="w-full text-[11px] text-left border-collapse num">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-2 px-2.5 font-semibold">Age Group</th>
                  <th className="py-2 px-2 font-semibold">Responds &lt;48h (Typical)</th>
                  <th className="py-2 px-2.5 font-semibold">Atypical / Recurrent UTI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr>
                  <td className="py-2.5 px-2.5 font-mono font-bold text-red-700 dark:text-red-400">&lt;6 months</td>
                  <td className="py-2.5 px-2 text-slate-700 dark:text-slate-300">US within <strong>6 weeks</strong> (no DMSA or MCUG if normal)</td>
                  <td className="py-2.5 px-2.5 text-slate-700 dark:text-slate-300">Acute US + DMSA (4–6m) + <strong>MCUG</strong></td>
                </tr>
                <tr>
                  <td className="py-2.5 px-2.5 font-mono font-bold text-amber-800 dark:text-amber-300">6m – &lt;3 yr</td>
                  <td className="py-2.5 px-2 text-slate-500 dark:text-slate-400">No routine imaging</td>
                  <td className="py-2.5 px-2.5 text-slate-700 dark:text-slate-300">Acute US (atypical) / 6-wk US (recurrent) + DMSA (4–6m); consider MCUG if dilatation, poor flow, non-<em>E. coli</em>, or FH VUR</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-2.5 font-mono font-bold text-emerald-700 dark:text-emerald-400">≥3 years</td>
                  <td className="py-2.5 px-2 text-slate-500 dark:text-slate-400">No routine imaging</td>
                  <td className="py-2.5 px-2.5 text-slate-700 dark:text-slate-300">Acute US (atypical) / 6-wk US (recurrent) + DMSA (4–6m, recurrent only)</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 text-[10.5px] text-slate-500 dark:text-slate-400 leading-snug">
            <strong>NG224 Definitions:</strong> Atypical UTI = seriously ill, poor urine flow, abdominal/bladder mass, raised Cr, septicaemia, failure to respond within 48h, or non-<em>E. coli</em> organism. Recurrent UTI = ≥2 upper UTIs, 1 upper + ≥1 lower UTI, or ≥3 lower UTIs.
          </p>
        </SectionCard>
      </section>

      {/* SECTION 7: ACUTE UPPER UTI & UROSEPSIS */}
      <SectionCard
        id="acute-pyelo"
        tag="Fig 5"
        title="Acute Upper UTI, Urosepsis & Paediatric Fever Pathway"
        subtitle="(NG111 / NG224)"
        headerRight={
          <span className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400">
            Rule Out Obstruction · Stones · Sepsis · Ectopic
          </span>
        }
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'lower-tier',
              badge: 'Community',
              title: 'Uncomplicated Lower UTI',
              tone: 'emerald',
              criteria: 'Dysuria, frequency, urgency, suprapubic tenderness; afebrile, systemically well.',
              items: [
                <><strong>Oral Rx:</strong> 3 days (non-pregnant women) or 7 days (men &amp; pregnancy).</>,
                <><strong>Self-Care:</strong> Paracetamol/ibuprofen analgesia + adequate oral hydration.</>,
                <><strong>Back-Up Rx:</strong> Option for mild symptoms in non-pregnant women.</>,
              ],
              footer: <span>Return if no improvement in 48h</span>,
            },
            {
              id: 'pyelo-tier',
              badge: 'NG111 · 7–10d',
              title: 'Acute Pyelonephritis (Oral)',
              tone: 'amber',
              criteria: 'Flank/loin pain, fever, rigors, nausea/vomiting, tolerating oral fluids, no sepsis.',
              items: [
                <>Mandatory MSU before starting antibiotics.</>,
                <><strong>1st-Line Oral:</strong> Cefalexin 500mg BD–TDS or Co-amoxiclav 500/125 TDS (7–10d).</>,
                <><strong>Pregnancy:</strong> Cefalexin 1st-line oral; low threshold to admit if unwell.</>,
              ],
              footer: <span>Review clinically &amp; culture at 48h</span>,
            },
            {
              id: 'sepsis-tier',
              badge: 'ED / Hospital / IV',
              title: 'Urosepsis / Severe / <3m',
              tone: 'red',
              criteria: 'NEWS2 ≥5, sepsis red flags, vomiting, pregnant w/ pyelo, obstructed kidney, or <3m infant.',
              items: [
                <><strong>Sepsis 6 + IV Abx:</strong> Cefuroxime, Ceftriaxone, Co-amoxiclav, or Gentamicin (per local policy).</>,
                <><strong>Urgent Renal US:</strong> Rule out hydronephrosis / obstructing stone (needs emergency decompression!).</>,
                <><strong>Infants &lt;3m:</strong> Immediate paediatric admission &amp; parenteral Rx.</>,
              ],
              footer: <span>Review IV-to-oral switch at 48h</span>,
            },
          ]}
          bundleTitle="NICE 48-Hour Clinical Review & Stewardship Bundle"
          bundleItems={[
            <><strong>Review MSU/CSU Sensitivities:</strong> Narrow to targeted oral agent if resistant or overly broad; discontinue if negative &amp; alternative diagnosis found.</>,
            <><strong>Assess Symptom Resolution:</strong> Confirm fever, flank pain, and dysuria are improving; step down IV to oral once afebrile &amp; tolerating fluids.</>,
            <><strong>Exclude Obstruction / Abscess:</strong> If persistent fever or worsening pain at 48–72h, arrange urgent renal tract imaging (US/CT) to exclude stone or abscess.</>,
            <><strong>Safety-Net &amp; Prevent Recurrence:</strong> Provide clear sepsis return precautions, address hydration/constipation, and assess NG112 prophylaxis if recurrent.</>,
          ]}
        />
      </SectionCard>

      {/* SECTION 8: RECURRENT UTI PREVENTION (NG112) */}
      <SectionCard
        id="prevention-ng112"
        tag="Tbl 1"
        title="Recurrent UTI Prevention & Non-Antibiotic Care"
        subtitle="(NG112 · Dec 2024–2026 Δ)"
      >
        <div className="space-y-4">
          {/* Mobile flattened cards */}
          <div className="md:hidden print:hidden space-y-2 text-[11px] leading-snug num">
            {[
              {
                title: 'Behavioural & Hygiene',
                badges: ['Premenop', 'Post-Menop', 'Men / Cath'],
                highlight: false,
                text: 'Adequate hydration, regular voiding, avoiding spermicides/douching, and treating constipation.',
              },
              {
                title: 'Vaginal Oestrogen',
                badges: ['Post-Menop: 1st-Line'],
                highlight: false,
                text: 'Topical estradiol/estriol for peri/post-menopausal women; minimal systemic absorption; review at 12m. Do NOT use oral HRT solely for rUTI.',
              },
              {
                title: "Methenamine 1 g BD ('24 Δ)",
                badges: ['Premenop', 'Post-Menop', 'No Cath'],
                highlight: true,
                text: 'Daily non-Abx urinary antiseptic alternative to daily Abx if no upper UTI/catheter & eGFR ≥10; review at 6m.',
              },
              {
                title: 'Single-Dose Abx Prophylaxis',
                badges: ['Premenop', 'Post-Menop', 'Men/Cath: Trigger'],
                highlight: false,
                text: 'Trigger-specific (e.g., post-coital): Trimethoprim 200 mg or Nitrofurantoin 100 mg single dose within 2h of trigger.',
              },
              {
                title: 'Daily Low-Dose Abx',
                badges: ['Premenop: Last', 'Post-Menop: Last', 'Men/Cath: Specialist'],
                highlight: false,
                text: 'Trimethoprim 100 mg ON or Nitrofurantoin 50–100 mg ON if other options fail; review 6m; monitor LFT/pulmonary w/ long-term nitro.',
              },
              {
                title: 'Cranberry & D-Mannose',
                badges: ['Premenop: Option', 'Post-Menop: Option'],
                highlight: false,
                text: 'Patient-funded option for non-pregnant women; advise on sugar content & cranberry–warfarin interaction.',
              },
            ].map((row) => (
              <div
                key={row.title}
                className={`p-2.5 rounded-xs border space-y-1.5 ${
                  row.highlight
                    ? 'border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/30'
                }`}
              >
                <div className="font-bold text-slate-900 dark:text-white">{row.title}</div>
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
                <p className="text-slate-700 dark:text-slate-300">{row.text}</p>
              </div>
            ))}
          </div>

          {/* Desktop & print table */}
          <div className="hidden md:block print:block overflow-x-auto">
            <table className="w-full text-[11px] text-left border-collapse num">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-2 px-3 font-semibold">Intervention Domain</th>
                  <th className="py-2 px-2 text-center font-semibold">Premenop</th>
                  <th className="py-2 px-2 text-center font-semibold">Post-Menop</th>
                  <th className="py-2 px-2 text-center font-semibold">Men / Cath</th>
                  <th className="py-2 px-3 font-semibold">Actionable NICE NG112 Standard</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr>
                  <td className="py-2 px-3 font-semibold text-slate-900 dark:text-white">Behavioural &amp; Hygiene</td>
                  <td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td>
                  <td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td>
                  <td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">Adequate hydration, regular voiding, avoiding spermicides/douching, and treating constipation.</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold text-slate-900 dark:text-white">Vaginal Oestrogen</td>
                  <td className="py-2 px-2 text-center text-slate-400">—</td>
                  <td className="py-2 px-2 text-center font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-400">1st-Line</td>
                  <td className="py-2 px-2 text-center text-slate-400">—</td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">Topical estradiol/estriol for peri/post-menopausal women; minimal systemic absorption; review at 12m. Do NOT use oral HRT solely for rUTI.</td>
                </tr>
                <tr className="bg-amber-50/40 dark:bg-amber-950/15">
                  <td className="py-2 px-3 font-semibold text-slate-900 dark:text-white">Methenamine 1 g BD (&apos;24 Δ)</td>
                  <td className="py-2 px-2 text-center text-amber-700 dark:text-amber-400">●</td>
                  <td className="py-2 px-2 text-center text-amber-700 dark:text-amber-400">●</td>
                  <td className="py-2 px-2 text-center font-mono text-[10px] text-red-700 dark:text-red-400">No Cath</td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">Daily non-Abx urinary antiseptic alternative to daily Abx if no upper UTI/catheter &amp; eGFR ≥10; review at 6m.</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold text-slate-900 dark:text-white">Single-Dose Abx Prophylaxis</td>
                  <td className="py-2 px-2 text-center text-sky-700 dark:text-sky-400">●</td>
                  <td className="py-2 px-2 text-center text-sky-700 dark:text-sky-400">●</td>
                  <td className="py-2 px-2 text-center font-mono text-[10px] text-slate-500">Trigger</td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">Trigger-specific (e.g., post-coital): Trimethoprim 200 mg or Nitrofurantoin 100 mg single dose within 2h of trigger.</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold text-slate-900 dark:text-white">Daily Low-Dose Abx</td>
                  <td className="py-2 px-2 text-center font-mono text-[10px] text-slate-500">Last</td>
                  <td className="py-2 px-2 text-center font-mono text-[10px] text-slate-500">Last</td>
                  <td className="py-2 px-2 text-center font-mono text-[10px] text-slate-500">Specialist</td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">Trimethoprim 100 mg ON or Nitrofurantoin 50–100 mg ON if other options fail; review 6m; monitor LFT/pulmonary w/ long-term nitro.</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold text-slate-900 dark:text-white">Cranberry &amp; D-Mannose</td>
                  <td className="py-2 px-2 text-center font-mono text-[10px] text-slate-500">Option</td>
                  <td className="py-2 px-2 text-center font-mono text-[10px] text-slate-500">Option</td>
                  <td className="py-2 px-2 text-center text-slate-400">—</td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">Patient-funded option for non-pregnant women; advise on sugar content &amp; cranberry–warfarin interaction.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <CollapsiblePearls
            items={[
              {
                title: "NG112 (Dec 2024–2026 Δ): Methenamine Hippurate Evidence (ALTAR Trial) & Counseling",
                badge: '2024 Δ',
                tone: 'amber',
                content:
                  'In December 2024, NICE updated NG112 following the UK ALTAR RCT, which demonstrated that methenamine hippurate 1 g BD is non-inferior to daily low-dose antibiotic prophylaxis for preventing recurrent uncomplicated UTI in women, with substantially lower antimicrobial resistance in faecal/urinary E. coli. It hydrolyses to formaldehyde in acidic urine (ineffective in upper UTI or indwelling catheters due to short bladder dwell time; avoid if eGFR <10 or severe hepatic impairment). Review efficacy and tolerability at 6 months.',
              },
              {
                title: 'Long-Term Nitrofurantoin Safety, MHRA Alerts & Catheter Biofilm Pitfalls',
                badge: 'MHRA',
                tone: 'red',
                content:
                  'MHRA Nitrofurantoin Alert (2023): Counsel patients on long-term prophylaxis to report new or worsening cough, dyspnoea, or jaundice immediately — monitor baseline and periodic LFTs & respiratory symptoms for rare pulmonary fibrosis and hepatotoxicity. Catheter Biofilm: Virtually all long-term indwelling catheters are colonised with biofilm within days; antibiotics cannot eradicate biofilm without catheter removal/exchange, and treating asymptomatic bacteriuria merely selects multidrug-resistant organisms.',
              },
            ]}
          />
        </div>
      </SectionCard>

      {/* SECTION 9: REFERRAL TRIAGE */}
      <ReferralTriage
        tag="Tbl 2"
        title="Emergency Admission, Urology & Paediatric Referral Triage Matrix"
        subtitle="(NG12 / NG109–NG224)"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Immediate ED / Hospital / IV',
            tone: 'red',
            items: [
              <><strong>Urosepsis / NEWS2 ≥5:</strong> Hypotension, tachycardia, tachypnoea, new confusion, lactate &gt;2, or rigors</>,
              <><strong>Severe Pyelonephritis:</strong> Unable to tolerate oral fluids/meds, vomiting, or pregnant with systemic illness</>,
              <><strong>Obstructed Infected Kidney:</strong> Suspected stone/hydronephrosis + fever (requires emergency decompression / nephrostomy)</>,
              <><strong>Paediatric Emergencies:</strong> ALL infants &lt;3 months with suspected UTI, or any seriously ill / toxic child</>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'Urgent Urology / 2WW / Paeds',
            tone: 'amber',
            items: [
              <><strong>Suspected Cancer (NG12 2WW):</strong> Unexplained visible haematuria (≥45y) or non-visible haematuria (≥60y) + dysuria or ↑WBC</>,
              <><strong>Men with Recurrent UTI:</strong> Refer urology for structural, prostatic, or stone evaluation</>,
              <><strong>Refractory Adult rUTI:</strong> Women failing vaginal oestrogen / methenamine / prophylaxis, or suspected renal tract anomaly</>,
              <><strong>Paediatric Specialist:</strong> Persistent atypical or recurrent UTI, abnormal renal US/DMSA, or suspected VUR</>,
            ],
          },
          {
            priorityLabel: 'Routine / MDT',
            title: 'Primary Care & Continence',
            tone: 'slate',
            items: [
              <>Coordinate primary care, community continence/catheter nurses, clinical pharmacists (antimicrobial stewardship &amp; renal dose checks), and obstetrics for recurrent pregnancy UTI.</>,
            ],
          },
        ]}
        sourceNote={
          <>
            <strong>Source:</strong> NICE Guidelines NG109, NG111, NG112 (updated Dec 2024), NG113, NG224 &amp; QS90, nice.org.uk.
          </>
        }
      />
    </div>
  );
}
