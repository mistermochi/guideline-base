import { useMemo, useState } from 'react';
import {
  AlgorithmFlowchart,
  CollapsiblePearls,
  EvidencePill,
  FlagToggle,
  RangeStepper,
  ReferralTriage,
  ResponsiveMatrix,
  SectionCard,
  SegmentedControl,
  SeverityTierCards,
  SpectrumBar,
  ToolCard,
  ToolOutputBox,
  TopicOverview,
  type ClinicalTone,
  type MatrixColumn,
} from '../components/clinical';

interface InterventionRow {
  name: string;
  sub: string;
  tag: 'Recommend' | 'Option' | 'Against' | 'Removed';
  tone: ClinicalTone;
  target: string;
  evidence: string;
  note: string;
}

const INTERVENTION_ROWS: InterventionRow[] = [
  {
    name: 'Cognitive Behavioural Therapy (CBT)',
    sub: 'KAS 11 · Individual / Group / Digital',
    tag: 'Recommend',
    tone: 'emerald',
    target: 'Reactions & distress (maladaptive thought patterns, sleep, anxiety)',
    evidence: '2020 Cochrane Review (28 studies, 2,733 pts): reduces tinnitus impact on QOL',
    note: 'Strongest evidence base in tinnitus care — offer early, NOT as a last resort. Digital/iCBT improves access where specialist psychologists are scarce.',
  },
  {
    name: 'Hearing Aid Evaluation',
    sub: 'KAS 8 · Amplification + Sound',
    tag: 'Recommend',
    tone: 'emerald',
    target: 'Auditory deprivation + environmental sound gain (perceptual & reactive)',
    evidence: 'Guideline Recommendation — no minimum audiometric loss required if hearing difficulty exists',
    note: 'Offer to patients with ANY hearing difficulties and persistent bothersome tinnitus. Proper audiological fitting & counselling optimise outcomes.',
  },
  {
    name: 'Cochlear Implant Evaluation',
    sub: 'KAS 9 · NEW 2026',
    tag: 'Recommend',
    tone: 'emerald',
    target: 'Severe-to-profound SNHL / eligible SSD (restores auditory input)',
    evidence: 'New 2026 Recommendation — refer when meeting audiological CI candidacy criteria',
    note: 'Improves both speech recognition and tinnitus burden in eligible candidates; refer to CI centre / neurotology for formal candidacy testing.',
  },
  {
    name: 'Education & Counselling',
    sub: 'KAS 7 · First-Line Foundation',
    tag: 'Recommend',
    tone: 'emerald',
    target: 'Expectations, habituation & fear reduction',
    evidence: 'Core Recommendation — paired with ALL interventions',
    note: 'Cover natural history (18% resolve over 4–5 yr), perceptual vs reactive targets, and hearing conservation. NEVER say "just live with it."',
  },
  {
    name: 'Sound Enrichment',
    sub: 'KAS 10 · Updated term (was "Sound Therapy")',
    tag: 'Option',
    tone: 'sky',
    target: 'Contrast reduction, masking & relaxation (apps, fans, hearing-aid maskers)',
    evidence: 'Option — pleasant background sound reduces perceived salience, especially in quiet / sleep',
    note: 'Low harm & low cost; avoid complete silence at bedtime. Do NOT buy costly devices promising a "cure" — simple ambient sounds often suffice.',
  },
  {
    name: 'Bimodal Neuromodulation',
    sub: 'KAS 14B · NEW 2026 · Sound + Tongue',
    tag: 'Option',
    tone: 'sky',
    target: 'Audio-somatosensory neuroplasticity retraining (~2 × 30 min/day × 12 wk)',
    evidence: 'FDA De Novo cleared · TENT-A3: 58.6% response vs 43.2% sound alone (≥mod); TENT-A1/A2 sustained 12 mo',
    note: 'Prescription device; high out-of-pocket cost (~US$1,000–4,000+). Somatic tinnitus is NOT required. Use shared decision-making & document KAS 15 outcomes.',
  },
  {
    name: 'TMD / Cervical PT Care',
    sub: 'KAS 4 · NEW 2026 (if Somatosensory+)',
    tag: 'Option',
    tone: 'sky',
    target: 'Head, neck, jaw or eye modulation of tinnitus pitch / loudness',
    evidence: 'Optional inquiry — addresses co-existing TMD / cervical spine dysfunction',
    note: 'Screen with TMD Pain Screener (≥3) or NDI. Refer to dental / TMJ or physiotherapy when somatosensory modulation is present.',
  },
  {
    name: 'Routine Meds & IT Injections',
    sub: 'KAS 12 · Antidepressants / Anticonvulsants / Anxiolytics / IT',
    tag: 'Against',
    tone: 'red',
    target: 'NO FDA-approved drug exists for tinnitus suppression',
    evidence: 'Recommendation AGAINST routine use for primary indication of tinnitus',
    note: 'Adverse effects outweigh unproven benefit. EXCEPTION: Treating comorbid MDD, anxiety, or insomnia directly IS appropriate; never abruptly stop prescribed meds.',
  },
  {
    name: 'Dietary Supplements',
    sub: 'KAS 13 · Ginkgo, Melatonin, B12, Zinc, etc.',
    tag: 'Against',
    tone: 'red',
    target: 'Unproven OTC remedies marketed as tinnitus "cures"',
    evidence: 'Recommendation AGAINST for primary indication of persistent bothersome tinnitus',
    note: 'No consistent RCT benefit; potential costs, contamination, and drug interactions (e.g., Ginkgo bleeding risk). Correct documented deficiency (e.g., B12) if clinically present.',
  },
  {
    name: 'rTMS (Transcranial Magnetic Stim)',
    sub: 'KAS 14A · Non-Invasive Brain Stimulation',
    tag: 'Against',
    tone: 'red',
    target: 'Cortical excitability modulation',
    evidence: 'Recommendation AGAINST for routine clinical treatment',
    note: 'Insufficient durable benefit in sham-controlled trials relative to session burden, high cost, and access barriers.',
  },
  {
    name: 'Acupuncture',
    sub: 'Removed from 2026 CPG (was "No Rec" in 2014)',
    tag: 'Removed',
    tone: 'slate',
    target: 'Complementary / alternative modality',
    evidence: 'Dropped as a separate KAS in 2026 due to limited evidence',
    note: 'Insufficient evidence is NOT evidence of effectiveness; prioritise proven options (CBT, hearing aids, sound enrichment).',
  },
];

interface KasRow {
  id: string;
  desc: string;
  strength: string;
  tone: ClinicalTone;
}

const KAS_SUMMARY_ROWS: KasRow[] = [
  { id: 'KAS 1', desc: 'Targeted history & physical examination at initial evaluation', strength: 'Rec', tone: 'emerald' },
  { id: 'KAS 2', desc: 'Distinguish bothersome vs non-bothersome tinnitus', strength: 'Strong Rec', tone: 'emerald' },
  { id: 'KAS 3', desc: 'Inquire about self-harm risk in bothersome tinnitus ★', strength: 'Strong Rec', tone: 'red' },
  { id: 'KAS 4', desc: 'Inquire about somatosensory features ★', strength: 'Option', tone: 'sky' },
  { id: 'KAS 5', desc: 'Comprehensive audiological evaluation (ALL patients)', strength: 'Rec', tone: 'emerald' },
  { id: 'KAS 6', desc: 'Do NOT obtain imaging unless concerning features', strength: 'Strong Against', tone: 'red' },
  { id: 'KAS 7', desc: 'Educate on natural history & management options', strength: 'Rec', tone: 'emerald' },
  { id: 'KAS 8', desc: 'Hearing aid evaluation if hearing difficulties', strength: 'Rec', tone: 'emerald' },
  { id: 'KAS 9', desc: 'Cochlear implant referral if eligible ★', strength: 'Rec', tone: 'emerald' },
  { id: 'KAS 10', desc: 'Sound enrichment (updated from "sound therapy")', strength: 'Option', tone: 'sky' },
  { id: 'KAS 11', desc: 'Cognitive Behavioural Therapy (CBT)', strength: 'Rec', tone: 'emerald' },
  { id: 'KAS 12', desc: 'No routine meds / IT injections for primary tinnitus', strength: 'Rec Against', tone: 'red' },
  { id: 'KAS 13', desc: 'No dietary supplements for primary tinnitus', strength: 'Rec Against', tone: 'red' },
  { id: 'KAS 14A', desc: 'No rTMS for persistent bothersome tinnitus', strength: 'Rec Against', tone: 'red' },
  { id: 'KAS 14B', desc: 'Bimodal neuromodulation ★', strength: 'Option', tone: 'sky' },
  { id: 'KAS 15', desc: 'Assess & document intervention outcomes ★', strength: 'Rec', tone: 'emerald' },
];

interface ShiftRow {
  domain: string;
  badge: string;
  tone: ClinicalTone;
  prior: string;
  current: string;
}

const UPDATE_SHIFT_ROWS: ShiftRow[] = [
  {
    domain: 'Audiology (KAS 5)',
    badge: 'Broadened',
    tone: 'sky',
    prior: 'Prompt only if unilateral, ≥6 mo, or hearing loss; option otherwise',
    current: 'Recommend comprehensive audiological evaluation for ALL patients presenting with tinnitus',
  },
  {
    domain: 'Safety & Subtypes',
    badge: "New '26",
    tone: 'red',
    prior: 'Not separate Key Action Statements',
    current: 'KAS 3 Self-harm screen (Strong Rec) · KAS 4 Somatosensory features (Option)',
  },
  {
    domain: 'Devices & Implants',
    badge: "New '26",
    tone: 'emerald',
    prior: 'Hearing aids only; "sound therapy" terminology',
    current: 'KAS 9 Cochlear implant referral (Rec) · KAS 10 Sound enrichment · KAS 14B Bimodal neuromodulation (Option)',
  },
  {
    domain: 'Outcomes & Removals',
    badge: 'Streamlined',
    tone: 'slate',
    prior: 'Primary / secondary labels; persistent-ID KAS; acupuncture (no rec)',
    current: 'KAS 15 Document outcomes (Rec); drops primary / secondary labels, persistent-ID KAS & acupuncture KAS',
  },
];

const INTERVENTION_COLS: MatrixColumn<InterventionRow>[] = [
  {
    key: 'name',
    header: 'Intervention / KAS',
    hideOnCardHeader: true,
    className: 'w-52',
    render: (r) => (
      <div>
        <div className="font-semibold text-slate-900 dark:text-white leading-tight">{r.name}</div>
        <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">{r.sub}</div>
        <div className="mt-1">
          <EvidencePill label={r.tag} tone={r.tone} />
        </div>
      </div>
    ),
  },
  {
    key: 'target',
    header: 'Primary Target / Mechanism',
    className: 'w-44 font-medium text-[11px]',
    render: (r) => r.target,
  },
  {
    key: 'evidence',
    header: 'Key Evidence / Regulatory',
    className: 'w-48 text-[10px] text-ink-800 dark:text-sky-300',
    mono: true,
    render: (r) => r.evidence,
  },
  {
    key: 'note',
    header: 'Clinical Pearls, Caveats & Access',
    className: 'text-[11px]',
    render: (r) => r.note,
  },
];

const KAS_COLS: MatrixColumn<KasRow>[] = [
  {
    key: 'id',
    header: 'KAS',
    hideOnCardHeader: true,
    mono: true,
    className: 'w-20 font-bold text-ink-900 dark:text-sky-300 whitespace-nowrap',
    render: (r) => r.id,
  },
  {
    key: 'desc',
    header: 'Action Summary',
    render: (r) => r.desc,
  },
  {
    key: 'strength',
    header: 'Strength',
    hideOnCardHeader: true,
    align: 'center',
    className: 'w-32',
    render: (r) => <EvidencePill label={r.strength} tone={r.tone} />,
  },
];

const SHIFT_COLS: MatrixColumn<ShiftRow>[] = [
  {
    key: 'domain',
    header: 'Domain',
    hideOnCardHeader: true,
    className: 'w-44 font-semibold text-slate-900 dark:text-white',
    render: (r) => (
      <div className="space-y-1">
        <div>{r.domain}</div>
        <EvidencePill label={r.badge} tone={r.tone} />
      </div>
    ),
  },
  {
    key: 'prior',
    header: '2014 Guideline',
    className: 'w-56 text-slate-500 dark:text-slate-400',
    render: (r) => r.prior,
  },
  {
    key: 'current',
    header: '2026 Update Standard',
    render: (r) => r.current,
  },
];

type TriageDuration = 'lt5min' | 'lt6mo' | 'ge6mo';
type HearingTier = 'normal' | 'mildmod' | 'ci';
type OutcomeInstrument = 'TFI' | 'THI';

export function AaoHnsfTinnitusPage() {
  // Tool 1A state: Red-Flag, Imaging & Self-Harm Screener
  const [dur, setDur] = useState<TriageDuration>('ge6mo');
  const [bothersome, setBothersome] = useState<'yes' | 'no'>('yes');
  const [phq9, setPhq9] = useState<number>(6);
  const [selfHarm, setSelfHarm] = useState(false);
  const [suddenHL, setSuddenHL] = useState(false);
  const [neuro, setNeuro] = useState(false);
  const [pulsatile, setPulsatile] = useState(false);
  const [unilateral, setUnilateral] = useState(false);
  const [asymHL, setAsymHL] = useState(false);
  const [somato, setSomato] = useState(false);

  // Tool 1B state: Intervention Selector & KAS 15 MCID Tracker
  const [hearing, setHearing] = useState<HearingTier>('mildmod');
  const [insomnia, setInsomnia] = useState(false);
  const [comorbidMdd, setComorbidMdd] = useState(false);
  const [wantsDevice, setWantsDevice] = useState(false);
  const [asksSupp, setAsksSupp] = useState(false);
  const [instrument, setInstrument] = useState<OutcomeInstrument>('TFI');
  const [baseScore, setBaseScore] = useState<number>(58);
  const [fuScore, setFuScore] = useState<number>(42);

  const resetTriage = () => {
    setDur('ge6mo');
    setBothersome('yes');
    setPhq9(6);
    setSelfHarm(false);
    setSuddenHL(false);
    setNeuro(false);
    setPulsatile(false);
    setUnilateral(false);
    setAsymHL(false);
    setSomato(false);
  };

  const resetRx = () => {
    setHearing('mildmod');
    setInsomnia(false);
    setComorbidMdd(false);
    setWantsDevice(false);
    setAsksSupp(false);
    setInstrument('TFI');
    setBaseScore(58);
    setFuScore(42);
  };

  const triageResult = useMemo(() => {
    const imgRed = unilateral || pulsatile || asymHL || neuro;
    const urgent = selfHarm || suddenHL || neuro;
    const notes: string[] = [];

    let tone: 'emerald' | 'sky' | 'amber' | 'red' | 'slate' = 'emerald';
    let eyebrow = 'NON-BOTHERSOME · NO IMAGING';
    let title = 'Routine Audiology (KAS 5) + Education (KAS 7)';
    let action =
      'Do NOT order MRI/CT (KAS 6 Strong Against). Educate on benign natural history (18% resolve over 4–5 yr) and noise protection.';

    if (dur === 'lt5min' && !urgent && !imgRed) {
      tone = 'slate';
      eyebrow = 'TRANSIENT EAR NOISE (<5 MIN)';
      title = 'Outside CPG Scope — Typically Benign & Self-Limited';
      action =
        'Reassure patient; no imaging or active tinnitus therapy needed. Return if symptoms persist, become unilateral / pulsatile, or impair hearing.';
    } else if (urgent) {
      tone = 'red';
      eyebrow = 'URGENT / IMMEDIATE ACTION';
      title = 'Priority 1 Escalation Required';
      const parts: string[] = [];
      if (selfHarm) {
        parts.push('Self-harm risk (KAS 3): Activate safety plan / A&E / crisis team (US 988) & urgent psychiatry.');
      }
      if (suddenHL) {
        parts.push('Sudden SNHL ≤72 h: Emergent audiogram + ENT for time-sensitive corticosteroid window.');
      }
      if (neuro) {
        parts.push('Focal neurological signs / acute vertigo: Urgent A&E neurovascular evaluation (HINTS Plus + imaging).');
      }
      action = parts.join(' ');
    } else if (imgRed) {
      tone = 'amber';
      eyebrow = 'IMAGING INDICATED (KAS 6)';
      title = 'Obtain Targeted Neuroradiological Imaging + ENT Referral';
      const imgs: string[] = [];
      if (pulsatile) {
        imgs.push('Pulsatile → vascular CT/CTA or MRA/MRV (outside primary CPG scope once structural cause identified)');
      }
      if (unilateral || asymHL) {
        imgs.push('Unilateral / asymmetric HL → MRI IAC with/without contrast per ACR criteria');
      }
      action = `${imgs.join(' · ')}. Still obtain comprehensive audiology (KAS 5).`;
    } else if (bothersome === 'yes') {
      tone = 'sky';
      eyebrow = dur === 'lt6mo' ? 'ACUTE BOTHERSOME · NO IMG' : 'PERSISTENT BOTHERSOME · NO IMG';
      title = 'NO Routine Imaging (KAS 6) — Proceed to Audiology & Active Management';
      action =
        'Complete KAS 5 audiology, KAS 3 self-harm screen, educate (KAS 7), and proceed to Tool 1B (HA / CI / CBT / sound enrichment / bimodal).';
      if (dur === 'lt6mo') {
        notes.push('Duration <6 mo: CPG targets ≥6 mo, though recommendations may apply earlier (many recent trials use 3 mo).');
      }
    }

    if (phq9 >= 10 && !selfHarm) {
      notes.push(`PHQ-9 ${phq9} (≥10): Administer C-SSRS & refer for psychiatric evaluation.`);
    }
    if (somato) {
      notes.push('Somatosensory positive (KAS 4): Consider TMD / cervical spine physiotherapy or dental evaluation alongside core care.');
    }

    const copyText = `AAO-HNSF 2026 Tinnitus Triage (${eyebrow}, PHQ-9 ${phq9}): ${title}. ${action}${
      notes.length ? ` Notes: ${notes.join(' ')}` : ''
    }`;

    return { tone, eyebrow, title, action, notes, copyText };
  }, [asymHL, bothersome, dur, neuro, phq9, pulsatile, selfHarm, somato, suddenHL, unilateral]);

  const rxResult = useMemo(() => {
    const delta = baseScore - fuScore; // positive = improvement
    const mcid = instrument === 'TFI' ? 13 : 7;

    let mcidTone: 'emerald' | 'amber' | 'slate' | 'red' = 'slate';
    let mcidText = `Δ 0 pts (${instrument}): Unchanged — consider switching or adding evidence-based therapy`;
    if (delta >= mcid) {
      mcidTone = 'emerald';
      mcidText = `Δ −${delta} pts (${instrument}): Clinically meaningful improvement (MCID ≥${mcid}${
        instrument === 'THI' ? '; 11–13 conservative' : ''
      })`;
    } else if (delta > 0) {
      mcidTone = 'amber';
      mcidText = `Δ −${delta} pts (${instrument}): Below MCID (≥${mcid}) — reassess adherence & layer CBT / options`;
    } else if (delta < 0) {
      mcidTone = 'red';
      mcidText = `Δ +${Math.abs(delta)} pts (${instrument}): Worsening — re-screen red flags, MDD & self-harm (KAS 3)`;
    }

    const recs: string[] = ['Education & counselling (KAS 7)', 'CBT (KAS 11 — strongest evidence)'];
    if (hearing === 'mildmod') recs.unshift('Hearing aid evaluation (KAS 8)');
    if (hearing === 'ci') recs.unshift('Cochlear implant referral (KAS 9)');
    if (insomnia) {
      recs.push('Sound enrichment at night (KAS 10) + CBT-I principles & screen OSA (STOP-BANG)');
    } else {
      recs.push('Optional sound enrichment (KAS 10)');
    }
    if (wantsDevice) {
      recs.push('Optional bimodal neuromodulation (KAS 14B — counsel on high out-of-pocket cost)');
    }

    const alerts: string[] = [];
    if (comorbidMdd) {
      alerts.push('Comorbid MDD / anxiety: Pharmacotherapy IS appropriate for the psychiatric disorder itself (never solely to silence tinnitus).');
    }
    if (asksSupp) {
      alerts.push('KAS 12–14A AGAINST: Counsel against routine meds / IT injections, supplements (Ginkgo / melatonin / B12 / zinc) & rTMS for primary tinnitus.');
    }

    const deltaLabel = delta >= 0 ? `−${delta}` : `+${Math.abs(delta)}`;
    const tone: 'emerald' | 'sky' = hearing === 'ci' ? 'sky' : 'emerald';
    const eyebrow = `CARE PLAN · ${instrument} Δ ${deltaLabel}`;
    const copyText = `AAO-HNSF 2026 Tinnitus Plan (${instrument} ${baseScore}→${fuScore}, Δ${deltaLabel}): ${recs.join(
      '; '
    )}.${alerts.length ? ` Notes: ${alerts.join(' ')}` : ''}`;

    return { delta, mcidTone, mcidText, recs, alerts, tone, eyebrow, copyText };
  }, [asksSupp, baseScore, comorbidMdd, fuScore, hearing, insomnia, instrument, wantsDevice]);

  return (
    <div className="space-y-5 sm:space-y-8">
      {/* SECTION 1: TOPIC OVERVIEW */}
      <TopicOverview
        sourceLine="AAO-HNSF · Otolaryngol Head Neck Surg 2026;175(S1):S1–S62 · Adams et al. · DOI: 10.1002/ohn.70417"
        title="Tinnitus Evaluation, Risk Stratification & Management — 2026 Clinical Practice Guideline Update"
        audienceTag="Adults ≥18 yr · Persistent ≥6 mo"
        tableHeading="Guideline Rule"
        parameters={[
          { label: 'Scope Threshold', value: '≥6 mo Bothersome', sublabel: 'Adults ≥18 yr (3 mo emerging)', tone: 'ink' },
          { label: 'Self-Harm (KAS 3)', value: 'Screen ALL (Strong)', sublabel: 'C-SSRS · PHQ-9 ≥10', tone: 'red' },
          { label: 'Imaging (KAS 6)', value: 'NO Routine MRI/CT', sublabel: 'Unless red flags', tone: 'red' },
          { label: 'Audiology (KAS 5)', value: 'Full Eval (ALL)', sublabel: 'Broadened in 2026', tone: 'sky' },
          { label: 'Core Care (KAS 8/9/11)', value: 'CBT · HA · CI Ref', sublabel: '+ Sound / Bimodal opt.', tone: 'emerald' },
          { label: 'Do NOT Use (12–14A)', value: 'Meds · Supp · rTMS', sublabel: 'No FDA-approved drug', tone: 'slate' },
        ]}
        bottomLine={[
          {
            tag: '[Strong Δ]',
            tone: 'red',
            content: (
              <>
                <strong>Safety &amp; Imaging Gates:</strong> Distinguish bothersome vs non-bothersome (<strong>KAS 2</strong>), screen <strong>self-harm risk</strong> in ALL bothersome cases (<strong>KAS 3 — NEW</strong>), and do <strong>NOT</strong> order MRI/CT unless concerning red flags are present (<strong>KAS 6</strong>).
              </>
            ),
          },
          {
            tag: "[Eval '26]",
            tone: 'sky',
            content: (
              <>
                <strong>Universal Audiology &amp; Somatosensory Check:</strong> Obtain a <strong>comprehensive audiological evaluation in ALL tinnitus patients</strong> (<strong>KAS 5</strong>); optionally screen head / neck / jaw modulation (<strong>KAS 4 — NEW</strong>). Prevalence 10–15% of adults; up to <strong>33% MDD</strong>, <strong>&gt;50% sleep disturbance</strong>.
              </>
            ),
          },
          {
            tag: '[Active]',
            tone: 'emerald',
            content: (
              <>
                <strong>Evidence-Based Pillars:</strong> Educate (<strong>KAS 7</strong>; never say <em>&ldquo;just live with it&rdquo;</em>), recommend <strong>hearing aids</strong> (<strong>KAS 8</strong>), refer eligible patients for <strong>cochlear implant</strong> evaluation (<strong>KAS 9 — NEW</strong>), offer <strong>CBT</strong> (<strong>KAS 11</strong>), and document outcomes (<strong>KAS 15 — NEW</strong>).
              </>
            ),
          },
          {
            tag: '[Avoid/Opt]',
            tone: 'amber',
            content: (
              <>
                <strong>Stewardship &amp; Options:</strong> <em>Options:</em> <strong>sound enrichment</strong> (<strong>KAS 10</strong>) &amp; <strong>bimodal neuromodulation</strong> (<strong>KAS 14B — NEW</strong>). <em>Against:</em> routine meds incl. intratympanic (<strong>KAS 12</strong>), dietary supplements (<strong>KAS 13</strong>), and <strong>rTMS</strong> (<strong>KAS 14A</strong>).
              </>
            ),
          },
        ]}
      />

      {/* SECTION 2: DURATION, TFI/THI, RED FLAGS & COMORBIDITY SCREENERS */}
      <SectionCard
        id="eval-screening"
        tag="Fig 1"
        title="Duration Spectrum, Outcome Scales, Red Flags & Comorbidity Screeners"
        subtitle="(KAS 1–6 · Tables 6–8)"
        headerRight={
          <span className="text-[10.5px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Excluded: Pulsatile · Objective · Transient &lt;5 min
          </span>
        }
        bodyClassName="p-4 sm:p-5 space-y-5"
      >
        <div className="space-y-4">
          <SpectrumBar
            label="Duration & Scope"
            sublabel="Table 1 · Onset Timeline"
            mobileBadge="CPG: ≥6 mo"
            mobileBadgeTone="sky"
            segments={[
              { label: '<5 min: Transient*', widthPct: 22, tone: 'dark-slate' },
              { label: '<6 mo: Recent-Onset (Acute)', widthPct: 34, tone: 'hatch-amber', borderLeft: 'amber' },
              { label: '≥6 mo: Persistent (CPG Target Scope)', widthPct: 44, tone: 'ink', borderLeft: 'white' },
            ]}
            ticks={[
              { label: '*Out of scope', align: 'left' },
              { label: '3 mo (Trial shift)', leftPct: 39, tone: 'amber', bold: true },
              { label: '6 mo', leftPct: 56, tone: 'ink', bold: true },
              { label: '18% resolve over 4–5 yr', align: 'right' },
            ]}
          />

          <SpectrumBar
            label="TFI / THI Severity"
            sublabel="0–100 Score · Loudness ≠ Bother"
            segments={[
              { label: '0–24: Mild / Non-Bother', widthPct: 25, tone: 'emerald' },
              { label: '25–53: Moderate (Active Care)', widthPct: 29, tone: 'hatch-amber', borderLeft: 'amber' },
              { label: '≥54: Severe / Catastrophic → C-SSRS & Psych', widthPct: 46, tone: 'red', borderLeft: 'white' },
            ]}
            ticks={[
              { label: 'Educate (KAS 7)', align: 'left' },
              { label: '25', leftPct: 25, tone: 'amber', bold: true },
              { label: '54', leftPct: 54, tone: 'red', bold: true },
              { label: 'MCID: TFI ~13 pts · THI ~7–11 pts', align: 'right' },
            ]}
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] num">
          <div className="print-keep border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
            <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between gap-2">
              <span>KAS 1 &amp; 6: Red Flags Triggering Imaging / Escalation</span>
              <span className="font-mono text-red-700 dark:text-red-400 shrink-0">Tables 6–7</span>
            </div>
            <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
              <div className="p-2.5 rounded-xs bg-red-50/70 dark:bg-red-950/35 border border-red-300 dark:border-red-800">
                <div className="font-mono font-bold text-xs text-red-800 dark:text-red-300">
                  MRI / CT Indicated ONLY If Concerning Features:
                </div>
                <ul className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1 space-y-0.5 leading-snug">
                  <li>• <strong>Unilateral</strong> or strictly localised tinnitus</li>
                  <li>• <strong>Pulsatile</strong> tinnitus (pulse-sync = vascular; async = myoclonus)</li>
                  <li>• <strong>Asymmetric hearing loss</strong> on audiometry</li>
                  <li>• <strong>Focal neurological abnormalities</strong> / CN deficits / severe vertigo (HINTS Plus)</li>
                </ul>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 rounded-xs bg-amber-50/60 dark:bg-amber-950/25 border border-amber-300 dark:border-amber-800">
                  <div className="font-mono font-bold text-[10.5px] text-amber-800 dark:text-amber-300">
                    Emergent / ENT Exam
                  </div>
                  <div className="text-[10px] text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
                    Sudden SNHL (≤72 h), otalgia / otorrhoea / mass, objective clicking / bruit, trauma, paroxysmal &ldquo;typewriter&rdquo; tinnitus.
                  </div>
                </div>
                <div className="p-2 rounded-xs bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-300 dark:border-emerald-800">
                  <div className="font-mono font-bold text-[10.5px] text-emerald-800 dark:text-emerald-300">
                    NO Routine Imaging
                  </div>
                  <div className="text-[10px] text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
                    Bilateral, symmetric, non-pulsatile tinnitus with normal neurological exam &amp; symmetric hearing (Strong Against).
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="print-keep border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
            <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between gap-2">
              <span>Validated Comorbidity Screeners (Table 8)</span>
              <span className="font-mono text-ink-800 dark:text-sky-300 shrink-0">Cutoffs</span>
            </div>
            <div className="p-2.5 grid grid-cols-2 gap-1.5 text-[10.5px] flex-1">
              <div className="p-1.5 rounded-xs bg-red-50/60 dark:bg-red-950/25 border border-red-200 dark:border-red-900">
                <div className="font-mono font-bold text-red-800 dark:text-red-300">PHQ-2 / PHQ-9 · C-SSRS</div>
                <div className="text-slate-600 dark:text-slate-300 leading-snug">
                  Depression &amp; Self-Harm<br /><strong>PHQ-9 ≥10</strong> or suicidal → Psych
                </div>
              </div>
              <div className="p-1.5 rounded-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="font-mono font-bold text-ink-900 dark:text-sky-300">GAD-2 / GAD-7</div>
                <div className="text-slate-600 dark:text-slate-300 leading-snug">
                  Anxiety disorder screen<br />Treat comorbid anxiety
                </div>
              </div>
              <div className="p-1.5 rounded-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="font-mono font-bold text-ink-900 dark:text-sky-300">ISI &gt;10 · ESS ≥11</div>
                <div className="text-slate-600 dark:text-slate-300 leading-snug">
                  Insomnia / Daytime Sleepiness<br />&gt;50% have sleep disturbance
                </div>
              </div>
              <div className="p-1.5 rounded-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="font-mono font-bold text-ink-900 dark:text-sky-300">STOP-BANG ≥3</div>
                <div className="text-slate-600 dark:text-slate-300 leading-snug">
                  Obstructive Sleep Apnoea<br />Refer sleep study
                </div>
              </div>
              <div className="p-1.5 rounded-xs bg-amber-50/50 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900">
                <div className="font-mono font-bold text-amber-800 dark:text-amber-300">TMD Pain ≥3 · NDI</div>
                <div className="text-slate-600 dark:text-slate-300 leading-snug">
                  Jaw / Neck (KAS 4)<br />Somatosensory subtype
                </div>
              </div>
              <div className="p-1.5 rounded-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="font-mono font-bold text-ink-900 dark:text-sky-300">ID-Migraine ≥2 · MMSE &lt;24</div>
                <div className="text-slate-600 dark:text-slate-300 leading-snug">
                  Migraine / Cognitive screen<br />Tailor counselling &amp; care
                </div>
              </div>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 3: INTERACTIVE CLINICAL TOOLS */}
      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <ToolCard
          tag="Tool 1A"
          tagTone="red"
          title="Red-Flag, Imaging & Self-Harm Screener"
          subtitle="(KAS 1–6)"
          onReset={resetTriage}
          output={
            <ToolOutputBox
              tone={triageResult.tone}
              eyebrow={triageResult.eyebrow}
              title={triageResult.title}
              copyText={triageResult.copyText}
            >
              <p>{triageResult.action}</p>
              {triageResult.notes.length > 0 && (
                <div className="pt-1.5 mt-1.5 border-t border-slate-200/70 dark:border-slate-700/70 font-mono text-[10px] text-ink-800 dark:text-sky-300 leading-snug">
                  {triageResult.notes.join(' · ')}
                </div>
              )}
            </ToolOutputBox>
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <SegmentedControl<TriageDuration>
              label="1. Duration"
              cols={3}
              value={dur}
              onChange={setDur}
              options={[
                { value: 'lt5min', label: '<5 min' },
                { value: 'lt6mo', label: '<6 mo' },
                { value: 'ge6mo', label: '≥6 mo' },
              ]}
            />
            <SegmentedControl<'no' | 'yes'>
              label="2. Impact (KAS 2)"
              cols={2}
              value={bothersome}
              onChange={setBothersome}
              activeTone={bothersome === 'yes' ? 'amber' : 'emerald'}
              options={[
                { value: 'no', label: 'Non-Bother' },
                { value: 'yes', label: 'Bothersome' },
              ]}
            />
          </div>

          <RangeStepper
            label="3. PHQ-9 Depression Score (0–27)"
            hint={
              phq9 >= 10
                ? 'PHQ-9 ≥10: Refer psychiatric evaluation + screen C-SSRS'
                : 'PHQ-9 <10: Routine mental health follow-up'
            }
            value={phq9}
            min={0}
            max={27}
            step={1}
            onChange={setPhq9}
            marks={['0', '5', '10 (Refer)', '15', '20', '27']}
          />

          <div className="space-y-1">
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              4. Concerning Features / Red Flags (KAS 1, 3, 4, 6)
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <FlagToggle label="Self-Harm / C-SSRS+" sublabel="KAS 3 (Strong)" active={selfHarm} tone="red" onToggle={() => setSelfHarm((v) => !v)} />
              <FlagToggle label="Sudden HL ≤72 h" sublabel="Steroid window" active={suddenHL} tone="red" onToggle={() => setSuddenHL((v) => !v)} />
              <FlagToggle label="Focal Neuro / Vertigo" sublabel="HINTS Plus" active={neuro} tone="red" onToggle={() => setNeuro((v) => !v)} />
              <FlagToggle label="Pulsatile Tinnitus" sublabel="Vascular imaging" active={pulsatile} tone="amber" onToggle={() => setPulsatile((v) => !v)} />
              <FlagToggle label="Unilateral Tinnitus" sublabel="MRI IAC" active={unilateral} tone="amber" onToggle={() => setUnilateral((v) => !v)} />
              <FlagToggle label="Asymmetric HL" sublabel="On audiometry" active={asymHL} tone="amber" onToggle={() => setAsymHL((v) => !v)} />
              <div className="col-span-2">
                <FlagToggle label="Jaw / Neck / Eye Modulates Tinnitus" sublabel="KAS 4 Somatosensory subtype" active={somato} tone="sky" onToggle={() => setSomato((v) => !v)} />
              </div>
            </div>
          </div>
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          title="Tinnitus Care & TFI/THI MCID Tracker"
          subtitle="(KAS 7–15)"
          onReset={resetRx}
          output={
            <ToolOutputBox
              tone={rxResult.tone}
              eyebrow={rxResult.eyebrow}
              title={rxResult.recs.slice(0, 3).join(' · ')}
              copyText={rxResult.copyText}
            >
              <p>
                {rxResult.recs.length > 3 ? `${rxResult.recs.slice(3).join(' · ')}. ` : ''}
                Document outcomes at follow-up (KAS 15).
              </p>
              {rxResult.alerts.length > 0 && (
                <div className="pt-1.5 mt-1.5 border-t border-slate-200/70 dark:border-slate-700/70 font-mono text-[10px] text-red-700 dark:text-red-300 leading-snug">
                  {rxResult.alerts.join(' · ')}
                </div>
              )}
            </ToolOutputBox>
          }
        >
          <SegmentedControl<HearingTier>
            label="1. Audiology / Hearing Status (KAS 5, 8, 9)"
            cols={3}
            value={hearing}
            onChange={setHearing}
            options={[
              { value: 'normal', label: 'Normal Hearing' },
              { value: 'mildmod', label: 'Hearing Diff.' },
              { value: 'ci', label: 'CI Criteria' },
            ]}
          />

          <div className="space-y-1">
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              2. Patient Factors &amp; Preferences
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <FlagToggle label="Insomnia / Sleep Impact" active={insomnia} tone="amber" onToggle={() => setInsomnia((v) => !v)} />
              <FlagToggle label="Comorbid MDD / Anxiety" active={comorbidMdd} tone="amber" onToggle={() => setComorbidMdd((v) => !v)} />
              <FlagToggle label="Open to Bimodal Device" sublabel="KAS 14B cost check" active={wantsDevice} tone="sky" onToggle={() => setWantsDevice((v) => !v)} />
              <FlagToggle label="Asks: Meds / Supp / rTMS" sublabel="KAS 12–14A counsel" active={asksSupp} tone="red" onToggle={() => setAsksSupp((v) => !v)} />
            </div>
          </div>

          <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="font-semibold text-slate-900 dark:text-white leading-tight text-[11px]">
                3. KAS 15 Outcome Score Change
              </div>
              <div className="flex gap-1">
                {(['TFI', 'THI'] as OutcomeInstrument[]).map((inst) => (
                  <button
                    key={inst}
                    type="button"
                    onClick={() => setInstrument(inst)}
                    className={`px-2 py-0.5 rounded-xs border font-mono text-[9.5px] font-bold cursor-pointer transition ${
                      instrument === inst
                        ? 'bg-ink-900 text-white border-ink-900 dark:bg-sky-600 dark:border-sky-500'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {inst}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <RangeStepper compact label="Baseline" value={baseScore} min={0} max={100} step={1} onChange={setBaseScore} />
              <RangeStepper compact label="Follow-up" value={fuScore} min={0} max={100} step={1} onChange={setFuScore} />
            </div>
            <div
              className={`text-[10px] font-mono px-2 py-1.5 rounded-xs border ${
                rxResult.mcidTone === 'emerald'
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                  : rxResult.mcidTone === 'amber'
                  ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-300'
                  : rxResult.mcidTone === 'red'
                  ? 'bg-red-50/70 dark:bg-red-950/30 border-red-300 dark:border-red-800 text-red-800 dark:text-red-300'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <strong>{rxResult.mcidText}</strong>
            </div>
          </div>
        </ToolCard>
      </section>

      {/* SECTION 4: CLINICAL FLOW ALGORITHM */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="AAO-HNSF 2026 Tinnitus Clinical Flow Algorithm"
        subtitle="(CPG Figure 1)"
        rootEyebrow="Universal Initial Evaluation (KAS 1 · KAS 2 · KAS 4 · KAS 5)"
        rootTitle="Targeted H&P → Bothersome vs Non-Bothersome → Comprehensive Audiology (ALL) ± Somatosensory Check → Self-Harm Screen if Bothersome (KAS 3)"
        urgentCallout={
          <>
            <strong className="font-mono uppercase text-[9.5px] mr-1">Crisis / Urgent:</strong>
            Self-harm risk (KAS 3) or sudden SNHL ≤72 h? → Immediate Crisis / A&amp;E / ENT action.
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'nonbother', label: 'Non-Bother' },
          { id: 'redflag', label: 'Red Flag / Img' },
          { id: 'active', label: 'Active Care' },
          { id: 'avoid', label: 'Do NOT Use' },
        ]}
        branches={[
          {
            id: 'nonbother',
            stepTag: 'PATH 1 · NON-BOTHERSOME',
            title: 'Reassurance & Educate',
            tone: 'emerald',
            body: (
              <ul className="space-y-1">
                <li>• Complete <strong>KAS 5</strong> audiology evaluation</li>
                <li>• <strong>KAS 7:</strong> Educate on natural history (18% resolve over 4–5 yr) &amp; hearing conservation</li>
                <li>• No imaging unless red flags</li>
                <li>• Address any identifiable hearing loss</li>
              </ul>
            ),
            footer: <span className="font-mono text-[10px]">Return if bother increases</span>,
          },
          {
            id: 'redflag',
            stepTag: 'PATH 2 · RED FLAGS (KAS 6)',
            title: 'Targeted MRI / CT & ENT',
            tone: 'red',
            body: (
              <ul className="space-y-1">
                <li>• <strong>Unilateral</strong> or <strong>asymmetric HL</strong> → MRI IAC with/without contrast</li>
                <li>• <strong>Pulsatile</strong> → Vascular imaging (CT/CTA/MRA/MRV) + ENT</li>
                <li>• <strong>Focal neurological / vertigo</strong> → Urgent imaging + Neuro / ENT</li>
                <li>• Treat underlying pathology outside CPG scope</li>
              </ul>
            ),
            footer: <span className="font-mono text-[10px]">ACR Appropriateness Criteria</span>,
          },
          {
            id: 'active',
            stepTag: 'PATH 3 · ACTIVE CARE (KAS 7–11, 14B)',
            title: 'Individualised Multi-Modal',
            tone: 'sky',
            body: (
              <ul className="space-y-1">
                <li>• <strong>Recommend:</strong> Education (7) · <strong>Hearing aids</strong> if difficulty (8) · <strong>CI referral</strong> if eligible (9) · <strong>CBT</strong> (11)</li>
                <li>• <strong>Option:</strong> <strong>Sound enrichment</strong> (10) · <strong>Bimodal neuromodulation</strong> (14B)</li>
                <li>• <strong>Comorbidities:</strong> Treat MDD, insomnia, TMD / cervical</li>
              </ul>
            ),
            footer: <span className="font-mono text-[10px]">Track TFI / THI at follow-up (15)</span>,
          },
          {
            id: 'avoid',
            stepTag: 'PATH 4 · DO NOT USE (KAS 12–14A)',
            title: 'Avoid Low-Value Therapies',
            tone: 'amber',
            body: (
              <ul className="space-y-1">
                <li>• <strong>KAS 12:</strong> No routine antidepressants, anticonvulsants, anxiolytics, or IT meds <em>for tinnitus alone</em></li>
                <li>• <strong>KAS 13:</strong> No Ginkgo, melatonin, B12, zinc, or supplements</li>
                <li>• <strong>KAS 14A:</strong> No rTMS</li>
                <li>• Acupuncture KAS removed (&rsquo;26)</li>
              </ul>
            ),
            footer: <span className="font-mono text-[10px]">OK if treating comorbid MDD / anxiety</span>,
          },
        ]}
        bottomContent={
          <div className="space-y-2">
            <div className="print-keep border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 rounded-xs px-4 py-2.5 text-[11.5px] text-slate-700 dark:text-slate-200">
              <span className="font-mono text-[10px] font-bold uppercase text-ink-900 dark:text-sky-300 mr-1.5">
                KAS 15 Outcome Follow-Up Rule (&rsquo;26 New)
              </span>
              Clinicians (or designees) should <strong>assess and document intervention outcomes</strong> using validated instruments (e.g., <strong>TFI</strong> or <strong>THI</strong>) and shared decision-making to verify whether symptoms, QOL, sleep, or distress improved — and adjust care if not.
            </div>
            <div className="print-keep border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/25 rounded-xs px-4 py-2 text-[11px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300 mr-1.5">
                Perceptual vs Reactive Counselling Mandate
              </span>
              Never tell patients <em>&ldquo;you just have to live with it.&rdquo;</em> Clarify whether an intervention targets <strong>sound perception</strong> (cerumen removal, hearing aids, CI) vs <strong>reactions &amp; distress</strong> (CBT, education, sound enrichment).
            </div>
          </div>
        }
      />

      {/* SECTION 5: INTERVENTIONS & AVOIDANCE MATRIX */}
      <SectionCard
        id="interventions"
        tag="Fig 3"
        title="Tinnitus Therapeutic Interventions & Avoidance Matrix"
        subtitle="(KAS 4, 7–14B)"
        headerRight={
          <div className="flex items-center gap-2.5 text-[10.5px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs" />Recommend</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 bg-sky-600 rounded-xs" />Option</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 bg-red-600 rounded-xs" />Against</span>
          </div>
        }
        bodyClassName="p-4 sm:p-5 space-y-4"
      >
        <ResponsiveMatrix
          rows={INTERVENTION_ROWS}
          columns={INTERVENTION_COLS}
          getRowKey={(r) => r.name}
          renderCardTitle={(r) => r.name}
          renderCardBadge={(r) => ({ label: r.tag, tone: r.tone })}
          renderCardMeta={(r) => <span className="font-mono text-[10px]">{r.sub}</span>}
          caption="AAO-HNSF 2026 tinnitus interventions and avoidance matrix"
        />

        <div className="grid sm:grid-cols-2 gap-3 text-[11px] num">
          <div className="print-keep p-2.5 rounded-xs bg-red-50/40 dark:bg-red-950/20 border border-red-200 dark:border-red-900">
            <div className="font-mono text-[10px] font-bold uppercase text-red-800 dark:text-red-300">
              FDA Status &amp; Comorbidity Medication Nuance
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              <strong>Zero medications are FDA-approved</strong> for tinnitus treatment. <strong>Do NOT stop</strong> antidepressants or anxiolytics prescribed for co-existing MDD, anxiety, or insomnia — KAS 12 opposes prescribing them <em>primarily</em> to suppress tinnitus.
            </p>
          </div>
          <div className="print-keep p-2.5 rounded-xs bg-sky-50/40 dark:bg-sky-950/20 border border-sky-200 dark:border-sky-900">
            <div className="font-mono text-[10px] font-bold uppercase text-sky-800 dark:text-sky-300">
              Bimodal Cost &amp; Shared Decision-Making
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              FDA De Novo–cleared bimodal stimulation (sound + tongue stimulation) requires a prescription and carries substantial out-of-pocket cost (~US$1,000–4,000+). Offer via shared decision-making alongside lower-cost CBT, hearing aids, and sound enrichment.
            </p>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 6: NATURAL HISTORY, SOMATOSENSORY & KAS 1–15 MATRIX */}
      <section id="kas-matrix" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard
          tag="Fig 4A"
          title="Natural History, Burden & Somatosensory Care"
          subtitle="(KAS 4 · 7)"
          headerRight={<span className="font-mono text-[10.5px] font-bold text-ink-800 dark:text-sky-300">Counselling Data</span>}
          bodyClassName="p-4 space-y-2.5 text-xs flex flex-col justify-between"
        >
          <div className="space-y-2">
            <div className="print-keep p-2.5 rounded-xs border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-emerald-800 dark:text-emerald-300 mt-0.5 shrink-0">01</span>
              <div><strong className="text-slate-900 dark:text-white">Spontaneous Resolution Rates:</strong> Blue Mountain Hearing Study: <strong>18% over 5 yr</strong>. UK Biobank: <strong>18% over 4 yr</strong> (persistent: 82% unchanged, 9% improved, 9% worsened). Mild resolves more often (<strong>40%</strong>) than severe (<strong>20%</strong>).</div>
            </div>
            <div className="print-keep p-2.5 rounded-xs border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-sky-800 dark:text-sky-300 mt-0.5 shrink-0">02</span>
              <div><strong className="text-slate-900 dark:text-white">Post-SSNHL Trajectory (3 mo):</strong> Tinnitus resolves within 3 mo in <strong>65%</strong> of mild-to-moderate SSNHL vs only <strong>23%</strong> of severe SSNHL — highlights early expectations &amp; audiological rehabilitation.</div>
            </div>
            <div className="print-keep p-2.5 rounded-xs border border-amber-200 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-amber-800 dark:text-amber-300 mt-0.5 shrink-0">03</span>
              <div><strong className="text-slate-900 dark:text-white">Somatosensory Tinnitus (KAS 4 — NEW Option):</strong> Ask if head, neck, jaw (TMD), or eye movements alter pitch / loudness (cross-modal dorsal cochlear nucleus convergence). Targeted TMD / cervical manual physiotherapy or dental splints may reduce bother when present.</div>
            </div>
            <div className="print-keep p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 mt-0.5 shrink-0">04</span>
              <div><strong className="text-slate-900 dark:text-white">Epidemiology &amp; Economic Impact:</strong> <strong>10–15% adults</strong> (&gt;50 million US; 1–2% severely bothersome); ~50% bilateral (left &gt; right if unilateral). #1 US veteran disability (~3 million compensated, FY24). EU cost: €1,500–2,200 direct + €2,300–3,700 indirect / patient-yr.</div>
            </div>
          </div>
          <div className="px-3 py-2 rounded-xs bg-ink-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-[10.5px] text-slate-700 dark:text-slate-200 leading-snug">
            <strong>Tinnitus Disorder Concept:</strong> Proposed when auditory perception co-occurs with emotional distress, cognitive dysfunction, autonomic arousal, and functional disability — shifting care to biopsychosocial management.
          </div>
        </SectionCard>

        <SectionCard
          tag="Fig 4B"
          title="Summary of All 16 Key Action Statements"
          subtitle="(Table 5)"
          headerRight={<span className="font-mono text-[10.5px] font-bold text-ink-800 dark:text-sky-300">KAS 1–15</span>}
          bodyClassName="p-3 sm:p-4"
        >
          <ResponsiveMatrix
            rows={KAS_SUMMARY_ROWS}
            columns={KAS_COLS}
            getRowKey={(r) => r.id}
            renderCardTitle={(r) => r.id}
            renderCardBadge={(r) => ({ label: r.strength, tone: r.tone })}
            caption="All 16 Key Action Statements in AAO-HNSF 2026 tinnitus guideline"
          />
        </SectionCard>
      </section>

      {/* SECTION 7: SELF-HARM SAFETY & LONGITUDINAL OUTCOMES */}
      <SectionCard
        id="outcomes-selfharm"
        tag="Fig 5"
        tagTone="red"
        title="Self-Harm Safety Protocol & Longitudinal Outcome Tracking"
        subtitle="(KAS 3 & KAS 15 — Both NEW '26)"
        headerRight={
          <span className="font-mono text-[10.5px] font-bold text-red-700 dark:text-red-400">
            Screen Every Bothersome Patient
          </span>
        }
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'mild',
              badge: 'Non-Bothersome / Mild',
              subtitle: 'Reassure',
              title: 'TFI / THI <25 · Low Distress',
              tone: 'emerald',
              items: [
                <>Complete targeted H&amp;P + full audiology (KAS 5).</>,
                <>Provide education on natural history &amp; noise protection.</>,
                <>Manage hearing loss if present; self-harm screen not required unless bothersome.</>,
              ],
              footer: <span className="font-mono text-[10px]">Re-assess if intrusiveness worsens</span>,
            },
            {
              id: 'mod',
              badge: 'Moderate Bothersome',
              subtitle: 'Active Care',
              title: 'TFI / THI 25–53 · Sleep / Focus Impact',
              tone: 'amber',
              items: [
                <><strong>Screen self-harm (KAS 3)</strong> + PHQ-9 / GAD-7 / ISI.</>,
                <>Offer <strong>CBT</strong>, <strong>hearing aids</strong> (or CI evaluation), sound enrichment, and optional bimodal neuromodulation.</>,
                <>Repeat validated questionnaire after intervention.</>,
              ],
              footer: <span className="font-mono text-[10px]">Target ≥MCID drop (TFI ~13 / THI ~7–11)</span>,
            },
            {
              id: 'severe',
              badge: 'Severe / Crisis Risk',
              subtitle: 'Urgent Psych',
              title: 'PHQ-9 ≥10 · C-SSRS+ · TFI/THI ≥54',
              tone: 'red',
              items: [
                <>Ask directly about suicidal ideation, intent, plan &amp; means (<strong>C-SSRS</strong>).</>,
                <><strong>Immediate safety plan / A&amp;E / local crisis team</strong> (988 Lifeline in US) if acute risk.</>,
                <>Refer psychiatry for comorbid MDD / anxiety; treat psychiatric disorder directly.</>,
              ],
              footer: <span className="font-mono text-[10px]">Do NOT leave high-risk patient unattended</span>,
            },
          ]}
          bundleTitle="KAS 15 Outcome Assessment & Documentation Bundle"
          bundleTone="ink"
          bundleItems={[
            <><strong>Validated Baseline Tool:</strong> Use <strong>TFI</strong> or <strong>THI</strong> (most widely used; no single mandatory tool). Record sleep, concentration, emotion, and QOL.</>,
            <><strong>Meaningful Change:</strong> Track score delta vs MCID (<strong>TFI ~13 pts</strong>; <strong>THI ~7 pts</strong> trial threshold, 11–13 pts conservative) over 8–12+ wk of active therapy.</>,
            <><strong>Document Comorbidities:</strong> Re-check PHQ-9, GAD-7, ISI, and hearing aid / CI wear-time adherence alongside tinnitus scores to capture full benefit.</>,
            <><strong>Iterative Adjustment:</strong> If minimal / no improvement, review red flags, reinforce CBT / habituation expectations, check TMD / OSA, or layer evidence-based options.</>,
          ]}
        />
      </SectionCard>

      {/* SECTION 8: 2014 -> 2026 EVOLUTION & CLINICAL PEARLS */}
      <SectionCard
        id="updates-pearls"
        tag="Tbl 1"
        title="What Changed: 2014 vs 2026 AAO-HNSF Guideline & NICE NG155 Notes"
        bodyClassName="p-4 sm:p-5 space-y-4"
      >
        <ResponsiveMatrix
          rows={UPDATE_SHIFT_ROWS}
          columns={SHIFT_COLS}
          getRowKey={(r) => r.domain}
          renderCardTitle={(r) => r.domain}
          renderCardBadge={(r) => ({ label: r.badge, tone: r.tone })}
          caption="Key changes from 2014 to 2026 AAO-HNSF tinnitus guideline"
        />

        <CollapsiblePearls
          items={[
            {
              title: 'Why Loudness Correlates Poorly with Bother & Guideline Scope Exclusions',
              badge: 'Interpretation',
              tone: 'amber',
              content: (
                <>
                  Psychoacoustic loudness matching to an external signal can be relatively loud yet non-distressing in one patient, and very soft yet disabling in another — reflecting central attentional, emotional, and salience networks. Accordingly, clinical assessment relies on validated distress / QOL tools rather than pitch / loudness matching. Note that this CPG <strong>excludes</strong> identifiable non-SNHL diagnoses (otosclerosis, Ménière&rsquo;s, vestibular schwannoma, vascular tumours, intracranial hypertension), objective / pulsatile tinnitus, transient ear noise (&lt;5 min), and complex auditory hallucinations.
                </>
              ),
            },
            {
              title: 'Comparison Note: AAO-HNSF 2026 vs NICE NG155 (UK)',
              badge: 'Global Context',
              tone: 'sky',
              content: (
                <>
                  Both guidelines place <strong>CBT</strong> at the centre of care (NICE NG155 recommends stepped digital → group → individual CBT), recommend hearing aids when hearing loss affects communication, oppose routine imaging in symmetric non-pulsatile tinnitus, and advise against betahistine / routine drugs for tinnitus alone. <strong>AAO-HNSF 2026</strong> (more recent than NICE NG155, 2020) lists <strong>sound enrichment</strong> and <strong>bimodal neuromodulation</strong> as options, whereas NICE NG155 made no recommendation pending further research.
                </>
              ),
            },
          ]}
        />
      </SectionCard>

      {/* SECTION 9: ESCALATION & MULTIDISCIPLINARY REFERRAL TRIAGE */}
      <ReferralTriage
        tag="Tbl 2"
        title="Emergency, Otolaryngology, Audiology & Mental Health Triage Matrix"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Immediate A&E / Crisis / ENT',
            tone: 'red',
            items: [
              <><strong>Acute Self-Harm Risk (KAS 3):</strong> Positive C-SSRS with intent / plan → immediate psychiatric evaluation / A&amp;E / crisis team (US 988)</>,
              <><strong>Sudden SNHL (≤72 h):</strong> Emergent audiogram + ENT for time-sensitive corticosteroid therapy window</>,
              <><strong>Focal Neuro / Acute Vertigo:</strong> Cranial nerve deficits, stroke signs (HINTS Plus), severe head trauma → A&amp;E</>,
              <><strong>Pulsatile + Neuro / Ocular Signs:</strong> Concern for dural AVF, dissection, tumour, or intracranial HTN → urgent neurovascular imaging</>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'ENT / Neurotology / Psych',
            tone: 'amber',
            items: [
              <><strong>Imaging-Eligible Red Flags (KAS 6):</strong> Unilateral tinnitus, asymmetric HL, persistent pulsatile, or middle ear mass / effusion</>,
              <><strong>Cochlear Implant Eval (KAS 9):</strong> Persistent bothersome tinnitus meeting audiological CI candidacy criteria</>,
              <><strong>Psychiatry / Psychology:</strong> <strong>PHQ-9 ≥10</strong>, severe anxiety / GAD-7, or structured tinnitus-focused <strong>CBT (KAS 11)</strong></>,
              <><strong>Objective / Typewriter Tinnitus:</strong> Suspected palatal / middle ear myoclonus or neurovascular compression</>,
            ],
          },
          {
            priorityLabel: 'Routine / MDT',
            title: 'Audiology, Primary Care & PT',
            tone: 'slate',
            items: [
              <>Refer <strong>ALL</strong> tinnitus patients for comprehensive audiology (<strong>KAS 5</strong>) and hearing aid evaluation if hearing difficulty is present (<strong>KAS 8</strong>).</>,
              <>Coordinate sleep medicine (ISI &gt;10 / STOP-BANG ≥3) and dental / physiotherapy for TMD or cervical somatosensory tinnitus (<strong>KAS 4</strong>).</>,
              <>Maintain ongoing <strong>KAS 15</strong> validated outcome documentation (TFI / THI).</>,
            ],
          },
        ]}
        sourceNote={
          <>
            Source: <em>Adams ME, Cramer JD, Tunkel DE, et al. Clinical Practice Guideline: Tinnitus Update. Otolaryngol Head Neck Surg 2026;175(S1):S1–S62</em> (DOI: 10.1002/ohn.70417).
          </>
        }
      />
    </div>
  );
}
