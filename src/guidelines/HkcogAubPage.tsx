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

type AubPattern = 'hmb' | 'imb_pcb' | 'acute';
type FigoAgeBand = '18to25' | '26to41' | '42to45';

interface ModalityRow {
  name: string;
  sub: string;
  tag: string;
  tone: ClinicalTone;
  barCls: string;
  metricLabel: string;
  pct: number;
  indication: string;
  note: string;
}

const MODALITY_DATA: ModalityRow[] = [
  {
    name: 'Transvaginal Ultrasound (TVS)',
    sub: 'TAS if large fibroid uterus',
    tag: '1st-Line OP',
    tone: 'emerald',
    barCls: 'bg-emerald-600',
    metricLabel: 'Any Uterine Abn: 89% Sens / 56% Spec',
    pct: 89,
    indication: 'Pelvic mass, unsatisfactory exam, persistent AUB, or failed medical Rx',
    note: 'Higher resolution than TAS. Detects gross fibroids & adenomyosis (72% sens). Premenopausal ET is unreliable — NEVER replaces endometrial biopsy.',
  },
  {
    name: 'Transrectal Ultrasound (TRS)',
    sub: 'Alternative to TVS',
    tag: '2nd-Line / Targeted',
    tone: 'sky',
    barCls: 'bg-sky-600',
    metricLabel: 'Superior resolution vs TAS',
    pct: 84,
    indication: 'Adolescents & virginal women where vaginal access is difficult/impossible',
    note: 'Significantly better pelvic image quality than transabdominal ultrasound without causing significant patient discomfort.',
  },
  {
    name: '2D Saline Infusion Sonohysterography (SIS)',
    sub: 'Instil 5–15 mL normal saline',
    tag: '2nd-Line / Targeted',
    tone: 'sky',
    barCls: 'bg-sky-600',
    metricLabel: 'Polyp 93%/81% · Fibroid 94%/81%',
    pct: 93,
    indication: 'Further evaluation of suspected endometrial polyp or submucosal fibroid',
    note: 'Any uterine abnormality: 92% sens / 60% spec (outperforms TVS). Consider when focal cavity lesion needs clarification prior to intervention.',
  },
  {
    name: 'Pelvic MRI',
    sub: 'High-resolution soft tissue',
    tag: '2nd-Line / Targeted',
    tone: 'sky',
    barCls: 'bg-sky-600',
    metricLabel: 'Adenomyosis 77% (vs TVS 72%)',
    pct: 77,
    indication: 'Fibroid vs adenomyosis differentiation; difficult vaginal access',
    note: 'More sensitive than TVS for mapping submucosal intracavitary fibroids. NOT routine for all AUB due to cost and waiting times.',
  },
  {
    name: 'Outpatient Pipelle Biopsy',
    sub: 'Disposable office aspirator',
    tag: '1st-Line OP',
    tone: 'emerald',
    barCls: 'bg-emerald-600',
    metricLabel: '98% Ca Sens · >85% Adequacy',
    pct: 98,
    indication: 'All AUB ≥40y; <40y w/ Table 2 risk, persistent AUB, or failed Rx',
    note: 'Simple, quick, safe, low cost, no anaesthesia. Equivalent concordance to D&C on hysterectomy histology; may miss focal polyps (samples ~4% surface).',
  },
  {
    name: 'Outpatient Hysteroscopy (OPH)',
    sub: 'Minihysteroscopy + Vaginoscopy',
    tag: '1st-Line OP',
    tone: 'emerald',
    barCls: 'bg-emerald-600',
    metricLabel: '97% Sens / 92% Spec · 92% HK Success',
    pct: 97,
    indication: 'Suspected uterine cavity lesion or focal endometrial pathology',
    note: 'Direct view of cavity, lower segment & cervical canal + directed biopsy without GA. "No-touch" vaginoscopy is quicker, less painful, and higher success.',
  },
  {
    name: 'Inpatient Hysteroscopy + D&C (GA)',
    sub: 'General anaesthesia day-case',
    tag: 'Reserved (GA)',
    tone: 'red',
    barCls: 'bg-red-600',
    metricLabel: '98% Tissue Adequacy (GA req)',
    pct: 98,
    indication: 'Failed/impossible OP OPH or biopsy; concomitant GA procedure',
    note: 'Routine 1st-line blind D&C DISCOURAGED. Not superior to Pipelle, requires GA, and has NO long-term therapeutic value (only temporary arrest of acute HMB).',
  },
];

const RECS_ROWS = [
  {
    clause: '§4.1',
    domain: 'Biopsy Age & Risk Gate',
    badge: 'Age ≥40 / Risk',
    tone: 'ink' as ClinicalTone,
    text: 'Chance of endometrial carcinoma in women <40y is low (4.4% of HK corpus cancers); however, perform endometrial biopsy in all AUB ≥40y, and in <40y with cancer risk factors (Table 2), persistent AUB, or failed medical treatment.',
  },
  {
    clause: '§4.2',
    domain: '1st-Line Imaging & Sampling',
    badge: 'TVS + Pipelle',
    tone: 'emerald' as ClinicalTone,
    text: 'Pelvic ultrasound (preferably transvaginal) and endometrial biopsy (Pipelle) are first-line investigations when indicated. Hysteroscopy (or 2D SIS) is indicated whenever uterine cavity abnormality is suspected.',
  },
  {
    clause: '§4.3',
    domain: 'Outpatient Hysteroscopy',
    badge: 'Preferred OPH',
    tone: 'sky' as ClinicalTone,
    text: 'Outpatient hysteroscopy is safe, accurate (97% sensitivity / 92% specificity), and reliable (92% HK clinic success) and should be the preferred setting for diagnostic hysteroscopy.',
  },
  {
    clause: '§4.4',
    domain: 'Discourage Routine D&C',
    badge: 'Avoid 1st-Line',
    tone: 'red' as ClinicalTone,
    text: 'Routine first-line D&C should be discouraged. Reserve D&C (with hysteroscopy under GA) for women requiring GA for other indications or where outpatient hysteroscopy/biopsy is impossible.',
  },
];

const FIGO_CHECK_ITEMS = [
  {
    id: 'heavyQol' as const,
    label: 'Heavy flow impairing QoL (NICE HMB)',
    sublabel: 'Physical, social, emotional, or material impact',
  },
  {
    id: 'chronic6m' as const,
    label: 'Present majority of preceding ≥6 months',
    sublabel: 'Defines Chronic nongestational AUB (FIGO)',
  },
  {
    id: 'menarcheHmb' as const,
    label: 'HMB since menarche',
    sublabel: 'HKCOG coagulopathy red flag',
  },
  {
    id: 'coagSigns' as const,
    label: 'FHx coagulopathy / bruising / gum bleed / epistaxis',
    sublabel: 'Triggers targeted clotting profile',
  },
];

function getHkcrRateText(age: number): string {
  if (age < 30) return 'HKCR: <4/100k — Low baseline risk';
  if (age < 35) return 'HKCR: ~4/100k (2017) — Risk-gated biopsy';
  if (age < 40) return 'HKCR: ~9/100k (2017) — Rising; check Table 2';
  if (age < 45) return 'HKCR: ~18/100k — ≥40y MANDATORY BIOPSY GATE';
  if (age < 50) return 'HKCR: Rising sharply — ≥40y MANDATORY BIOPSY';
  return 'HKCR: Peak ~64–66/100k (50–54y) — MANDATORY BIOPSY';
}

export function HkcogAubPage() {
  // Tool 1A: AUB Workup & Biopsy Selector
  const [aubAge, setAubAge] = useState(36);
  const [pattern, setPattern] = useState<AubPattern>('hmb');
  const [risks, setRisks] = useState({
    obesityPcos: false,
    lynchFHx: false,
    hormoneTamox: false,
    persistFail: false,
  });
  const [mods, setMods] = useState({
    massUnsat: false,
    cavitySusp: false,
    virginal: false,
    coagThyroid: false,
  });

  const aubResult = useMemo(() => {
    const hasRisk =
      risks.obesityPcos || risks.lynchFHx || risks.hormoneTamox || risks.persistFail;
    const needsBiopsy = aubAge >= 40 || hasRisk;
    const needsUs =
      needsBiopsy ||
      mods.massUnsat ||
      mods.cavitySusp ||
      risks.persistFail ||
      pattern === 'acute';

    const tests = ['Pregnancy test (UPT)', 'CBC (anaemia)', 'Cervical smear if due'];
    const notes: string[] = [];
    if (pattern === 'imb_pcb') tests.push('Chlamydia screen (IMB/PCB)');
    if (mods.coagThyroid) tests.push('Targeted TFT / Coagulopathy screen');
    else notes.push('Do NOT order routine TFT or coagulopathy screen without suggestive features.');

    const imaging = mods.virginal
      ? needsUs
        ? 'Transrectal US (TRS) preferred over TAS (or Pelvic MRI if equivocal/access impossible).'
        : 'If imaging later needed: offer Transrectal US (TRS) rather than TVS.'
      : needsUs
      ? 'Pelvic Ultrasound (preferably Transvaginal US; add TAS if enlarged uterus).'
      : 'Pelvic US optional initially if normal bimanual exam; arrange if symptoms persist.';

    let tone: 'emerald' | 'sky' | 'amber' | 'red' = 'emerald';
    let badge = 'LOW-RISK (<40y)';
    let headline = 'History + Speculum/Bimanual Exam + Trial Medical Therapy (No Routine Biopsy)';
    let biopsyPlan =
      'Endometrial biopsy NOT routinely needed (<40y, no Table 2 risk). Perform TVS + Pipelle if persistent AUB or failed medical Rx.';

    if (pattern === 'acute') {
      tone = 'red';
      badge = 'ACUTE AUB — IMMEDIATE CARE';
      headline = 'Haemodynamic Stabilisation + Exclude Pregnancy + Acute Medical Haemostasis';
      biopsyPlan = needsBiopsy
        ? mods.virginal
          ? 'Once stable: EUA / inpatient hysteroscopy + biopsy under GA if OP impossible.'
          : 'Once stable: Outpatient Pipelle biopsy mandatory (age ≥40 or risk factors).'
        : 'Routine D&C discouraged (only temporary arrest of acute bleeding if medical Rx fails).';
    } else if (needsBiopsy || mods.cavitySusp) {
      tone = needsBiopsy ? 'amber' : 'sky';
      badge = needsBiopsy
        ? aubAge >= 40
          ? 'BIOPSY MANDATORY (≥40y)'
          : 'BIOPSY MANDATORY (TABLE 2 RISK)'
        : 'CAVITY WORKUP INDICATED';
      if (mods.virginal) {
        headline = needsBiopsy
          ? 'TRS / Pelvic MRI + Consider Inpatient Hysteroscopy & Biopsy under GA (if OP impossible)'
          : 'Transrectal US (TRS) / Pelvic MRI for Cavity Mapping';
        biopsyPlan =
          'Virginal / difficult vaginal access: avoid traumatic blind outpatient sampling; discuss GA hysteroscopy if biopsy essential.';
      } else {
        headline = mods.cavitySusp
          ? 'TVS + Outpatient Hysteroscopy (97%/92%) + Directed / Pipelle Biopsy'
          : 'TVS + Outpatient Pipelle Endometrial Biopsy (98% Ca Sensitivity)';
        biopsyPlan = mods.cavitySusp
          ? 'OPH preferred (vaginoscopy / minihysteroscopy); 2D SIS (5–15 mL) is an alternative for polyp/fibroid mapping.'
          : 'Pelvic US does NOT replace biopsy (premenopausal ET unreliable). Escalate to OPH if cavity lesion suspected.';
      }
    }

    const copyText = `HKCOG No. 5 AUB Workup (Age ${aubAge}, ${badge}): ${headline}. Labs: ${tests.join(
      ', '
    )}. Imaging: ${imaging} Biopsy/Cavity: ${biopsyPlan}`;

    return { tone, badge, headline, tests, imaging, biopsyPlan, notes, copyText };
  }, [aubAge, pattern, risks, mods]);

  // Tool 1B: FIGO Symptom & Coagulopathy Classifier
  const [ageBand, setAgeBand] = useState<FigoAgeBand>('26to41');
  const [freq, setFreq] = useState(28);
  const [dur, setDur] = useState(5);
  const [variation, setVariation] = useState(4);
  const [figoChecks, setFigoChecks] = useState({
    heavyQol: false,
    chronic6m: true,
    menarcheHmb: false,
    coagSigns: false,
  });

  const figoResult = useMemo(() => {
    const freqStatus =
      freq < 24 ? 'Frequent (<24d)' : freq > 38 ? 'Infrequent (>38d)' : 'Normal (24–38d)';
    const durStatus = dur > 8 ? 'Prolonged (>8d)' : 'Normal (≤8d)';
    const maxVar = ageBand === '26to41' ? 7 : 9;
    const regStatus =
      variation > maxVar ? `Irregular (>${maxVar}d)` : `Regular (≤${maxVar}d)`;
    const volStatus = figoChecks.heavyQol ? 'Heavy (HMB — impairs QoL)' : 'Normal / Light';

    const abnormals: string[] = [];
    if (freq < 24 || freq > 38) abnormals.push(freqStatus);
    if (dur > 8) abnormals.push(durStatus);
    if (variation > maxVar) abnormals.push(regStatus);
    if (figoChecks.heavyQol) abnormals.push('Heavy Menstrual Bleeding');

    const needsCoag = figoChecks.menarcheHmb || figoChecks.coagSigns;
    const isAub = abnormals.length > 0;

    const badge = isAub
      ? figoChecks.chronic6m
        ? 'CHRONIC AUB (FIGO)'
        : 'AUB (<6m DURATION)'
      : 'NORMAL MENSTRUAL PATTERN';
    const tone: 'emerald' | 'amber' | 'red' = isAub
      ? needsCoag
        ? 'red'
        : 'amber'
      : 'emerald';

    const summaryLine = isAub
      ? `Abnormal domains: ${abnormals.join(' · ')}`
      : `Frequency: ${freqStatus} · Duration: ${durStatus} · Regularity: ${regStatus} · Volume: ${volStatus}`;
    const coagLine = needsCoag
      ? 'COAGULOPATHY SCREEN INDICATED: Positive bleeding-disorder history (order targeted clotting profile / vWD workup per HKCOG §2).'
      : 'Coagulopathy screen NOT routinely indicated (negative bleeding history).';

    const copyText = `FIGO AUB Classifier: ${badge}. ${summaryLine}. ${coagLine}`;
    return { tone, badge, summaryLine, coagLine, needsCoag, copyText };
  }, [ageBand, freq, dur, variation, figoChecks]);

  return (
    <div className="space-y-5 sm:space-y-8">
      {/* SECTION 1: OVERVIEW */}
      <TopicOverview
        id="overview"
        sourceLine="The Hong Kong College of Obstetricians and Gynaecologists (HKCOG) · Guideline No. 5 (Revised July 2020) · HKMJ 2020;26(6):520–525"
        title="Investigations of Premenopausal Women with Abnormal Uterine Bleeding (AUB) — Clinical Reference Guide"
        audienceTag="Premenopausal · Non-Gestational"
        tableHeading="Standard Rule"
        parameters={[
          { label: 'Biopsy Age Gate', value: 'All AUB ≥40 yr', sublabel: '<40 if risk / failed Rx', tone: 'ink' },
          { label: '1st-Line Sampler', value: 'Pipelle (98% Ca)', sublabel: '>85% sample adequacy', tone: 'emerald' },
          { label: 'Cavity Gold Std', value: 'OPH (97% / 92%)', sublabel: '92% HK clinic success', tone: 'slate' },
          { label: '2D Saline SIS', value: '93–94% Sens', sublabel: '5–15 mL normal saline', tone: 'sky' },
          { label: 'D&C Rule', value: 'Avoid 1st-Line D&C', sublabel: 'GA only if OPH fails', tone: 'red' },
          { label: 'Lab Stewardship', value: 'Targeted TFT / Coag', sublabel: 'Order by history/exam', tone: 'slate' },
        ]}
        bottomLine={[
          {
            tag: '[REC 4.1]',
            tone: 'amber',
            content: (
              <>
                <strong>Risk-Based Endometrial Biopsy:</strong> Mandatory in <strong>all women ≥40y with AUB</strong>, and in women <strong>&lt;40y</strong> with any endometrial cancer risk factor (Table 2), persistent AUB, or failure to respond to medical therapy.
              </>
            ),
          },
          {
            tag: '[REC 4.2]',
            tone: 'emerald',
            content: (
              <>
                <strong>TVS + Pipelle First-Line:</strong> Pelvic ultrasound (preferably TVS; TRS if virginal/adolescent) detects fibroids/adenomyosis but <strong>never replaces endometrial biopsy</strong>; premenopausal ET cutoffs are unreliable.
              </>
            ),
          },
          {
            tag: '[REC 4.3]',
            tone: 'sky',
            content: (
              <>
                <strong>Outpatient Hysteroscopy (OPH) Preferred:</strong> Indicated whenever uterine cavity pathology is suspected (97% sens / 92% spec; 92% HK clinic success). Use <strong>minihysteroscopy + &quot;no-touch&quot; vaginoscopy</strong> to reduce pain.
              </>
            ),
          },
          {
            tag: '[REC 4.4]',
            tone: 'red',
            content: (
              <>
                <strong>Discourage Routine First-Line D&amp;C:</strong> Blind D&amp;C is no better than Pipelle, requires GA, and has <strong>no long-term therapeutic value</strong> in AUB (only temporary arrest of acute heavy bleeding).
              </>
            ),
          },
        ]}
      />

      {/* SECTION 2: FIG 1 — HK CANCER CURVE, FIGO CRITERIA & INITIAL WORKUP */}
      <SectionCard
        id="figo-incidence"
        tag="Fig 1"
        title="HK Endometrial Cancer Age Curve, FIGO AUB Parameters & Initial Workup"
        subtitle="(HKCR 2017 / Table 1)"
        headerRight={
          <span className="text-[10.5px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400">
            4.4% Corpus Ca &lt;40y · Peak 50–54y
          </span>
        }
      >
        <div className="space-y-5">
          <div className="space-y-4">
            <SpectrumBar
              label="Biopsy Age Gate (HKCR)"
              sublabel="Incidence / 100,000 (2017)"
              mobileBadge="≥40y Biopsy"
              mobileBadgeTone="red"
              segments={[
                { label: '<35y: 4/100k (Risk-Only)', widthPct: 24, tone: 'emerald' },
                { label: '35–39y: 9/100k ↑', widthPct: 22, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '≥40y: 18 → 66/100k (ALL AUB Biopsy)', widthPct: 54, tone: 'red', borderLeft: 'white' },
              ]}
              ticks={[
                { label: 'Age 30 (4)', align: 'left' },
                { label: '35 (9)', leftPct: 24, bold: true, tone: 'amber' },
                { label: '40 yr Gate (18)', leftPct: 46, bold: true, tone: 'red' },
                { label: 'Peak 50–54y (66/100k)', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="FIGO Cycle Frequency"
              sublabel="Table 1 (Days)"
              segments={[
                { label: 'Frequent: <24d', widthPct: 28, tone: 'amber' },
                { label: 'Normal: 24 – 38 days', widthPct: 44, tone: 'emerald', borderLeft: 'white' },
                { label: 'Infrequent: >38d / Absent', widthPct: 28, tone: 'sky', borderLeft: 'white' },
              ]}
              ticks={[
                { label: 'Short', align: 'left' },
                { label: '24 d', leftPct: 28, bold: true, tone: 'emerald' },
                { label: '38 d', leftPct: 72, bold: true, tone: 'sky' },
                { label: 'Duration normal ≤8d', align: 'right' },
              ]}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] num">
            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between gap-2">
                <span>FIGO AUB Symptom Criteria (Table 1)</span>
                <span className="font-mono text-ink-800 dark:text-sky-300">Chronic = ≥6 mo</span>
              </div>
              <div className="p-2.5 grid grid-cols-2 gap-2 flex-1">
                <div className="p-2 rounded-xs bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                  <div className="font-mono font-bold text-[10.5px] text-ink-900 dark:text-sky-300">Frequency</div>
                  <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
                    Absent (amenorrhoea) · Frequent &lt;24d · <strong>Normal 24–38d</strong> · Infrequent &gt;38d
                  </div>
                </div>
                <div className="p-2 rounded-xs bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                  <div className="font-mono font-bold text-[10.5px] text-ink-900 dark:text-sky-300">Duration</div>
                  <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
                    <strong>Normal ≤8 days</strong> · Prolonged &gt;8 days
                  </div>
                </div>
                <div className="p-2 rounded-xs bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                  <div className="font-mono font-bold text-[10.5px] text-ink-900 dark:text-sky-300">Regularity (Variation*)</div>
                  <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
                    <strong>Normal:</strong> 18–25y ≤9d; 26–41y ≤7d; 42–45y ≤9d · Irregular ≥8–10d
                  </div>
                </div>
                <div className="p-2 rounded-xs bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                  <div className="font-mono font-bold text-[10.5px] text-ink-900 dark:text-sky-300">Flow Volume</div>
                  <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
                    Patient-determined: Light · Normal · <strong>Heavy</strong> (impacts QoL — NICE)
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Targeted Initial Workup (HKCOG §2 &amp; Appendix 1)
              </div>
              <ul className="p-3 space-y-1.5 text-slate-700 dark:text-slate-300 leading-snug">
                <li>
                  • <strong>Core Tests (as clinically indicated):</strong> <strong>(1) CBC</strong> for anaemia, <strong>(2) Pregnancy test</strong>, <strong>(3) Pelvic US</strong> (mass / unsatisfactory exam / failed Rx), <strong>(4) Endometrial assessment</strong>, <strong>(5) Cervical smear</strong> if due.
                </li>
                <li>
                  • <strong>Chlamydia Screening:</strong> Specifically arrange in women presenting with <strong>postcoital bleeding (PCB)</strong> or <strong>intermenstrual bleeding (IMB)</strong>.
                </li>
                <li>
                  • <strong>NO Routine TFT or Coagulopathy Screen:</strong> Order TFT only if thyroid symptoms/goitre; order clotting screen only if <strong>HMB since menarche, FHx coagulopathy, easy bruising, gum bleeding, or epistaxis</strong>.
                </li>
                <li>
                  • <strong>Mandatory Speculum + Bimanual Exam:</strong> Identifies cervical polyp, cervical carcinoma, uterine fibroids, adenomyosis, or ovarian masses.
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
          title="AUB Investigation & Biopsy Selector"
          subtitle="(HKCOG No. 5)"
          onReset={() => {
            setAubAge(36);
            setPattern('hmb');
            setRisks({
              obesityPcos: false,
              lynchFHx: false,
              hormoneTamox: false,
              persistFail: false,
            });
            setMods({
              massUnsat: false,
              cavitySusp: false,
              virginal: false,
              coagThyroid: false,
            });
          }}
          output={
            <ToolOutputBox
              tone={aubResult.tone}
              eyebrow={aubResult.badge}
              title={aubResult.headline}
              copyText={aubResult.copyText}
            >
              <div>
                <strong>Initial Tests:</strong> {aubResult.tests.join(' · ')}
              </div>
              <div>
                <strong>Imaging:</strong> {aubResult.imaging}
              </div>
              <div className="pt-1 border-t border-slate-200/70 dark:border-slate-700/70 font-mono text-[10px] text-ink-800 dark:text-sky-300">
                {aubResult.biopsyPlan}
                {aubResult.notes.length > 0 ? ` · ${aubResult.notes[0]}` : ''}
              </div>
            </ToolOutputBox>
          }
        >
          <RangeStepper
            label="1. Patient Age (Premenopausal)"
            hint={getHkcrRateText(aubAge)}
            value={aubAge}
            min={18}
            max={55}
            onChange={setAubAge}
          />
          <SegmentedControl<AubPattern>
            label="2. Bleeding Pattern"
            value={pattern}
            onChange={setPattern}
            cols={3}
            activeTone={pattern === 'acute' ? 'red' : 'ink'}
            options={[
              { value: 'hmb', label: 'Cyclical HMB', sublabel: 'No IMB/PCB' },
              { value: 'imb_pcb', label: 'IMB / PCB', sublabel: 'Spotting/Coital' },
              { value: 'acute', label: 'Acute Heavy', sublabel: 'Urgent Care' },
            ]}
          />
          <div>
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              3. Endometrial Ca Risk Factors (Table 2)
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <FlagToggle
                label="Obesity / PCOS"
                active={risks.obesityPcos}
                tone="red"
                onToggle={() => setRisks((p) => ({ ...p, obesityPcos: !p.obesityPcos }))}
              />
              <FlagToggle
                label="Lynch / FHx Gyn-GI Ca"
                active={risks.lynchFHx}
                tone="red"
                onToggle={() => setRisks((p) => ({ ...p, lynchFHx: !p.lynchFHx }))}
              />
              <FlagToggle
                label="Unopposed E2 / Tamoxifen"
                active={risks.hormoneTamox}
                tone="red"
                onToggle={() => setRisks((p) => ({ ...p, hormoneTamox: !p.hormoneTamox }))}
              />
              <FlagToggle
                label="Persistent / Failed Med Rx"
                active={risks.persistFail}
                tone="red"
                onToggle={() => setRisks((p) => ({ ...p, persistFail: !p.persistFail }))}
              />
            </div>
          </div>
          <div>
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              4. Exam &amp; Access Modifiers
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <FlagToggle
                label="Pelvic Mass / Unsat Exam"
                active={mods.massUnsat}
                tone="amber"
                onToggle={() => setMods((p) => ({ ...p, massUnsat: !p.massUnsat }))}
              />
              <FlagToggle
                label="Suspected Polyp / Cavity Lesion"
                active={mods.cavitySusp}
                tone="amber"
                onToggle={() => setMods((p) => ({ ...p, cavitySusp: !p.cavitySusp }))}
              />
              <FlagToggle
                label="Virginal / Difficult Access"
                active={mods.virginal}
                tone="amber"
                onToggle={() => setMods((p) => ({ ...p, virginal: !p.virginal }))}
              />
              <FlagToggle
                label="Coagulopathy / Thyroid Sx"
                active={mods.coagThyroid}
                tone="amber"
                onToggle={() => setMods((p) => ({ ...p, coagThyroid: !p.coagThyroid }))}
              />
            </div>
          </div>
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          tagTone="red"
          title="FIGO Symptom & Coagulopathy Classifier"
          subtitle="(Table 1 / §2)"
          onReset={() => {
            setAgeBand('26to41');
            setFreq(28);
            setDur(5);
            setVariation(4);
            setFigoChecks({
              heavyQol: false,
              chronic6m: true,
              menarcheHmb: false,
              coagSigns: false,
            });
          }}
          output={
            <ToolOutputBox
              tone={figoResult.tone}
              eyebrow="FIGO Table 1 Evaluation"
              title={figoResult.badge}
              copyText={figoResult.copyText}
            >
              <div className="font-semibold text-slate-900 dark:text-white">
                {figoResult.summaryLine}
              </div>
              <div
                className={`pt-1 border-t border-slate-200/70 dark:border-slate-700/70 font-mono text-[10px] ${
                  figoResult.needsCoag
                    ? 'text-red-700 dark:text-red-300 font-bold'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {figoResult.coagLine}
              </div>
            </ToolOutputBox>
          }
        >
          <SegmentedControl<FigoAgeBand>
            label="Age Band (Sets Normal Regularity Variation*)"
            value={ageBand}
            onChange={setAgeBand}
            cols={3}
            options={[
              { value: '18to25', label: '18–25 yr', sublabel: '≤9d' },
              { value: '26to41', label: '26–41 yr', sublabel: '≤7d' },
              { value: '42to45', label: '42–45 yr', sublabel: '≤9d' },
            ]}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <RangeStepper
              label="Cycle (d)"
              displayValue={`${freq} d`}
              value={freq}
              min={14}
              max={60}
              onChange={setFreq}
              compact
            />
            <RangeStepper
              label="Duration"
              displayValue={`${dur} d`}
              value={dur}
              min={1}
              max={16}
              onChange={setDur}
              compact
            />
            <RangeStepper
              label="Variation"
              displayValue={`${variation} d`}
              value={variation}
              min={0}
              max={20}
              onChange={setVariation}
              compact
            />
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            {FIGO_CHECK_ITEMS.map((item, idx) => (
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
                value={figoChecks[item.id]}
                onToggle={() =>
                  setFigoChecks((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                }
              />
            ))}
          </div>
        </ToolCard>
      </section>

      {/* SECTION 4: FIG 2 — EVALUATION FLOWCHART */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="Clinical Evaluation of Premenopausal AUB Flowchart"
        subtitle="(HKCOG Appendix 2)"
        rootEyebrow="Mandatory Initial Evaluation (All Premenopausal AUB)"
        rootTitle="Menstrual History · General, Abdominal, Speculum & Bimanual Exam · Pregnancy Test · CBC · Smear (if due) · Chlamydia (if IMB/PCB)"
        urgentCallout={
          <>
            <strong>Acute Severe AUB / Unstable / Positive UPT?</strong> → Immediate Acute Stabilisation / Early Pregnancy Pathway
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'lowrisk', label: '<40 Low-Risk' },
          { id: 'highrisk', label: '≥40 / Risk' },
          { id: 'cavity', label: 'Cavity Lesion' },
          { id: 'inpatient', label: 'GA / Failed OP' },
        ]}
        branches={[
          {
            id: 'lowrisk',
            stepTag: 'Age <40 · No Risk Factors',
            title: 'Trial Medical Therapy',
            tone: 'emerald',
            body: (
              <ul className="space-y-1">
                <li>
                  • Routine endometrial biopsy <strong>NOT required</strong> if normal exam &amp; no Table 2 risk factors
                </li>
                <li>
                  • Arrange <strong>TVS / TRS</strong> if pelvic mass or exam unsatisfactory
                </li>
                <li>• Targeted TFT / coag screen only if clinically indicated</li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">
                If persistent / fails Rx → Biopsy + US
              </span>
            ),
          },
          {
            id: 'highrisk',
            stepTag: 'Age ≥40 OR High-Risk',
            title: 'TVS + Outpatient Pipelle',
            tone: 'amber',
            body: (
              <ul className="space-y-1">
                <li>
                  • Mandatory for <strong>all AUB ≥40y</strong>
                </li>
                <li>
                  • Mandatory &lt;40y if obesity, PCOS, Lynch, FHx, unopposed E2, tamoxifen, persistent AUB, or failed Rx
                </li>
                <li>
                  • <strong>Pipelle</strong> detects <strong>98%</strong> of endometrial cancers
                </li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">
                US does NOT replace biopsy
              </span>
            ),
          },
          {
            id: 'cavity',
            stepTag: 'Suspected Cavity Lesion',
            title: 'Outpatient Hysteroscopy',
            tone: 'sky',
            body: (
              <ul className="space-y-1">
                <li>• Suspected polyp, submucosal fibroid, or focal endometrial lesion</li>
                <li>
                  • <strong>OPH:</strong> 97% sens / 92% spec; direct visualisation + biopsy
                </li>
                <li>
                  • <strong>2D SIS (5–15 mL):</strong> alternative if further lesion mapping needed
                </li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-sky-800 dark:text-sky-300">
                Prefer vaginoscopy / minihysteroscopy
              </span>
            ),
          },
          {
            id: 'inpatient',
            stepTag: 'OP Impossible / GA Needed',
            title: 'Inpatient Hysteroscopy + D&C',
            tone: 'red',
            body: (
              <ul className="space-y-1">
                <li>• Tight cervical os, severe pain, distorted cavity, or inadequate OP biopsy</li>
                <li>• Patients already requiring GA for operative polypectomy / myomectomy</li>
                <li>
                  • Virginal/adolescent: consider <strong>TRS</strong> or <strong>Pelvic MRI</strong> first
                </li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-red-700 dark:text-red-400">
                Never routine 1st-line blind D&amp;C
              </span>
            ),
          },
        ]}
        bottomContent={
          <div className="space-y-2">
            <div className="border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/25 rounded-xs px-4 py-2.5 text-[11.5px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300 mr-1.5">
                Outpatient Triple-Assessment Equivalence
              </span>
              A combined outpatient strategy of <strong>TVS + Pipelle endometrial biopsy + Outpatient Hysteroscopy</strong> achieves equivalent diagnostic efficacy to inpatient hysteroscopy and D&amp;C under general anaesthesia — with faster recovery and lower cost.
            </div>
            <div className="border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 rounded-xs px-4 py-2 text-[11px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-red-700 dark:text-red-400 mr-1.5">
                Histology &amp; Persistent Bleeding Safety-Net
              </span>
              Benign biopsy with persistent/worsening AUB or focal cavity suspicion warrants <strong>direct hysteroscopic visualisation</strong> (blind Pipelle samples ~4% of surface area and can miss focal polyps/lesions). Manage endometrial hyperplasia per <strong>HKCOG Guideline No. 16</strong>.
            </div>
          </div>
        }
      />

      {/* SECTION 5: FIG 3 — FIVE ENDOMETRIAL MODALITIES */}
      <SectionCard
        id="modalities"
        tag="Fig 3"
        title="Five Endometrial Assessment Modalities & Diagnostic Accuracy"
        subtitle="(HKCOG §3.1–3.5)"
        bodyClassName="p-0"
        headerRight={
          <div className="flex items-center gap-2.5 text-[10.5px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs" />
              1st-Line OP
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-sky-600 rounded-xs" />
              2nd-Line / Targeted
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-red-600 rounded-xs" />
              Reserved (GA)
            </span>
          </div>
        }
      >
        {/* Mobile-First Stacked Modality Cards */}
        <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-800">
          {MODALITY_DATA.map((item) => (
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
              <div className="space-y-1">
                <div className="font-mono text-[10px] font-semibold text-sky-800 dark:text-sky-300">
                  {item.metricLabel}
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-xs overflow-hidden">
                  <div className={`h-full ${item.barCls}`} style={{ width: `${item.pct}%` }} />
                </div>
              </div>
              <div className="text-[10.5px] text-slate-800 dark:text-slate-200">
                <strong>Use:</strong> {item.indication}
              </div>
              <p className="text-[10.5px] text-slate-600 dark:text-slate-300 leading-snug">
                {item.note}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop & Print Comparison Table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse num min-w-[780px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-4 font-semibold w-52">Modality / Technique</th>
                <th className="py-2.5 px-3 font-semibold w-44">Diagnostic Performance</th>
                <th className="py-2.5 px-3 font-semibold w-44">HKCOG Indication</th>
                <th className="py-2.5 px-3 font-semibold">Clinical Pearls &amp; Limitations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {MODALITY_DATA.map((item) => (
                <tr key={item.name} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-4 align-top">
                    <div className="font-semibold text-slate-900 dark:text-white leading-tight">
                      {item.name}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.sub}
                    </div>
                    <div className="mt-1">
                      <EvidencePill label={item.tag} tone={item.tone} />
                    </div>
                  </td>
                  <td className="py-2.5 px-3 align-top">
                    <div className="font-mono text-[10.5px] font-semibold text-ink-900 dark:text-sky-300 leading-snug">
                      {item.metricLabel}
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-xs overflow-hidden mt-1.5">
                      <div className={`h-full ${item.barCls}`} style={{ width: `${item.pct}%` }} />
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-medium text-slate-800 dark:text-slate-200 align-top leading-snug">
                    {item.indication}
                  </td>
                  <td className="py-2.5 px-3 text-[11px] text-slate-600 dark:text-slate-300 leading-snug align-top">
                    {item.note}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ET Caveat & HK Audit Footer */}
        <div className="px-4 sm:px-5 py-3 bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 grid sm:grid-cols-2 gap-3 text-[11px] num">
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900">
            <div className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">
              Why Endometrial Thickness (ET) Cutoffs Fail in Premenopausal Women
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              While postmenopausal ET averages separate pathology (Smith-Bindman: normal <strong>4 mm</strong>, polyp <strong>10 mm</strong>, hyperplasia <strong>14 mm</strong>, cancer <strong>20 mm</strong>), premenopausal cyclical thickness overlaps extensively with pathology — <strong>never rely on ET alone to exclude malignancy</strong>.
            </p>
          </div>
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-900">
            <div className="font-mono text-[10px] font-bold uppercase text-sky-800 dark:text-sky-300">
              HK 2014 Audit Context &amp; Alternative Samplers
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              Of 3,075 operative hysteroscopies in HK, <strong>80% (2,468)</strong> were polypectomies and <strong>12% (380)</strong> myomectomies. Alternative biopsy devices (Novak, Tis-u-Trap, Vabra [42% vs 4% surface], Endorette, Tao Brush, Cytospat, Accurette, Explora, Z-sampler) show no overall adequacy superiority over <strong>Pipelle</strong>.
            </p>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 6: FIG 4A & 4B — SPECIAL SCENARIOS & TABLE 2 / APPENDIX 1 */}
      <section id="special-groups" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard
          tag="Fig 4A"
          title="Special Clinical Scenarios"
          subtitle="(§2–3.4)"
          headerRight={
            <span className="font-mono text-[10.5px] font-bold text-ink-800 dark:text-sky-300">
              Tailored Access
            </span>
          }
          bodyClassName="p-4 space-y-2.5 text-xs flex-1 flex flex-col justify-between"
          className="flex flex-col"
        >
          <div className="space-y-2">
            <div className="p-2.5 rounded-xs border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-sky-800 dark:text-sky-300 mt-0.5 shrink-0">01</span>
              <div className="leading-snug text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Adolescents &amp; Virginal Women:</strong> When vaginal access is difficult or impossible, offer <strong>transrectal ultrasonography (TRS)</strong> (better image resolution than TAS without significant discomfort) or <strong>Pelvic MRI</strong>.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 mt-0.5 shrink-0">02</span>
              <div className="leading-snug text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Nulliparous / Tight Cervical Os:</strong> Reduce outpatient hysteroscopy failure by using a smaller-diameter <strong>minihysteroscope</strong> and a <strong>&quot;no-touch&quot; vaginoscopic approach</strong> (quicker, less painful, higher completion).
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-amber-200 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-amber-800 dark:text-amber-300 mt-0.5 shrink-0">03</span>
              <div className="leading-snug text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Postcoital (PCB) &amp; Intermenstrual Bleeding (IMB):</strong> Perform speculum exam to exclude cervical polyp/carcinoma, check <strong>cervical smear if due</strong>, and arrange <strong>Chlamydia screening</strong>.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 mt-0.5 shrink-0">04</span>
              <div className="leading-snug text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Fibroid vs Adenomyosis Ambiguity:</strong> When TVS cannot clearly differentiate uterine fibroid from adenomyosis or map submucosal intracavitary growth, <strong>Pelvic MRI</strong> (adenomyosis sens 77% vs TVS 72%) adds targeted value.
              </div>
            </div>
          </div>
          <div className="px-3 py-2 rounded-xs bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-[10.5px] text-red-900 dark:text-red-200">
            <strong>Exclusion Scope:</strong> Postmenopausal bleeding carries a markedly higher malignancy risk and different diagnostic thresholds — manage under dedicated PMB guidelines.
          </div>
        </SectionCard>

        <SectionCard
          tag="Fig 4B"
          title="Table 2 Risk Factors & Appendix 1 Exam"
          subtitle="(Biopsy Triggers)"
          headerRight={
            <span className="font-mono text-[10.5px] font-bold text-red-700 dark:text-red-400">
              Any Age Biopsy
            </span>
          }
          bodyClassName="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-3 text-xs"
          className="flex flex-col"
        >
          <div>
            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Table 2 — Endometrial Cancer Risk Factors (Biopsy Irrespective of Age)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
              {[
                { letter: 'a.', label: 'Obesity', high: true },
                { letter: 'b.', label: 'Polycystic ovarian syndrome (PCOS)', high: true },
                { letter: 'c.', label: 'Lynch syndrome (HNPCC)', high: true },
                { letter: 'd.', label: 'Family Hx of Gyn & GI malignancy', high: true },
                { letter: 'e.', label: 'Unopposed oestrogen therapy', high: false },
                { letter: 'f.', label: 'Tamoxifen therapy', high: false },
                { letter: 'g.', label: 'Persistent or long-standing AUB', high: false },
                { letter: 'h.', label: 'Not responding to medical treatment', high: false },
              ].map((item) => (
                <div
                  key={item.letter}
                  className={`px-2.5 py-1.5 rounded-xs border ${
                    item.high
                      ? 'bg-red-50/50 dark:bg-red-950/25 border-red-200 dark:border-red-900'
                      : 'bg-amber-50/60 dark:bg-amber-950/25 border-amber-200 dark:border-amber-900'
                  }`}
                >
                  <span
                    className={`font-mono font-bold mr-1 ${
                      item.high
                        ? 'text-red-700 dark:text-red-400'
                        : 'text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {item.letter}
                  </span>
                  <span className="text-slate-800 dark:text-slate-200">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            <div className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-mono text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300">
              Appendix 1 — Structured Physical Examination
            </div>
            <div className="p-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10.5px] text-slate-700 dark:text-slate-300 leading-snug">
              <div>
                <strong>General:</strong> Pallor, thyroid enlargement / goitre, bleeding signs (bruising, petechiae), BMI.
              </div>
              <div>
                <strong>Abdominal:</strong> Palpable abdominal or pelvic mass (large fibroid / ovarian tumour).
              </div>
              <div>
                <strong>Pelvic (Speculum + Bimanual):</strong> Cervical polyp/Ca, uterine size/contour (fibroid/adenomyosis), adnexal mass.
              </div>
            </div>
          </div>
        </SectionCard>
      </section>

      {/* SECTION 7: FIG 5 — ACUTE VS CHRONIC AUB TRIAGE */}
      <SectionCard
        id="acute-aub"
        tag="Fig 5"
        tagTone="red"
        title="Chronic vs Acute AUB Triage & Diagnostic Sequencing"
        subtitle="(FIGO / HKCOG §2–3)"
        headerRight={
          <span className="font-mono text-[10.5px] font-bold text-amber-800 dark:text-amber-300">
            Exclude Pregnancy · Assess Haemodynamics
          </span>
        }
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'chronic-low',
              badge: 'Chronic AUB (<40)',
              subtitle: 'Outpatient',
              title: 'Low-Risk Premenopausal Presentation',
              tone: 'emerald',
              criteria: 'Normal pelvic exam, no Table 2 risk factors, negative pregnancy test, stable.',
              items: [
                <>
                  Check <strong>CBC</strong>; cervical smear if due; Chlamydia if IMB/PCB.
                </>,
                <>
                  Endometrial biopsy <strong>not routinely required</strong> initially.
                </>,
                <>Initiate medical therapy &amp; review QoL response.</>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">
                  Escalate to TVS + Pipelle if fails Rx
                </span>
              ),
            },
            {
              id: 'chronic-high',
              badge: '≥40 / High-Risk',
              subtitle: 'One-Stop Clinic',
              title: 'Structural or Endometrial Ca Risk Tier',
              tone: 'amber',
              criteria: 'Age ≥40y, Table 2 risk factors, pelvic mass, persistent AUB, or failed medical therapy.',
              items: [
                <>
                  <strong>1st-Line:</strong> <strong>TVS</strong> (or TRS if virginal) + <strong>Pipelle biopsy</strong>.
                </>,
                <>
                  <strong>Cavity Suspicion:</strong> <strong>Outpatient hysteroscopy</strong> (97%/92%) or 2D SIS.
                </>,
                <>
                  <strong>MRI</strong> only if fibroid vs adenomyosis unclear or vaginal access impossible.
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">
                  Triple OP assessment = Inpatient GA
                </span>
              ),
            },
            {
              id: 'acute-severe',
              badge: 'Acute Severe AUB',
              subtitle: 'Immediate Care',
              title: 'Acute Nongestational Heavy Bleeding',
              tone: 'red',
              criteria: 'Heavy bleeding requiring immediate intervention to minimise or prevent further blood loss.',
              items: [
                <>
                  Immediate <strong>UPT</strong> (exclude ectopic/miscarriage), CBC, group &amp; save, clotting if indicated.
                </>,
                <>Haemodynamic resuscitation + acute medical haemostasis.</>,
                <>
                  <strong>D&amp;C Role:</strong> Stops acute heavy bleeding <em>temporarily</em> only if medical/OP measures fail (no long-term cure).
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-red-800 dark:text-red-300">
                  Arrange full chronic workup once stable
                </span>
              ),
            },
          ]}
          bundleTitle="HKCOG Practical Clinic Quality Bundle"
          bundleItems={[
            <>
              <strong>QoL-Centred HMB Assessment:</strong> Judge HMB by physical, social, emotional, and material impact rather than objective mL measurement.
            </>,
            <>
              <strong>Avoid Over-Testing:</strong> Do not order routine TFT, clotting profiles, or MRI in unselected uncomplicated menorrhagia.
            </>,
            <>
              <strong>Optimise OP Comfort:</strong> Adopt &quot;no-touch&quot; vaginoscopic minihysteroscopy to achieve &gt;90% outpatient completion without GA.
            </>,
            <>
              <strong>Track Histology &amp; Recurrence:</strong> Always verify adequate Pipelle tissue; if inadequate or bleeding persists, proceed to hysteroscopy.
            </>,
          ]}
        />
      </SectionCard>

      {/* SECTION 8: TABLE 1 — OFFICIAL RECOMMENDATIONS §4.1–4.4 */}
      <SectionCard
        id="recommendations"
        tag="Tbl 1"
        title="Summary of Official HKCOG Guideline No. 5 Recommendations"
        subtitle="(§4.1–4.4)"
        bodyClassName="p-0"
      >
        {/* Mobile-First List */}
        <div className="md:hidden print:hidden divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {RECS_ROWS.map((row) => (
            <div key={row.clause} className="px-4 py-2.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {row.clause} {row.domain}
                </span>
                <EvidencePill label={row.badge} tone={row.tone} />
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                {row.text}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop & Print Table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse min-w-[640px] num">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2 px-4 font-semibold w-20">Clause</th>
                <th className="py-2 px-3 font-semibold w-48">Domain</th>
                <th className="py-2 px-4 font-semibold">HKCOG Guideline No. 5 (Revised July 2020) Recommendation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11.5px]">
              {RECS_ROWS.map((row) => (
                <tr key={row.clause}>
                  <td className="py-2.5 px-4 font-mono font-bold text-ink-900 dark:text-sky-300">
                    {row.clause}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">
                    {row.domain}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300 leading-snug">
                    {row.text}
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
                title: 'Hong Kong Cancer Registry Trend (2007 vs 2017): Why HKCOG Set the Age Gate at 40 Years',
                badge: 'HKCR 2017',
                tone: 'amber',
                content: (
                  <p>
                    Unlike the 2001 HKCOG edition (which focused exclusively on women &lt;40) or NICE&apos;s 45-year threshold, the revised July 2020 HKCOG guideline reflects rising local incidence among younger Hong Kong women. Between 2007 and 2017, age-specific corpus cancer incidence doubled at age 30 (<strong>2 → 4 per 100,000</strong>) and rose 50% at age 35 (<strong>6 → 9 per 100,000</strong>), reaching <strong>18 per 100,000 at age 40</strong> before surging to <strong>66 per 100,000 at age 50</strong> (peak 50–54y). Consequently, HKCOG sets a clear <strong>≥40-year universal biopsy threshold</strong> for AUB, paired with strict risk-factor screening below age 40.
                  </p>
                ),
              },
              {
                title: 'Pipelle vs Vabra vs D&C & Vaginoscopic Minihysteroscopy Evidence',
                badge: 'Evidence',
                tone: 'sky',
                content: (
                  <p>
                    A 60-study meta-analysis confirmed <strong>Pipelle</strong> performs as well as D&amp;C and equal/superior to alternative samplers in adequacy (<strong>&gt;85%</strong> vs 98% for D&amp;C) and carcinoma detection (<strong>98%</strong>), with less pain and lower cost. Although one classic study showed Vabra sampled 42% of the endometrial surface versus 4% for Pipelle, subsequent studies found no overall specimen adequacy advantage for Vabra over Pipelle. For cavity evaluation, a <strong>&quot;no-touch&quot; vaginoscopic approach</strong> with a smaller-diameter <strong>minihysteroscope</strong> avoids speculum/tenaculum trauma, proving quicker, less painful, and more successful—especially in nulliparous women.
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
        title="Gynaecology Escalation, One-Stop OPH & Inpatient Triage Matrix"
        subtitle="(HKCOG No. 5)"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Immediate ED / Acute Gynae',
            tone: 'red',
            items: [
              <>
                <strong>Acute Severe AUB:</strong> Haemodynamic instability, severe symptomatic anaemia, or flooding requiring urgent haemostasis.
              </>,
              <>
                <strong>Positive Pregnancy Test + Bleeding:</strong> Suspected ectopic pregnancy, miscarriage, or gestational trophoblastic disease.
              </>,
              <>
                <strong>Suspected Cervical Malignancy:</strong> Visible friable/ulcerated cervical mass on speculum exam (urgent colposcopy/gynae-oncology).
              </>,
              <>
                <strong>Acute Pelvic Mass Complication:</strong> Suspected ovarian torsion, rupture, or acute degenerating fibroid.
              </>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'Gynae / One-Stop OPH Clinic',
            tone: 'amber',
            items: [
              <>
                <strong>All AUB ≥40y or Table 2 Risk Factors:</strong> Arrange prompt Pipelle endometrial biopsy + pelvic ultrasound.
              </>,
              <>
                <strong>Suspected Cavity Lesion:</strong> Endometrial polyp, submucosal fibroid, or abnormal TVS → <strong>Outpatient Hysteroscopy</strong>.
              </>,
              <>
                <strong>Inadequate Biopsy / Failed OP OPH:</strong> Schedule inpatient day-case hysteroscopy ± D&amp;C under GA.
              </>,
              <>
                <strong>Hyperplasia / Malignancy Histology:</strong> Urgent gynaecology/oncology pathway (Hyperplasia per HKCOG Guideline No. 16).
              </>,
            ],
          },
          {
            priorityLabel: 'Routine / Primary',
            title: 'Medical Trial & Safety-Net',
            tone: 'slate',
            items: [
              <>
                Women <strong>&lt;40y with low risk and normal pelvic examination</strong> may start medical treatment with iron replacement if anaemic; re-evaluate with <strong>pelvic US + endometrial biopsy</strong> if symptoms persist or fail to respond.
              </>,
            ],
          },
        ]}
        sourceNote={
          <>
            Source: <em>HKCOG Guidelines Number 5 (Revised July 2020): Guideline on investigations of premenopausal women with abnormal uterine bleeding</em> (HKMJ 2020;26(6):520–525).
          </>
        }
      />
    </div>
  );
}
