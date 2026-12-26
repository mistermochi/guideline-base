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

interface CopdDrug {
  name: string;
  examples: string;
  tag: '1st-Line (Gp A)' | '1st-Line (B & E)' | '1st-Line (E≥300)' | 'Add-On (Dyspnea)' | 'Biologic [Ev A]' | 'Add-On (Oral)';
  role: string;
  target: string;
  note: string;
}

const DRUG_DATA: CopdDrug[] = [
  {
    name: 'LAMA Monotherapy',
    examples: 'Tiotropium · Umeclidinium · Glycopyrronium · Aclidinium',
    tag: '1st-Line (Gp A)',
    role: 'Initial Group A (2027 Δ)',
    target: '0 flares · Low Sx (GOLD 1–2)',
    note: 'Outperforms LABA for exacerbation prevention & improves dyspnea in GOLD 1–2. Caution in narrow-angle glaucoma / severe BPH.',
  },
  {
    name: 'LABA + LAMA (Dual)',
    examples: 'UMEC/VI · IND/GLY · TIO/OLO · FOR/GLY',
    tag: '1st-Line (B & E)',
    role: 'Initial Groups B & E [Ev A]',
    target: 'Dyspnea & Exacerbation Core',
    note: 'Single inhaler preferred. Superior to monotherapy & LABA+ICS for FEV₁, symptoms, and flares with lower pneumonia risk.',
  },
  {
    name: 'LABA + LAMA + ICS (Triple)',
    examples: 'FF/UMEC/VI · BUD/GLY/FOR · BDP/GLY/FOR',
    tag: '1st-Line (E≥300)',
    role: 'Group E (BEC ≥300) / F/U',
    target: 'Flares + BEC ≥100 (Strong ≥300)',
    note: 'Single-inhaler triple reduces all-cause mortality in frequent-exacerbator COPD (ETHOS/IMPACT). Rinse mouth; watch pneumonia risk.',
  },
  {
    name: 'Ensifentrine (Nebulized)',
    examples: 'Dual PDE3 / PDE4 Inhibitor (3 mg BD)',
    tag: 'Add-On (Dyspnea)',
    role: 'Persistent Dyspnea F/U',
    target: 'Symptomatic on LABA+LAMA',
    note: 'Inhaled bronchodilator + anti-inflammatory; improves FEV₁ & dyspnea (ENHANCE trials). Minimal systemic GI side effects vs oral PDE4i.',
  },
  {
    name: 'Dupilumab (Anti-IL-4Rα)',
    examples: '300 mg SC every 2 weeks (BOREAS / NOTUS)',
    tag: 'Biologic [Ev A]',
    role: 'Refractory on Triple',
    target: 'BEC ≥300 + Chronic Bronchitis',
    note: 'Cuts moderate/severe exacerbations ~30–34% & improves FEV₁/QoL in eosinophilic COPD with chronic bronchitis.',
  },
  {
    name: 'Mepolizumab (Anti-IL-5)',
    examples: '100 mg SC every 4 weeks (MATINEE / METREX)',
    tag: 'Biologic [Ev A]',
    role: 'Refractory on Triple',
    target: 'BEC ≥300 (± Chronic Bronchitis)',
    note: 'Reduces moderate/severe exacerbations in eosinophilic COPD on triple therapy, with or without chronic bronchitis.',
  },
  {
    name: 'Roflumilast (Oral PDE4i)',
    examples: '500 mcg PO once daily (Start 250 mcg ×4w)',
    tag: 'Add-On (Oral)',
    role: 'Refractory Flares',
    target: 'FEV₁ <50% + Chronic Bronchitis',
    note: 'Greatest benefit if prior hospitalization. Monitor weight loss (avoid if underweight), diarrhoea, nausea, and mood/psychiatric changes.',
  },
  {
    name: 'Azithromycin (Macrolide)',
    examples: '250 mg PO once daily or 500 mg 3×/wk',
    tag: 'Add-On (Oral)',
    role: 'Refractory Flares',
    target: 'Preferentially Former Smokers',
    note: 'Check baseline ECG (QTc), hearing, and sputum NTM before starting. Monitor macrolide resistance & audiology.',
  },
];

const MMRC_DESC = [
  'Breathless only with strenuous exercise',
  'Short of breath hurrying or walking up slight hill',
  'Walks slower than peers or stops for breath on flat',
  'Stops for breath after ~100m or few min on flat',
  'Too breathless to leave house or dressing',
];

export function GoldCopdPage() {
  // Tool 1A: GOLD 2027 ABE & Initial Rx Classifier
  const [exac, setExac] = useState<'0' | '1mod' | '2mod1sev'>('0');
  const [mmrc, setMmrc] = useState<number>(1);
  const [cat, setCat] = useState<number>(8);
  const [eos, setEos] = useState<'lt100' | '100to299' | 'ge300'>('100to299');
  const [asthma, setAsthma] = useState(false);

  const abeResult = useMemo(() => {
    const highSymp = mmrc >= 2 || cat >= 10;
    let group: 'A' | 'B' | 'E' = 'A';
    if (exac !== '0') group = 'E';
    else if (highSymp) group = 'B';

    let tone: 'emerald' | 'sky' | 'amber' | 'red' = 'emerald';
    let rx = '';
    let note = '';

    if (asthma) {
      tone = 'amber';
      rx = group === 'E' || highSymp
        ? 'ICS-containing Triple (LABA+LAMA+ICS) or GINA MART'
        : 'GINA ICS-Formoterol (Never BD monotherapy)';
      note = `GOLD Group ${group} with coexisting asthma: per GOLD–GINA 2027 shared vision, ALWAYS include ICS (never LABA/LAMA alone without ICS).`;
    } else if (group === 'A') {
      tone = 'emerald';
      rx = 'LAMA (GOLD 2027 1st-Line)';
      note = 'Start a LAMA (+ PRN SABA rescue). SABA/SAMA monotherapy only if LAMA unavailable/unaffordable. Reassess relief & technique.';
    } else if (group === 'B') {
      tone = 'sky';
      rx = 'LABA + LAMA (Single Inhaler) [Ev A]';
      note = 'Start single-inhaler LABA+LAMA + PRN rescue. Refer to Pulmonary Rehab, vaccinate (Flu/PCV20–21/RSV), and screen CV risk.';
    } else {
      tone = 'red';
      if (eos === 'ge300' && exac === '2mod1sev') {
        rx = 'Consider Initial Triple: LABA + LAMA + ICS';
        note = 'Group E with BEC ≥300/µL & ≥2 mod or ≥1 severe flare: single-inhaler Triple cuts flares & mortality. If flares persist on Triple, assess for dupilumab/mepolizumab.';
      } else if (eos === 'ge300') {
        rx = 'LABA + LAMA (or Consider Triple if High-Risk)';
        note = 'GOLD 2026–2027 Group E (1 mod flare) + BEC ≥300/µL: start LABA+LAMA; consider escalating early to Triple if prior pneumonia risk is low.';
      } else {
        rx = 'LABA + LAMA (Single Inhaler) [Ev A]';
        note = eos === 'lt100'
          ? 'BEC <100/µL: AVOID ICS (poor efficacy & ↑pneumonia risk). Escalate to roflumilast/azithromycin only if flares persist.'
          : 'BEC 100–299/µL: start LABA+LAMA; add ICS (single-inhaler Triple) on follow-up if moderate/severe flares continue.';
      }
    }

    const copyText = `GOLD 2027 ABE Classifier: Group ${group} (Exac: ${exac}, mMRC ${mmrc}, CAT ${cat}, BEC ${eos}${asthma ? ', +Asthma' : ''}). Initial Rx: ${rx}. ${note}`;
    return { group, tone, rx, note, copyText };
  }, [exac, mmrc, cat, eos, asthma]);

  // Tool 1B: Rome ECOPD Severity & NIV Triage
  const [rome, setRome] = useState({ vas: false, rr: false, hr: false, spo2: false, crp: false });
  const [acidosis, setAcidosis] = useState(false);
  const [purulent, setPurulent] = useState(false);

  const romeResult = useMemo(() => {
    const count = Object.values(rome).filter(Boolean).length;
    let severity = 'Mild ECOPD';
    let tone: 'emerald' | 'amber' | 'red' = 'emerald';
    let plan = `Outpatient management: Escalate SABA ± SAMA via spacer; continue maintenance inhaler. ${purulent ? 'Consider 5d antibiotics for purulent sputum + ≥1 cardinal symptom. ' : 'Steroids/antibiotics usually not required. '}Reassess in 48–72h & check technique.`;

    if (acidosis) {
      severity = 'Severe ECOPD (Acidosis)';
      tone = 'red';
      plan = 'ADMIT ED/ICU: Start NIV first-line [Ev A] + controlled O₂ (SpO₂ 88–92%, re-check ABG 30–60m) + SABA/SAMA + Prednisone 40 mg × 5d + Antibiotics (mandatory if ventilated) + VTE prophylaxis.';
    } else if (count >= 3) {
      severity = 'Moderate ECOPD';
      tone = 'amber';
      plan = `SABA ± SAMA + Prednisone 40 mg PO once daily × 5d [Ev A]. ${rome.spo2 ? 'Titrate O₂ to SpO₂ 88–92% & obtain ABG/VBG. ' : ''}${purulent ? 'Add 5–7d Antibiotics (Anthonisen+). ' : 'Hold antibiotics unless purulent sputum develops. '}Rule out PE/HF/ACS; escalate maintenance (Group E).`;
    }
    const copyText = `GOLD Rome ECOPD Triage: ${severity} (${count}/5 criteria${acidosis ? ', pH <7.35 / PaCO2 >45' : ''}${purulent ? ', purulent sputum+' : ''}). Plan: ${plan}`;
    return { count, severity, tone, plan, copyText };
  }, [rome, acidosis, purulent]);

  const [drugFilter, setDrugFilter] = useState<'all' | 'inhaler' | 'biologic' | 'addon'>('all');
  const filteredDrugs = useMemo(() => {
    if (drugFilter === 'all') return DRUG_DATA;
    if (drugFilter === 'inhaler') return DRUG_DATA.filter((d) => d.tag.startsWith('1st-Line'));
    if (drugFilter === 'biologic') return DRUG_DATA.filter((d) => d.tag === 'Biologic [Ev A]');
    return DRUG_DATA.filter((d) => d.tag.startsWith('Add-On'));
  }, [drugFilter]);

  return (
    <div className="space-y-5 sm:space-y-8">
      <TopicOverview
        sourceLine="Global Initiative for Chronic Obstructive Lung Disease (GOLD) · 2027 Report (Nov 2026)"
        title="COPD Diagnosis, Management & Prevention — Clinical Reference Guide"
        audienceTag="Adults · ABE + Treatable Traits"
        parameters={[
          { label: 'Diagnostic Rule', value: 'Post-BD <0.70', sublabel: 'FEV₁/FVC Spirometry', tone: 'ink' },
          { label: "Group E Cutoff ('26–27)", value: '≥1 Mod/Sev/yr', sublabel: 'Past 12 months', tone: 'red' },
          { label: "Group A ('27 Δ)", value: 'Start LAMA', sublabel: 'Preferred 1st-line', tone: 'emerald' },
          { label: 'BEC ICS Gate', value: '≥100 / ≥300 µL', sublabel: 'Strong ≥300', tone: 'slate' },
          { label: 'Acute O₂ Target', value: 'SpO₂ 88–92%', sublabel: 'Controlled O₂', tone: 'amber' },
          { label: 'Acute OCS', value: 'Pred 40 mg × 5d', sublabel: 'No taper needed', tone: 'slate' },
        ]}
        bottomLine={[
          {
            tag: '[27 Δ]',
            tone: 'amber',
            content: (
              <>
                <strong>Group A → LAMA First:</strong> GOLD 2027 recommends starting all Group A patients on a <strong>LAMA</strong> (short-acting BD only if LAMA unavailable/unaffordable). Groups B &amp; E start on <strong>LABA+LAMA</strong> [Ev A].
              </>
            ),
          },
          {
            tag: '[26–27]',
            tone: 'red',
            content: (
              <>
                <strong>Zero-Exacerbation Goal:</strong> Even <strong>1 moderate exacerbation/yr</strong> now places patients in <strong>Group E</strong> and triggers escalation to achieve a low disease activity state &amp; cut post-flare cardiovascular events.
              </>
            ),
          },
          {
            tag: '[Ev A]',
            tone: 'emerald',
            content: (
              <>
                <strong>Never LABA+ICS Alone:</strong> Avoid LABA+ICS in COPD without coexisting asthma — if ICS is indicated (BEC ≥100–300 + flares), use <strong>single-inhaler triple (LABA+LAMA+ICS)</strong>; add <strong>dupilumab/mepolizumab</strong> if flares persist w/ BEC ≥300.
              </>
            ),
          },
          {
            tag: '[Ch 2–5]',
            tone: 'sky',
            content: (
              <>
                <strong>CT, Rehab &amp; CV Check:</strong> Consider a <strong>chest CT at least once</strong> (emphysema, bronchiectasis, mucus plugs, CAC, cancer screening), refer to <strong>pulmonary rehab</strong> (esp. post-flare), and screen actively for CV disease.
              </>
            ),
          },
        ]}
      />

      {/* FIG 1 */}
      <SectionCard
        id="diagnosis-abe"
        tag="Fig 1"
        title="Spirometric Grades, Eosinophil Thresholds & ABE Matrix"
        subtitle="(Ch. 1–2 · Fig 2.8)"
        headerRight={
          <span className="text-[10.5px] sm:text-[11px] font-mono text-slate-500">
            Post-BD FEV₁/FVC &lt;0.70 + Exposure/Symptoms
          </span>
        }
      >
        <div className="space-y-5">
          <div className="space-y-4">
            <SpectrumBar
              label="GOLD Grades 1–4"
              sublabel="Post-BD FEV₁ % pred"
              mobileBadge="FEV₁/FVC <0.70"
              mobileBadgeTone="sky"
              segments={[
                { label: 'G4 <30%', widthPct: 25, tone: 'red', borderLeft: 'none' },
                { label: 'G3 30–49%', widthPct: 25, tone: 'orange' },
                { label: 'G2 50–79%', widthPct: 28, tone: 'amber' },
                { label: 'G1 ≥80%', widthPct: 22, tone: 'emerald' },
              ]}
              ticks={[
                { label: 'Very Severe', align: 'left' },
                { label: '30%', leftPct: 25 },
                { label: '50%', leftPct: 50 },
                { label: '80%', leftPct: 78 },
                { label: 'Mild*', align: 'right' },
              ]}
            />
            <SpectrumBar
              label="Blood Eosinophils (BEC)"
              sublabel="cells / µL (Guides ICS)"
              segments={[
                { label: '<100: Avoid ICS', widthPct: 28, tone: 'slate', borderLeft: 'none' },
                { label: '100–299: Consider ICS if flares', widthPct: 36, tone: 'hatch-amber', borderLeft: 'amber' },
                { label: '≥300: Strong ICS / Biologic', widthPct: 36, tone: 'emerald', borderLeft: 'white' },
              ]}
              ticks={[
                { label: '0', align: 'left' },
                { label: '100 /µL', leftPct: 28, bold: true, tone: 'amber' },
                { label: '300 /µL', leftPct: 64, bold: true, tone: 'emerald' },
                { label: '↑Pneumonia risk if <100', align: 'right' },
              ]}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] num">
            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden flex flex-col">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300 flex justify-between">
                <span>GOLD ABE Assessment (2026–2027)</span>
                <span className="font-mono text-red-700 dark:text-red-400">≥1 Flare → E</span>
              </div>
              <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                <div className="p-2.5 rounded-xs bg-red-50/70 dark:bg-red-950/35 border border-red-300 dark:border-red-800">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-xs text-red-800 dark:text-red-300">GROUP E (Exacerbation-Prone)</span>
                    <span className="font-mono text-[10px] font-bold text-red-700 dark:text-red-400">≥1 Mod or Severe / yr</span>
                  </div>
                  <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1">
                    Regardless of mMRC/CAT. Start <strong>LABA+LAMA</strong> (consider <strong>Triple</strong> if BEC ≥300 + ≥2 mod or ≥1 hosp flare).
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-xs bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-300 dark:border-emerald-800">
                    <div className="font-mono font-bold text-xs text-emerald-800 dark:text-emerald-300">GROUP A</div>
                    <div className="font-mono text-[9.5px] text-slate-500">0 flares · mMRC 0–1 &amp; CAT &lt;10</div>
                    <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1"><strong>LAMA</strong> preferred <span className="font-mono text-[9.5px] text-amber-700 dark:text-amber-400">(2027 Δ)</span></div>
                  </div>
                  <div className="p-2.5 rounded-xs bg-sky-50/60 dark:bg-sky-950/25 border border-sky-300 dark:border-sky-800">
                    <div className="font-mono font-bold text-xs text-sky-800 dark:text-sky-300">GROUP B</div>
                    <div className="font-mono text-[9.5px] text-slate-500">0 flares · mMRC ≥2 or CAT ≥10</div>
                    <div className="text-[10.5px] text-slate-700 dark:text-slate-300 mt-1"><strong>LABA + LAMA</strong> [Ev A]</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-[10.5px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
                GOLD 2027 Taxonomy, Case-Finding &amp; CT Criteria
              </div>
              <ul className="p-3 space-y-1.5 text-slate-700 dark:text-slate-300 leading-snug">
                <li>• <strong>Pre-COPD (2027 Δ):</strong> Post-BD FEV₁/FVC ≥0.70 + <strong>risk factor</strong> + symptoms, CT emphysema/wall thickening, or abnormal physiology (PRISm, ↓DLCO). Follow longitudinally.</li>
                <li>• <strong>COPD in Young (&lt;50y):</strong> Screen aggressively &amp; test <strong>α1-antitrypsin (AATD)</strong> in ALL COPD patients at least once.</li>
                <li>• <strong>Pre-BD Screening:</strong> Acceptable as initial screen; confirm obstruction post-BD (routine reversibility NOT required).</li>
                <li>• <strong>Chest CT (2027 Δ):</strong> Consider non-contrast insp/exp CT <strong>at least once</strong> (emphysema, bronchiectasis, mucus plugs, CAC, cancer screen).</li>
              </ul>
            </div>
          </div>
          <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
            <strong>*Note:</strong> GOLD 2027 emphasizes &ldquo;Mild COPD&rdquo; (GOLD 1) describes spirometric airflow obstruction only. CAT is now also termed <strong>CAAT</strong> (Chronic Airways Assessment Test).
          </p>
        </div>
      </SectionCard>

      {/* INTERACTIVE TOOLS */}
      <section id="calculators" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <ToolCard
          tag="Tool 1A"
          title="GOLD 2027 ABE & Initial Rx Classifier"
          subtitle="(Ch. 2–3)"
          onReset={() => {
            setExac('0');
            setMmrc(1);
            setCat(8);
            setEos('100to299');
            setAsthma(false);
          }}
          output={
            <ToolOutputBox
              tone={abeResult.tone}
              eyebrow={`GOLD Group ${abeResult.group}${asthma ? ' + Asthma Features' : ''}`}
              title={abeResult.rx}
              copyText={abeResult.copyText}
            >
              <p>{abeResult.note}</p>
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="1. Moderate / Severe Exacerbations (Past 12 Mo)"
            value={exac}
            onChange={setExac}
            options={[
              { value: '0', label: '0 Flares', sublabel: 'Groups A / B' },
              { value: '1mod', label: '1 Moderate', sublabel: 'Group E (26–27)' },
              { value: '2mod1sev', label: '≥2 Mod / ≥1 Sev', sublabel: 'High-risk E' },
            ]}
          />
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                2. mMRC Dyspnea Grade
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate ml-2">
                {MMRC_DESC[mmrc]}
              </span>
            </div>
            <SegmentedControl
              cols={5}
              value={mmrc}
              onChange={setMmrc}
              options={[0, 1, 2, 3, 4].map((v) => ({ value: v, label: String(v) }))}
            />
          </div>
          <RangeStepper
            label="3. CAT / CAAT Score (0–40)"
            hint="High symptom burden if ≥10"
            value={cat}
            min={0}
            max={40}
            step={1}
            onChange={setCat}
          />
          <div className="grid sm:grid-cols-12 gap-2 items-end">
            <div className="sm:col-span-8">
              <SegmentedControl
                label="4. Blood Eosinophils (/µL)"
                value={eos}
                onChange={setEos}
                options={[
                  { value: 'lt100', label: '<100' },
                  { value: '100to299', label: '100–299' },
                  { value: 'ge300', label: '≥300' },
                ]}
              />
            </div>
            <div className="sm:col-span-4">
              <FlagToggle
                label="+ Coexisting Asthma"
                sublabel="Require ICS"
                active={asthma}
                tone="amber"
                onToggle={() => setAsthma((v) => !v)}
              />
            </div>
          </div>
        </ToolCard>

        <ToolCard
          tag="Tool 1B"
          tagTone="red"
          title="Rome ECOPD Severity & NIV Triage"
          subtitle="(Ch. 4)"
          onReset={() => {
            setRome({ vas: false, rr: false, hr: false, spo2: false, crp: false });
            setAcidosis(false);
            setPurulent(false);
          }}
          output={
            <ToolOutputBox
              tone={romeResult.tone}
              eyebrow={`${romeResult.count}/5 Rome Criteria`}
              title={romeResult.severity}
              copyText={romeResult.copyText}
            >
              <p>{romeResult.plan}</p>
            </ToolOutputBox>
          }
        >
          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden">
            <YesNoRow label={<span><span className="font-mono text-ink-700 dark:text-sky-400 mr-1">1.</span>Dyspnea VAS ≥5 / 10</span>} sublabel="Visual analog scale ≥5 (vs <5 mild)" value={rome.vas} onToggle={() => setRome((p) => ({ ...p, vas: !p.vas }))} />
            <YesNoRow label={<span><span className="font-mono text-ink-700 dark:text-sky-400 mr-1">2.</span>Respiratory Rate ≥24 /min</span>} sublabel="Tachypnea threshold" value={rome.rr} onToggle={() => setRome((p) => ({ ...p, rr: !p.rr }))} />
            <YesNoRow label={<span><span className="font-mono text-ink-700 dark:text-sky-400 mr-1">3.</span>Heart Rate ≥95 /min</span>} sublabel="Resting tachycardia" value={rome.hr} onToggle={() => setRome((p) => ({ ...p, hr: !p.hr }))} />
            <YesNoRow label={<span><span className="font-mono text-ink-700 dark:text-sky-400 mr-1">4.</span>Resting SpO₂ &lt;92% (or &gt;3% drop)</span>} sublabel="On room air or usual O₂ prescription" value={rome.spo2} onToggle={() => setRome((p) => ({ ...p, spo2: !p.spo2 }))} />
            <YesNoRow label={<span><span className="font-mono text-ink-700 dark:text-sky-400 mr-1">5.</span>CRP ≥10 mg/L (if available)</span>} sublabel="Systemic inflammatory marker" value={rome.crp} onToggle={() => setRome((p) => ({ ...p, crp: !p.crp }))} />
          </div>
          <div className="grid sm:grid-cols-2 gap-1.5">
            <FlagToggle label="ABG: PaCO₂ >45 & pH <7.35" sublabel="Acute hypercapnic acidosis" active={acidosis} tone="red" onToggle={() => setAcidosis((v) => !v)} />
            <FlagToggle label="↑Purulent Sputum + ≥1 Sx" sublabel="Anthonisen antibiotic trigger" active={purulent} tone="amber" onToggle={() => setPurulent((v) => !v)} />
          </div>
        </ToolCard>
      </section>

      {/* FIG 2 */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="Initial (ABE) & Follow-Up Pharmacotherapy Algorithm"
        subtitle="(Ch. 3 · Figs 3.8–3.9)"
        rootEyebrow="Review — Assess — Adjust Cycle (All Patients)"
        rootTitle="Verify Inhaler Technique & Adherence · Smoking Cessation · Rescue SABA/SAMA for All · Single Inhaler Preferred"
        urgentCallout={
          <>
            <strong>Coexisting Asthma?</strong> → Treat per GINA (Always include ICS)
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'groupa', label: "Group A ('27)" },
          { id: 'groupbe', label: 'Groups B / E' },
          { id: 'dyspnea', label: 'F/U: Dyspnea' },
          { id: 'exac', label: 'F/U: Exacerbations' },
        ]}
        branches={[
          {
            id: 'groupa',
            stepTag: 'Initial · 2027 Δ',
            title: 'Group A: Start a LAMA',
            subtitle: '0 flares · mMRC 0–1 & CAT <10',
            tone: 'emerald',
            body: (
              <ul className="space-y-1">
                <li>• Improves dyspnea in GOLD 1–2</li>
                <li>• SABA/SAMA only if LAMA unavailable or unaffordable</li>
              </ul>
            ),
            footer: <span>Document response &amp; continue</span>,
          },
          {
            id: 'groupbe',
            stepTag: 'Initial · Ev A',
            title: 'Groups B & E: LABA + LAMA',
            subtitle: 'Single Inhaler Preferred',
            tone: 'sky',
            body: (
              <ul className="space-y-1">
                <li>• Group B: 0 flares + mMRC ≥2 / CAT ≥10</li>
                <li>• Group E: ≥1 mod/sev flare/yr</li>
                <li>• Consider Triple in E if BEC ≥300 + ≥2 mod or ≥1 sev flare</li>
              </ul>
            ),
            footer: <span className="text-red-700 dark:text-red-400 font-semibold">Never LABA+ICS alone in COPD</span>,
          },
          {
            id: 'dyspnea',
            stepTag: 'Follow-Up',
            title: 'Dyspnea: LABA+LAMA → Ensifentrine',
            subtitle: 'Persistent Breathlessness',
            tone: 'amber',
            body: (
              <ul className="space-y-1">
                <li>• Mono BD → escalate to LABA+LAMA</li>
                <li>• Switch device/molecule, escalate Pulmonary Rehab</li>
                <li>• Consider add-on ensifentrine (PDE3/4i); work up HF, PH, anaemia</li>
              </ul>
            ),
            footer: <span>ICS does NOT treat pure dyspnea</span>,
          },
          {
            id: 'exac',
            stepTag: 'Follow-Up',
            title: 'Exacerbations: Triple → Biologics',
            subtitle: 'Goal: 0 Exacerbations / yr',
            tone: 'red',
            body: (
              <ul className="space-y-1">
                <li>• On LABA+LAMA: add ICS if BEC ≥100</li>
                <li>• Still flaring on Triple + BEC ≥300: add <strong>Dupilumab</strong> (CB) or <strong>Mepolizumab</strong></li>
                <li>• BEC &lt;100 / refractory: Roflumilast (FEV₁&lt;50%+CB) or Azithromycin (former smoker)</li>
              </ul>
            ),
            footer: <span>Monitor pneumonia &amp; QTc</span>,
          },
        ]}
        bottomContent={
          <div className="grid md:grid-cols-2 gap-3 text-[11px]">
            <div className="p-3 rounded-xs border border-amber-300 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/25 text-slate-700 dark:text-slate-300">
              <div className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300 mb-1">ICS De-Escalation Rule</div>
              Consider withdrawing ICS (to LABA+LAMA) if <strong>recurrent pneumonia</strong>, lack of response, or inappropriate original indication. Caution if <strong>BEC ≥300/µL</strong> — high risk of rebound exacerbations.
            </div>
            <div className="p-3 rounded-xs border border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/25 text-slate-700 dark:text-slate-300">
              <div className="font-mono text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400 mb-1">Proven Mortality Reduction (Fig 3.22)</div>
              Smoking cessation · Single-inhaler Triple in frequent-exacerbator COPD · Pulmonary Rehab post-hospitalization · LTOT (PaO₂ ≤55 mmHg) · Home NIV (persistent hypercapnia) · LVRS (upper-lobe emphysema).
            </div>
          </div>
        }
      />

      {/* FIG 3: PHARMACOLOGY */}
      <SectionCard
        id="pharmacology"
        tag="Fig 3"
        title="COPD Maintenance Inhalers, Biologics & Add-On Matrix"
        subtitle="(Ch. 3 · Fig 3.11)"
        headerRight={
          <div className="no-print flex flex-wrap gap-1 text-[10.5px]">
            {([
              ['all', 'All (8)'],
              ['inhaler', 'Inhalers'],
              ['biologic', 'Biologics'],
              ['addon', 'Add-Ons'],
            ] as const).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setDrugFilter(k)}
                className={`px-2 py-0.5 rounded-xs border font-medium transition cursor-pointer ${
                  drugFilter === k
                    ? 'bg-ink-900 text-white border-ink-900 dark:bg-sky-600 dark:border-sky-500'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {lbl}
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
                  <EvidencePill
                    label={d.tag}
                    tone={
                      d.tag.startsWith('Biologic')
                        ? 'sky'
                        : d.tag.startsWith('Add-On')
                        ? 'amber'
                        : 'emerald'
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 px-2.5 py-1.5 rounded-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[10.5px] leading-snug">
                <div>
                  <span className="block text-[9.5px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">Role</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{d.role}</span>
                </div>
                <div>
                  <span className="block text-[9.5px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">Target / Biomarker</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300">{d.target}</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                <strong className="text-slate-800 dark:text-slate-200">Note:</strong> {d.note}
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
                <th className="py-2 px-2 font-semibold">Role</th>
                <th className="py-2 px-2 font-semibold">Target / Biomarker</th>
                <th className="py-2 px-3 font-semibold">Clinical Note</th>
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
                    <EvidencePill
                      label={d.tag}
                      tone={
                        d.tag.startsWith('Biologic')
                          ? 'sky'
                          : d.tag.startsWith('Add-On')
                          ? 'amber'
                          : 'emerald'
                      }
                    />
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

      {/* FIG 4A & 4B */}
      <section id="comorbid-oxygen" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard tag="Fig 4A" title="Cardiovascular & Multimorbidity" subtitle="(Ch. 5 · 2027 Δ)">
          <div className="space-y-2 text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
              <strong className="font-mono text-ink-900 dark:text-sky-300 mr-1.5">01</strong>
              <strong>Post-Flare CV Risk Spike:</strong> Any ECOPD sharply elevates MI, stroke, HF, AF &amp; death risk for 30–90+ days. Screen w/ troponin, BNP &amp; ECG when acute dyspnea presents.
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
              <strong className="font-mono text-ink-900 dark:text-sky-300 mr-1.5">02</strong>
              <strong>Active CV Screening (2027 Δ):</strong> Measure BP every visit, report CAC on chest CT, and treat HF/IHD per guidelines — <strong>cardioselective β₁-blockers are SAFE</strong> and indicated in HF/MI.
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
              <strong className="font-mono text-ink-900 dark:text-sky-300 mr-1.5">03</strong>
              <strong>Pulmonary Hypertension (PH-COPD):</strong> Suspect if dyspnea/hypoxemia disproportionate to FEV₁ or ↓DLCO. Refer severe PH-COPD to PH center; do NOT use PAH vasodilators routinely.
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
              <strong className="font-mono text-ink-900 dark:text-sky-300 mr-1.5">04</strong>
              <strong>Other Key Clusters (4Ms):</strong> Annual LDCT lung cancer screen, osteoporosis, anxiety/depression, GERD, bronchiectasis, OSA (overlap → CPAP).
            </div>
          </div>
        </SectionCard>

        <SectionCard tag="Fig 4B" title="LTOT, Home NIV & Interventions" subtitle="(Ch. 3)">
          {/* Mobile flattened cards */}
          <div className="md:hidden print:hidden space-y-2 text-[11px] leading-snug num">
            {[
              {
                modality: 'LTOT ≥15 h/day [A]',
                indication: 'Resting PaO₂ ≤55 (SpO₂ ≤88%) ×2 over 3 wks, OR 56–59 + PH/oedema/Hct >55%',
                target: 'SpO₂ ≥90%. Re-check 60–90d.',
              },
              {
                modality: 'Home NIV',
                indication: 'Persistent daytime PaCO₂ ≥52–53 mmHg 2–4 wks post-flare (or COPD+OSA)',
                target: 'Cuts readmission & mortality [B].',
              },
              {
                modality: 'BLVR / Valves',
                indication: 'Severe emphysema, hyperinflation (RV >175%), intact fissure',
                target: 'Improves FEV₁/6MWD/QoL [A]. Watch PTX.',
              },
              {
                modality: 'LVRS / Tx',
                indication: 'LVRS: upper-lobe + low exercise. Tx: BODE 7–10, FEV₁ <20%, PH',
                target: 'LVRS ↑survival; refer Tx if BODE ≥5–6.',
              },
            ].map((row) => (
              <div key={row.modality} className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 space-y-1">
                <div className="font-bold text-ink-900 dark:text-white">{row.modality}</div>
                <div className="text-slate-700 dark:text-slate-300">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1.5">Indication:</span>
                  {row.indication}
                </div>
                <div className="text-slate-700 dark:text-slate-300">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1.5">Target:</span>
                  {row.target}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop & print table */}
          <div className="hidden md:block print:block overflow-x-auto">
            <table className="w-full text-[11px] text-left border-collapse num">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-2 px-2.5 font-semibold">Modality</th>
                  <th className="py-2 px-2 font-semibold">Strict Indication</th>
                  <th className="py-2 px-2.5 font-semibold">Target / Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr>
                  <td className="py-2 px-2.5 font-semibold">LTOT ≥15 h/day [A]</td>
                  <td className="py-2 px-2 text-slate-700 dark:text-slate-300">Resting PaO₂ ≤55 (SpO₂ ≤88%) ×2 over 3 wks, OR 56–59 + PH/oedema/Hct &gt;55%</td>
                  <td className="py-2 px-2.5 text-slate-700 dark:text-slate-300">SpO₂ ≥90%. Re-check 60–90d.</td>
                </tr>
                <tr>
                  <td className="py-2 px-2.5 font-semibold">Home NIV</td>
                  <td className="py-2 px-2 text-slate-700 dark:text-slate-300">Persistent daytime PaCO₂ ≥52–53 mmHg 2–4 wks post-flare (or COPD+OSA)</td>
                  <td className="py-2 px-2.5 text-slate-700 dark:text-slate-300">Cuts readmission &amp; mortality [B].</td>
                </tr>
                <tr>
                  <td className="py-2 px-2.5 font-semibold">BLVR / Valves</td>
                  <td className="py-2 px-2 text-slate-700 dark:text-slate-300">Severe emphysema, hyperinflation (RV &gt;175%), intact fissure</td>
                  <td className="py-2 px-2.5 text-slate-700 dark:text-slate-300">Improves FEV₁/6MWD/QoL [A]. Watch PTX.</td>
                </tr>
                <tr>
                  <td className="py-2 px-2.5 font-semibold">LVRS / Tx</td>
                  <td className="py-2 px-2 text-slate-700 dark:text-slate-300">LVRS: upper-lobe + low exercise. Tx: BODE 7–10, FEV₁ &lt;20%, PH</td>
                  <td className="py-2 px-2.5 text-slate-700 dark:text-slate-300">LVRS ↑survival; refer Tx if BODE ≥5–6.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-2.5 text-[10.5px] font-mono text-slate-500 dark:text-slate-400">
            <strong>Air Travel:</strong> Maintain PaO₂ ≥50 mmHg (SpO₂ ≥85%); LTOT users increase flow by 1–2 L/min in flight.
          </p>
        </SectionCard>
      </section>

      {/* FIG 5: ROME ECOPD */}
      <SectionCard
        id="exacerbations"
        tag="Fig 5"
        title="Acute COPD Exacerbation (ECOPD) Pathway — Rome Criteria"
        subtitle="(Ch. 4)"
        headerRight={
          <span className="text-[10.5px] font-mono text-slate-500">Rule Out Mimics: PE · HF · Pneumonia · ACS · PTX</span>
        }
      >
        <SeverityTierCards
          tiers={[
            {
              id: 'mild',
              badge: 'Outpatient',
              title: 'Mild ECOPD',
              tone: 'emerald',
              criteria: 'VAS <5, RR <24, HR <95, SpO₂ ≥92% (drop ≤3%), CRP <10 mg/L.',
              items: [
                <>Escalate SABA ± SAMA via pMDI + spacer (preferred over neb if able).</>,
                <>Continue usual LABA/LAMA/ICS maintenance.</>,
                <>Steroids / Abx often NOT needed unless worsening or purulent sputum.</>,
              ],
              footer: <span>Reassess within 48–72h</span>,
            },
            {
              id: 'mod',
              badge: '≥3 of 5 Rome',
              title: 'Moderate ECOPD',
              tone: 'amber',
              criteria: '≥3 of: VAS ≥5, RR ≥24, HR ≥95, SpO₂ <92% (>3% drop), CRP ≥10. No acidosis.',
              items: [
                <><strong>Controlled O₂:</strong> Titrate to SpO₂ <strong>88–92%</strong>; check ABG/VBG if hypoxemic.</>,
                <>SABA ± SAMA q1–4h + <strong>Prednisone 40 mg PO once daily × 5d [Ev A]</strong> (no taper).</>,
                <><strong>Antibiotics (5–7d):</strong> Only if ↑purulent sputum + ≥1 cardinal symptom.</>,
              ],
              footer: <span>Counts toward Group E escalation!</span>,
            },
            {
              id: 'sev',
              badge: 'ED / Ward / ICU',
              title: 'Severe ECOPD',
              tone: 'red',
              criteria: 'Moderate criteria + Hypercapnia (PaCO₂ >45) & Respiratory Acidosis (pH <7.35).',
              items: [
                <><strong>NIV First-Line [Ev A]:</strong> Cuts intubation &amp; mortality (HFNT alt if non-acidotic).</>,
                <>Controlled O₂ 88–92% + SABA/SAMA + Pred 40 mg × 5d + Antibiotics (mandatory if ventilated).</>,
                <>VTE prophylaxis + troponin/BNP/CXR. Avoid methylxanthines!</>,
              ],
              footer: <span>Repeat ABG 30–60 min after O₂/NIV</span>,
            },
          ]}
          bundleTitle="GOLD 2027 Mandatory Post-Exacerbation & Discharge Care Bundle"
          bundleItems={[
            <><strong>Escalate Maintenance:</strong> Upgrade to LABA+LAMA or Triple (if BEC ≥100–300) before discharge; verify technique.</>,
            <><strong>Pulmonary Rehab (2027 Δ):</strong> Refer within 3–4 wks post-stabilization — halves readmission risk (<strong>OR 0.48</strong>).</>,
            <><strong>Early Follow-Up:</strong> Review in 1–4 wks (&amp; 12–16 wks); reassess O₂/NIV need at 60–90d.</>,
            <><strong>CV Surveillance:</strong> Heightened MI/HF/stroke risk for 90d post-flare — optimize BP, statin/HF meds.</>,
          ]}
        />
      </SectionCard>

      {/* TBL 1: PREVENTION & VACCINES */}
      <SectionCard id="prevention-rehab" tag="Tbl 1" title="Prevention, 2026–2027 Vaccines & Non-Pharmacological Care" subtitle="(Ch. 3)">
        <div className="space-y-4">
          {/* Mobile flattened cards */}
          <div className="md:hidden print:hidden space-y-2 text-[11px] leading-snug num">
            {[
              {
                title: 'Smoking Cessation [A]',
                badges: ['Grp A', 'B / E', 'Post-ECOPD'],
                highlight: false,
                text: <>5A&apos;s counseling + varenicline, NRT, or bupropion at every visit. Avoid e-cigarettes as cessation aid.</>,
              },
              {
                title: 'Vaccinations (2026–2027)',
                badges: ['Grp A', 'B / E', 'Post-ECOPD'],
                highlight: true,
                text: <>Flu (annual), <strong>PCV20/PCV21</strong> (≥19y w/ COPD), <strong>RSV</strong> (≥75y &amp; 50–74y w/ COPD), COVID-19, Tdap, Zoster (≥50y).</>,
              },
              {
                title: 'Pulmonary Rehab [A]',
                badges: ['A: Activity', 'B / E', 'Post-ECOPD ≤3–4 wks'],
                highlight: false,
                text: <>6–8 wks supervised exercise + self-management (center or virtual/hybrid). Cuts readmissions (OR 0.48).</>,
              },
              {
                title: 'Inhaler Demo & Action Plan',
                badges: ['Grp A', 'B / E', 'Post-ECOPD'],
                highlight: false,
                text: <>Physically observe device use; match DPI vs SMI/pMDI+spacer to inspiratory flow; give written Action Plan.</>,
              },
              {
                title: 'Nutrition & Palliative Care',
                badges: ['B / E: BMI', 'Post-ECOPD: Advanced'],
                highlight: false,
                text: <>Supplements if malnourished; early advance care planning &amp; low-dose opioids for refractory dyspnea.</>,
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
                  <th className="py-2 px-2 text-center font-semibold">Grp A</th>
                  <th className="py-2 px-2 text-center font-semibold">B / E</th>
                  <th className="py-2 px-2 text-center font-semibold">Post-ECOPD</th>
                  <th className="py-2 px-3 font-semibold">Actionable GOLD 2027 Standard</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr>
                  <td className="py-2 px-3 font-semibold">Smoking Cessation [A]</td>
                  <td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td>
                  <td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td>
                  <td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">5A&apos;s counseling + varenicline, NRT, or bupropion at every visit. Avoid e-cigarettes as cessation aid.</td>
                </tr>
                <tr className="bg-amber-50/40 dark:bg-amber-950/15">
                  <td className="py-2 px-3 font-semibold">Vaccinations (2026–2027)</td>
                  <td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td>
                  <td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td>
                  <td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">Flu (annual), <strong>PCV20/PCV21</strong> (≥19y w/ COPD), <strong>RSV</strong> (≥75y &amp; 50–74y w/ COPD), COVID-19, Tdap, Zoster (≥50y).</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold">Pulmonary Rehab [A]</td>
                  <td className="py-2 px-2 text-center font-mono text-[10px] text-slate-500">Activity</td>
                  <td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td>
                  <td className="py-2 px-2 text-center font-mono text-[10px] font-bold text-amber-800 dark:text-amber-300">≤3–4 wks</td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">6–8 wks supervised exercise + self-management (center or virtual/hybrid). Cuts readmissions (OR 0.48).</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold">Inhaler Demo &amp; Action Plan</td>
                  <td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td>
                  <td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td>
                  <td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">Physically observe device use; match DPI vs SMI/pMDI+spacer to inspiratory flow; give written Action Plan.</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold">Nutrition &amp; Palliative Care</td>
                  <td className="py-2 px-2 text-center text-slate-400">—</td>
                  <td className="py-2 px-2 text-center font-mono text-[10px] text-slate-500">BMI</td>
                  <td className="py-2 px-2 text-center font-mono text-[10px] text-slate-500">Advanced</td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">Supplements if malnourished; early advance care planning &amp; low-dose opioids for refractory dyspnea.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <CollapsiblePearls
            items={[
              {
                title: 'GOLD & GINA Shared Vision (2027 Δ): Managing COPD + Asthma Features',
                badge: '2027 Δ',
                tone: 'amber',
                content:
                  'When concomitant asthma is present (or strongly suspected), pharmacological management must primarily follow GINA asthma guidelines — ALWAYS include an ICS (never LABA and/or LAMA monotherapy without ICS). If persistent airflow limitation and frequent exacerbations coexist, single-inhaler LABA+LAMA+ICS addresses both traits.',
              },
              {
                title: 'α1-Antitrypsin Deficiency (AATD) Screening',
                badge: 'Ch. 2',
                tone: 'sky',
                content:
                  'WHO & GOLD recommend screening ALL COPD patients once (especially age <50y, basilar panlobular emphysema, or family history of liver/lung disease).',
              },
            ]}
          />
        </div>
      </SectionCard>

      <ReferralTriage
        tag="Tbl 2"
        title="Emergency, ICU & Specialist Referral Triage Matrix"
        subtitle="(Ch. 3–5)"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Hospital / ICU / NIV',
            tone: 'red',
            items: [
              <><strong>Severe Dyspnea / Failing Rx:</strong> Resting dyspnea, high RR, accessory muscles, new cyanosis/oedema</>,
              <><strong>NIV Indications:</strong> Acute respiratory acidosis (pH ≤7.35 &amp; PaCO₂ ≥45), severe fatigue, persistent hypoxemia</>,
              <><strong>ICU / IMV:</strong> NIV failure, coma, hemodynamic instability, cardiac/respiratory arrest, or aspiration</>,
              <><strong>High-Risk Comorbidities:</strong> Suspected ACS, acute HF, PE, severe pneumonia, poor home support</>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'Pulmonology / Specialty',
            tone: 'amber',
            items: [
              <><strong>Refractory Exacerbations:</strong> Ongoing flares on Triple Therapy (dupilumab / mepolizumab, roflumilast, azithromycin)</>,
              <><strong>Interventional / Transplant:</strong> Severe hyperinflation for BLVR/LVRS; BODE ≥5–6 / FEV₁ &lt;25% for transplant</>,
              <><strong>Complex Physiology:</strong> Chronic hypercapnia (Home NIV), severe PH-COPD, or confirmed AATD</>,
              <><strong>Diagnostic Uncertainty:</strong> COPD &lt;50y, disproportionate symptoms, bronchiectasis, ILD, CT nodule</>,
            ],
          },
          {
            priorityLabel: 'Routine / MDT',
            title: 'Integrated COPD Care',
            tone: 'slate',
            items: [
              <>Coordinate primary care, pulmonary rehab physiotherapists, smoking cessation services, pharmacists (inhaler technique), nutritionists, and cardiology for multimorbid CV risk reduction.</>,
            ],
          },
        ]}
        sourceNote={
          <>
            <strong>Source:</strong> Global Initiative for Chronic Obstructive Lung Disease (GOLD). 2027 Report (Nov 2026), goldcopd.org.
          </>
        }
      />
    </div>
  );
}
