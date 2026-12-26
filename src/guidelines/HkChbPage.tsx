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
import type { AlgoBranch, CoreParameter } from '../components/clinical';

type DnaTier = 'undet' | 'lt2k' | '2k_200k' | 'gt200k';
type LsmTier = 'none' | 'le7' | '7to9' | 'gt9';
type CrclTier = 'ge50' | '30_49' | '20_29' | '10_19' | 'hd';

const CORE_PARAMS: CoreParameter[] = [
  { label: 'HK ALT ULN', value: 'M 35 / F 25 U/L', sublabel: 'Sex-specific cutoff', tone: 'ink' },
  { label: "Fibrosis Gate ('26 Δ)", value: 'LSM >7 / APRI >0.5', sublabel: '+ Detectable HBV DNA', tone: 'amber' },
  { label: 'Hepatitis Tx Gate', value: 'ALT >ULN + DNA >2k', sublabel: 'Or cirrhosis / HCC', tone: 'slate' },
  { label: '1st-Line Oral NAs', value: 'ETV / TDF / TAF', sublabel: 'High barrier; lifelong', tone: 'emerald' },
  { label: 'HCC Surveillance', value: 'AFP + USG every 6 months', sublabel: 'M >40 / F >50 / Cirr / FH', tone: 'slate' },
  { label: 'ED / Urgent Gate', value: 'INR ≥1.5 / ALT >5×', sublabel: 'ED if ALF / INR ≥1.5', tone: 'red' },
];

const ALGO_BRANCHES: AlgoBranch[] = [
  {
    id: 'screen',
    stepTag: '1. Screen & Confirm (3.1)',
    title: 'Target Born ≤1988 & Contacts',
    tone: 'sky',
    body: (
      <ul className="space-y-1 text-[10.5px]">
        <li>• RDT at DHC/DHCE or HBsAg serology at Family Doctor</li>
        <li>• Repeat HBsAg at 6m to confirm CHB (or immediate work-up if clear vertical/chronic Hx)</li>
        <li>• Vaccinate non-immune contacts</li>
      </ul>
    ),
    footer: <span className="font-mono text-[10px] text-sky-800 dark:text-sky-300">Check Anti-HIV before starting NA</span>,
  },
  {
    id: 'monitor',
    stepTag: '2. Off Treatment (3.5)',
    title: 'Lifelong Active Monitoring',
    tone: 'emerald',
    body: (
      <ul className="space-y-1 text-[10.5px]">
        <li>• <strong>LFT:</strong> Every 6 months</li>
        <li>• <strong>HBV DNA:</strong> Every 6–12 months</li>
        <li>• <strong>APRI / FIB-4:</strong> Annually (± TE every 3 years if elevated APRI)</li>
        <li>• <strong>HCC:</strong> AFP + USG every 6 months if indicated</li>
      </ul>
    ),
    footer: <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">More frequent if ↑ALT or DNA &gt;2k</span>,
  },
  {
    id: 'treat',
    stepTag: "3. Oral Antiviral (3.4 · '26 Δ)",
    title: 'ETV 0.5 / TDF 300 / TAF 25',
    tone: 'amber',
    body: (
      <ul className="space-y-1 text-[10.5px]">
        <li>• <strong>Gate 1:</strong> LSM &gt;7 kPa (or APRI &gt;0.5 if no TE) / cirrhosis / HCC + detectable DNA</li>
        <li>• <strong>Gate 2:</strong> ALT &gt;ULN (35M/25F) + DNA &gt;2,000</li>
        <li>• <strong>On Rx:</strong> LFT &amp; RFT every 6 months; DNA every 6 months Yr1 then yearly</li>
      </ul>
    ),
    footer: <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">Lifelong therapy; counsel adherence</span>,
  },
  {
    id: 'refer',
    stepTag: '4. Specialist Care (3.7 / 4.1)',
    title: 'Refer Hepatology / Co-Care',
    tone: 'red',
    body: (
      <ul className="space-y-1 text-[10.5px]">
        <li>• Cirrhosis, decompensation, HCC, liver mass, or newly ↑AFP</li>
        <li>• ALT &gt;5× ULN, flare &gt;2–5× on Rx, or virological breakthrough</li>
        <li>• Pregnancy (DNA &gt;200k or non-TDF), immunosuppression, HIV/HCV/HDV</li>
      </ul>
    ),
    footer: <span className="font-mono text-[10px] text-red-700 dark:text-red-400">Step-down to PC once stable (4.2)</span>,
  },
];

const DRUG_DATA = [
  {
    name: 'Entecavir (ETV)',
    examples: '0.5 mg PO daily (naïve) · 1 mg if LAM-resistant',
    tag: '1st-Line Oral NA',
    tone: 'emerald' as const,
    role: 'Renal/Bone-Friendly 1st-Line',
    target: 'Adjust CrCl <50 · Avoid Preg',
    note: 'Take on an EMPTY stomach (≥2h before or after meals). High barrier to resistance in nucleoside-naïve patients; avoid in prior lamivudine resistance or pregnancy.',
  },
  {
    name: 'Tenofovir Disoproxil Fumarate (TDF)',
    examples: '300 mg PO daily',
    tag: '1st-Line Oral NA',
    tone: 'emerald' as const,
    role: 'Pregnancy & LAM-Res Preferred',
    target: 'Adjust CrCl <50 · Safe Preg',
    note: 'Take with food. Virtually zero resistance. Monitor RFT & serum phosphate every 6 months; avoid/caution in CKD or osteoporosis/fracture risk (consider baseline DEXA if bone risk).',
  },
  {
    name: 'Tenofovir Alafenamide (TAF)',
    examples: '25 mg PO daily',
    tag: '1st-Line Oral NA',
    tone: 'emerald' as const,
    role: 'Renal & Bone-Sparing Tenofovir',
    target: 'No Adjust ≥15 · High Potency',
    note: 'Take with food. Same high potency & resistance barrier as TDF with significantly lower renal tubular & bone mineral density toxicity. Monitor fasting lipids periodically.',
  },
  {
    name: 'Pegylated Interferon (Peg-IFN)',
    examples: 'Weekly SC Injection (48 weeks)',
    tag: 'Specialist Option',
    tone: 'sky' as const,
    role: 'Finite-Duration Alternative',
    target: 'Refer Hepatologist',
    note: 'Higher chance of HBeAg/HBsAg seroconversion with finite course, but requires regular injections and carries substantial flu-like, haematologic & psychiatric side effects; contraindicated in decompensated cirrhosis or pregnancy.',
  },
];

const RENAL_DOSE_TABLE: Record<CrclTier, { etv: string; tdf: string; taf: string; note: string }> = {
  ge50: { etv: '0.5 mg once daily', tdf: '300 mg once daily', taf: '25 mg once daily', note: 'Standard full dosing' },
  '30_49': { etv: '0.5 mg Q48H', tdf: '300 mg Q48H', taf: '25 mg once daily', note: 'TAF requires no dose adjustment' },
  '20_29': { etv: '0.5 mg Q72H', tdf: '300 mg Q72H', taf: '25 mg once daily', note: 'Prefer TAF or adjusted ETV; refer <30' },
  '10_19': { etv: '0.5 mg Q72H', tdf: '300 mg Q72–96H (avoid)', taf: '25 mg once daily (≥15); avoid <15', note: 'Specialist co-management advised' },
  hd: { etv: '0.5 mg Q5–7d (post-HD)', tdf: '300 mg Q7d (post-HD)', taf: '25 mg once daily (post-HD)', note: 'Administer after dialysis; specialist care' },
};

export function HkChbPage() {
  // Tool 1A state
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState(48);
  const [alt, setAlt] = useState(42);
  const [ast, setAst] = useState(38);
  const [plt, setPlt] = useState(185);
  const [dna, setDna] = useState<DnaTier>('2k_200k');
  const [lsm, setLsm] = useState<LsmTier>('none');
  const [cirrhosis, setCirrhosis] = useState(false);
  const [fhHcc, setFhHcc] = useState(false);
  const [preg, setPreg] = useState(false);
  const [flareOnRx, setFlareOnRx] = useState(false);

  // Tool 1B state
  const [crcl, setCrcl] = useState<CrclTier>('ge50');
  const [boneRenal, setBoneRenal] = useState(false);
  const [lamRes, setLamRes] = useState(false);
  const [renalPreg, setRenalPreg] = useState(false);
  const [hccCirr, setHccCirr] = useState(false);
  const [hccFh, setHccFh] = useState(false);
  const [hccAgeSex, setHccAgeSex] = useState(true);
  const [hccAbnormal, setHccAbnormal] = useState(false);

  const txResult = useMemo(() => {
    const altUln = sex === 'male' ? 35 : 25;
    const altRatio = alt / altUln;
    const apri = ((ast / 40) / plt) * 100;
    const fib4 = (age * ast) / (plt * Math.sqrt(Math.max(alt, 1)));
    const detectableDna = dna !== 'undet';
    const dnaGt2k = dna === '2k_200k' || dna === 'gt200k';
    const sigFibrosis = lsm === '7to9' || lsm === 'gt9' || (lsm === 'none' && apri > 0.5);
    const needsTe = lsm === 'none' && (apri > 1.0 || fib4 > 3.25 || (fib4 >= 1.45 && fib4 <= 3.25));

    let tone: 'emerald' | 'sky' | 'amber' | 'red' = 'emerald';
    let badge = 'MONITOR OFF TREATMENT';
    let headline = 'No immediate antiviral indication — continue lifelong primary care monitoring';
    let details = 'LFT every 6 months, HBV DNA q6–12m, APRI/FIB-4 annually; reassess if ALT exceeds HK ULN or DNA rises.';

    if (altRatio > 5) {
      tone = 'red';
      badge = 'URGENT HEPATOLOGY (ALT >5× ULN)';
      headline = 'Severe ALT Flare (>5× HK ULN) — Urgent Hepatology Referral (Check INR/Bilirubin Now)';
      details = 'Send urgent INR, bilirubin, HBV DNA & exclude DILI/alcohol/HAV/HEV. Refer immediately to A&E if jaundice, encephalopathy, or INR ≥1.5.';
    } else if (flareOnRx && altRatio > 2) {
      tone = 'red';
      badge = 'REFER HEPATOLOGY (ON-RX FLARE)';
      headline = 'On-Treatment Flare (ALT >2–5× ULN) — Check Adherence & Refer Hepatology';
      details = 'Verify daily NA adherence, check HBV DNA for virological breakthrough (≥1 log₁₀ rise), and exclude secondary hepatotoxins.';
    } else if (preg && dna === 'gt200k') {
      tone = 'sky';
      badge = 'REFER PREGNANCY MTCT (TDF)';
      headline = 'Pregnancy with HBV DNA >200,000 IU/mL — Refer Hepatology/Obstetrics for 3rd-Trim TDF';
      details = 'Start TDF 300 mg once daily at 28–32 weeks to prevent vertical transmission; ensure infant receives HBIG + vaccine within 12–24h.';
    } else if ((cirrhosis || lsm === 'gt9') && detectableDna) {
      tone = 'red';
      badge = 'TREAT + REFER HEPATOLOGY';
      headline = 'Cirrhosis / Advanced Fibrosis + Detectable DNA — Initiate NA & Refer Hepatology';
      details = 'Start high-barrier NA (ETV 0.5 / TDF 300 / TAF 25; check Anti-HIV first). Mandatory 6-monthly AFP + USG HCC surveillance.';
    } else if (sigFibrosis && detectableDna) {
      tone = 'amber';
      badge = "ANTIVIRAL INDICATED ('26 Δ)";
      headline = 'Significant Fibrosis (LSM >7 kPa or APRI >0.5) + Detectable DNA — Start ETV / TDF / TAF';
      details = 'Check Anti-HIV & baseline RFT before initiation; counsel lifelong adherence. Monitor LFT/RFT every 6 months & HBV DNA every 6 months (Yr 1) then yearly.';
    } else if (altRatio > 1 && dnaGt2k) {
      tone = 'amber';
      badge = 'ANTIVIRAL INDICATED (CHRONIC HEP)';
      headline = `Elevated ALT (>ULN ${altUln} U/L) + HBV DNA >2,000 IU/mL — Start ETV / TDF / TAF`;
      details = 'Confirm non-HBV causes of ↑ALT (MASLD/alcohol/drugs) excluded; check Anti-HIV & RFT before starting lifelong oral NA.';
    } else if (fhHcc && detectableDna) {
      tone = 'sky';
      badge = 'CONSIDER TREATMENT (HIGH RISK)';
      headline = 'Family History of Cirrhosis/HCC — Consider Antiviral Therapy & Mandatory HCC Surveillance';
      details = 'Discuss shared decision-making / specialist input for early NA therapy; enrol in 6-monthly AFP + USG surveillance.';
    }

    const alerts: string[] = [];
    if (needsTe) {
      alerts.push(
        apri > 1.0 || fib4 > 3.25
          ? 'APRI >1.0 or FIB-4 >3.25: Transient Elastography (FibroScan) strongly recommended.'
          : 'FIB-4 indeterminate (1.45–3.25): Consider Transient Elastography to stage fibrosis.'
      );
    }
    if (preg && dna !== 'gt200k') {
      alerts.push('Pregnant: Refer if on any antiviral other than TDF; check HBV DNA in 2nd trimester.');
    }

    const copyText = `HK PHCC CHB Gate (${sex === 'male' ? 'M' : 'F'} ${age}y, ALT ${alt} [${altRatio.toFixed(1)}× ULN], AST ${ast}, Plt ${plt}): APRI ${apri.toFixed(2)}, FIB-4 ${fib4.toFixed(2)} → ${badge}. ${headline}`;

    return { altUln, altRatio, apri, fib4, tone, badge, headline, details, alerts, copyText };
  }, [sex, age, alt, ast, plt, dna, lsm, cirrhosis, fhHcc, preg, flareOnRx]);

  const renalHccResult = useMemo(() => {
    const d = RENAL_DOSE_TABLE[crcl];
    let pref = 'all';
    let prefReason = d.note;
    if (renalPreg) {
      pref = 'tdf';
      prefReason = 'Pregnancy: TDF is preferred (avoid ETV; refer hepatology).';
    } else if (lamRes) {
      pref = boneRenal || crcl !== 'ge50' ? 'taf' : 'tdf_taf';
      prefReason = 'Prior lamivudine resistance: prefer TDF or TAF (avoid ETV 0.5 mg).';
    } else if (boneRenal || crcl !== 'ge50') {
      pref = 'etv_taf';
      prefReason = 'Renal/bone risk: prefer TAF or renal-adjusted ETV over TDF.';
    }

    let tone: 'emerald' | 'amber' | 'red' = 'emerald';
    let hccBadge = 'NO ROUTINE HCC SURVEILLANCE YET';
    let hccAction = 'Reassess HCC risk factors at each annual review; initiate 6-monthly surveillance once age >40 (M) / >50 (F) or fibrosis progresses.';
    if (hccAbnormal) {
      tone = 'red';
      hccBadge = 'URGENT HEPATOLOGY + CT/MRI';
      hccAction = 'Newly elevated AFP or focal liver nodule: refer urgently to Hepatology for multiphasic contrast CT/MRI to rule out HCC.';
    } else if (hccCirr || hccFh || hccAgeSex) {
      tone = 'amber';
      hccBadge = 'HCC SURVEILLANCE INDICATED (every 6 months)';
      hccAction = 'Perform Serum AFP + Liver Ultrasound every 6 months. Continue lifelong even if HBV DNA is undetectable on antiviral therapy.';
    }

    const copyText = `HK PHCC Renal & HCC Check (CrCl ${crcl}): ETV ${d.etv} | TDF ${d.tdf} | TAF ${d.taf} (${prefReason}). HCC: ${hccBadge} — ${hccAction}`;
    return { d, pref, prefReason, tone, hccBadge, hccAction, copyText };
  }, [crcl, boneRenal, lamRes, renalPreg, hccCirr, hccFh, hccAgeSex, hccAbnormal]);

  const doseCardCls = (agent: string) =>
    renalHccResult.pref === 'all' || renalHccResult.pref.includes(agent)
      ? 'p-2 rounded-xs border border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/25'
      : 'p-2 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30 opacity-65';

  return (
    <div className="space-y-5 sm:space-y-8">
      <TopicOverview
        sourceLine="Primary Healthcare Commission (PHCC) & Department of Health, HKSAR · First Published Jan 2026"
        title="Management of Adults with Chronic Hepatitis B in Primary Care — Clinical Reference Guide"
        audienceTag="CDCC Pilot · Hepatitis B Co-Care Scheme"
        tableHeading="Primary Care Standard"
        parameters={CORE_PARAMS}
        bottomLine={[
          {
            tag: '[26 Δ]',
            tone: 'amber',
            content: (
              <>
                <strong>Expanded Treatment Threshold:</strong> Initiate potent oral NA for <strong>significant fibrosis (LSM &gt;7 kPa, or APRI &gt;0.5 if TE unavailable)</strong> + detectable HBV DNA, cirrhosis/HCC + detectable DNA, or <strong>ALT &gt;ULN + HBV DNA &gt;2,000 IU/mL</strong>.
              </>
            ),
          },
          {
            tag: '[ALT ULN]',
            tone: 'emerald',
            content: (
              <>
                <strong>Strict Hong Kong ALT Cutoffs:</strong> Always apply <strong>35 U/L (male)</strong> and <strong>25 U/L (female)</strong> rather than higher general pathology flags; persistent HBsAg &gt;6 months confirms chronic hepatitis B (~5.6% HK prevalence; ~410,000 people).
              </>
            ),
          },
          {
            tag: '[MTCT]',
            tone: 'sky',
            content: (
              <>
                <strong>Pregnancy &amp; HIV Pre-Checks:</strong> Refer pregnant CHB patients with <strong>HBV DNA &gt;200,000 IU/mL</strong> (for 3rd-trimester TDF) or on non-tenofovir NAs. Consider <strong>Anti-HIV testing</strong> before starting antivirals to prevent HIV drug resistance.
              </>
            ),
          },
          {
            tag: '[Co-Care]',
            tone: 'red',
            content: (
              <>
                <strong>Lifelong Care &amp; Bidirectional Pathway:</strong> Stable CHB (off or on ETV/TDF/TAF) is safely managed in primary care (up to 4 subsidised visits/yr under Hepatitis B Co-Care Scheme); escalate immediately if ALF, <strong>INR ≥1.5</strong>, <strong>ALT &gt;5× ULN</strong>, or suspected HCC.
              </>
            ),
          },
        ]}
      />

      {/* FIG 1: SEROLOGY, NATURAL HISTORY & FIBROSIS CUTOFFS */}
      <SectionCard
        id="diagnosis"
        tag="Fig 1"
        title="Non-Invasive Fibrosis Cutoffs, HBV Serology &amp; Phases"
        subtitle="(Ch 1 &amp; Sec 3.2 / 3.4)"
        headerRight={<span className="text-[10.5px] sm:text-[11px] font-mono text-slate-500">HBsAg &gt;6m = CHB · TE if APRI &gt;1.0 or FIB-4 &gt;3.25</span>}
      >
        <div className="space-y-5">
          <div className="space-y-4">
            <SpectrumBar
              label="APRI Fibrosis Gate"
              sublabel="AST-to-Platelet Ratio"
              mobileBadge=">0.5 Tx if no TE"
              mobileBadgeTone="amber"
              segments={[
                { label: '≤0.5: Low Fibrosis Risk', widthPct: 34, tone: 'emerald' },
                { label: '>0.5–1.0: Sig. Fibrosis (Tx if no TE)', widthPct: 34, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '>1.0: Recommend TE (FibroScan)', widthPct: 32, tone: 'red', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '0.0', align: 'left' },
                { label: "0.5 ('26 Δ)", leftPct: 34, align: 'center', tone: 'amber', bold: true },
                { label: '1.0 (TE)', leftPct: 68, align: 'center', tone: 'red', bold: true },
                { label: 'FIB-4: 1.45–3.25 indet. · >3.25 TE', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="Liver Stiffness (LSM)"
              sublabel="Transient Elastography (kPa)"
              segments={[
                { label: '≤7.0 kPa: Minimal/Mild', widthPct: 38, tone: 'emerald' },
                { label: ">7.0–9.0: Sig. Fibrosis (Tx '26 Δ)", widthPct: 30, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '>9.0–12+: Adv. Fibrosis / Cirrhosis', widthPct: 32, tone: 'red', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '2.5 kPa', align: 'left' },
                { label: '7.0 kPa', leftPct: 38, align: 'center', tone: 'amber', bold: true },
                { label: '9.0–12 kPa', leftPct: 68, align: 'center', tone: 'red', bold: true },
                { label: 'Interpret cautiously if ALT flaring', align: 'right' },
              ]}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] num">
            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between">
                <span>HBV Serology Interpretation (Table 1)</span>
                <span className="font-mono text-ink-800 dark:text-sky-300">Sec 1.3</span>
              </div>
              {/* Mobile flattened cards */}
              <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-800 text-[10.5px] leading-snug flex-1">
                {[
                  {
                    cls: 'bg-red-50/40 dark:bg-red-950/20',
                    markers: [
                      { k: 'HBsAg', v: '+', vCls: 'text-red-700 dark:text-red-400 font-bold' },
                      { k: 'Anti-HBc', v: '+', vCls: 'font-bold' },
                      { k: 'Anti-HBs', v: '−', vCls: '' },
                    ],
                    text: <><strong>HBV Infection:</strong> Repeat HBsAg at 6m to confirm CHB (or immediate work-up if clear CHB history).</>,
                  },
                  {
                    cls: 'bg-amber-50/40 dark:bg-amber-950/20',
                    markers: [
                      { k: 'HBsAg', v: '−', vCls: '' },
                      { k: 'Anti-HBc', v: '+', vCls: 'font-bold' },
                      { k: 'Anti-HBs', v: '+/−', vCls: '' },
                    ],
                    text: <><strong>Past Resolved:</strong> No routine care <em>unless</em> cirrhotic, immunocompromised, or potent immunosuppression.</>,
                  },
                  {
                    cls: '',
                    markers: [
                      { k: 'HBsAg', v: '−', vCls: '' },
                      { k: 'Anti-HBc', v: '−', vCls: '' },
                      { k: 'Anti-HBs', v: '+', vCls: 'text-emerald-700 dark:text-emerald-400 font-bold' },
                    ],
                    text: <><strong>Not Infected; Immune:</strong> Vaccinated — no further testing.</>,
                  },
                  {
                    cls: '',
                    markers: [
                      { k: 'HBsAg', v: '−', vCls: '' },
                      { k: 'Anti-HBc', v: '−', vCls: '' },
                      { k: 'Anti-HBs', v: '−', vCls: '' },
                    ],
                    text: <><strong>Not Infected; Non-Immune:</strong> Offer 3-dose HBV vaccination.</>,
                  },
                ].map((row, idx) => (
                  <div key={idx} className={`p-2.5 space-y-1.5 ${row.cls}`}>
                    <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                      {row.markers.map((m) => (
                        <span
                          key={m.k}
                          className="px-1.5 py-0.5 rounded-xs bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700"
                        >
                          <span className="text-slate-500 dark:text-slate-400">{m.k}: </span>
                          <span className={m.vCls}>{m.v}</span>
                        </span>
                      ))}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{row.text}</p>
                  </div>
                ))}
              </div>

              {/* Desktop & print table */}
              <div className="hidden md:block print:block overflow-x-auto flex-1">
                <table className="w-full text-[10.5px] text-left border-collapse">
                  <thead className="bg-slate-50/70 dark:bg-slate-800/40 font-mono text-[9.5px] text-slate-500 border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="py-1.5 px-2 text-center">HBsAg</th>
                      <th className="py-1.5 px-1.5 text-center">Anti-HBc</th>
                      <th className="py-1.5 px-1.5 text-center">Anti-HBs</th>
                      <th className="py-1.5 px-2">Interpretation &amp; Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    <tr className="bg-red-50/40 dark:bg-red-950/20">
                      <td className="py-1.5 px-2 text-center font-mono font-bold text-red-700 dark:text-red-400">+</td>
                      <td className="py-1.5 px-1.5 text-center font-mono font-bold">+</td>
                      <td className="py-1.5 px-1.5 text-center font-mono">&minus;</td>
                      <td className="py-1.5 px-2 text-slate-700 dark:text-slate-300"><strong>HBV Infection:</strong> Repeat HBsAg at 6m to confirm CHB (or immediate work-up if clear CHB history).</td>
                    </tr>
                    <tr className="bg-amber-50/40 dark:bg-amber-950/20">
                      <td className="py-1.5 px-2 text-center font-mono">&minus;</td>
                      <td className="py-1.5 px-1.5 text-center font-mono font-bold">+</td>
                      <td className="py-1.5 px-1.5 text-center font-mono">+/&minus;</td>
                      <td className="py-1.5 px-2 text-slate-700 dark:text-slate-300"><strong>Past Resolved:</strong> No routine care <em>unless</em> cirrhotic, immunocompromised, or potent immunosuppression.</td>
                    </tr>
                    <tr>
                      <td className="py-1.5 px-2 text-center font-mono">&minus;</td>
                      <td className="py-1.5 px-1.5 text-center font-mono">&minus;</td>
                      <td className="py-1.5 px-1.5 text-center font-mono font-bold text-emerald-700 dark:text-emerald-400">+</td>
                      <td className="py-1.5 px-2 text-slate-700 dark:text-slate-300"><strong>Not Infected; Immune:</strong> Vaccinated — no further testing.</td>
                    </tr>
                    <tr>
                      <td className="py-1.5 px-2 text-center font-mono">&minus;</td>
                      <td className="py-1.5 px-1.5 text-center font-mono">&minus;</td>
                      <td className="py-1.5 px-1.5 text-center font-mono">&minus;</td>
                      <td className="py-1.5 px-2 text-slate-700 dark:text-slate-300"><strong>Not Infected; Non-Immune:</strong> Offer 3-dose HBV vaccination.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between">
                <span>4 Phases of CHB (Table 2) &amp; Initial Work-Up</span>
                <span className="font-mono text-ink-800 dark:text-sky-300">EASL / HK</span>
              </div>
              <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
                  <div className="p-2 rounded-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                    <div className="font-mono font-bold text-ink-900 dark:text-sky-300">HBeAg+ Infection</div>
                    <div className="text-slate-600 dark:text-slate-300 mt-0.5">DNA ≥10⁷ · Normal ALT · Minimal prog.</div>
                  </div>
                  <div className="p-2 rounded-xs bg-red-50/60 dark:bg-red-950/30 border border-red-200 dark:border-red-900">
                    <div className="font-mono font-bold text-red-800 dark:text-red-300">HBeAg+ Hepatitis</div>
                    <div className="text-slate-600 dark:text-slate-300 mt-0.5">DNA 10⁴–10⁷ · <strong>↑ALT</strong> · Mod–Sev prog.</div>
                  </div>
                  <div className="p-2 rounded-xs bg-emerald-50/50 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900">
                    <div className="font-mono font-bold text-emerald-800 dark:text-emerald-300">HBeAg&minus; Infection</div>
                    <div className="text-slate-600 dark:text-slate-300 mt-0.5">DNA &lt;2,000 · Normal ALT · None/low</div>
                  </div>
                  <div className="p-2 rounded-xs bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900">
                    <div className="font-mono font-bold text-amber-800 dark:text-amber-300">HBeAg&minus; Hepatitis</div>
                    <div className="text-slate-600 dark:text-slate-300 mt-0.5">DNA &gt;2,000 · <strong>↑ALT</strong> · Mild–Sev prog.</div>
                  </div>
                </div>
                <div className="text-[10.5px] text-slate-700 dark:text-slate-300 pt-1.5 border-t border-slate-100 dark:border-slate-800 leading-snug">
                  <strong>Initial Assessment (Sec 3.2):</strong> LFT, RFT, CBC, AFP, HBV DNA, HBeAg/Anti-HBe, APRI/FIB-4 (± TE), USG liver; consider Anti-HAV IgG, Anti-HCV, fasting glucose/HbA1c/lipids, and <strong>Anti-HIV before starting antivirals</strong>.
                </div>
              </div>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* INTERACTIVE TOOLS 1A & 1B */}
      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <ToolCard
          tag="Tool 1A"
          title="APRI / FIB-4 & HK 2026 Treatment Gate"
          subtitle="(Sec 3.2 / 3.4)"
          onReset={() => {
            setSex('male');
            setAge(48);
            setAlt(42);
            setAst(38);
            setPlt(185);
            setDna('2k_200k');
            setLsm('none');
            setCirrhosis(false);
            setFhHcc(false);
            setPreg(false);
            setFlareOnRx(false);
          }}
          output={
            <ToolOutputBox
              tone={txResult.tone}
              eyebrow={`${txResult.badge} · APRI ${txResult.apri.toFixed(2)} · FIB-4 ${txResult.fib4.toFixed(2)}`}
              title={txResult.headline}
              copyText={txResult.copyText}
            >
              <p>{txResult.details}</p>
              {txResult.alerts.length > 0 && (
                <div className="pt-1 border-t border-slate-200/70 dark:border-slate-700/70 text-[10px] font-mono text-amber-800 dark:text-amber-300">
                  {txResult.alerts.join(' · ')}
                </div>
              )}
            </ToolOutputBox>
          }
        >
          <div className="grid grid-cols-2 gap-2">
            <SegmentedControl
              label="1. Sex (HK ALT ULN)"
              value={sex}
              onChange={(val) => {
                setSex(val);
                if (val === 'male') setPreg(false);
              }}
              cols={2}
              options={[
                { value: 'male', label: 'M (35)' },
                { value: 'female', label: 'F (25)' },
              ]}
            />
            <RangeStepper
              label="Age (yr)"
              value={age}
              min={18}
              max={85}
              onChange={setAge}
              compact
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <RangeStepper
              label="ALT"
              hint={`${txResult.altRatio.toFixed(1)}× ULN (${txResult.altUln})`}
              value={alt}
              min={10}
              max={260}
              onChange={setAlt}
              compact
            />
            <RangeStepper
              label="AST"
              hint="ULN 40 U/L"
              value={ast}
              min={10}
              max={240}
              onChange={setAst}
              compact
            />
            <RangeStepper
              label="Plt (×10⁹/L)"
              hint="150–400"
              value={plt}
              min={50}
              max={400}
              step={5}
              onChange={setPlt}
              compact
            />
          </div>

          <SegmentedControl
            label="2. HBV DNA (IU/mL)"
            value={dna}
            onChange={setDna}
            cols={4}
            options={[
              { value: 'undet', label: 'Undetect' },
              { value: 'lt2k', label: '≤2,000' },
              { value: '2k_200k', label: '>2k–200k' },
              { value: 'gt200k', label: '>200k' },
            ]}
          />

          <div className="grid grid-cols-2 gap-2">
            <SegmentedControl
              label="3. FibroScan LSM"
              value={lsm}
              onChange={setLsm}
              cols={2}
              options={[
                { value: 'none', label: 'No TE' },
                { value: 'le7', label: '≤7 kPa' },
                { value: '7to9', label: '>7–9' },
                { value: 'gt9', label: '>9 kPa' },
              ]}
            />
            <div>
              <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                4. Risk Modifiers
              </div>
              <div className="grid grid-cols-2 gap-1">
                <FlagToggle label="Cirrhosis" active={cirrhosis} onToggle={() => setCirrhosis((v) => !v)} />
                <FlagToggle label="FH HCC" active={fhHcc} onToggle={() => setFhHcc((v) => !v)} />
                <FlagToggle
                  label="Pregnant"
                  active={preg}
                  onToggle={() => {
                    if (!preg) setSex('female');
                    setPreg((v) => !v);
                  }}
                />
                <FlagToggle label="On NA Rx" active={flareOnRx} onToggle={() => setFlareOnRx((v) => !v)} />
              </div>
            </div>
          </div>
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          tagTone="red"
          title="Renal NA Dosing (Tbl 4) & HCC Surveillance"
          subtitle="(Sec 3.4 / 3.6)"
          onReset={() => {
            setCrcl('ge50');
            setBoneRenal(false);
            setLamRes(false);
            setRenalPreg(false);
            setHccCirr(false);
            setHccFh(false);
            setHccAgeSex(true);
            setHccAbnormal(false);
          }}
          output={
            <ToolOutputBox
              tone={renalHccResult.tone}
              eyebrow={renalHccResult.hccBadge}
              title={renalHccResult.hccAction}
              copyText={renalHccResult.copyText}
            >
              <div className="font-mono text-[10px] text-ink-800 dark:text-sky-300">
                NA Selection Note: {renalHccResult.prefReason}
              </div>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="A. Renal Function — Creatinine Clearance (mL/min)"
            value={crcl}
            onChange={setCrcl}
            cols={5}
            options={[
              { value: 'ge50', label: '≥50' },
              { value: '30_49', label: '30–49' },
              { value: '20_29', label: '20–29' },
              { value: '10_19', label: '10–19' },
              { value: 'hd', label: '<10/HD' },
            ]}
          />

          <div className="grid grid-cols-3 gap-1.5">
            <FlagToggle label="Renal / Bone" active={boneRenal} onToggle={() => setBoneRenal((v) => !v)} />
            <FlagToggle label="Prior LAM Res." active={lamRes} onToggle={() => setLamRes((v) => !v)} />
            <FlagToggle label="Pregnant" active={renalPreg} onToggle={() => setRenalPreg((v) => !v)} />
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-[10.5px]">
            <div className={doseCardCls('etv')}>
              <div className="font-mono text-[9.5px] font-bold uppercase text-ink-900 dark:text-sky-300">ETV</div>
              <div className="font-mono font-bold text-slate-900 dark:text-white mt-0.5 leading-tight">{renalHccResult.d.etv}</div>
            </div>
            <div className={doseCardCls('tdf')}>
              <div className="font-mono text-[9.5px] font-bold uppercase text-ink-900 dark:text-sky-300">TDF</div>
              <div className="font-mono font-bold text-slate-900 dark:text-white mt-0.5 leading-tight">{renalHccResult.d.tdf}</div>
            </div>
            <div className={doseCardCls('taf')}>
              <div className="font-mono text-[9.5px] font-bold uppercase text-ink-900 dark:text-sky-300">TAF</div>
              <div className="font-mono font-bold text-slate-900 dark:text-white mt-0.5 leading-tight">{renalHccResult.d.taf}</div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              B. HCC Surveillance Risk Factors (Sec 3.6)
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
              <YesNoRow label="Cirrhosis (compensated or decompensated)" sublabel="Lifelong surveillance even if DNA undetectable" value={hccCirr} onToggle={() => setHccCirr((v) => !v)} />
              <YesNoRow label="Family history of HCC" sublabel="First-degree relative with liver cancer" value={hccFh} onToggle={() => setHccFh((v) => !v)} />
              <YesNoRow label="Asian Male >40y OR Asian Female >50y" sublabel="HK PHCC standard age-based threshold" value={hccAgeSex} onToggle={() => setHccAgeSex((v) => !v)} />
              <YesNoRow label="Newly elevated AFP OR Focal Liver Lesion" sublabel="Requires urgent multiphasic CT/MRI & referral" value={hccAbnormal} onToggle={() => setHccAbnormal((v) => !v)} />
            </div>
          </div>
        </ToolCard>
      </section>

      {/* FIG 2: PRIMARY CARE CHB MANAGEMENT FLOWCHART */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="Primary Care Chronic Hepatitis B Management Flowchart"
        subtitle="(Ch 2–4 &amp; Annex II)"
        rootEyebrow="Risk-Based Screening & Initial Assessment (All HBsAg+ Adults)"
        rootTitle="Confirm CHB (HBsAg >6m) · LFT / RFT / CBC / AFP / HBV DNA / HBeAg · APRI / FIB-4 (± TE) · USG Liver · Counsel"
        urgentCallout={
          <>
            <strong>Jaundice / Encephalopathy / INR ≥1.5?</strong> → Immediate A&amp;E Referral (ALF / ACLF Risk)
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'screen', label: 'Screen & Dx' },
          { id: 'monitor', label: 'Off Treatment' },
          { id: 'treat', label: 'Antiviral Rx' },
          { id: 'refer', label: 'Specialist Care' },
        ]}
        branches={ALGO_BRANCHES}
        bottomContent={
          <div className="space-y-2 md:max-w-3xl mx-auto">
            <div className="border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 rounded-xs px-4 py-2.5 text-[11.5px] text-slate-700 dark:text-slate-200">
              <span className="font-mono text-[10px] font-bold uppercase text-red-700 dark:text-red-400 mr-1.5">Virological Breakthrough Rule (Sec 3.5)</span>
              Defined as a <strong>≥1 log₁₀ (10-fold) IU/mL increase in HBV DNA</strong> above nadir on treatment. <strong>First verify medication adherence</strong>; if adherent and confirmed, refer to hepatology and switch to tenofovir (if on entecavir) or switch/add entecavir (if on tenofovir).
            </div>
            <div className="border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/25 rounded-xs px-4 py-2 text-[11px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300 mr-1.5">Mandatory Pre-Treatment HIV Screen &amp; Lifelong Adherence</span>
              Always consider <strong>Anti-HIV testing</strong> before initiating ETV/TDF/TAF monotherapy to avoid selecting HIV resistance. Because NAs do not eliminate nuclear <strong>cccDNA</strong>, abrupt discontinuation risks severe hepatitis flare — never stop without specialist review.
            </div>
          </div>
        }
      />

      {/* FIG 3: ANTIVIRALS & RENAL DOSING MATRIX */}
      <SectionCard
        id="pharmacology"
        tag="Fig 3"
        title="Preferred Antiviral Agents &amp; Renal Dosing Matrix"
        subtitle="(Tables 3 &amp; 4)"
        bodyClassName="p-0"
        headerRight={
          <div className="flex items-center gap-2.5 text-[10.5px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs" />1st-Line Oral NA</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 bg-sky-600 rounded-xs" />Specialist Option</span>
          </div>
        }
      >
        <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-800">
          {DRUG_DATA.map((item) => (
            <div key={item.name} className="px-4 py-3 space-y-1.5 text-xs num">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white leading-tight">{item.name}</div>
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">{item.examples}</div>
                </div>
                <EvidencePill label={item.tag} tone={item.tone} />
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                <span className="px-1.5 py-0.5 rounded-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"><strong>Role:</strong> {item.role}</span>
                <span className="px-1.5 py-0.5 rounded-xs bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300"><strong>Gate:</strong> {item.target}</span>
              </div>
              <p className="text-[10.5px] text-slate-600 dark:text-slate-300 leading-snug">{item.note}</p>
            </div>
          ))}
        </div>

        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse num min-w-[760px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-4 font-semibold w-52">Agent / Standard Dose</th>
                <th className="py-2.5 px-3 font-semibold w-36">Preferred Profile</th>
                <th className="py-2.5 px-3 font-semibold w-36">Renal / Preg Gate</th>
                <th className="py-2.5 px-3 font-semibold">Clinical Pearls, Administration &amp; Safety Monitoring</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {DRUG_DATA.map((item) => (
                <tr key={item.name} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-4 align-top">
                    <div className="font-semibold text-slate-900 dark:text-white leading-tight">{item.name}</div>
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">{item.examples}</div>
                    <div className="mt-1"><EvidencePill label={item.tag} tone={item.tone} /></div>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200 align-top">{item.role}</td>
                  <td className="py-2.5 px-3 font-mono text-[10.5px] text-ink-800 dark:text-sky-300 align-top">{item.target}</td>
                  <td className="py-2.5 px-3 text-[11px] text-slate-600 dark:text-slate-300 leading-snug align-top">{item.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-4 sm:px-5 py-3 bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-[11px] num">
          <div className="font-mono text-[10px] font-bold uppercase text-ink-900 dark:text-sky-300">
            Table 4 — Oral Antiviral Dosage Adjustments for Renal Impairment (CrCl mL/min)
          </div>
          {/* Mobile flattened cards */}
          <div className="md:hidden print:hidden space-y-2 num">
            {[
              { cr: '≥50', etv: '0.5 mg daily', tdf: '300 mg daily', taf: '25 mg daily', tafCls: 'text-emerald-700 dark:text-emerald-400' },
              { cr: '30–49', etv: '0.5 mg Q48H', tdf: '300 mg Q48H', taf: '25 mg daily', tafCls: 'text-emerald-700 dark:text-emerald-400' },
              { cr: '20–29', etv: '0.5 mg Q72H', tdf: '300 mg Q72H', taf: '25 mg daily', tafCls: 'text-emerald-700 dark:text-emerald-400' },
              { cr: '10–19', etv: '0.5 mg Q72H', tdf: '300 mg Q72–96H (pref. avoid)', taf: '25 mg daily if CrCl ≥15; avoid <15 if not on HD', tdfCls: 'text-amber-700 dark:text-amber-400' },
              { cr: '<10 or HD/CAPD', etv: '0.5 mg Q5–7d (post-HD)', tdf: '300 mg Q7d (post-HD)', taf: '25 mg daily on HD (post-HD); specialist' },
            ].map((r) => (
              <div key={r.cr} className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1 text-[10.5px] leading-snug">
                <div className="font-mono font-bold text-ink-900 dark:text-sky-300">CrCl {r.cr} mL/min</div>
                <div className="space-y-0.5 font-mono">
                  <div><span className="text-slate-500 dark:text-slate-400">ETV*: </span><span className="text-slate-800 dark:text-slate-200">{r.etv}</span></div>
                  <div><span className="text-slate-500 dark:text-slate-400">TDF: </span><span className={r.tdfCls ?? 'text-slate-800 dark:text-slate-200'}>{r.tdf}</span></div>
                  <div><span className="text-slate-500 dark:text-slate-400">TAF: </span><span className={r.tafCls ?? 'text-slate-800 dark:text-slate-200'}>{r.taf}</span></div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop & print table */}
          <div className="hidden md:block print:block overflow-x-auto">
            <table className="w-full text-[10.5px] text-left border-collapse bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <thead className="bg-slate-100 dark:bg-slate-800 font-mono text-[9.5px] uppercase text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="py-1.5 px-2.5 border border-slate-200 dark:border-slate-700">CrCl (mL/min)</th>
                  <th className="py-1.5 px-2.5 border border-slate-200 dark:border-slate-700">Entecavir (ETV)*</th>
                  <th className="py-1.5 px-2.5 border border-slate-200 dark:border-slate-700">Tenofovir DF (TDF)</th>
                  <th className="py-1.5 px-2.5 border border-slate-200 dark:border-slate-700">Tenofovir AF (TAF)</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {[
                  { cr: '≥50', etv: '0.5 mg daily', tdf: '300 mg daily', taf: '25 mg daily', tafCls: 'text-emerald-700 dark:text-emerald-400' },
                  { cr: '30–49', etv: '0.5 mg Q48H', tdf: '300 mg Q48H', taf: '25 mg daily', tafCls: 'text-emerald-700 dark:text-emerald-400' },
                  { cr: '20–29', etv: '0.5 mg Q72H', tdf: '300 mg Q72H', taf: '25 mg daily', tafCls: 'text-emerald-700 dark:text-emerald-400' },
                  { cr: '10–19', etv: '0.5 mg Q72H', tdf: '300 mg Q72–96H (pref. avoid)', taf: '25 mg daily if CrCl ≥15; avoid <15 if not on HD', tdfCls: 'text-amber-700 dark:text-amber-400' },
                  { cr: '<10 or HD/CAPD', etv: '0.5 mg Q5–7d (post-HD)', tdf: '300 mg Q7d (post-HD)', taf: '25 mg daily on HD (post-HD); specialist' },
                ].map((r) => (
                  <tr key={r.cr}>
                    <td className="py-1.5 px-2.5 border border-slate-200 dark:border-slate-700 font-bold">{r.cr}</td>
                    <td className="py-1.5 px-2.5 border border-slate-200 dark:border-slate-700">{r.etv}</td>
                    <td className={`py-1.5 px-2.5 border border-slate-200 dark:border-slate-700 ${r.tdfCls ?? ''}`}>{r.tdf}</td>
                    <td className={`py-1.5 px-2.5 border border-slate-200 dark:border-slate-700 ${r.tafCls ?? ''}`}>{r.taf}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[10px] text-slate-500 leading-snug">
            *Nucleoside-naïve ETV dose shown (0.5 mg); if prior lamivudine resistance, prefer TDF/TAF (or ETV 1 mg adjusted). Refer to hepatology/nephrology for CrCl &lt;30 or dialysis.
          </p>
        </div>
      </SectionCard>

      {/* FIG 4A & 4B: MONITORING & HCC SURVEILLANCE */}
      <section id="monitoring-hcc" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard
          tag="Fig 4A"
          title="Structured Monitoring Schedule"
          subtitle="(Sec 3.5)"
          headerRight={<span className="font-mono text-[10.5px] font-bold text-ink-800 dark:text-sky-300">Lifelong Follow-Up</span>}
        >
          <div className="space-y-2.5">
            <table className="w-full table-fixed text-[10px] sm:text-[10.5px] border-collapse text-left num">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 font-mono font-bold text-slate-700 dark:text-slate-200">
                  <th className="w-[88px] border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">Test</th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">NOT on Antivirals</th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">ON Antivirals (ETV/TDF/TAF)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 px-1.5 py-1.5 font-semibold">LFT</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5">Every <strong>6 months</strong></td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5">Every <strong>6 months</strong> (sooner at initiation)</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 px-1.5 py-1.5 font-semibold">HBV DNA</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5">Every <strong>6–12 months</strong></td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5"><strong>every 6 months in Year 1</strong>, then <strong>annually</strong></td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 px-1.5 py-1.5 font-semibold">RFT (+PO₄)</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5 text-slate-500">Baseline &amp; as indicated</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5">Every <strong>6 months</strong> (+ serum PO₄ if TDF)</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 px-1.5 py-1.5 font-semibold">APRI / FIB-4</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5"><strong>Annually</strong> (± TE every 3 years if ↑APRI)</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5"><strong>Annually</strong></td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 px-1.5 py-1.5 font-semibold">Serology</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5">e+: HBeAg/Anti-HBe q1y<br />e&minus;: HBsAg q1y</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5">e+: HBeAg/Anti-HBe q1y<br />e&minus;: HBsAg q1y once DNA &lt;20</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-red-50/40 dark:bg-red-950/25 px-1.5 py-1.5 font-semibold">AFP + USG</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5" colSpan={2}>Every <strong>6 months</strong> if high-risk HCC surveillance criteria met (see Fig 4B)</td>
                </tr>
              </tbody>
            </table>
            <p className="text-[10px] text-slate-500 leading-snug">
              Increase monitoring frequency if abnormal ALT, HBV DNA &gt;2,000 IU/mL off treatment, initiating antivirals, or adherence concerns.
            </p>
          </div>
        </SectionCard>

        <SectionCard
          tag="Fig 4B"
          tagTone="red"
          title="HCC Surveillance Protocol"
          subtitle="(Sec 3.6)"
          headerRight={<span className="font-mono text-[10.5px] font-bold text-red-700 dark:text-red-400">AFP + USG every 6 months</span>}
        >
          <div className="space-y-2 text-xs">
            <div className="p-2.5 rounded-xs border border-red-200 dark:border-red-900 bg-red-50/40 dark:bg-red-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-red-700 dark:text-red-400 mt-0.5 shrink-0">01</span>
              <div><strong className="text-slate-900 dark:text-white">Cirrhosis (Any Age):</strong> Mandatory lifelong 6-monthly AFP + liver USG — <strong>continue even after viral suppression or HBsAg loss</strong>.</div>
            </div>
            <div className="p-2.5 rounded-xs border border-amber-200 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-amber-800 dark:text-amber-300 mt-0.5 shrink-0">02</span>
              <div><strong className="text-slate-900 dark:text-white">Family History of HCC:</strong> Surveillance regardless of age or cirrhosis status (first-degree relatives with HCC carry elevated risk).</div>
            </div>
            <div className="p-2.5 rounded-xs border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/25 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-sky-800 dark:text-sky-300 mt-0.5 shrink-0">03</span>
              <div><strong className="text-slate-900 dark:text-white">Age-Based Surveillance (Asian CHB):</strong> All <strong>Males &gt;40 years</strong> and all <strong>Females &gt;50 years</strong> — AFP + liver ultrasound every 6 months.</div>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-start gap-2.5">
              <span className="font-mono text-[10px] font-bold text-ink-800 dark:text-sky-300 mt-0.5 shrink-0">04</span>
              <div><strong className="text-slate-900 dark:text-white">Validated HCC Risk Scores &amp; Abnormal Results:</strong> Risk scores (e.g. CU-HCC, PAGE-B) may refine risk. <strong>Newly elevated AFP</strong> or <strong>focal liver lesion on USG</strong> → urgent hepatology referral &amp; multiphasic CT/MRI.</div>
            </div>
            <div className="px-3 py-2 rounded-xs bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-[10.5px] text-amber-900 dark:text-amber-200">
              <strong>Pitfall:</strong> Normal AFP does <em>not</em> exclude HCC (up to 30–40% of early HCCs are AFP-negative) — ultrasound every 6 months is indispensable.
            </div>
          </div>
        </SectionCard>
      </section>

      {/* FIG 5: SPECIALIST SUBGROUPS, FLARES & COUNSELLING */}
      <SectionCard
        id="special-subgroups"
        tag="Fig 5"
        tagTone="red"
        title="Specialist Subgroups, Acute Flares &amp; Patient Counselling"
        subtitle="(Sec 3.3 &amp; 3.7)"
        headerRight={<span className="font-mono text-[10.5px] font-bold text-amber-800 dark:text-amber-300">Pregnancy · Immunosuppression · Coinfection · ALF</span>}
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'preg',
              badge: 'Pregnancy & MTCT',
              subtitle: 'DNA >200k',
              title: 'Refer if High Viral Load or Non-TDF',
              tone: 'sky',
              items: [
                <><strong>HBV DNA &gt;200,000 IU/mL:</strong> Refer for 3rd-trimester <strong>TDF</strong> prophylaxis (wk 28–32) to prevent vertical transmission.</>,
                <><strong>On Entecavir / Non-TDF:</strong> Refer to switch to <strong>TDF</strong>.</>,
                <><strong>Newborn:</strong> HBIG + Hep B vaccine within 12–24h; breastfeeding is safe (including on TDF).</>,
              ],
              footer: <span className="font-mono text-[10px] text-sky-800 dark:text-sky-300">Monitor postpartum ALT flares</span>,
            },
            {
              id: 'immuno',
              badge: 'Immunosupp & Coinfection',
              subtitle: 'Reactivation',
              title: 'Screen Before Immunosuppression',
              tone: 'amber',
              items: [
                <><strong>Screen HBsAg &amp; Anti-HBc</strong> before chemo, anti-CD20 (rituximab), biologics, or prolonged high-dose steroids.</>,
                <><strong>Refer Specialist:</strong> Prophylactic NA needed for HBsAg+ (and selected HBsAg&minus;/Anti-HBc+).</>,
                <><strong>Coinfection:</strong> Refer HIV, HCV, or HDV coinfection; vaccinate HAV if Anti-HAV IgG&minus;.</>,
              ],
              footer: <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300">Warn patient to declare CHB before Rx</span>,
            },
            {
              id: 'flare',
              badge: 'Acute Flare / ALF',
              subtitle: 'ED / Urgent',
              title: 'Rapid Progression to ACLF Risk',
              tone: 'red',
              items: [
                <><strong>Immediate A&amp;E:</strong> Jaundice, hepatic encephalopathy, ascites, or <strong>INR ≥1.5</strong>.</>,
                <><strong>Urgent Hepatology:</strong> <strong>ALT &gt;5× ULN</strong> (regardless of cause) or flare <strong>&gt;2–5× ULN</strong> while on antivirals.</>,
                <><strong>Work-Up:</strong> Check INR, bilirubin, adherence, HBV DNA, herbal/DILI, alcohol, HAV/HEV.</>,
              ],
              footer: <span className="font-mono text-[10px] text-red-800 dark:text-red-300">Never delay ED transfer if INR ≥1.5</span>,
            },
          ]}
          bundleTitle="Essential Patient Counselling Bundle (Section 3.3)"
          bundleTone="ink"
          bundleItems={[
            <><strong>Lifelong Follow-Up:</strong> Attend regular labs &amp; HCC surveillance even when asymptomatic; inform all clinicians of CHB status before starting new drugs/herbs.</>,
            <><strong>Liver-Safe Lifestyle:</strong> Avoid alcohol completely, quit smoking, maintain balanced diet, regular exercise &amp; healthy body weight (prevent MASLD co-injury).</>,
            <><strong>Contacts &amp; Partners:</strong> Advise household members &amp; sexual partners to test for HBV and vaccinate if non-immune; use barrier protection until immune.</>,
            <><strong>Blood Spill Hygiene:</strong> Never share razors, toothbrushes, needles, or glucometers; cover open cuts; clean blood spills with <strong>1:4 diluted 5.25% household bleach</strong>.</>,
          ]}
        />
      </SectionCard>

      {/* TABLE 1: HEPATITIS B CO-CARE SCHEME & PEARLS */}
      <SectionCard
        id="cocare-scheme"
        tag="Tbl 1"
        title="Hepatitis B Co-Care Scheme (CDCC Pilot 2026)"
        subtitle="(Annex I–III)"
        bodyClassName="p-0"
      >
        <div className="md:hidden print:hidden divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {[
            { title: 'Risk-Based Screening Eligibility', badge: 'Born ≤1988', tone: 'ink' as const, body: 'HK residents born in/before 1988 (pre-universal newborn vaccine) plus family members & sexual partners of people with CHB.' },
            { title: '2-Step Screening Workflow', badge: 'DHC → FD', tone: 'sky' as const, body: 'HBsAg Rapid Diagnostic Test (RDT) at DHC/DHCE → 1st & 2nd HBsAg serology (6m apart if needed) via Family Doctor.' },
            { title: 'Subsidised Annual Primary Care', badge: 'Max 4 Visits/Yr', tone: 'emerald' as const, body: 'Up to 4 subsidised Family Doctor consultations/yr, subsidised blood panels (LFT, RFT, CBC, AFP, HBV DNA, serology) & liver USG.' },
            { title: 'Non-Subsidised / Co-Care Add-Ons', badge: 'Optional', tone: 'amber' as const, body: 'Transient elastography (FibroScan), serum phosphate (on TDF), and contact vaccination are non-subsidised items offered where clinically indicated.' },
            { title: 'HA Bidirectional Specialist Link', badge: 'M&G Referral', tone: 'slate' as const, body: 'Designated Hospital Authority M&G hepatology consultation for complex cases, with step-back to Family Doctor once stable.' },
          ].map((r) => (
            <div key={r.title} className="px-4 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-white">{r.title}</span>
                <EvidencePill label={r.badge} tone={r.tone} />
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">{r.body}</p>
            </div>
          ))}
        </div>

        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse min-w-[600px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2 px-4 font-semibold w-52">Co-Care Component</th>
                <th className="py-2 px-3 font-semibold w-32">Setting / Lead</th>
                <th className="py-2 px-4 font-semibold">Operational Standard (CDCC Pilot — Hepatitis B Co-Care Scheme)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11.5px]">
              <tr>
                <td className="py-2 px-4 font-semibold text-slate-900 dark:text-white">Risk-Based Screening</td>
                <td className="py-2 px-3 font-mono text-[10.5px] text-ink-800 dark:text-sky-300">DHC / DHCE + FD</td>
                <td className="py-2 px-4 text-slate-600 dark:text-slate-300">HK residents born in or before <strong>1988</strong> (pre-universal infant vaccination), family members/sexual partners of CHB, and high-risk groups.</td>
              </tr>
              <tr>
                <td className="py-2 px-4 font-semibold text-slate-900 dark:text-white">Diagnostic Confirmation</td>
                <td className="py-2 px-3 font-mono text-[10.5px] text-ink-800 dark:text-sky-300">Family Doctor</td>
                <td className="py-2 px-4 text-slate-600 dark:text-slate-300">RDT at DHC/DHCE → 1st HBsAg serology → 2nd HBsAg at 6 months (or immediate assessment if clear chronic/vertical history).</td>
              </tr>
              <tr>
                <td className="py-2 px-4 font-semibold text-slate-900 dark:text-white">Subsidised Consultations</td>
                <td className="py-2 px-3 font-mono text-[10.5px] text-emerald-700 dark:text-emerald-400">Up to 4 / Year</td>
                <td className="py-2 px-4 text-slate-600 dark:text-slate-300">Covers initial work-up, antiviral initiation/titration, adherence counselling, and longitudinal monitoring of stable CHB.</td>
              </tr>
              <tr>
                <td className="py-2 px-4 font-semibold text-slate-900 dark:text-white">Investigations &amp; Add-Ons</td>
                <td className="py-2 px-3 font-mono text-[10.5px] text-amber-800 dark:text-amber-300">Co-Care Lab / USG</td>
                <td className="py-2 px-4 text-slate-600 dark:text-slate-300">Subsidised LFT, RFT, CBC, AFP, HBV DNA, HBeAg/Anti-HBe, HBsAg &amp; liver USG. FibroScan (TE), serum PO₄ (on TDF), and vaccination are non-subsidised add-ons.</td>
              </tr>
              <tr>
                <td className="py-2 px-4 font-semibold text-slate-900 dark:text-white">Bidirectional HA Link</td>
                <td className="py-2 px-3 font-mono text-[10.5px] text-ink-800 dark:text-sky-300">HA Designated M&amp;G</td>
                <td className="py-2 px-4 text-slate-600 dark:text-slate-300">Structured referral to HA Medicine &amp; Geriatrics / Hepatology for complex disease, with seamless return to primary care once stabilised.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <CollapsiblePearls
            items={[
              {
                title: 'Virology Pearl: Why Oral Antivirals Require Lifelong Adherence (cccDNA & Functional Cure)',
                content: (
                  <>
                    HBV enters hepatocytes via the NTCP receptor and forms nuclear <strong>covalently closed circular DNA (cccDNA)</strong> as well as integrated viral DNA. Oral nucleos(t)ide analogues (ETV, TDF, TAF) potently inhibit reverse transcription and suppress serum HBV DNA to undetectable levels—dramatically lowering cirrhosis and HCC risk—but do <em>not</em> eradicate cccDNA. Stopping therapy prematurely frequently causes viral rebound and severe hepatitis flares; functional cure (sustained HBsAg loss) occurs slowly (&lt;1–2%/yr) and requires specialist oversight before considering cessation.
                  </>
                ),
              },
              {
                title: 'Non-Invasive Fibrosis Pitfalls: Interpreting APRI, FIB-4 & FibroScan During Active Hepatitis',
                content: (
                  <>
                    Marked hepatic necroinflammation (<strong>ALT flare &gt;5× ULN</strong>), recent meals (non-fasting), hepatic congestion, cholestasis, or severe steatosis can falsely elevate <strong>Liver Stiffness Measurement (LSM)</strong> on transient elastography, as well as AST-based APRI/FIB-4 scores. Always perform FibroScan fasting (≥3 hours) and reassess fibrosis once an acute ALT flare has settled.
                  </>
                ),
              },
            ]}
          />
        </div>
      </SectionCard>

      {/* TABLE 2: BIDIRECTIONAL REFERRAL TRIAGE */}
      <ReferralTriage
        id="referrals"
        tag="Tbl 2"
        title="Bidirectional Referral Triage Matrix"
        subtitle="(Ch 4 · Sec 4.1 &amp; 4.2)"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Immediate A&E (ED)',
            tone: 'red',
            items: [
              <><strong>Acute Liver Failure (ALF):</strong> Hepatic encephalopathy, acute jaundice, or clinical coagulopathy</>,
              <><strong>INR ≥1.5:</strong> Urgent Accident &amp; Emergency referral regardless of symptoms</>,
              <><strong>Acute Decompensation:</strong> New/worsening ascites, variceal haemorrhage, or spontaneous bacterial peritonitis</>,
              <><strong>Severe Symptomatic Flare:</strong> Marked systemic illness, vomiting, or bilirubin surge during hepatitis flare</>,
            ],
          },
          {
            priorityLabel: 'Priority 2 (4.1)',
            title: 'Primary → Hepatology',
            tone: 'amber',
            items: [
              <><strong>Suspected HCC:</strong> Focal liver lesion on USG or newly elevated AFP</>,
              <><strong>Significant ALT Flare:</strong> <strong>ALT &gt;5× ULN</strong> (any cause) or flare <strong>&gt;2–5× ULN</strong> while on antivirals</>,
              <><strong>Advanced Liver Disease:</strong> Cirrhosis, decompensation, portal hypertension, or indeterminate fibrosis</>,
              <><strong>Treatment Failure / Resistance:</strong> Virological breakthrough (≥1 log₁₀ ↑ HBV DNA) despite adherence, or CKD &lt;30</>,
              <><strong>High-Risk Subgroups:</strong> Pregnancy (<strong>DNA &gt;200,000</strong> or non-TDF NA), immunosuppression/chemo, HIV/HCV/HDV coinfection</>,
              <><strong>Interferon Request:</strong> Patients requesting Peg-IFN therapy or consideration of antiviral withdrawal</>,
            ],
          },
          {
            priorityLabel: 'Step-Down (4.2)',
            title: 'Hepatology → Primary Care',
            tone: 'sky',
            items: [
              <><strong>Eligible for Community Co-Care:</strong> Stable CHB adults (treatment-naïve or on stable oral ETV/TDF/TAF) with <strong>no cirrhosis, decompensation, or HCC</strong>, suppressed/stable HBV DNA &amp; ALT, no complex coinfections or immunosuppression, and a documented follow-up &amp; HCC surveillance plan.</>,
            ],
          },
        ]}
        sourceNote="Source: Primary Healthcare Commission (PHCC) & Department of Health, HKSAR — Management of Adults with Chronic Hepatitis B in Primary Care (Jan 2026), hepatitis.gov.hk."
      />
    </div>
  );
}
