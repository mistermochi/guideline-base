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

type RouteSx = 'asx' | 'hmb' | 'bulk' | 'subfert';
type RouteGoal = 'fertility' | 'uterus' | 'complete';
type RouteSite = 'submucosal' | 'intramural' | 'subserosal';
type ConsentProc = 'myo' | 'hyst' | 'uae';

interface ModalityRow {
  name: string;
  section: string;
  tag: string;
  tagTone: ClinicalTone;
  role: string;
  fertility: string;
  note: string;
}

const MODALITY_DATA: ModalityRow[] = [
  {
    name: 'Expectant Management',
    section: 'HKCOG §5',
    tag: 'Standard',
    tagTone: 'emerald',
    role: 'Grade C (IV) · Asx Norm',
    fertility: 'Preserved · Uterus Kept',
    note: 'Reasonable in most asymptomatic women (>50% of cases). Slow growth pre-menopause, shrinks post-menopause. No prophylactic surgery (C).',
  },
  {
    name: 'Pre-Op GnRH Agonist',
    section: 'HKCOG §6–§7 (Short-Term)',
    tag: 'Selective / Adjunct',
    tagTone: 'sky',
    role: 'Grade A (Ia) · Pre-Op',
    fertility: 'Temporary Suppression',
    note: 'Improves pre/post-op Hb, ↓ volume/blood loss/vertical incision/stay, ↑ VH rate. Caveat: menopausal Sx, bone loss, obscured myomectomy planes.',
  },
  {
    name: 'Total Hysterectomy (VH / Lap / Abd)',
    section: 'HKCOG §7.1',
    tag: 'Standard',
    tagTone: 'emerald',
    role: 'Grade C · Definitive',
    fertility: 'No Future Pregnancy',
    note: 'Eliminates symptoms & recurrence permanently; high QoL. Prefer VH → Lap → Abd per expertise. Transfusion ↑ >500 g; menopause 3.7–4.4y earlier.',
  },
  {
    name: 'Supracervical (Subtotal) Hysterectomy',
    section: 'HKCOG §7.1 (Laparotomy)',
    tag: 'Selective / Adjunct',
    tagTone: 'sky',
    role: 'No QoL Superiority',
    fertility: 'No Future Pregnancy',
    note: 'Shorter op time & less blood loss/fever, but NO proven sexual, bladder, or bowel benefit; higher cyclical bleeding up to 1 year post-op.',
  },
  {
    name: 'Myomectomy (Abdominal / Laparoscopic)',
    section: 'HKCOG §7.2',
    tag: 'Standard',
    tagTone: 'emerald',
    role: 'Grade C · Uterus-Sparing',
    fertility: 'Preserved (~50–61% Conc)',
    note: 'Resolves ~90% HMB, 67% pain; <1% intra-op hyst. Recurrence 27% (single) / 59% (multiple). Elective CS generally advised if cavity entered.',
  },
  {
    name: 'Hysteroscopic Myomectomy',
    section: 'HKCOG §4.3 / §7.2',
    tag: 'Standard',
    tagTone: 'emerald',
    role: 'Submucosal 1st-Line',
    fertility: 'Preserved · Cavity Restored',
    note: 'Minimally invasive resection for submucosal fibroids. Complete excision of intramural component boosts success & reduces recurrence.',
  },
  {
    name: 'Uterine Artery Embolization (UAE)',
    section: 'HKCOG §8',
    tag: 'Selective / Adjunct',
    tagTone: 'sky',
    role: 'Acceptable Alternative',
    fertility: 'Caution (Not 1st Subfert)',
    note: 'For uterus preservation in symptomatic women avoiding surgery. ~40% PES; premature ovarian failure & higher pregnancy loss/preterm risk.',
  },
  {
    name: 'MRI-Guided Focused Ultrasound (MRgFUS)',
    section: 'HKCOG §4.4 / §9',
    tag: 'Selective / Adjunct',
    tagTone: 'sky',
    role: 'Emerging Non-Invasive',
    fertility: 'Uncertain Long-Term',
    note: 'Non-invasive thermal ablation requiring pre-procedure MRI mapping. Limited comparative long-term efficacy data in HKCOG 2009.',
  },
  {
    name: 'Myolysis (Thermal / Cryo)',
    section: 'HKCOG §13',
    tag: 'Restricted / Expt',
    tagTone: 'amber',
    role: 'Grade C · Experimental',
    fertility: 'Avoid (Unknown Rupture)',
    note: 'Must NOT be offered as a routine clinical service (Grade C). Effect on subsequent pregnancy and uterine rupture risk largely unknown.',
  },
];

interface AlternativeRow {
  intervention: string;
  grade: string;
  gradeTone: ClinicalTone;
  futurePreg: string;
  futureTone: ClinicalTone;
  position: string;
}

const ALTERNATIVE_ROWS: AlternativeRow[] = [
  {
    intervention: 'Pre-Op GnRH Agonist',
    grade: 'A (Ia)',
    gradeTone: 'emerald',
    futurePreg: 'Short-Term',
    futureTone: 'slate',
    position:
      'Facilitates hysterectomy/myomectomy (↑Hb, ↓size/blood loss/stay). Beware osteoporosis, menopausal Sx & obscured myomectomy planes.',
  },
  {
    intervention: 'Long-Term Medical Rx',
    grade: 'C',
    gradeTone: 'amber',
    futurePreg: 'Limited',
    futureTone: 'slate',
    position:
      'GnRH ± add-back, progestins, mifepristone, SERMs, SPRMs: insufficient data (longest trial 2y) to recommend prolonged therapy.',
  },
  {
    intervention: 'Uterine Artery Embolization',
    grade: 'Alt / C',
    gradeTone: 'sky',
    futurePreg: 'Caution',
    futureTone: 'red',
    position:
      'Acceptable uterus-sparing option when declining surgery; ~40% PES & ovarian failure risk; avoid 1st-line for subfertility (C).',
  },
  {
    intervention: 'MRgFUS / Focused US',
    grade: 'Emerging',
    gradeTone: 'slate',
    futurePreg: 'Uncertain',
    futureTone: 'slate',
    position:
      'Non-invasive MRI-guided thermal ablation; explicit indication for pre-treatment pelvic MRI mapping (§4.4).',
  },
  {
    intervention: 'Uterine Artery Occlusion',
    grade: 'Limited',
    gradeTone: 'slate',
    futurePreg: 'Uncertain',
    futureTone: 'slate',
    position:
      'Surgical uterine artery ligation/occlusion induces transient uterine ischaemia; fewer comparative data than UAE.',
  },
  {
    intervention: 'Myolysis (§13)',
    grade: 'Expt (C)',
    gradeTone: 'red',
    futurePreg: 'Avoid',
    futureTone: 'red',
    position:
      'Experimental — should NOT be offered as a routine clinical service. Pregnancy safety & uterine rupture risk largely unknown.',
  },
];

export function HkcogFibroidPage() {
  // Tool 1A: Management & Surgical Route Selector
  const [routeSx, setRouteSx] = useState<RouteSx>('hmb');
  const [routeGoal, setRouteGoal] = useState<RouteGoal>('fertility');
  const [routeSite, setRouteSite] = useState<RouteSite>('submucosal');
  const [sizeWks, setSizeWks] = useState(12);
  const [multiple, setMultiple] = useState(false);
  const [anaemia, setAnaemia] = useState(false);
  const [highRisk, setHighRisk] = useState(false);
  const [rapidPostMeno, setRapidPostMeno] = useState(false);

  const resetRoute = () => {
    setRouteSx('hmb');
    setRouteGoal('fertility');
    setRouteSite('submucosal');
    setSizeWks(12);
    setMultiple(false);
    setAnaemia(false);
    setHighRisk(false);
    setRapidPostMeno(false);
  };

  const sizeHint =
    sizeWks >= 18
      ? '≥18 wks (~>500 g): ↑ transfusion risk'
      : sizeWks > 12
      ? '>12 wks: Limits vaginal/lap route'
      : '≤12 wks: Vaginal / Lap feasible';

  const routeOut = useMemo(() => {
    let tone: 'emerald' | 'sky' | 'amber' | 'red' | 'slate' = 'emerald';
    let eyebrow = '';
    let primary = '';
    let secondary = '';
    const notes: string[] = [];

    if (rapidPostMeno) {
      eyebrow = 'URGENT HYSTERECTOMY EVAL';
      tone = 'red';
      primary = 'Rapid Post-Menopausal Enlargement: Recommend Hysterectomy to Exclude Sarcoma (0.27%)';
      secondary = 'Obtain pelvic US (and selective MRI if mass characteristics uncertain); do not offer UAE or expectant surveillance.';
      notes.push('Rapid enlargement post-menopause is the sole indication for hysterectomy in an asymptomatic fibroid (§7.1).');
    } else if (routeSx === 'asx') {
      eyebrow = 'EXPECTANT (§5 · Grade C IV)';
      tone = 'emerald';
      primary = 'Expectant Management — Reassurance & Clinical Observation';
      secondary = 'Do NOT recommend prophylactic hysterectomy to avoid future growth morbidity (Grade C). Majority regress after menopause.';
      notes.push('Review only if new HMB, pressure symptoms, urinary retention, or rapid post-menopausal enlargement develop.');
    } else if (routeSx === 'subfert' || routeGoal === 'fertility') {
      eyebrow = 'MYOMECTOMY (§7.2 · Grade C)';
      tone = 'sky';
      if (routeSite === 'submucosal') {
        primary = 'Hysteroscopic Myomectomy (Evaluate with TV US / SIS + Diagnostic Hysteroscopy)';
        secondary = 'Ensure complete resection of intramural component to maximise success and reduce recurrence.';
      } else if (sizeWks <= 14 && !multiple) {
        primary = 'Laparoscopic or Abdominal Myomectomy (Guided by Location & Surgical Expertise)';
        secondary = 'Consider pelvic MRI if adenomyoma must be excluded prior to myomectomy (§4.4).';
      } else {
        primary = 'Abdominal (or Expert Laparoscopic) Myomectomy — Uterus & Fertility Preserving';
        secondary = 'Counsel ~50–61% conception rate, ↓ miscarriage, <1% intra-op hysterectomy, and elective CS if cavity entered.';
      }
      notes.push(`Recurrence risk: ${multiple ? '59% (26% re-operation)' : '27% (11% hysterectomy)'}.`);
      notes.push('Avoid UAE as 1st-line when primary complaint is subfertility (Grade C).');
    } else if (routeGoal === 'uterus' || highRisk) {
      eyebrow = 'UAE OR MYOMECTOMY (§7.2 / §8)';
      tone = 'amber';
      primary = highRisk
        ? 'Uterine Artery Embolization (UAE) — Preferred Non-Surgical Uterus-Sparing Option'
        : routeSite === 'submucosal'
        ? 'Hysteroscopic Myomectomy OR Uterine Artery Embolization (UAE)'
        : 'Uterine Artery Embolization (UAE) OR Myomectomy (Shared Decision)';
      secondary = 'UAE avoids major surgical morbidity; counsel ~40% post-embolization syndrome, ovarian failure risk & re-intervention.';
      notes.push('No long-term medical regimen recommended (C). Myolysis is experimental only (C).');
    } else {
      eyebrow = 'HYSTERECTOMY (§7.1 · Grade C)';
      tone = 'slate';
      if (sizeWks <= 12) {
        primary = 'Total Hysterectomy — Vaginal (Preferred if Feasible) or Laparoscopic Route';
        secondary = 'Definitive cure of HMB & recurrence; note HK non-prolapse VH requires high surgical expertise.';
      } else {
        primary = 'Total Hysterectomy — Laparoscopic (Expert) or Abdominal Route';
        secondary = 'Total preferred over supracervical (avoids cyclical bleeding with no sexual/bladder downside).';
      }
      if (sizeWks >= 18) {
        notes.push('Large uterus (>500 g): increased blood transfusion risk — optimise Hb & group/save.');
      }
      notes.push('Counsel earlier menopause by 3.7y (2 ovaries kept) or 4.4y (1 ovary removed).');
    }

    if (anaemia && routeSx !== 'asx' && !rapidPostMeno) {
      notes.push('Pre-Op GnRH Agonist (Grade A Ia): improves pre/post-op Hb & shrinks bulk; note obscured planes if myomectomy.');
    }

    const copyText = `HKCOG No. 13 Selector (${eyebrow}, ${routeSite}, ${sizeWks}w): ${primary}. ${secondary}${
      notes.length ? ` Key Points: ${notes.join(' ')}` : ''
    }`;

    return { tone, eyebrow, primary, secondary, notes, copyText };
  }, [routeSx, routeGoal, routeSite, sizeWks, multiple, anaemia, highRisk, rapidPostMeno]);

  // Tool 1B: Pre-Procedure Consent & Risk Estimator
  const [proc, setProc] = useState<ConsentProc>('myo');
  const [cMultiple, setCMultiple] = useState(false);
  const [cHeavyUterus, setCHeavyUterus] = useState(false);
  const [cPreOpGnrh, setCPreOpGnrh] = useState(false);
  const [cCavityEntry, setCCavityEntry] = useState(false);
  const [cFuturePreg, setCFuturePreg] = useState(true);

  const resetConsent = () => {
    setProc('myo');
    setCMultiple(false);
    setCHeavyUterus(false);
    setCPreOpGnrh(false);
    setCCavityEntry(false);
    setCFuturePreg(true);
  };

  const consentOut = useMemo(() => {
    let tone: 'emerald' | 'sky' | 'amber' | 'red' | 'slate' = 'sky';
    let eyebrow = '';
    let headline = '';
    const bullets: string[] = [];

    if (proc === 'myo') {
      eyebrow = 'MYOMECTOMY CONSENT (§7.2)';
      tone = 'sky';
      headline = 'Symptom relief ~90% HMB / 67% pain · Intra-op hysterectomy <1%';
      bullets.push(
        cMultiple
          ? 'Multiple fibroids: 59% tumour recurrence; 26% require subsequent myomectomy/hysterectomy.'
          : 'Single fibroid: 27% tumour recurrence; 11% later require hysterectomy.'
      );
      if (cPreOpGnrh) {
        bullets.push('Pre-op GnRH (A Ia): improves Hb & shrinks bulk, but blurs tissue planes (↑ lap op time & conversion).');
      }
      if (cCavityEntry || cFuturePreg) {
        bullets.push('Pregnancy: ~50–61% conception in subfertility & ↓ miscarriage; elective CS generally advised if cavity entered.');
      }
      if (cHeavyUterus) {
        bullets.push('Large uterus (>500 g): higher blood loss/transfusion risk — arrange group & save.');
      }
    } else if (proc === 'hyst') {
      eyebrow = 'HYSTERECTOMY CONSENT (§7.1)';
      tone = 'slate';
      headline = 'Definitive cure · High long-term QoL · Sexual function unchanged/improved (1–2y)';
      bullets.push('Menopause occurs 3.7y earlier (both ovaries kept) or 4.4y earlier (1 ovary removed).');
      if (cHeavyUterus) {
        bullets.push('Uterine weight >500 g: significantly increased blood transfusion risk.');
      }
      if (cPreOpGnrh) {
        bullets.push('Pre-op GnRH (A Ia): ↑Hb, ↓blood loss, ↓vertical incisions, shorter stay & ↑ vaginal route feasibility.');
      }
      bullets.push('HK non-prolapse VH audit: 2% conversion, 3% re-op, 9.6% transfusion, 11.7% vault haematoma.');
      if (cFuturePreg) {
        eyebrow = 'CONTRAINDICATED IF FERTILITY DESIRED';
        tone = 'red';
        bullets.unshift('ALERT: Hysterectomy permanently ends childbearing — consider myomectomy instead.');
      }
    } else {
      eyebrow = cFuturePreg ? 'UAE CAUTION — FERTILITY DESIRED' : 'UAE CONSENT (§8)';
      tone = cFuturePreg ? 'red' : 'amber';
      headline = 'Uterus-sparing non-surgical option · ~40% Post-Embolization Syndrome';
      bullets.push('PES (~40%): pelvic pain, malaise & low-grade fever; also counsel fibroid expulsion, infection & re-intervention.');
      bullets.push('Ovarian risk: premature ovarian failure / amenorrhoea (utero-ovarian collateral occlusion).');
      if (cFuturePreg) {
        bullets.unshift('Not recommended 1st-line for subfertility (C): higher preterm delivery & spontaneous miscarriage vs myomectomy.');
      }
    }

    const copyText = `HKCOG No. 13 Pre-Procedure Consent (${eyebrow}): ${headline}. ${bullets.join(' ')}`;
    return { tone, eyebrow, headline, bullets, copyText };
  }, [proc, cMultiple, cHeavyUterus, cPreOpGnrh, cCavityEntry, cFuturePreg]);

  return (
    <div className="space-y-5 sm:space-y-7">
      {/* SECTION 1: OVERVIEW */}
      <TopicOverview
        id="overview"
        sourceLine="The Hong Kong College of Obstetricians and Gynaecologists (HKCOG) · Guideline No. 13 (Nov 2009)"
        title="Management of Uterine Leiomyoma (Fibroids) — Clinical Reference Guide"
        audienceTag="HKAM Foundation College · RCOG Grades"
        tableHeading="No. 13 Standard"
        parameters={[
          { label: 'Prevalence / Asx', value: '20–40% / >50% Asx', sublabel: 'Expectant if Asx (C IV)', tone: 'ink' },
          { label: 'HK Annual Volume', value: '>3k Hyst / 1.8k Myo', sublabel: 'Territory-wide data', tone: 'slate' },
          { label: 'Pre-Op GnRH', value: 'Short-Term (A Ia)', sublabel: '↑Hb, ↓vol; no long-term', tone: 'emerald' },
          { label: 'Sarcoma Risk', value: '0.27% (Rare)', sublabel: 'Rapid post-menop growth', tone: 'red' },
          { label: 'Myo Recurrence', value: '27% (1) / 59% (Mult)', sublabel: 'Hyst conversion <1%', tone: 'amber' },
          { label: 'UAE Caution', value: 'PES ~40%', sublabel: 'Avoid 1st-line subfert', tone: 'slate' },
        ]}
        bottomLine={[
          {
            tag: '[C IV]',
            tone: 'emerald',
            content: (
              <>
                <strong>Expectant Management First if Asymptomatic:</strong> Majority (&gt;50%) are asymptomatic and shrink after menopause;{' '}
                <strong>do NOT offer prophylactic hysterectomy</strong> purely to prevent future growth-related morbidity (C).
              </>
            ),
          },
          {
            tag: '[A Ia]',
            tone: 'sky',
            content: (
              <>
                <strong>Medical Therapy Boundaries:</strong> Insufficient data for long-term medical management (C). Short-term{' '}
                <strong>pre-operative GnRH agonist</strong> improves Hb, shrinks volume &amp; eases surgery (A Ia), though it blurs myomectomy planes.
              </>
            ),
          },
          {
            tag: '[Grade C]',
            tone: 'amber',
            content: (
              <>
                <strong>Mainstay Surgery &amp; UAE Alternative:</strong> Hysterectomy (definitive) and myomectomy (uterus/fertility preserving) remain primary treatments;{' '}
                <strong>UAE</strong> is acceptable for uterus preservation when not pursuing pregnancy.
              </>
            ),
          },
          {
            tag: '[§4 / §13]',
            tone: 'red',
            content: (
              <>
                <strong>Targeted Imaging &amp; Experimental Limits:</strong> Pelvic US (TA/TV) is primary; reserve MRI for uncertain masses, adenomyoma exclusion, or MRgFUS.{' '}
                <strong>No routine CT</strong>; <strong>myolysis is experimental</strong> (not routine service, C).
              </>
            ),
          },
        ]}
      />

      {/* SECTION 2: FIG 1 — SITE-SYMPTOM CORRELATION, RECURRENCE & IMAGING */}
      <SectionCard
        id="diagnosis"
        tag="Fig 1"
        title="Site-Symptom Correlation, Recurrence Spectrum & Diagnostic Imaging"
        subtitle="(§3–§4 / §7.2)"
        headerRight={
          <span className="text-[10.5px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Match Site &amp; Size to Symptoms · Ultrasound Primary
          </span>
        }
      >
        <div className="space-y-5">
          <div className="space-y-4">
            <SpectrumBar
              label="Fibroid Depth & Symptoms"
              sublabel="Endometrium → Serosa"
              mobileBadge="Deeper = HMB"
              mobileBadgeTone="red"
              segments={[
                { label: 'Submucosal: HMB + Subfert', widthPct: 34, tone: 'red' },
                { label: 'Intramural: HMB + Pain', widthPct: 33, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: 'Subserosal: Pressure / Mass', widthPct: 33, tone: 'emerald', borderLeft: 'white' },
              ]}
              ticks={[
                { label: 'TV US / Hysteroscopy', align: 'left' },
                { label: 'TV + TA US / MRI', leftPct: 50, bold: true, tone: 'amber' },
                { label: 'TA US · Bladder / Bowel', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="Myomectomy Recurrence"
              sublabel="HKCOG §7.2 Counselling"
              segments={[
                { label: 'Single: 27% Recur', widthPct: 27, tone: 'emerald' },
                { label: 'Multiple: 59% Recur', widthPct: 32, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '41% Recurrence-Free (Mult)', widthPct: 41, tone: 'slate', borderLeft: 'none' },
              ]}
              ticks={[
                { label: '0%', align: 'left' },
                { label: '27% (11% Hyst)', leftPct: 27, bold: true, tone: 'emerald' },
                { label: '59% (26% Re-Op)', leftPct: 59, bold: true, tone: 'amber' },
                { label: 'Intra-op Hyst <1%', align: 'right' },
              ]}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] num">
            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between">
                <span>Diagnostic Evaluation Matrix (HKCOG §4)</span>
                <span className="font-mono text-red-700 dark:text-red-400">No Routine CT</span>
              </div>
              <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                <div className="p-2.5 rounded-xs bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-300 dark:border-emerald-800">
                  <div className="font-mono font-bold text-xs text-emerald-800 dark:text-emerald-300">
                    1st-Line: Pelvic Ultrasound (TA + TV) + SIS
                  </div>
                  <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">
                    <strong>TA US</strong> best for large abdominal/subserosal fibroids; <strong>TV US</strong> best for submucosal fibroids. <strong>TV sonohysterography (saline)</strong> boosts submucosal accuracy.
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-xs bg-sky-50/60 dark:bg-sky-950/25 border border-sky-300 dark:border-sky-800">
                    <div className="font-mono font-bold text-xs text-sky-800 dark:text-sky-300">
                      Hysteroscopy (§4.3)
                    </div>
                    <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">
                      Local/no anaesthesia; separates submucosal fibroid from polyp &amp; plans resection.
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xs bg-amber-50/60 dark:bg-amber-950/25 border border-amber-300 dark:border-amber-800">
                    <div className="font-mono font-bold text-xs text-amber-800 dark:text-amber-300">
                      Selective MRI (§4.4)
                    </div>
                    <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">
                      Uncertain pelvic mass, adenomyoma vs fibroid before myomectomy, or MRgFUS planning.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Clinical Pearls, Exam Limits &amp; Sarcoma Red Flags
              </div>
              <ul className="p-3 space-y-1.5 text-slate-700 dark:text-slate-300 leading-snug">
                <li>
                  • <strong>Bimanual Exam Limits (§4.1):</strong> Basis of initial detection, but misses small fibroids, limited in obesity/guarding, and <strong>cannot detect submucosal fibroids</strong>.
                </li>
                <li>
                  • <strong>Mechanism of Menorrhagia (§3):</strong> Driven by ↑ endometrial surface area, ↑ local prostaglandin synthesis, and preferential compression of endometrial venous return.
                </li>
                <li>
                  • <strong>Risk Profile (§2):</strong> Higher/earlier incidence in pigmented races (African, Caribbean, Filipino), family history, low parity, subfertility, and obesity.
                </li>
                <li>
                  • <strong>Leiomyosarcoma Risk (§7.1):</strong> Rare (<strong>0.27%</strong>). <strong>Rapid enlargement — especially post-menopause</strong> — is the sole indication for hysterectomy in an asymptomatic fibroid.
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
          title="Management & Surgical Route Selector"
          subtitle="(HKCOG No. 13)"
          onReset={resetRoute}
          output={
            <ToolOutputBox
              tone={routeOut.tone}
              eyebrow={routeOut.eyebrow}
              title={routeOut.primary}
              copyText={routeOut.copyText}
            >
              <p>{routeOut.secondary}</p>
              {routeOut.notes.length > 0 && (
                <p className="pt-1.5 mt-1.5 border-t border-slate-200/70 dark:border-slate-700/70 font-mono text-[10px] text-ink-800 dark:text-sky-300">
                  {routeOut.notes.join(' · ')}
                </p>
              )}
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="1. Primary Clinical Presentation"
            cols={4}
            value={routeSx}
            onChange={setRouteSx}
            options={[
              { value: 'asx', label: 'Asx' },
              { value: 'hmb', label: 'HMB / Pain' },
              { value: 'bulk', label: 'Bulk' },
              { value: 'subfert', label: 'Subfert' },
            ]}
          />

          <SegmentedControl
            label="2. Fertility & Uterus Preference"
            cols={3}
            value={routeGoal}
            onChange={setRouteGoal}
            options={[
              { value: 'fertility', label: 'Desires Fertility' },
              { value: 'uterus', label: 'Keep Uterus' },
              { value: 'complete', label: 'Complete' },
            ]}
          />

          <div className="grid sm:grid-cols-2 gap-2">
            <SegmentedControl
              label="3. Dominant Site"
              cols={3}
              value={routeSite}
              onChange={setRouteSite}
              options={[
                { value: 'submucosal', label: 'Submuc' },
                { value: 'intramural', label: 'Intramur' },
                { value: 'subserosal', label: 'Subser' },
              ]}
            />
            <RangeStepper
              label="Uterine Size"
              hint={sizeHint}
              value={sizeWks}
              displayValue={`${sizeWks} wks`}
              min={8}
              max={24}
              step={2}
              onChange={setSizeWks}
              compact
            />
          </div>

          <div>
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              4. Clinical Modifiers
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <FlagToggle
                label="Multiple Fibroids (>1)"
                active={multiple}
                tone="amber"
                onToggle={() => setMultiple((v) => !v)}
              />
              <FlagToggle
                label="Anaemia / Large Bulk"
                active={anaemia}
                tone="amber"
                onToggle={() => setAnaemia((v) => !v)}
              />
              <FlagToggle
                label="High Surgical Risk"
                active={highRisk}
                tone="amber"
                onToggle={() => setHighRisk((v) => !v)}
              />
              <FlagToggle
                label="Post-Menop Rapid Growth"
                active={rapidPostMeno}
                tone="red"
                onToggle={() => setRapidPostMeno((v) => !v)}
              />
            </div>
          </div>
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          tagTone="red"
          title="Pre-Procedure Consent & Risk Estimator"
          subtitle="(§7–§8)"
          onReset={resetConsent}
          output={
            <ToolOutputBox
              tone={consentOut.tone}
              eyebrow={consentOut.eyebrow}
              title={consentOut.headline}
              copyText={consentOut.copyText}
            >
              <ul className="space-y-0.5">
                {consentOut.bullets.map((b, i) => (
                  <li key={i}>• {b}</li>
                ))}
              </ul>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="Planned Intervention"
            cols={3}
            value={proc}
            onChange={setProc}
            options={[
              { value: 'myo', label: 'Myomectomy' },
              { value: 'hyst', label: 'Hysterectomy' },
              { value: 'uae', label: 'UAE' },
            ]}
          />

          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            <YesNoRow
              label={
                <>
                  <span className="font-mono text-ink-700 dark:text-sky-400 mr-1">1.</span>
                  <strong>Multiple Leiomyomas (&gt;1 fibroid)</strong>
                </>
              }
              sublabel="Elevates post-myomectomy recurrence & re-op"
              value={cMultiple}
              onToggle={() => setCMultiple((v) => !v)}
            />
            <YesNoRow
              label={
                <>
                  <span className="font-mono text-ink-700 dark:text-sky-400 mr-1">2.</span>
                  <strong>Large Uterus (&gt;500 g / &gt;16–18 wks)</strong>
                </>
              }
              sublabel="Higher blood transfusion risk in abdominal surgery"
              value={cHeavyUterus}
              onToggle={() => setCHeavyUterus((v) => !v)}
            />
            <YesNoRow
              label={
                <>
                  <span className="font-mono text-ink-700 dark:text-sky-400 mr-1">3.</span>
                  <strong>Pre-Op GnRH Agonist Planned</strong>
                </>
              }
              sublabel="↑Hb & ↓size, but blurs myomectomy planes"
              value={cPreOpGnrh}
              onToggle={() => setCPreOpGnrh((v) => !v)}
            />
            <YesNoRow
              label={
                <>
                  <span className="font-mono text-ink-700 dark:text-sky-400 mr-1">4.</span>
                  <strong>Uterine Cavity Entered / Submucosal</strong>
                </>
              }
              sublabel="Impacts future delivery mode counselling"
              value={cCavityEntry}
              onToggle={() => setCCavityEntry((v) => !v)}
            />
            <YesNoRow
              label={
                <>
                  <span className="font-mono text-ink-700 dark:text-sky-400 mr-1">5.</span>
                  <strong>Future Pregnancy Desired</strong>
                </>
              }
              sublabel="Guides CS advice & flags UAE obstetric risk"
              value={cFuturePreg}
              onToggle={() => setCFuturePreg((v) => !v)}
            />
          </div>
        </ToolCard>
      </section>

      {/* SECTION 4: FIG 2 — MANAGEMENT FLOWCHART */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="HKCOG Uterine Leiomyoma Management Flowchart"
        subtitle="(§5–§8)"
        rootEyebrow="Initial Evaluation & Shared Decision Cycle (§4)"
        rootTitle="Bimanual Exam + Pelvic US (TA / TV) · Map Site, Size & Number · Hysteroscopy (Submucosal) / Selective MRI · Assess Symptoms & Fertility Desire"
        urgentCallout={
          <>
            <strong>Rapid Post-Menopausal Growth / Retention / Torsion?</strong> → Urgent Gynae Review &amp; Exclude Sarcoma (0.27%)
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'expectant', label: 'Expectant' },
          { id: 'myo', label: 'Myomectomy' },
          { id: 'hyst', label: 'Hysterectomy' },
          { id: 'uae', label: 'UAE / Other' },
        ]}
        branches={[
          {
            id: 'expectant',
            stepTag: 'Expectant (§5 · C IV)',
            title: 'Asymptomatic Leiomyoma',
            tone: 'emerald',
            body: (
              <ul className="space-y-1">
                <li>• Norm for &gt;50% asymptomatic women</li>
                <li>• Slow premenopausal growth; regresses post-menopause</li>
                <li>• Avoid prophylactic surgery for future growth (C)</li>
                <li>• Re-assess only if new symptoms or rapid growth</li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">
                Avoids surgical morbidity
              </span>
            ),
          },
          {
            id: 'myo',
            stepTag: 'Myomectomy (§7.2 · C)',
            title: 'Preserve Fertility / Uterus',
            tone: 'sky',
            body: (
              <ul className="space-y-1">
                <li>• <strong>Submucosal:</strong> Hysteroscopic resection</li>
                <li>• <strong>Intramural / Subserosal:</strong> Laparoscopic or abdominal (per expertise)</li>
                <li>• Resolves ~90% HMB, 67% pain; &lt;1% intra-op hyst</li>
                <li>• Recurrence: 27% (single) / 59% (mult)</li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-sky-800 dark:text-sky-300">
                Consider elective CS if cavity entered
              </span>
            ),
          },
          {
            id: 'hyst',
            stepTag: 'Hysterectomy (§7.1 · C)',
            title: 'Definitive · Family Complete',
            tone: 'amber',
            body: (
              <ul className="space-y-1">
                <li>• Eliminates HMB &amp; recurrence permanently; high QoL</li>
                <li>• Route priority: <strong>Vaginal → Lap → Abdominal</strong> (per expertise)</li>
                <li>• Transfusion risk ↑ when uterus &gt;500 g</li>
                <li>• Menopause 3.7–4.4 yrs earlier</li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">
                Total preferred over supracervical
              </span>
            ),
          },
          {
            id: 'uae',
            stepTag: 'UAE & Alternatives (§8–13)',
            title: 'Uterus-Sparing Non-Surgical',
            tone: 'red',
            body: (
              <ul className="space-y-1">
                <li>• <strong>UAE:</strong> Acceptable if avoiding surgery; ~40% PES; ovarian failure risk</li>
                <li>• <strong>Avoid UAE</strong> as 1st-line for subfertility (C)</li>
                <li>• <strong>MRgFUS / HIFU:</strong> Requires MRI mapping</li>
                <li>• <strong>Myolysis:</strong> Experimental only (C)</li>
              </ul>
            ),
            footer: (
              <span className="font-mono text-[10px] text-red-700 dark:text-red-400">
                Counsel re-intervention &amp; expulsion
              </span>
            ),
          },
        ]}
        bottomContent={
          <div className="space-y-2">
            <div className="border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/25 rounded-xs px-4 py-2.5 text-[11.5px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300 mr-1.5">
                Pre-Operative GnRH Agonist (Grade A · Level Ia)
              </span>
              Short-term pre-op GnRH agonist improves pre/post-op Hb, reduces uterine/fibroid volume, blood loss, vertical incisions, and hospital stay, and increases vaginal hysterectomy feasibility. <strong>Caveat:</strong> blurs myomectomy tissue planes (↑ laparoscopic operating time &amp; conversion risk).
            </div>
            <div className="border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 rounded-xs px-4 py-2 text-[11px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-red-700 dark:text-red-400 mr-1.5">
                Long-Term Medical Therapy &amp; Myolysis Restriction (Grade C)
              </span>
              HKCOG No. 13 states there is <strong>insufficient evidence to recommend any medical therapy for long-term leiomyoma management</strong> (trials ≤2 years), and <strong>myolysis should not be offered as a routine clinical service</strong>.
            </div>
          </div>
        }
      />

      {/* SECTION 5: FIG 3 — COMPARATIVE TREATMENT MATRIX */}
      <SectionCard
        id="treatments"
        tag="Fig 3"
        title="HKCOG Leiomyoma Treatment & Procedural Matrix"
        subtitle="(§5–§13)"
        bodyClassName="p-0"
        headerRight={
          <div className="flex items-center gap-2.5 text-[10.5px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs" />Standard
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-sky-600 rounded-xs" />Selective / Adjunct
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-amber-500 rounded-xs" />Restricted / Expt
            </span>
          </div>
        }
      >
        {/* Mobile Flattened Cards */}
        <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-800">
          {MODALITY_DATA.map((item) => (
            <div key={item.name} className="px-4 py-3 space-y-1.5 text-xs num">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white leading-tight">
                    {item.name}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    {item.section}
                  </div>
                </div>
                <EvidencePill label={item.tag} tone={item.tagTone} />
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                <span className="px-1.5 py-0.5 rounded-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                  <strong>Role:</strong> {item.role}
                </span>
                <span className="px-1.5 py-0.5 rounded-xs bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300">
                  <strong>Fertility:</strong> {item.fertility}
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
                <th className="py-2.5 px-4 font-semibold w-56">Modality / HKCOG Section</th>
                <th className="py-2.5 px-3 font-semibold w-36">Evidence &amp; Role</th>
                <th className="py-2.5 px-3 font-semibold w-40">Fertility / Uterus</th>
                <th className="py-2.5 px-3 font-semibold">Key Outcomes, Risks &amp; Clinical Pearls</th>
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
                      {item.section}
                    </div>
                    <div className="mt-1">
                      <EvidencePill label={item.tag} tone={item.tagTone} />
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200 align-top">
                    {item.role}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[10.5px] text-ink-800 dark:text-sky-300 align-top">
                    {item.fertility}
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
              Individualised Decision Factors (§7)
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              Base choice on <strong>age</strong>, <strong>reproductive potential</strong>, <strong>desire to retain the uterus</strong>, <strong>fibroid position/number</strong>, and <strong>local surgical expertise</strong> — no single approach fits all women.
            </p>
          </div>
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900">
            <div className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300">
              Myomectomy vs Hysterectomy Morbidity (§7)
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              No RCT compares myomectomy vs hysterectomy directly; abdominal myomectomy takes longer than abdominal hysterectomy, though overall morbidity rates are comparable in observational series.
            </p>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 6: FIG 4A & 4B — HYSTERECTOMY & MYOMECTOMY ROUTE DETAILS */}
      <section id="surgical-outcomes" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard
          tag="Fig 4A"
          title="Hysterectomy Routes & HK Audit Data"
          subtitle="(§7.1)"
          headerRight={
            <span className="font-mono text-[10.5px] font-bold text-ink-800 dark:text-sky-300">
              Definitive Tx
            </span>
          }
          bodyClassName="p-4 space-y-2.5 text-xs flex-1 flex flex-col justify-between num"
        >
          <div className="space-y-2">
            <div className="p-2.5 rounded-xs border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-sky-800 dark:text-sky-300 mt-0.5 shrink-0">
                01
              </span>
              <div>
                <strong className="text-slate-900 dark:text-white">Route Hierarchy (Grade C):</strong>{' '}
                Vaginal preferred over abdominal where possible; laparoscopic avoids laparotomy if vaginal unfeasible. Longer laparoscopic op time when dividing uterine arteries.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-amber-200 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-amber-800 dark:text-amber-300 mt-0.5 shrink-0">
                02
              </span>
              <div>
                <strong className="text-slate-900 dark:text-white">HK Vaginal Hysterectomy Context:</strong>{' '}
                <strong>92.3%</strong> of VH in HK are for prolapse. VH for fibroids <em>without</em> prolapse showed <strong>2%</strong> conversion, <strong>3%</strong> re-op, <strong>9.6%</strong> transfusion, &amp; <strong>11.7%</strong> vault haematoma — requires high expertise.
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 mt-0.5 shrink-0">
                03
              </span>
              <div>
                <strong className="text-slate-900 dark:text-white">Uterine Size &amp; Ovarian Impact:</strong>{' '}
                &gt;12 wks does not raise overall complications vs smaller uterus, but transfusion ↑ significantly if <strong>&gt;500 g</strong>. Menopause occurs <strong>3.7y earlier</strong> (both ovaries kept) or <strong>4.4y earlier</strong> (1 ovary removed).
              </div>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 mt-0.5 shrink-0">
                04
              </span>
              <div>
                <strong className="text-slate-900 dark:text-white">Total vs Supracervical &amp; Sexual Function:</strong>{' '}
                Sexual function is unchanged or improved at 1–2y. Supracervical laparotomy offers <em>no</em> sexual/bowel/bladder advantage and carries higher cyclical bleeding up to 1y.
              </div>
            </div>
          </div>
          <div className="px-3 py-2 rounded-xs bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-[10.5px] text-red-900 dark:text-red-200">
            <strong>Prophylaxis Rule (Grade C):</strong> Never perform hysterectomy solely to prevent future growth morbidity in an asymptomatic fibroid.
          </div>
        </SectionCard>

        <SectionCard
          tag="Fig 4B"
          title="Myomectomy Route & Outcomes Matrix"
          subtitle="(§7.2)"
          headerRight={
            <span className="font-mono text-[10.5px] font-bold text-ink-800 dark:text-sky-300">
              Uterus-Sparing
            </span>
          }
          bodyClassName="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2.5"
        >
          {/* Mobile Flattened Cards */}
          <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden text-[11px] num">
            <div className="p-2.5 bg-emerald-50/30 dark:bg-emerald-950/15 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white">Hysteroscopic</span>
                <EvidencePill label="Submucosal" tone="emerald" />
              </div>
              <p className="text-slate-700 dark:text-slate-300">
                Day-case minimally invasive resection of intracavitary / submucosal fibroids causing HMB or subfertility.
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <strong>Pearl:</strong> Complete resection of the intramural component boosts success &amp; reduces recurrence.
              </p>
            </div>
            <div className="p-2.5 bg-sky-50/30 dark:bg-sky-950/15 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white">Laparoscopic</span>
                <EvidencePill label="Selected" tone="sky" />
              </div>
              <p className="text-slate-700 dark:text-slate-300">
                Lower post-op pain, shorter hospital stay &amp; faster recovery vs laparotomy in experienced hands.
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <strong>Caveat:</strong> Requires advanced suturing expertise; pre-op GnRH ↑ op time &amp; conversion risk.
              </p>
            </div>
            <div className="p-2.5 bg-amber-50/30 dark:bg-amber-950/15 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white">Abdominal</span>
                <EvidencePill label="Laparotomy" tone="amber" />
              </div>
              <p className="text-slate-700 dark:text-slate-300">
                Suitable for very large, deep intramural, or numerous fibroids requiring tactile palpation &amp; layered closure.
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <strong>Caveat:</strong> Longer recovery; adhesions common (but pregnancy rate appears unaffected).
              </p>
            </div>
          </div>

          {/* Desktop & Print Table */}
          <div className="hidden md:block print:block overflow-x-auto">
            <table className="w-full table-fixed text-[10.5px] border-collapse text-left num">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 font-mono font-bold text-slate-700 dark:text-slate-200">
                  <th className="w-[100px] border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">
                    Approach
                  </th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">
                    Target Fibroid &amp; Strengths
                  </th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">
                    Key Caveats &amp; Pearls
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-emerald-50/40 dark:bg-emerald-950/25 px-1.5 py-2 align-top">
                    <div className="font-bold text-slate-900 dark:text-white">Hysteroscopic</div>
                    <div className="font-mono text-[9.5px] text-emerald-800 dark:text-emerald-300">
                      Submucosal
                    </div>
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-700 dark:text-slate-300">
                    Day-case minimally invasive resection of intracavitary / submucosal fibroids causing HMB or subfertility.
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-600 dark:text-slate-300">
                    <strong>Complete resection</strong> of the intramural component boosts success &amp; reduces recurrence.
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-sky-50/40 dark:bg-sky-950/25 px-1.5 py-2 align-top">
                    <div className="font-bold text-slate-900 dark:text-white">Laparoscopic</div>
                    <div className="font-mono text-[9.5px] text-sky-800 dark:text-sky-300">
                      Selected
                    </div>
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-700 dark:text-slate-300">
                    Lower post-op pain, shorter hospital stay &amp; faster recovery vs laparotomy in experienced hands.
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-600 dark:text-slate-300">
                    Requires advanced suturing expertise; pre-op GnRH ↑ op time &amp; conversion risk.
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-amber-50/40 dark:bg-amber-950/25 px-1.5 py-2 align-top">
                    <div className="font-bold text-slate-900 dark:text-white">Abdominal</div>
                    <div className="font-mono text-[9.5px] text-amber-800 dark:text-amber-300">
                      Laparotomy
                    </div>
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-700 dark:text-slate-300">
                    Suitable for very large, deep intramural, or numerous fibroids requiring tactile palpation &amp; layered closure.
                  </td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-2 align-top text-slate-600 dark:text-slate-300">
                    Longer recovery; adhesions common (but pregnancy rate appears unaffected).
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
            <strong>Symptom &amp; Pregnancy Benchmarks (§7.2):</strong> Menorrhagia resolves in <strong>~90%</strong>; pelvic pain resolves in only <strong>67%</strong>. Intra-op hysterectomy risk <strong>&lt;1%</strong>. No evidence proving superiority of open vs laparoscopic myomectomy for subsequent pregnancy uterine rupture risk.
          </p>
        </SectionCard>
      </section>

      {/* SECTION 7: FIG 5 — SUBFERTILITY, PREGNANCY & ACUTE PRESENTATIONS */}
      <SectionCard
        id="fertility-pregnancy"
        tag="Fig 5"
        tagTone="red"
        title="Subfertility, Pregnancy Complications & Acute Presentations"
        subtitle="(§3, §7.2, §8, §14)"
        headerRight={
          <span className="font-mono text-[10.5px] font-bold text-amber-800 dark:text-amber-300">
            Cavity Distortion · Obstetric Risk · Acute Retention
          </span>
        }
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'subfert',
              badge: 'Subfertility',
              subtitle: '§7.2 / §8',
              title: 'Cavity Restoration & Conception',
              tone: 'emerald',
              criteria:
                'Evaluate cavity distortion (TV US / SIS / hysteroscopy) and exclude other fertility factors first.',
              items: [
                <>
                  <strong>Post-Myomectomy Conception:</strong> ~<strong>50%</strong> overall (up to <strong>61%</strong> if no other subfertility factors).
                </>,
                <>
                  <strong>Miscarriage Reduction:</strong> Significant drop in early &amp; mid-trimester miscarriage post-myomectomy.
                </>,
                <>
                  <strong>Avoid UAE:</strong> Not recommended when primary complaint is subfertility (C).
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">
                  Adhesions common; pregnancy rate preserved
                </span>
              ),
            },
            {
              id: 'pregnancy',
              badge: 'Pregnancy',
              subtitle: 'Obstetric Care',
              title: 'Pregnancy & Mode of Delivery',
              tone: 'amber',
              criteria:
                'Most pregnancies proceed smoothly, but monitor for site- and surgery-related risks.',
              items: [
                <>
                  <strong>Complications:</strong> Preterm delivery, spontaneous miscarriage, red degeneration pain, malpresentation, PPH.
                </>,
                <>
                  <strong>Post-Myomectomy Delivery:</strong> Elective Caesarean generally recommended — especially if <strong>uterine cavity entered</strong> (limited data).
                </>,
                <>
                  <strong>Post-UAE Pregnancy:</strong> Higher preterm delivery &amp; miscarriage vs myomectomy.
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">
                  Document cavity entry in operative note
                </span>
              ),
            },
            {
              id: 'acute',
              badge: 'Acute / Red Flags',
              subtitle: 'Urgent Review',
              title: 'Mechanical, Ischaemic & Malignancy Alerts',
              tone: 'red',
              criteria:
                'Recognise acute mechanical, ischaemic, or malignant complications promptly.',
              items: [
                <>
                  <strong>Acute Urinary Retention:</strong> Urethral compression by impacted fibroid uterus → catheterise &amp; gynae review.
                </>,
                <>
                  <strong>Acute Pelvic Pain:</strong> Degenerative change (conservative analgesia) vs rare <strong>torsion of pedunculated fibroid</strong> (surgery).
                </>,
                <>
                  <strong>Post-Menopausal Rapid Growth:</strong> Urgent assessment for hysterectomy (exclude 0.27% sarcoma).
                </>,
              ],
              footer: (
                <span className="font-mono text-[10px] text-red-800 dark:text-red-300">
                  Check Hb &amp; cross-match if acute HMB
                </span>
              ),
            },
          ]}
          bundleTitle="HKCOG Pre-Operative Optimisation & Informed Consent Bundle"
          bundleTone="ink"
          bundleItems={[
            <>
              <strong>Correct Anaemia:</strong> Check FBC; consider short-term pre-op GnRH agonist (A Ia) + iron when uterine bulk or severe anaemia complicates surgery.
            </>,
            <>
              <strong>Differentiate Adenomyoma:</strong> Request selective <strong>pelvic MRI</strong> if ultrasound is equivocal or adenomyoma is suspected prior to planned myomectomy.
            </>,
            <>
              <strong>Counsel Concrete Numbers:</strong> Quote &lt;1% intra-op hysterectomy, 27%/59% recurrence, &gt;500 g transfusion risk, and 3.7–4.4y earlier menopause.
            </>,
            <>
              <strong>Match Route to Expertise:</strong> Discuss vaginal vs laparoscopic vs abdominal trade-offs honestly based on local surgical volume and experience (C).
            </>,
          ]}
        />
      </SectionCard>

      {/* SECTION 8: TABLE 1 — MEDICAL, UAE & NON-SURGICAL ALTERNATIVES */}
      <SectionCard
        id="alternatives"
        tag="Tbl 1"
        title="Medical, Radiological & Experimental Modalities"
        subtitle="(§6, §8–§13)"
        bodyClassName="p-0"
      >
        {/* Mobile Flattened List */}
        <div className="md:hidden print:hidden divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {ALTERNATIVE_ROWS.map((row) => (
            <div key={row.intervention} className="px-4 py-2.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {row.intervention}
                </span>
                <EvidencePill label={row.grade} tone={row.gradeTone} />
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                {row.position}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop & Print Table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse min-w-[600px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2 px-4 font-semibold w-52">Intervention</th>
                <th className="py-2 px-3 font-semibold text-center w-24">Grade</th>
                <th className="py-2 px-3 font-semibold text-center w-24">Future Preg</th>
                <th className="py-2 px-4 font-semibold">Actionable HKCOG No. 13 Position</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11.5px]">
              {ALTERNATIVE_ROWS.map((row) => (
                <tr key={row.intervention}>
                  <td className="py-2 px-4 font-semibold text-slate-900 dark:text-white">
                    {row.intervention}
                  </td>
                  <td className="py-2 px-3 text-center">
                    <EvidencePill label={row.grade} tone={row.gradeTone} />
                  </td>
                  <td className="py-2 px-3 text-center">
                    <EvidencePill label={row.futurePreg} tone={row.futureTone} />
                  </td>
                  <td className="py-2 px-4 text-slate-600 dark:text-slate-300">{row.position}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800">
          <CollapsiblePearls
            items={[
              {
                title:
                  'Pre-Operative GnRH Agonist Trade-Offs: Hysterectomy vs Laparoscopic Myomectomy (§6–§7)',
                badge: 'Grade A (Ia)',
                tone: 'emerald',
                content: (
                  <>
                    Per Cochrane evidence cited in HKCOG No. 13 (Grade A, Level Ia), short-course pre-operative GnRH agonists consistently raise pre- and post-operative haemoglobin, shrink fibroid and uterine volume, reduce blood loss and vertical midline incisions, shorten hospital stay, and enable more vaginal hysterectomies. However, during <strong>myomectomy</strong>, GnRH-induced softening and loss of pseudocapsule tissue planes can make enucleation technically harder, leading to <strong>longer operating times and higher conversion rates in laparoscopic myomectomy</strong>, alongside menopausal side effects, cost, and bone mineral loss.
                  </>
                ),
              },
              {
                title:
                  'UAE Counselling: Post-Embolization Syndrome (~40%), Ovarian Failure & Pregnancy Risks (§8)',
                badge: 'PES ~40%',
                tone: 'amber',
                content: (
                  <>
                    Approximately <strong>40%</strong> of women undergoing UAE experience{' '}
                    <strong>post-embolization syndrome</strong> (pelvic pain, malaise, low-grade fever) requiring supportive analgesia and distinction from endometritis/sepsis. Premature ovarian failure or amenorrhoea may occur due to non-target embolic occlusion of utero-ovarian arterial anastomoses (or coincidental natural menopause). Because subsequent pregnancies carry higher rates of{' '}
                    <strong>preterm delivery and spontaneous miscarriage</strong> compared with myomectomy, UAE should not be first-line when the primary complaint is subfertility.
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
        title="Gynaecology Escalation, MDT & Surveillance Triage Matrix"
        subtitle="(HKCOG No. 13)"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Immediate ED / Acute Gynae',
            tone: 'red',
            items: [
              <>
                <strong>Acute Urinary Retention:</strong> Impacted fibroid compressing urethra → prompt bladder decompression
              </>,
              <>
                <strong>Severe Acute Pelvic Pain:</strong> Suspected torsion of pedunculated fibroid or severe red degeneration in pregnancy
              </>,
              <>
                <strong>Haemodynamic Instability / Severe Anaemia:</strong> Acute flooding menorrhagia requiring resuscitation / transfusion
              </>,
              <>
                <strong>Post-UAE Sepsis:</strong> High fever, foul discharge, or severe persistent pain beyond typical self-limiting PES
              </>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'Urgent Gynae / Specialist MDT',
            tone: 'amber',
            items: [
              <>
                <strong>Rapid Enlargement (Esp. Post-Menopause):</strong> Urgent gynae evaluation for hysterectomy (exclude 0.27% leiomyosarcoma)
              </>,
              <>
                <strong>Uncertain Pelvic Mass on US:</strong> Arrange pelvic MRI &amp; gynaecology review to exclude adnexal/sarcomatous pathology
              </>,
              <>
                <strong>Refractory HMB / Bulk Symptoms:</strong> Gynaecologist + Interventional Radiologist MDT for surgery vs UAE planning
              </>,
              <>
                <strong>Subfertility + Submucosal / Cavity-Distorting Fibroid:</strong> Reproductive medicine / hysteroscopic surgery evaluation
              </>,
            ],
          },
          {
            priorityLabel: 'Routine / Surveillance',
            title: 'Expectant Primary Care',
            tone: 'slate',
            items: [
              <>
                Asymptomatic premenopausal women with confirmed benign uterine leiomyoma on ultrasound.
              </>,
              <>
                Reassure regarding slow growth and likely post-menopausal regression.
              </>,
              <>
                Monitor clinically and re-refer only if new HMB, pressure symptoms, or rapid growth emerge.
              </>,
              <>
                Avoid unnecessary prophylactic surgery or routine CT imaging.
              </>,
            ],
          },
        ]}
        sourceNote={
          <>
            Source:{' '}
            <em>
              HKCOG Guidelines Number 13 (November 2009): Guidelines for the Management of Uterine Leiomyoma
            </em>
            , hkcog.org.hk.
          </>
        }
      />
    </div>
  );
}
