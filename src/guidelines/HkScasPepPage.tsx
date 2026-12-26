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
import type { AlgoBranch, CoreParameter } from '../components/clinical';

type HivRoute = 'percut' | 'mucosal' | 'npep' | 'noninf';
type HivSource = 'hiv_viremic' | 'hiv_supp' | 'unk_high' | 'unk_low';
type HbvSource = 'pos' | 'unk' | 'neg';
type HbvTime = 'le24h' | '24h_7d' | 'gt7d';
type HbvStatus = 'unvac' | 'resp' | 'nonresp1' | 'nonresp2' | 'unk';

const CORE_PARAMS: CoreParameter[] = [
  { label: 'HIV PEP Window', value: 'Pref 1–2h (≤72h)', sublabel: '28-day 3-drug course', tone: 'red' },
  { label: '1st-Line HIV PEP', value: 'TDF/FTC + DTG/RAL', sublabel: "or BIC/FTC/TAF ('25 Δ)", tone: 'ink' },
  { label: 'HBIG Window', value: '≤7d (Pref ≤24h)', sublabel: '+ HBV Vac (85–95%)', tone: 'emerald' },
  { label: 'HBV Immune Gate', value: 'Anti-HBs ≥10', sublabel: 'mIU/mL (2nd series <10)', tone: 'slate' },
  { label: "HCV Plan ('25 Δ)", value: 'No PEP · Early DAA', sublabel: 'RNA + LFT at 6–8w', tone: 'amber' },
  { label: 'HK Prevalence', value: 'HBV 5.6% / HIV <0.1%', sublabel: 'HCV 0.23% (PHS 20–22)', tone: 'slate' },
];

const ALGO_BRANCHES: AlgoBranch[] = [
  {
    id: 'aid',
    stepTag: '1. Baseline & Report (16–20)',
    title: 'Source & Exposed Bloods',
    tone: 'slate',
    body: (
      <ul className="space-y-1 text-[10.5px]">
        <li>• <strong>Exposed:</strong> HBsAg, Anti-HBs, Anti-HCV, HIV Ag/Ab, CBC/RFT/LFT (if PEP), Preg test</li>
        <li>• <strong>Source (w/ consent):</strong> HBsAg, Anti-HCV (± RNA), HIV (± VL &amp; ART Hx)</li>
        <li>• Report occupational injury confidentially</li>
      </ul>
    ),
    footer: <span className="font-mono text-[10px] text-ink-800 dark:text-sky-300">Draw bloods BEFORE HBIG / PEP</span>,
  },
  {
    id: 'hbv',
    stepTag: '2. HBV Prophylaxis (21–26)',
    title: 'HBIG + HBV Vaccine',
    tone: 'emerald',
    body: (
      <ul className="space-y-1 text-[10.5px]">
        <li>• <strong>Immune (Anti-HBs ≥10):</strong> No Rx</li>
        <li>• <strong>Unvac + HBsAg+/Unk:</strong> HBIG (≤7d, pref ≤24h) + Vac (0, 1, 6m)</li>
        <li>• <strong>Non-Responder (2 series):</strong> HBIG ×2 (4w apart)</li>
        <li>• Separate IM injection sites</li>
      </ul>
    ),
    footer: <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">Check Anti-HBs 1–2m post-series</span>,
  },
  {
    id: 'hcv',
    stepTag: "3. HCV Monitor ('25 Δ)",
    title: 'No PEP → Early DAA',
    tone: 'sky',
    body: (
      <ul className="space-y-1 text-[10.5px]">
        <li>• <strong>No vaccine or PEP</strong> exists for HCV</li>
        <li>• Baseline Anti-HCV (+ ALT if HCV+/PWID source)</li>
        <li>• <strong>6–8 Weeks:</strong> Anti-HCV + <strong>HCV RNA + LFT</strong></li>
        <li>• <strong>6 Months:</strong> Final Anti-HCV</li>
      </ul>
    ),
    footer: <span className="font-mono text-[10px] text-sky-800 dark:text-sky-300">Refer acute HCV RNA+ for DAAs</span>,
  },
  {
    id: 'hiv',
    stepTag: "4. HIV PEP & PrEP ('25 Δ)",
    title: '3-Drug ARV × 28 Days',
    tone: 'red',
    body: (
      <ul className="space-y-1 text-[10.5px]">
        <li>• Start ≤72h (pref 1–2h); ≥5d starter pack</li>
        <li>• <strong>1st-Line:</strong> TDF/FTC + DTG or RAL (or BIC/FTC/TAF)</li>
        <li>• Follow-up HIV Ag/Ab: 4–6w, 3m &amp; 6m</li>
        <li>• Link ongoing risk to <strong>HIV PrEP</strong></li>
      </ul>
    ),
    footer: <span className="font-mono text-[10px] text-red-700 dark:text-red-400">Refer TPC / ID specialist clinic</span>,
  },
];

const DRUG_DATA = [
  {
    name: 'TDF/FTC + Dolutegravir (DTG)',
    examples: '300/200 mg once daily + 50 mg once daily × 28 days',
    tag: 'Preferred HIV PEP',
    tone: 'emerald' as const,
    role: '1st-Line INSTI Regimen',
    target: 'CrCl ≥60 · Safe Preg',
    note: 'Once-daily, high resistance barrier & excellent tolerability. Separate DTG from Ca²⁺/Fe²⁺/Mg²⁺/Al³⁺ supplements; monitor RFT & check HBsAg before stopping.',
  },
  {
    name: 'TDF/FTC + Raltegravir (RAL)',
    examples: '300/200 mg once daily + 400 mg BD × 28 days',
    tag: 'Preferred HIV PEP',
    tone: 'emerald' as const,
    role: '1st-Line INSTI Regimen',
    target: 'CrCl ≥60 · Safe Preg',
    note: 'Minimal CYP450 drug interactions and strong safety profile in pregnancy; twice-daily RAL dosing requires adherence counselling.',
  },
  {
    name: 'BIC/FTC/TAF (Single-Tablet)',
    examples: '50/200/25 mg PO once daily × 28 days',
    tag: 'Preferred HIV PEP',
    tone: 'emerald' as const,
    role: "Acceptable 1-Pill Option ('25 Δ)",
    target: 'CrCl ≥30 · Renal-Sparing',
    note: 'Complete single-tablet daily regimen with high potency and reduced renal/bone toxicity vs TDF. Separate from polyvalent cations; check HBsAg.',
  },
  {
    name: 'TDF/FTC + Darunavir/ritonavir',
    examples: '300/200 mg once daily + 800/100 mg once daily × 28d',
    tag: 'Alternative ARV',
    tone: 'sky' as const,
    role: 'Alternative Boosted PI',
    target: 'Take w/ Food · CYP3A4',
    note: 'Alternative when INSTIs are contraindicated or source has INSTI resistance. Screen carefully for ritonavir CYP3A4 drug interactions and GI upset.',
  },
  {
    name: 'HBIG (Hepatitis B Immunoglobulin)',
    examples: 'IM Dose per Manufacturer (≤7d, pref ≤24h)',
    tag: 'HBV Prophylaxis',
    tone: 'amber' as const,
    role: 'Passive HBV Immunity',
    target: 'Draw Bloods BEFORE Dose',
    note: 'Provides immediate temporary anti-HBs protection (85–95% when combined with HBV vaccine). Repeat 2nd dose at 4 weeks in persistent vaccine non-responders.',
  },
  {
    name: 'Recombinant HBV Vaccine',
    examples: '10–20 mcg IM Deltoid (0, 1, 6m or rapid 0,1,2,12m)',
    tag: 'HBV Prophylaxis',
    tone: 'amber' as const,
    role: 'Active Lifelong Immunity',
    target: 'Separate Site From HBIG',
    note: 'Administer in deltoid (not gluteal). If HBIG given, 1st vaccine dose can be given concurrently at separate site (or ≤1w pending labs). Check Anti-HBs 1–2m post-series.',
  },
];

const HBV_STATUSES: Array<{ id: HbvStatus; label: string; sub: string }> = [
  { id: 'unvac', label: 'Unvaccinated / Incomplete (<3 doses)', sub: 'No documented full 3-dose HBV vaccine series' },
  { id: 'resp', label: 'Vaccinated — Known Responder', sub: 'Documented Anti-HBs ≥10 mIU/mL' },
  { id: 'nonresp1', label: 'Non-Responder (After 1st Series)', sub: 'Anti-HBs <10 after initial 3 doses (41% respond to 2nd)' },
  { id: 'nonresp2', label: 'Non-Responder (After 2nd Series)', sub: 'Anti-HBs <10 after 2 full vaccine series' },
  { id: 'unk', label: 'Vaccinated — Response Unknown', sub: 'Completed 3 doses; Anti-HBs never checked' },
];

export function HkScasPepPage() {
  // Tool 1A state
  const [route, setRoute] = useState<HivRoute>('percut');
  const [hours, setHours] = useState(2);
  const [source, setSource] = useState<HivSource>('hiv_viremic');
  const [highRiskInjury, setHighRiskInjury] = useState(false);
  const [hcvRisk, setHcvRisk] = useState(false);
  const [renal, setRenal] = useState(false);
  const [preg, setPreg] = useState(false);

  // Tool 1B state
  const [hbvSource, setHbvSource] = useState<HbvSource>('pos');
  const [hbvTime, setHbvTime] = useState<HbvTime>('le24h');
  const [hbvStatus, setHbvStatus] = useState<HbvStatus>('unvac');

  const hivResult = useMemo(() => {
    let regimen = 'TDF/FTC 300/200 mg once daily + Dolutegravir (DTG) 50 mg once daily (or RAL 400 mg BD) × 28d; BIC/FTC/TAF 50/200/25 mg once daily acceptable';
    if (renal && preg) {
      regimen = 'Renal impairment + Pregnancy: Consult HIV/ID specialist urgently (adjust NRTI backbone e.g. renal-adjusted TAF/FTC or ABC/3TC + DTG/RAL).';
    } else if (renal) {
      regimen = 'Avoid TDF if CrCl <60: Prefer BIC/FTC/TAF (if CrCl ≥30) or specialist renal-adjusted backbone + DTG/RAL × 28d.';
    } else if (preg) {
      regimen = 'Pregnancy-preferred: TDF/FTC 300/200 mg once daily + Dolutegravir (DTG) 50 mg once daily (or Raltegravir 400 mg BD) × 28d.';
    }

    let tone: 'emerald' | 'sky' | 'amber' | 'red' = 'emerald';
    let badge = 'HIV PEP NOT INDICATED';
    let headline = 'Negligible HIV transmission risk — HIV PEP is not recommended';
    let details = 'Provide first aid, reassure, and still assess HBV vaccination status if any skin/mucosal breach occurred.';

    if (route === 'noninf') {
      badge = 'NON-INFECTIOUS FLUID';
      headline = 'Saliva, urine, faeces, sweat, tears or vomitus without visible blood do NOT transmit HIV/HBV/HCV';
      details = 'Perform standard washing/wound care and reassure; no HIV PEP or HBIG indicated unless visibly blood-stained.';
    } else if (hours > 72) {
      tone = 'amber';
      badge = 'OUTSIDE 72H HIV PEP WINDOW';
      headline = 'Presentation >72 hours: Routine HIV PEP is not recommended (delayed initiation ineffective)';
      details = 'Draw baseline HIV/HBV/HCV bloods, arrange 4–6w / 3m / 6m follow-up, and consult ID specialist only for exceptional high-risk cases. Check HBV HBIG window (up to 7d)!';
    } else if (source === 'hiv_viremic' || (source === 'unk_high' && (route === 'percut' || route === 'npep' || highRiskInjury))) {
      tone = 'red';
      badge = 'START 3-DRUG HIV PEP NOW';
      headline = `Immediate ≥5-Day Starter Pack (Complete 28d): ${regimen}`;
      details = 'Draw baseline HIV Ag/Ab, HBsAg, Anti-HBs, Anti-HCV, CBC/RFT/LFT & pregnancy test before first dose; refer to TPC / ID clinic within 3–5 days.';
    } else if (source === 'hiv_supp') {
      if (route === 'npep') {
        badge = 'nPEP NOT NEEDED (U=U)';
        headline = 'Sexual exposure to source on ART with sustained undetectable VL (≥6m): HIV nPEP not recommended';
        details = 'Verify recent undetectable viral load (<6m) & adherence; still offer STI screening, HBV/HCV check & PrEP discussion if ongoing risk.';
      } else {
        tone = 'sky';
        badge = 'VERY LOW RISK — CASE-BY-CASE';
        headline = 'Sharps/mucosal exposure to suppressed HIV source: Risk extremely low — discuss w/ ID specialist';
        details = `If deep/vascular injury or uncertain viral suppression, offer starter pack (${regimen}) pending specialist review.`;
      }
    } else if (highRiskInjury) {
      tone = 'amber';
      badge = 'CONSIDER HIV PEP (CASE-BY-CASE)';
      headline = `Aggravating risk factors present — consider starter PEP: ${regimen}`;
      details = 'Attempt rapid source testing (with consent); stop PEP if source tests HIV-negative outside acute window.';
    } else {
      badge = 'HIV PEP GENERALLY NOT NEEDED';
      headline = 'Low-risk unknown/negative source (HK general HIV <0.1%) — routine HIV PEP not indicated';
      details = 'Still evaluate HBV immunity (HK CHB 5.6% — use Tool 1B) and complete baseline bloods & reassurance.';
    }

    const alerts: string[] = [];
    if (hcvRisk && route !== 'noninf') {
      alerts.push('HCV Risk: NO HCV PEP — check baseline Anti-HCV & ALT, then repeat Anti-HCV + HCV RNA + LFT at 6–8 weeks for early DAA referral.');
    }
    if (route === 'npep') {
      alerts.push('Non-occupational: Screen STIs & consider HIV PrEP transition if ongoing exposure risk.');
    }

    const hrsHint =
      hours <= 2
        ? '1–2h: Optimal window — initiate PEP immediately'
        : hours <= 72
        ? '2–72h: Within effective window — start ASAP'
        : '>72h: Outside routine HIV PEP window (consult expert)';

    const copyText = `HK SCAS PEP Triage (${route}, ${hours}h, source: ${source}): ${badge}. ${headline}${alerts.length ? ' ' + alerts.join(' ') : ''}`;
    return { tone, badge, headline, details, alerts, hrsHint, copyText };
  }, [route, hours, source, highRiskInjury, hcvRisk, renal, preg]);

  const hbvResult = useMemo(() => {
    const srcPosOrUnk = hbvSource === 'pos' || hbvSource === 'unk';
    const hbigInWindow = hbvTime !== 'gt7d';

    let tone: 'emerald' | 'sky' | 'amber' | 'red' = 'emerald';
    let badge = 'NO HBV PEP REQUIRED';
    let headline = 'Immune (Anti-HBs ≥10 mIU/mL) — No HBIG or HBV vaccine required';
    let details = 'Document immunity status and reassure.';
    let note = '';

    if (hbvStatus === 'resp') {
      badge = 'IMMUNE — NO HBV PEP';
      headline = 'Known Vaccine Responder (Anti-HBs ≥10 mIU/mL) — No HBIG or Booster Needed';
      details = 'Protected by immunologic memory regardless of source HBsAg status.';
    } else if (!srcPosOrUnk) {
      if (hbvStatus === 'unvac') {
        tone = 'sky';
        badge = 'START HBV VACCINE (NO HBIG)';
        headline = 'Source HBsAg−: No HBIG needed — initiate standard 3-dose HBV vaccine (0, 1, 6m)';
        details = 'Offers lifelong protection for future exposures; check Anti-HBs 1–2m after 3rd dose.';
      } else if (hbvStatus === 'nonresp1') {
        tone = 'sky';
        badge = '2ND VACCINE SERIES (NO HBIG)';
        headline = 'Source HBsAg−: No HBIG needed — offer 2nd 3-dose HBV vaccine series (~41% respond)';
        details = 'Retest Anti-HBs 1–2m after completing the second series.';
      } else {
        badge = 'NO HBV PEP REQUIRED';
        headline = 'Source HBsAg−: No HBIG or immediate HBV prophylaxis required';
        details =
          hbvStatus === 'unk'
            ? 'Consider checking Anti-HBs electively to document occupational immunity.'
            : 'Document persistent non-responder status so HBIG is given promptly for any future HBsAg+ exposure.';
      }
    } else {
      if (hbvStatus === 'unvac') {
        tone = hbigInWindow ? 'red' : 'amber';
        badge = hbigInWindow ? 'HBIG ×1 + HBV VACCINE' : 'HBV VACCINE (HBIG >7D)';
        headline = hbigInWindow
          ? 'Give HBIG (IM) ASAP + Start 3-Dose HBV Vaccine (0, 1, 6m) at Separate Sites'
          : 'Exposure >7d: HBIG efficacy uncertain — start HBV Vaccine now & consult specialist';
        details = 'Draw baseline HBsAg & Anti-HBs BEFORE administering HBIG. Combined HBIG + vaccine provides 85–95% protection.';
      } else if (hbvStatus === 'nonresp1') {
        tone = 'red';
        badge = hbigInWindow ? 'HBIG ×1 + 2ND VACCINE SERIES' : '2ND VAC SERIES (SPECIALIST)';
        headline = hbigInWindow
          ? 'Give HBIG ×1 Now + Start 2nd 3-Dose HBV Vaccine Series (or HBIG ×2 if refusing vac)'
          : 'Exposure >7d: Initiate 2nd 3-dose vaccine series & consult TPC/specialist';
        details = 'Check Anti-HBs 1–2m after completing 2nd series (and ≥6m post-HBIG).';
      } else if (hbvStatus === 'nonresp2') {
        tone = 'red';
        badge = hbigInWindow ? 'HBIG ×2 (4 WEEKS APART)' : 'SPECIALIST REVIEW (>7D)';
        headline = hbigInWindow
          ? 'Give HBIG Dose 1 Now + HBIG Dose 2 in 4 Weeks (No Further HBV Vaccine)'
          : 'Exposure >7d in persistent non-responder: Consult specialist immediately & monitor HBsAg at 6m';
        details = 'Two doses of HBIG provide 70–75% protection in persistent vaccine non-responders.';
      } else {
        tone = 'amber';
        badge = 'TEST ANTI-HBS URGENTLY';
        headline = 'Check Anti-HBs Now: If ≥10 → No Rx; If <10 → Give HBIG ×1 + Booster / 2nd Series';
        details = hbigInWindow
          ? 'If Anti-HBs result will be delayed beyond 24h (or 7d) in a high-risk HBsAg+ exposure, draw blood first and administer HBIG without delay.'
          : 'Exposure >7d: Check Anti-HBs & HBsAg; give vaccine booster/2nd series if <10.';
      }
      note =
        hbvSource === 'unk'
          ? 'Unknown source in HK (5.6% CHB prevalence): Manage as HBsAg-positive per SCAS Flowchart 2.'
          : 'Draw baseline HBsAg & Anti-HBs BEFORE giving HBIG; inject HBIG & vaccine at different IM sites.';
    }

    const copyText = `HK SCAS HBV PEP (Source: ${hbvSource}, Exposed: ${hbvStatus}, Time: ${hbvTime}): ${badge}. ${headline} ${details}`;
    return { tone, badge, headline, details, note, copyText };
  }, [hbvSource, hbvTime, hbvStatus]);

  return (
    <div className="space-y-5 sm:space-y-8">
      <TopicOverview
        sourceLine="Scientific Committee on AIDS and STI (SCAS) · Centre for Health Protection (CHP), HKSAR · December 2025"
        title="Post-Exposure Management for HBV, HCV, and HIV Following Exposure to Blood or Body Fluids"
        audienceTag="Occupational & Non-Occupational"
        tableHeading="Standard Protocol"
        parameters={CORE_PARAMS}
        bottomLine={[
          {
            tag: '[25 Δ]',
            tone: 'amber',
            content: (
              <>
                <strong>Integrated 3-Virus Update:</strong> Supersedes the Jan 2014 guideline by uniting <strong>occupational &amp; non-occupational</strong> management, INSTI-based HIV PEP (<strong>DTG, RAL, BIC/FTC/TAF</strong>), early <strong>DAA</strong> treatment for acute HCV, and seamless <strong>PrEP transition</strong>.
              </>
            ),
          },
          {
            tag: '[First Aid]',
            tone: 'emerald',
            content: (
              <>
                <strong>Wash Immediately — Never Squeeze:</strong> Wash wounds thoroughly with <strong>soap and water</strong> (antiseptics unnecessary; <strong>do NOT suck or compress</strong> wounds). Flush exposed mucosa with copious water and irrigate eyes with saline/water.
              </>
            ),
          },
          {
            tag: '[Fluids]',
            tone: 'sky',
            content: (
              <>
                <strong>High-Risk vs Non-Infectious Fluids:</strong> Blood, CSF, synovial/serous/amniotic fluids, semen &amp; vaginal secretions are infectious. <strong>Saliva, urine, faeces, sweat, tears, sputum, nasal secretions &amp; vomitus are NOT infectious unless visibly bloody.</strong>
              </>
            ),
          },
          {
            tag: '[AED / TPC]',
            tone: 'red',
            content: (
              <>
                <strong>Priority AED Triage &amp; Starter Pack:</strong> Give priority triage at public hospital AEDs to dispense ≥5-day starter PEP ASAP (≤72h), draw baseline bloods <em>before</em> HBIG/PEP, and refer to <strong>Therapeutic Prevention Clinic (TPC)</strong> or designated specialist clinic.
              </>
            ),
          },
        ]}
      />

      {/* FIG 1: TIME WINDOWS, VIRAL RISKS & FLUID RULES */}
      <SectionCard
        id="risk-stratification"
        tag="Fig 1"
        title="Prophylaxis Time Windows, Viral Transmission Risks &amp; Fluid Rules"
        subtitle="(Para 5–15 &amp; Table 1)"
        headerRight={<span className="text-[10.5px] sm:text-[11px] font-mono text-slate-500">HBV 18–30% · HCV ~0.2% · HIV 0.3% (Percut)</span>}
      >
        <div className="space-y-5">
          <div className="space-y-4">
            <SpectrumBar
              label="HIV PEP Window"
              sublabel="Hours Post-Exposure"
              mobileBadge="≤72h Cutoff"
              mobileBadgeTone="red"
              segments={[
                { label: '1–2h: Optimal', widthPct: 22, tone: 'emerald' },
                { label: '2–72h: Start ASAP (28-Day Course)', widthPct: 48, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '>72h: Not Routine (Expert)', widthPct: 30, tone: 'red', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '0h', align: 'left' },
                { label: '2h', leftPct: 22, align: 'center', tone: 'emerald', bold: true },
                { label: '72h', leftPct: 70, align: 'center', tone: 'red', bold: true },
                { label: 'Starter pack ≥5d at AED', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="HBIG + HBV Vaccine"
              sublabel="Time Post-Exposure"
              segments={[
                { label: '≤24h: Preferred HBIG + Vac', widthPct: 32, tone: 'emerald' },
                { label: '24h–7d: Effective HBIG Window', widthPct: 40, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '>7d: Vac Only / Specialist', widthPct: 28, tone: 'red', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '0h', align: 'left' },
                { label: '24h', leftPct: 32, align: 'center', tone: 'emerald', bold: true },
                { label: '7 days', leftPct: 72, align: 'center', tone: 'amber', bold: true },
                { label: 'Draw bloods BEFORE HBIG', align: 'right' },
              ]}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] num">
            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between">
                <span>HK Prevalence &amp; Per-Exposure Risk</span>
                <span className="font-mono text-ink-800 dark:text-sky-300">Para 8–15</span>
              </div>
              {/* Mobile flattened cards */}
              <div className="md:hidden print:hidden divide-y divide-slate-200 dark:divide-slate-800 text-[10.5px] leading-snug flex-1">
                {[
                  {
                    virus: 'HBV',
                    cls: 'bg-amber-50/40 dark:bg-amber-950/20',
                    vCls: 'text-amber-800 dark:text-amber-300',
                    prev: <><strong>5.6%</strong> (~410k; 8.4% age 35–54; 0.3% age 15–24)</>,
                    risk: <><strong>18–30%</strong> overall; <strong>37–62%</strong> if HBeAg+ hollow needle</>,
                  },
                  {
                    virus: 'HCV',
                    cls: 'bg-sky-50/40 dark:bg-sky-950/20',
                    vCls: 'text-sky-800 dark:text-sky-300',
                    prev: <><strong>0.23%</strong> viremic (~50% PWID; 4.0% new HIV)</>,
                    risk: <><strong>~0.2%</strong> percut (older lit 1.8%, 0–7%); 25% clear</>,
                  },
                  {
                    virus: 'HIV',
                    cls: 'bg-red-50/40 dark:bg-red-950/20',
                    vCls: 'text-red-700 dark:text-red-400',
                    prev: <><strong>&lt;0.1%</strong> gen (6.73% MSM; 1.25% PWID; 0.73% FSW)</>,
                    risk: <><strong>0.3%</strong> percut · <strong>0.1%</strong> mucosal (0 occ. HK cases)</>,
                  },
                ].map((r) => (
                  <div key={r.virus} className={`p-2.5 space-y-1 ${r.cls}`}>
                    <div className={`font-mono font-bold text-xs ${r.vCls}`}>{r.virus}</div>
                    <div className="text-slate-700 dark:text-slate-300">
                      <span className="font-mono text-[9.5px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1.5">HK Prev:</span>
                      {r.prev}
                    </div>
                    <div className="text-slate-700 dark:text-slate-300">
                      <span className="font-mono text-[9.5px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1.5">Risk:</span>
                      {r.risk}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop & print table */}
              <div className="hidden md:block print:block overflow-x-auto flex-1">
                <table className="w-full text-[10.5px] text-left border-collapse">
                  <thead className="bg-slate-50/70 dark:bg-slate-800/40 font-mono text-[9.5px] text-slate-500 border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="py-1.5 px-2">Virus</th>
                      <th className="py-1.5 px-2">HK Prevalence</th>
                      <th className="py-1.5 px-2">Percut / Mucosal Risk</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    <tr className="bg-amber-50/40 dark:bg-amber-950/20">
                      <td className="py-1.5 px-2 font-mono font-bold text-amber-800 dark:text-amber-300">HBV</td>
                      <td className="py-1.5 px-2 text-slate-700 dark:text-slate-300"><strong>5.6%</strong> (~410k; 8.4% age 35–54; 0.3% age 15–24)</td>
                      <td className="py-1.5 px-2 text-slate-700 dark:text-slate-300"><strong>18–30%</strong> overall; <strong>37–62%</strong> if HBeAg+ hollow needle</td>
                    </tr>
                    <tr className="bg-sky-50/40 dark:bg-sky-950/20">
                      <td className="py-1.5 px-2 font-mono font-bold text-sky-800 dark:text-sky-300">HCV</td>
                      <td className="py-1.5 px-2 text-slate-700 dark:text-slate-300"><strong>0.23%</strong> viremic (~50% PWID; 4.0% new HIV)</td>
                      <td className="py-1.5 px-2 text-slate-700 dark:text-slate-300"><strong>~0.2%</strong> percut (older lit 1.8%, 0–7%); 25% clear</td>
                    </tr>
                    <tr className="bg-red-50/40 dark:bg-red-950/20">
                      <td className="py-1.5 px-2 font-mono font-bold text-red-700 dark:text-red-400">HIV</td>
                      <td className="py-1.5 px-2 text-slate-700 dark:text-slate-300"><strong>&lt;0.1%</strong> gen (6.73% MSM; 1.25% PWID; 0.73% FSW)</td>
                      <td className="py-1.5 px-2 text-slate-700 dark:text-slate-300"><strong>0.3%</strong> percut · <strong>0.1%</strong> mucosal (0 occ. HK cases)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between">
                <span>Body Fluid Infectivity &amp; High-Risk Features</span>
                <span className="font-mono text-ink-800 dark:text-sky-300">Para 5 &amp; 13</span>
              </div>
              <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
                  <div className="p-2 rounded-xs bg-red-50/60 dark:bg-red-950/30 border border-red-200 dark:border-red-900">
                    <div className="font-mono font-bold text-red-800 dark:text-red-300">Potentially Infectious</div>
                    <div className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">Blood, visibly bloody fluids, CSF, synovial, pleural, peritoneal, pericardial, amniotic fluid, semen, vaginal secretions.</div>
                  </div>
                  <div className="p-2 rounded-xs bg-emerald-50/50 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900">
                    <div className="font-mono font-bold text-emerald-800 dark:text-emerald-300">NOT Infectious (Unless Bloody)</div>
                    <div className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">Saliva, urine, faeces, sputum, nasal secretions, sweat, tears, vomitus (no PEP if free of visible blood).</div>
                  </div>
                </div>
                <div className="text-[10.5px] text-slate-700 dark:text-slate-300 pt-1.5 border-t border-slate-100 dark:border-slate-800 leading-snug">
                  <strong>Higher Occupational HIV Risk (Para 13):</strong> (a) Device visibly contaminated with source blood, (b) needle placed directly in vein/artery, (c) deep injury, or source with acute seroconversion / high viral load.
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
          tagTone="red"
          title="HIV / HCV Exposure Triage & Regimen Selector"
          subtitle="(Dec 2025)"
          onReset={() => {
            setRoute('percut');
            setHours(2);
            setSource('hiv_viremic');
            setHighRiskInjury(false);
            setHcvRisk(false);
            setRenal(false);
            setPreg(false);
          }}
          output={
            <ToolOutputBox
              tone={hivResult.tone}
              eyebrow={hivResult.badge}
              title={hivResult.headline}
              copyText={hivResult.copyText}
            >
              <p>{hivResult.details}</p>
              {hivResult.alerts.length > 0 && (
                <div className="pt-1 border-t border-slate-200/70 dark:border-slate-700/70 text-[10px] font-mono text-sky-800 dark:text-sky-300">
                  {hivResult.alerts.join(' · ')}
                </div>
              )}
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="1. Exposure Route & Fluid"
            value={route}
            onChange={setRoute}
            cols={2}
            options={[
              { value: 'percut', label: 'Percutaneous (Sharp)', sublabel: 'Needle / blood-stained' },
              { value: 'mucosal', label: 'Mucosal / Broken Skin', sublabel: 'Eye / mouth / open cut' },
              { value: 'npep', label: 'Sexual / Shared Needle', sublabel: 'Non-occupational nPEP' },
              { value: 'noninf', label: 'Non-Bloody Saliva/Urine', sublabel: 'No visible blood' },
            ]}
          />

          <RangeStepper
            label="2. Hours Since Exposure"
            hint={hivResult.hrsHint}
            value={hours}
            displayValue={`${hours}h`}
            min={1}
            max={96}
            step={1}
            onChange={setHours}
            marks={['1h', '2h', '24h', '72h', '96h']}
          />

          <SegmentedControl
            label="3. Source HIV Status"
            value={source}
            onChange={setSource}
            cols={2}
            options={[
              { value: 'hiv_viremic', label: 'HIV+ (Viremic / Unk VL)' },
              { value: 'hiv_supp', label: 'HIV+ (Suppressed VL)' },
              { value: 'unk_high', label: 'Unknown (High-Risk)' },
              { value: 'unk_low', label: 'Unknown (Low-Risk / Neg)' },
            ]}
          />

          <div>
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              4. Risk &amp; Patient Modifiers
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <FlagToggle label="Deep / Hollow / Aggrav." active={highRiskInjury} onToggle={() => setHighRiskInjury((v) => !v)} />
              <FlagToggle label="Source HCV+ / PWID" active={hcvRisk} onToggle={() => setHcvRisk((v) => !v)} />
              <FlagToggle label="Renal (CrCl <60)" active={renal} onToggle={() => setRenal((v) => !v)} />
              <FlagToggle label="Pregnant / Childbearing" active={preg} onToggle={() => setPreg((v) => !v)} />
            </div>
          </div>
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          title="HBV Post-Exposure (HBIG & Vaccine) Calculator"
          subtitle="(Flowchart 2)"
          onReset={() => {
            setHbvSource('pos');
            setHbvTime('le24h');
            setHbvStatus('unvac');
          }}
          output={
            <ToolOutputBox
              tone={hbvResult.tone}
              eyebrow={hbvResult.badge}
              title={hbvResult.headline}
              copyText={hbvResult.copyText}
            >
              <p>{hbvResult.details}</p>
              {hbvResult.note && (
                <div className="pt-1 border-t border-slate-200/70 dark:border-slate-700/70 text-[10px] font-mono text-ink-800 dark:text-sky-300">
                  {hbvResult.note}
                </div>
              )}
            </ToolOutputBox>
          }
        >
          <div className="grid grid-cols-2 gap-2">
            <SegmentedControl
              label="1. Source HBsAg Status"
              value={hbvSource}
              onChange={setHbvSource}
              cols={3}
              options={[
                { value: 'pos', label: 'HBsAg+' },
                { value: 'unk', label: 'Unknown' },
                { value: 'neg', label: 'HBsAg−' },
              ]}
            />
            <SegmentedControl
              label="2. Time Since Exposure"
              value={hbvTime}
              onChange={setHbvTime}
              cols={3}
              options={[
                { value: 'le24h', label: '≤24h' },
                { value: '24h_7d', label: '1–7d' },
                { value: 'gt7d', label: '>7d' },
              ]}
            />
          </div>

          <div>
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              3. Exposed Person&apos;s HBV Vaccination / Antibody Status
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
              {HBV_STATUSES.map((item) => {
                const act = hbvStatus === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setHbvStatus(item.id)}
                    className={`w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left transition cursor-pointer ${
                      act
                        ? 'bg-ink-50 dark:bg-sky-950/40'
                        : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className={`font-semibold text-[11px] leading-snug ${act ? 'text-ink-900 dark:text-sky-300' : 'text-slate-900 dark:text-white'}`}>
                        {item.label}
                      </div>
                      <div className="text-[9.5px] text-slate-500 dark:text-slate-400 leading-tight">
                        {item.sub}
                      </div>
                    </div>
                    <span
                      className={`w-3.5 h-3.5 rounded-full border-2 shrink-0 flex items-center justify-center ${
                        act
                          ? 'border-ink-900 dark:border-sky-400 bg-ink-900 dark:bg-sky-400'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {act && <span className="w-1.5 h-1.5 rounded-full bg-white dark:bg-slate-900" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </ToolCard>
      </section>

      {/* FIG 2: INTEGRATED POST-EXPOSURE FLOWCHART */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="Integrated Post-Exposure Management Flowchart"
        subtitle="(Flowcharts 1 &amp; 2)"
        rootEyebrow="Step 1: Immediate First Aid & Rapid Risk Assessment (All Exposures)"
        rootTitle="Wash Wound w/ Soap & Water (No Squeezing) · Irrigate Mucosa/Eyes · Assess Source & Fluid · Consent for Baseline Bloods"
        urgentCallout={
          <>
            <strong>Substantial HIV Risk ≤72h?</strong> → Priority AED Triage &amp; Dispense ≥5-Day Starter Pack ASAP (Pref 1–2h)
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'aid', label: 'First Aid' },
          { id: 'hbv', label: 'HBV PEP' },
          { id: 'hcv', label: 'HCV DAA' },
          { id: 'hiv', label: 'HIV PEP' },
        ]}
        branches={ALGO_BRANCHES}
        bottomContent={
          <div className="space-y-2 md:max-w-3xl mx-auto">
            <div className="border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 rounded-xs px-4 py-2.5 text-[11.5px] text-slate-700 dark:text-slate-200">
              <span className="font-mono text-[10px] font-bold uppercase text-red-700 dark:text-red-400 mr-1.5">Chronic HBV Flare Warning on HIV PEP Cessation</span>
              Because <strong>TDF, TAF, FTC &amp; 3TC</strong> are active against HBV, stopping 28-day HIV PEP in an exposed person who has <strong>underlying Chronic Hepatitis B (HBsAg+)</strong> can trigger a severe rebound hepatitis flare — always screen HBsAg at baseline and arrange hepatology/LFT monitoring upon stopping PEP.
            </div>
            <div className="border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/25 rounded-xs px-4 py-2 text-[11px] text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300 mr-1.5">Suspected Source ART Resistance or Negative Source Re-Evaluation</span>
              If the source is later confirmed <strong>HIV-negative</strong> (and not in acute seroconversion window), discontinue HIV PEP. If the source is HIV-positive with treatment failure or known drug resistance, consult an <strong>HIV/ID specialist immediately</strong> to tailor the regimen without delaying the first dose.
            </div>
          </div>
        }
      />

      {/* FIG 3: HIV PEP & HBIG REGIMEN MATRIX */}
      <SectionCard
        id="pharmacology"
        tag="Fig 3"
        title="HIV PEP Antiretroviral &amp; HBV Immunoprophylaxis Matrix"
        subtitle="(Table 2 &amp; Para 21–45)"
        bodyClassName="p-0"
        headerRight={
          <div className="flex flex-wrap items-center gap-2.5 text-[10.5px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs" />Preferred HIV PEP</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 bg-sky-600 rounded-xs" />Alternative ARV</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 bg-amber-500 rounded-xs" />HBV Prophylaxis</span>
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
                <th className="py-2.5 px-4 font-semibold w-52">Regimen / Adult Dose</th>
                <th className="py-2.5 px-3 font-semibold w-36">SCAS Role</th>
                <th className="py-2.5 px-3 font-semibold w-36">Renal / Preg Gate</th>
                <th className="py-2.5 px-3 font-semibold">Clinical Pearls, Drug Interactions &amp; Toxicity Monitoring</th>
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

        <div className="px-4 sm:px-5 py-3 bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 grid sm:grid-cols-2 gap-3 text-[11px] num">
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900">
            <div className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">Key ARV Drug-Drug Interactions (DDIs)</div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              <strong>INSTIs (DTG / BIC / RAL):</strong> Separate from polyvalent cations (Ca²⁺, Fe²⁺, Mg²⁺, Al³⁺ antacids/supplements); DTG increases metformin exposure. <strong>Boosted PIs (DRV/r):</strong> Potent CYP3A4 inhibitors — check statins, DOACs, steroids &amp; recreational drugs.
            </p>
          </div>
          <div className="p-2.5 rounded-xs bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900">
            <div className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300">Starter Pack &amp; 28-Day Adherence Counselling</div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
              Dispense <strong>≥5-day starter pack</strong> immediately at AED so no doses are missed before specialist review; review tolerability, CBC/RFT/LFT at 2 weeks, and reinforce completing the full <strong>28-day</strong> course.
            </p>
          </div>
        </div>
      </SectionCard>

      {/* FIG 4A & 4B: FOLLOW-UP LAB SCHEDULE & HBV TABLE */}
      <section id="followup-schedule" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard
          tag="Fig 4A"
          title="Post-Exposure Lab Follow-Up Schedule"
          headerRight={<span className="font-mono text-[10.5px] font-bold text-ink-800 dark:text-sky-300">HBV · HCV · HIV</span>}
        >
          <div className="space-y-2.5">
            <table className="w-full table-fixed text-[10px] sm:text-[10.5px] border-collapse text-left num">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 font-mono font-bold text-slate-700 dark:text-slate-200">
                  <th className="w-[74px] border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">Timepoint</th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">HIV (PEP / Non-PEP)</th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">HCV &amp; HBV Tests</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 px-1.5 py-1.5 font-mono font-bold">Baseline</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5">HIV Ag/Ab, CBC, RFT, LFT, Preg (if PEP)</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5">HBsAg, Anti-HBs, Anti-HCV (± ALT); store serum ≥1y</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 px-1.5 py-1.5 font-mono font-bold">2 Weeks</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5"><strong>On PEP:</strong> Adherence, side effects, CBC/RFT/LFT</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5 text-slate-500">Clinical check if symptomatic</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-amber-50/40 dark:bg-amber-950/25 px-1.5 py-1.5 font-mono font-bold">4–8 Wks</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5"><strong>4–6w:</strong> HIV Ag/Ab (neg does <em>not</em> yet exclude HIV)</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5"><strong>6–8w (HCV):</strong> Anti-HCV, <strong>HCV RNA &amp; LFT</strong> → early DAA if +</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 px-1.5 py-1.5 font-mono font-bold">3 Months</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5"><strong>HIV Ag/Ab</strong> (12w post-exposure; or ≥4–6w post-PEP)</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5">HBV Vac Dose 2 at 1m (rapid: 1m &amp; 2m)</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-emerald-50/40 dark:bg-emerald-950/25 px-1.5 py-1.5 font-mono font-bold">6 Months</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5"><strong>Final HIV Ag/Ab</strong> (12m if HIV–HCV coinfected source)</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5"><strong>Final Anti-HCV</strong>; HBsAg (if susceptible); HBV Vac Dose 3</td>
                </tr>
              </tbody>
            </table>
            <p className="text-[10px] text-slate-500 leading-snug">
              Check post-vaccination <strong>Anti-HBs 1–2 months</strong> after final HBV vaccine dose (or 6m after HBIG so passive antibody does not confound results).
            </p>
          </div>
        </SectionCard>

        <SectionCard
          tag="Fig 4B"
          tagTone="emerald"
          title="HBV PEP Quick Decision Table"
          subtitle="(Flowchart 2)"
          headerRight={<span className="font-mono text-[10.5px] font-bold text-emerald-700 dark:text-emerald-400">Anti-HBs ≥10 Immune</span>}
        >
          <div className="space-y-2.5">
            <table className="w-full table-fixed text-[10px] sm:text-[10.5px] border-collapse text-left num">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 font-mono font-bold text-slate-700 dark:text-slate-200">
                  <th className="w-[104px] border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">Exposed Status</th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">Source HBsAg+ / Unknown*</th>
                  <th className="border border-slate-300 dark:border-slate-700 py-1.5 px-1.5">Source HBsAg&minus;</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-red-50/40 dark:bg-red-950/25 px-1.5 py-1.5 font-semibold">Unvaccinated / Incomplete</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5"><strong>HBIG ×1</strong> + Start/complete <strong>HBV Vaccine</strong></td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5">Start/complete <strong>HBV Vaccine</strong> (no HBIG)</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-emerald-50/40 dark:bg-emerald-950/25 px-1.5 py-1.5 font-semibold">Known Responder (≥10)</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5 text-emerald-800 dark:text-emerald-300 font-semibold">No treatment required</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5 text-slate-500">No treatment</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-amber-50/40 dark:bg-amber-950/25 px-1.5 py-1.5 font-semibold">Non-Responder (1 series)</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5"><strong>HBIG ×1</strong> + Start <strong>2nd 3-dose Vac</strong> (or HBIG ×2)</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5">Complete <strong>2nd 3-dose Vac</strong> series</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-red-50/50 dark:bg-red-950/30 px-1.5 py-1.5 font-semibold">Non-Responder (2 series)</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5"><strong>HBIG ×2</strong> (4 weeks apart) — no further vaccine</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5 text-slate-500">No treatment (counsel future risk)</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 dark:border-slate-700 bg-sky-50/40 dark:bg-sky-950/25 px-1.5 py-1.5 font-semibold">Vaccinated (Unk Anti-HBs)</td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5"><strong>Test Anti-HBs:</strong> ≥10 no Rx; &lt;10 → <strong>HBIG ×1 + Booster/2nd series</strong></td>
                  <td className="border border-slate-300 dark:border-slate-700 px-1.5 py-1.5">No PEP (test Anti-HBs for future occupational safety)</td>
                </tr>
              </tbody>
            </table>
            <p className="text-[10px] text-slate-500 leading-snug">
              *If source status cannot be ascertained in Hong Kong (5.6% CHB prevalence), manage as <strong>HBsAg-positive</strong>. Non-responders have a ~41% response rate to a 2nd 3-dose vaccine series.
            </p>
          </div>
        </SectionCard>
      </section>

      {/* FIG 5: nPEP, ACUTE HCV EARLY DAA & PrEP TRANSITION */}
      <SectionCard
        id="special-scenarios"
        tag="Fig 5"
        tagTone="red"
        title="Non-Occupational PEP (nPEP), Acute HCV DAAs &amp; PrEP Transition"
        subtitle="(Dec 2025 Δ)"
        headerRight={<span className="font-mono text-[10.5px] font-bold text-amber-800 dark:text-amber-300">Sexual / IDU · Acute HCV · PrEP Bridge</span>}
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'npep',
              badge: 'Non-Occupational nPEP',
              subtitle: 'Risk >0.1%',
              title: 'Sexual, Shared Needles & Community Sharps',
              tone: 'red',
              items: [
                <><strong>Risk &gt;0.1%:</strong> nPEP recommended (e.g. receptive anal sex / shared needle w/ HIV+ viremic source).</>,
                <><strong>Risk 0.01–0.1%:</strong> Consider if aggravating factors (high VL, ulcerative STI, mucosal trauma, sexual assault).</>,
                <><strong>U=U (Sexual):</strong> Not recommended if source has sustained undetectable VL (≥6m) on ART.</>,
              ],
              footer: <span className="font-mono text-[10px] text-red-800 dark:text-red-300">Screen STIs, Hep A/B &amp; emerg. contraception</span>,
            },
            {
              id: 'hcv-daa',
              badge: "Acute HCV Early DAA ('25 Δ)",
              subtitle: '6–8w RNA',
              title: 'Only ~25% Clear Spontaneously',
              tone: 'sky',
              items: [
                <><strong>Do NOT give PEP:</strong> No prophylactic antiviral or vaccine is recommended after HCV exposure.</>,
                <><strong>6–8 Weeks:</strong> Check <strong>Anti-HCV, HCV RNA &amp; LFT</strong> (detects acute viremia before seroconversion).</>,
                <><strong>If HCV RNA+:</strong> Refer promptly to hepatology/ID for early <strong>DAA</strong> therapy (&gt;95% cure).</>,
              ],
              footer: <span className="font-mono text-[10px] text-sky-800 dark:text-sky-300">Final Anti-HCV at 6m to confirm clearance</span>,
            },
            {
              id: 'prep',
              badge: "PEP → PrEP Bridge ('25 Δ)",
              subtitle: 'Ongoing Risk',
              title: 'Transition High-Risk Clients to PrEP',
              tone: 'emerald',
              items: [
                <><strong>Identify Candidates:</strong> Condomless sex with HIV+/unknown partners, chemsex, recent bacterial STI, or PWID.</>,
                <><strong>Seamless Transition:</strong> Confirm HIV-negative status at completion of 28-day PEP and link to <strong>HIV PrEP</strong> per SCAS Guidance.</>,
                <><strong>Check HBV &amp; Renal:</strong> Verify HBsAg &amp; CrCl ≥60 before TDF/FTC PrEP.</>,
              ],
              footer: <span className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">Pair w/ condom, harm reduction &amp; STI care</span>,
            },
          ]}
          bundleTitle="Mandatory Interim Precautions & Counselling Bundle (Para 20)"
          bundleTone="ink"
          bundleItems={[
            <><strong>No Donations:</strong> Refrain from donating blood, plasma, organs, tissue, or semen until all follow-up blood tests rule out infection.</>,
            <><strong>Safer Sex &amp; Breastfeeding:</strong> Practise safer sex with condoms during follow-up; discuss temporary breastfeeding pause if high HIV seroconversion risk.</>,
            <><strong>Acute Seroconversion Warning:</strong> Return urgently for fever, rash, pharyngitis, lymphadenopathy, or jaundice (acute HIV / viral hepatitis).</>,
            <><strong>Psychological &amp; Privacy Support:</strong> Address anxiety proactively; safeguard strict confidentiality during occupational incident reporting.</>,
          ]}
        />
      </SectionCard>

      {/* TABLE 1: HK SERVICE PATHWAYS & PEARLS */}
      <SectionCard
        id="hk-pathways"
        tag="Tbl 1"
        title="Hong Kong Post-Exposure Care Pathways &amp; Surveillance"
        subtitle="(Para 7, 18–19)"
        bodyClassName="p-0"
      >
        <div className="md:hidden print:hidden divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {[
            { title: 'Hospital Authority AEDs', badge: 'Priority Triage', tone: 'red' as const, body: 'Initial 24/7 assessment, baseline bloods, HBIG/HBV vaccine, and immediate ≥5-day HIV PEP starter pack within 72h.' },
            { title: 'Therapeutic Prevention Clinic (TPC)', badge: 'SPP / CHP', tone: 'ink' as const, body: 'Department of Health specialist clinic managing documented occupational & non-occupational HBV/HCV/HIV exposures referred by doctors.' },
            { title: 'Occupational Health / Staff Clinics', badge: 'Confidential', tone: 'amber' as const, body: 'Mandatory reporting, root-cause surveillance (DH 2007–24: 93.5% sharps, 58.6% blood, 34.4% saliva) & staff HBV vaccination.' },
            { title: 'Hepatology / ID / Social Hygiene', badge: 'Specialist Link', tone: 'emerald' as const, body: 'Early DAA treatment for acute HCV, HIV ART resistance advice, STI screening/treatment, and ongoing HIV PrEP services.' },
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
                <th className="py-2 px-4 font-semibold w-52">Hong Kong Service Unit</th>
                <th className="py-2 px-3 font-semibold w-32">Role / Window</th>
                <th className="py-2 px-4 font-semibold">Operational Responsibility &amp; Linkage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11.5px]">
              <tr>
                <td className="py-2 px-4 font-semibold text-slate-900 dark:text-white">Public Hospital AEDs</td>
                <td className="py-2 px-3 font-mono text-[10.5px] text-red-700 dark:text-red-400">24/7 · ≤72h</td>
                <td className="py-2 px-4 text-slate-600 dark:text-slate-300">Priority triage, wound/mucosal care, baseline serology, HBIG/HBV vaccine, and immediate <strong>≥5-day HIV PEP starter pack</strong>.</td>
              </tr>
              <tr>
                <td className="py-2 px-4 font-semibold text-slate-900 dark:text-white">Therapeutic Prevention Clinic (TPC)</td>
                <td className="py-2 px-3 font-mono text-[10.5px] text-ink-800 dark:text-sky-300">SPP / CHP</td>
                <td className="py-2 px-4 text-slate-600 dark:text-slate-300">Provides structured follow-up, 28-day PEP completion, toxicity/serology monitoring, counselling &amp; PrEP linkage for doctor-referred exposures.</td>
              </tr>
              <tr>
                <td className="py-2 px-4 font-semibold text-slate-900 dark:text-white">Occupational Health / Infection Control</td>
                <td className="py-2 px-3 font-mono text-[10.5px] text-amber-800 dark:text-amber-300">Work Injuries</td>
                <td className="py-2 px-4 text-slate-600 dark:text-slate-300">Confidential reporting, safety-engineered device audit (DH 2007–24: 520 staff incidents — 93.5% sharps; 58.6% blood; 34.4% saliva) &amp; pre-employment HBV immunity.</td>
              </tr>
              <tr>
                <td className="py-2 px-4 font-semibold text-slate-900 dark:text-white">Hepatology / ID / STI &amp; PrEP Clinics</td>
                <td className="py-2 px-3 font-mono text-[10.5px] text-emerald-700 dark:text-emerald-400">Downstream Care</td>
                <td className="py-2 px-4 text-slate-600 dark:text-slate-300">Prompt <strong>DAA</strong> initiation for acute HCV, complex HIV resistance management, CHB flare surveillance, STI testing, and <strong>HIV PrEP</strong> enrolment.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <CollapsiblePearls
            items={[
              {
                title: 'Clinical Nuance: Source on Effective ART with Suppressed HIV Viral Load (Sexual U=U vs Sharps Injury)',
                content: (
                  <>
                    For <strong>sexual exposures</strong>, when the HIV-positive source is on effective antiretroviral therapy with a <strong>sustained undetectable viral load (≥6 months)</strong>, sexual transmission risk is effectively zero (U=U) and nPEP is <em>not</em> recommended. For <strong>percutaneous sharps or mucocutaneous blood injuries</strong> from a source with suppressed viral load, transmission risk is extremely low (though direct blood-to-blood evidence is less absolute than sexual U=U) — evaluate case-by-case with the exposed individual (considering depth of injury, needle calibre, and verified viral load recency) and consult an HIV specialist if uncertain.
                  </>
                ),
              },
              {
                title: 'HBV Vaccination Nuance: Standard (0, 1, 6m) vs Rapid Schedule & Post-HBIG Antibody Testing',
                content: (
                  <>
                    HBIG and the first dose of HBV vaccine may be administered simultaneously at <strong>different anatomical sites</strong> (deltoid IM for vaccine; never gluteal). Standard vaccination is at <strong>0, 1, and 6 months</strong>; where accelerated protection is desired, a rapid schedule (0, 1, 2 months with a <strong>12-month booster</strong> for long-term immunity) can be considered. Always draw baseline bloods <em>before</em> HBIG, and wait at least <strong>1–2 months after the final vaccine dose</strong> (and ~6 months after HBIG) before checking Anti-HBs so passive anti-HBs from HBIG is not misread as active immunity.
                  </>
                ),
              },
            ]}
          />
        </div>
      </SectionCard>

      {/* TABLE 2: ESCALATION & REFERRAL TRIAGE */}
      <ReferralTriage
        id="referrals"
        tag="Tbl 2"
        title="Post-Exposure Escalation &amp; Specialist Referral Triage Matrix"
        subtitle="(SCAS Dec 2025)"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Immediate AED (≤72h)',
            tone: 'red',
            items: [
              <><strong>Substantial HIV Exposure ≤72h:</strong> Immediate priority triage for ≥5-day 3-drug PEP starter pack (preferably within 1–2h)</>,
              <><strong>Unprotected HBV Exposure ≤7d:</strong> HBsAg+ or unknown source in non-immune/non-responder needing urgent <strong>HBIG (pref ≤24h)</strong></>,
              <><strong>High-Risk Percutaneous Injury:</strong> Deep wound, hollow-bore vascular needle, or visibly blood-contaminated sharp</>,
              <><strong>Sexual Assault:</strong> Urgent forensic/medical care, nPEP, HBIG/vac, STI prophylaxis &amp; emergency contraception</>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'TPC / ID / Hepatology',
            tone: 'amber',
            items: [
              <><strong>PEP Continuation &amp; Review:</strong> Refer all starter-pack recipients within 3–5 days to TPC or HA ID clinic to complete 28-day PEP</>,
              <><strong>Source HIV Drug Resistance / Special Host:</strong> Known resistant source, CKD (CrCl &lt;60), pregnancy, or major DDIs</>,
              <><strong>Acute HCV Detection (6–8w):</strong> Positive HCV RNA or ↑ALT → prompt hepatology/ID referral for early <strong>DAA</strong> cure</>,
              <><strong>Underlying CHB on HIV PEP:</strong> HBsAg+ exposed client → hepatology follow-up to guard against post-PEP hepatitis flare</>,
            ],
          },
          {
            priorityLabel: 'Preventive Care',
            title: 'PrEP / Occ Health / Primary',
            tone: 'sky',
            items: [
              <>Ensure completion of the 3-dose HBV vaccine series &amp; 1–2m post-series Anti-HBs check, confidential workplace reporting/safety review, Social Hygiene Clinic STI screening, and seamless <strong>HIV PrEP</strong> enrolment for ongoing non-occupational risk.</>,
            ],
          },
        ]}
        sourceNote="Source: Scientific Committee on AIDS and STI (SCAS), Centre for Health Protection, HKSAR — Recommendations on Post-Exposure Management for HBV, HCV, and HIV Following Exposure to Blood or Other Body Fluids (Dec 2025)."
      />
    </div>
  );
}
