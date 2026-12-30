import {
  AlgorithmFlowchart,
  CollapsiblePearls,
  EvidencePill,
  ReferralTriage,
  SectionCard,
  SpectrumBar,
  TopicOverview,
} from '../components/clinical';

function daysToPct(d: number): number {
  if (d <= 1) return d * 12;
  if (d <= 3) return 12 + ((d - 1) / 2) * 20;
  if (d <= 7) return 32 + ((d - 3) / 4) * 22;
  if (d <= 21) return 54 + ((d - 7) / 14) * 24;
  return Math.min(100, 78 + ((d - 21) / 54) * 22);
}

const KINETICS_DATA = [
  {
    name: 'Calcitriol (1,25(OH)₂D)',
    tag: '1st-Line Active',
    dose: '0.25–2 mcg once daily–BD',
    onsetMin: 1,
    onsetMax: 2,
    onsetTxt: '1–2 d',
    offsetMin: 2,
    offsetMax: 3,
    offsetTxt: '2–3 d',
    pearl: 'Active hormone; shortest toxicity washout (2–3 d). Usually divided BD; ~2× potency of alfacalcidol.',
  },
  {
    name: 'Alfacalcidol (1α(OH)D₃)',
    tag: '1st-Line Active',
    dose: '0.5–4 mcg once daily',
    onsetMin: 1,
    onsetMax: 2,
    onsetTxt: '1–2 d',
    offsetMin: 5,
    offsetMax: 7,
    offsetTxt: '5–7 d',
    pearl: 'Rapid hepatic 25-hydroxylation to calcitriol. Convenient once-daily dosing; moderate washout.',
  },
  {
    name: 'Dihydrotachysterol',
    tag: 'Alt Active',
    dose: '0.3–1 mg once daily',
    onsetMin: 4,
    onsetMax: 7,
    onsetTxt: '4–7 d',
    offsetMin: 7,
    offsetMax: 21,
    offsetTxt: '7–21 d',
    pearl: 'Hepatic activation; slower onset & longer offset than calcitriol/alfacalcidol. Less commonly used.',
  },
  {
    name: 'Cholecalciferol (Vit D₃)*',
    tag: 'Supraphys / Replete',
    dose: '25k–200k IU/d (fallback) · 800–2000 IU/d (replete)',
    onsetMin: 10,
    onsetMax: 14,
    onsetTxt: '10–14 d',
    offsetMin: 14,
    offsetMax: 75,
    offsetTxt: '14–75 d',
    pearl: 'R.3.3.2: Supraphysiological fallback ONLY if active analogues unavailable (prolonged hypercalcaemia risk!). R.3.9: 800–2000 IU/d routinely to keep 25(OH)D ≥75 nM.',
  },
  {
    name: 'Palopegteriparatide',
    tag: 'PTH Replacement',
    dose: 'SC once daily (start 18 mcg/d; titrate 6–60 mcg)',
    onsetMin: 1,
    onsetMax: 2,
    onsetTxt: 'Hrs–1 d',
    offsetMin: 2,
    offsetMax: 4,
    offsetTxt: '~60h t½',
    pearl: 'Sustained-release PTH(1–34) prodrug (EMA/FDA approved). Restores physiological Ca/PO₄/uCa; wean active vit D & Ca supplements (R.3.5.1).',
  },
  {
    name: 'Oral Calcium Salts',
    tag: 'Adjunct / Binder',
    dose: 'Split if >500 mg/d elem. Ca',
    onsetMin: 0.2,
    onsetMax: 0.5,
    onsetTxt: '<1 d',
    offsetMin: 0.5,
    offsetMax: 1,
    offsetTxt: '<1 d',
    pearl: 'Carbonate (40% elem., take w/ meals; also binds PO₄) vs Citrate (21% elem., preferred w/ PPIs, achlorhydria, or kidney stones). Aim 800–1000 mg/d dietary Ca first.',
  },
];

export function EseHypoptPage() {
  return (
    <div className="space-y-5 sm:space-y-8">
      <TopicOverview
        sourceLine="European Society of Endocrinology (ESE) · Eur J Endocrinol Nov 2025 (193:G83–G112)"
        title="Chronic Hypoparathyroidism in Adults — Management Guide"
        audienceTag="Bollerslev et al. · lvaf222"
        parameters={[
          { label: 'Adj. Ca²⁺ Target', value: 'Low-N / <LLN', sublabel: '~2.0–2.2 mmol/L', tone: 'emerald' },
          { label: '24h Urine Ca', value: '<7.5M / <6.25F', sublabel: 'mmol/24h (≤0.1/kg)', tone: 'sky' },
          { label: 'PO₄ & Mg²⁺', value: 'In Ref Range', sublabel: '[⊕○○○]', tone: 'slate' },
          { label: '25(OH)D Target', value: '≥75 nmol/L', sublabel: 'Target ≥75', tone: 'amber' },
          { label: 'Dietary Ca / Vit D', value: '800–1000 mg', sublabel: '800–2000 IU D₃', tone: 'ink' },
          { label: 'Post-Op Chronic', value: '>12 months', sublabel: '2025 definition', tone: 'slate' },
        ]}
        bottomLine={[
          {
            tag: '[R.3.3]',
            tone: 'emerald',
            content: (
              <>
                <strong>1st-Line Conventional:</strong> Active vitamin D analogue (<strong>alfacalcidol or calcitriol</strong>) + adequate dietary Ca (800–1000 mg/d) ± divided Ca supplements + native Vit D 800–2000 IU/d.
              </>
            ),
          },
          {
            tag: '[R.3.5]',
            tone: 'sky',
            content: (
              <>
                <strong>PTH Replacement (2025 Upgrade, ⊕⊕○○):</strong> Recommended when signs/symptoms, fluctuations, ↓QoL, eGFR &lt;60, hypercalciuria, or hyperPO₄ persist despite optimised conventional Rx (e.g., <strong>palopegteriparatide</strong>).
              </>
            ),
          },
          {
            tag: '[Q I / R.4.1]',
            tone: 'amber',
            content: (
              <>
                <strong>Recovery Window:</strong> Postsurgical chronic HypoPT is now <strong>&gt;12 months</strong>; late recovery still occurs — measure serum PTH annually to check endogenous function.
              </>
            ),
          },
          {
            tag: '[R.5.2]',
            tone: 'red',
            content: (
              <>
                <strong>Pregnancy &amp; Lactation:</strong> Prefer <strong>ionised Ca²⁺ (iCa²⁺)</strong> monitoring every 2–3 weeks in pregnancy and every 1–2 weeks during lactation (mammary PTHrP surge → hypercalcaemia risk!). Stop thiazides.
              </>
            ),
          },
        ]}
      />

      {/* FIG 1: CALCIUM & BIOCHEMICAL TARGETS */}
      <SectionCard
        id="calcium-spectrum"
        tag="Fig 1"
        title="Biochemical Therapeutic Windows & Targets"
        subtitle="(R.2.1–R.2.2 · R.3.6)"
      >
        <div className="space-y-4">
          <SpectrumBar
            label="Albumin-Adjusted Ca²⁺"
            sublabel="mmol/L"
            mobileBadge="Target ~2.0–2.2"
            mobileBadgeTone="emerald"
            segments={[
              { label: '<1.80 Severe ↓', widthPct: 22, tone: 'red', borderLeft: 'none' },
              { label: '1.8–2.0', widthPct: 16, tone: 'hatch-amber', borderLeft: 'amber' },
              { label: '2.0–2.2 Target', widthPct: 24, tone: 'emerald', borderLeft: 'white' },
              { label: '2.2–2.6 High-N (↑uCa)', widthPct: 22, tone: 'hatch-amber', borderLeft: 'amber' },
              { label: '>2.6 ↑Ca', widthPct: 16, tone: 'red', borderLeft: 'white' },
            ]}
            ticks={[
              { label: '1.8', leftPct: 22, bold: true, tone: 'red' },
              { label: '2.0', leftPct: 38, bold: true, tone: 'emerald' },
              { label: '2.2', leftPct: 62, bold: true, tone: 'emerald' },
              { label: '2.6', leftPct: 84, bold: true, tone: 'red' },
            ]}
          />
          <SpectrumBar
            label="Ionised Ca²⁺ (iCa²⁺)"
            sublabel="mmol/L (Preferred in Preg.)"
            segments={[
              { label: '<0.95 Urgent', widthPct: 24, tone: 'red', borderLeft: 'none' },
              { label: '0.95–1.05', widthPct: 18, tone: 'hatch-amber', borderLeft: 'amber' },
              { label: '1.05–1.15 Goal', widthPct: 26, tone: 'emerald', borderLeft: 'white' },
              { label: '>1.15–1.30 Watch uCa', widthPct: 32, tone: 'hatch-amber', borderLeft: 'amber' },
            ]}
            ticks={[
              { label: '0.95', leftPct: 24, bold: true, tone: 'red' },
              { label: '1.05', leftPct: 42, bold: true, tone: 'emerald' },
              { label: '1.15', leftPct: 68, bold: true, tone: 'emerald' },
              { label: 'Use iCa²⁺ if ↓albumin', align: 'right' },
            ]}
          />
          <SpectrumBar
            label="24-Hour Urinary Calcium"
            sublabel="mmol/24h (Target <ULN)"
            segments={[
              { label: 'Safe Zone (<6.25F / <7.5M)', widthPct: 58, tone: 'emerald', borderLeft: 'none' },
              { label: 'Hypercalciuria (Stone / CKD Risk)', widthPct: 42, tone: 'red', borderLeft: 'white' },
            ]}
            ticks={[
              { label: '0', align: 'left' },
              { label: '6.25F / 7.5M (≤0.1/kg)', leftPct: 58, bold: true, tone: 'red' },
              { label: 'Pair w/ 24h Na⁺ & Cr', align: 'right' },
            ]}
          />
        </div>
      </SectionCard>

      {/* FIG 2: ALGORITHM */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="Chronic Hypoparathyroidism Treatment Algorithm"
        subtitle="(R.1–R.3)"
        rootEyebrow="Foundation — Confirmed Chronic HypoPT (R.1.1, R.2.1–2.2)"
        rootTitle="Low Ca²⁺ + Low/Normal PTH (>12 mo post-op, or nonsurgical + Genetic Screen) · Exclude ↓Mg²⁺ · Patient Education Card"
        urgentCallout={
          <>
            <strong>Tetany / Seizures / ↑QTc / Ca &lt;1.8?</strong> → IV Ca Gluconate + ECG
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'firstline', label: '1st-Line' },
          { id: 'uca', label: '↑Urine Ca' },
          { id: 'pomg', label: '↑PO₄ / ↓Mg' },
          { id: 'pth', label: 'PTH Rx' },
        ]}
        branches={[
          {
            id: 'firstline',
            stepTag: 'R.3.3',
            title: '1. Conventional 1st-Line',
            subtitle: 'Active Vit D + Dietary Ca',
            tone: 'emerald',
            body: (
              <ul className="space-y-1">
                <li>• Alfacalcidol (0.5–4 mcg once daily) or Calcitriol (0.25–2 mcg once daily–BD)</li>
                <li>• Diet Ca 800–1000 mg/d + split Ca supp if &gt;500 mg</li>
                <li>• Native Vit D 800–2000 IU/d</li>
              </ul>
            ),
            footer: <span>Check labs every 1–2 weeks post Δ</span>,
          },
          {
            id: 'uca',
            stepTag: 'R.3.6',
            title: '2. Hypercalciuria',
            subtitle: 'Reduce Filtered Ca Load',
            tone: 'amber',
            body: (
              <ul className="space-y-1">
                <li>• ↓ Ca supp &amp;/or active Vit D (aim low-normal serum Ca)</li>
                <li>• Low salt: <strong>&lt;6 g NaCl (&lt;2.4 g Na/d)</strong></li>
                <li>• Add Thiazide diuretic (watch K⁺/Mg²⁺/BP)</li>
              </ul>
            ),
            footer: <span>Persistent → PTH Replacement</span>,
          },
          {
            id: 'pomg',
            stepTag: 'R.3.7–8',
            title: '3. ↑PO₄ & ↓Mg²⁺',
            subtitle: 'Diet, Binders & Repletion',
            tone: 'sky',
            body: (
              <ul className="space-y-1">
                <li>• ↑PO₄: Low-PO₄ diet (cut colas/processed food); give Ca with meals as binder; adjust active Vit D</li>
                <li>• ↓Mg²⁺: Oral Mg salts; review PPIs &amp; diuretics</li>
              </ul>
            ),
            footer: <span>Refractory ↑PO₄ → PTH Rx</span>,
          },
          {
            id: 'pth',
            stepTag: 'R.3.5 · ⊕⊕○○',
            title: '4. PTH Replacement',
            subtitle: 'Palopegteriparatide',
            tone: 'ink',
            body: (
              <ul className="space-y-1">
                <li>• If optimised conventional Rx fails: Ca swings/symptoms, ↓QoL, eGFR &lt;60, hypercalciuria, ↑PO₄</li>
                <li>• Wean active Vit D &amp; Ca supplements as titrated</li>
              </ul>
            ),
            footer: <span>Reassess response at 6–12 mo</span>,
          },
        ]}
      />

      {/* FIG 3: KINETICS BAR CHART */}
      <SectionCard
        id="vitd-kinetics"
        tag="Fig 3"
        title="Vitamin D Analogues, PTH & Calcium Kinetics"
        subtitle="(Onset vs Offset / Washout — Piecewise Scale)"
        headerRight={
          <div className="flex items-center gap-3 text-[10px] font-mono">
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-sky-600" />Onset</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-amber-500" />Offset / Washout</span>
          </div>
        }
      >
        <div className="space-y-3 num">
          {/* Scale Axis */}
          <div className="hidden sm:grid grid-cols-12 gap-3 text-[9.5px] font-mono text-slate-400">
            <div className="col-span-4" />
            <div className="col-span-8 relative h-3.5 border-b border-slate-200 dark:border-slate-700">
              <span className="absolute left-0">0</span>
              <span className="absolute -translate-x-1/2" style={{ left: '12%' }}>1d</span>
              <span className="absolute -translate-x-1/2" style={{ left: '32%' }}>3d</span>
              <span className="absolute -translate-x-1/2" style={{ left: '54%' }}>7d</span>
              <span className="absolute -translate-x-1/2" style={{ left: '78%' }}>21d</span>
              <span className="absolute right-0">75d+</span>
            </div>
          </div>

          {KINETICS_DATA.map((k) => {
            const onL = daysToPct(k.onsetMin);
            const onW = Math.max(4, daysToPct(k.onsetMax) - onL);
            const offL = daysToPct(k.offsetMin);
            const offW = Math.max(4, daysToPct(k.offsetMax) - offL);
            return (
              <div key={k.name} className="grid sm:grid-cols-12 gap-2 items-start sm:items-center pb-3 border-b border-slate-100 dark:border-slate-800 last:border-b-0 last:pb-0">
                <div className="sm:col-span-4">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-xs text-ink-900 dark:text-white">{k.name}</span>
                    <EvidencePill
                      label={k.tag}
                      tone={
                        k.tag.includes('1st-Line')
                          ? 'emerald'
                          : k.tag.includes('PTH')
                          ? 'sky'
                          : k.tag.includes('Supraphys')
                          ? 'red'
                          : 'slate'
                      }
                    />
                  </div>
                  <div className="font-mono text-[10px] text-slate-600 dark:text-slate-300 mt-0.5">{k.dose}</div>
                  <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">{k.pearl}</p>
                </div>
                <div className="sm:col-span-8 space-y-1.5">
                  <div className="relative h-4 bg-slate-100 dark:bg-slate-800/80 rounded-xs overflow-hidden border border-slate-200 dark:border-slate-700">
                    <div
                      className="absolute top-0 bottom-0 bg-sky-600/90 rounded-xs"
                      style={{ left: `${onL}%`, width: `${onW}%` }}
                      title={`Onset: ${k.onsetTxt}`}
                    />
                    <span className="relative z-10 px-1.5 text-[9.5px] font-mono font-bold text-slate-800 dark:text-slate-100 mix-blend-normal leading-4 float-right">
                      Onset: {k.onsetTxt}
                    </span>
                  </div>
                  <div className="relative h-4 bg-slate-100 dark:bg-slate-800/80 rounded-xs overflow-hidden border border-slate-200 dark:border-slate-700">
                    <div
                      className={`absolute top-0 bottom-0 rounded-xs ${
                        k.offsetMax >= 30 ? 'bg-red-600/90' : 'bg-amber-500/90'
                      }`}
                      style={{ left: `${offL}%`, width: `${offW}%` }}
                      title={`Offset: ${k.offsetTxt}`}
                    />
                    <span className="relative z-10 px-1.5 text-[9.5px] font-mono font-bold text-slate-800 dark:text-slate-100 leading-4 float-right">
                      Offset: {k.offsetTxt}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>

      {/* FIG 4A & 4B: PTH CANDIDACY & PITFALLS */}
      <section id="pth-candidacy" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard tag="Fig 4A" title="PTH Replacement Candidacy Criteria" subtitle="(R.3.5.2 · Any 1)">
          <div className="space-y-2 text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
            {[
              ['01', 'Unstable Serum / Symptoms:', 'Frequent fluctuations in serum Ca²⁺ or recurrent symptomatic hypocalcaemia.'],
              ['02', 'Impaired Quality of Life:', 'Persistent fatigue, neurocognitive ("brain fog"), or mood burden attributable to chronic HypoPT.'],
              ['03', 'Reduced Renal Function:', 'eGFR < 60 mL/min/1.73m² (chronic kidney disease / nephrolithiasis risk).'],
              ['04', 'Hypercalciuria:', '>7.5 mmol/24h men, >6.25 mmol/24h women, or >0.1 mmol/kg/24h.'],
              ['05', 'Hyperphosphataemia:', 'Serum phosphate persistently above reference range despite dietary & binder adjustments.'],
            ].map(([n, t, d]) => (
              <div key={n} className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
                <strong className="font-mono text-ink-900 dark:text-sky-300 mr-1.5">{n}</strong>
                <strong>{t}</strong> {d}
              </div>
            ))}
            <p className="text-[10.5px] font-mono text-slate-500 pt-1">
              Titrate to sustain target Ca without concurrent active vit D/Ca. Reassess at 6–12 mo. Not for pseudohypoparathyroidism.
            </p>
          </div>
        </SectionCard>

        <SectionCard tag="Fig 4B" title="Complications & Drug Pitfalls" subtitle="(R.3.6–3.8)">
          <div className="space-y-2.5 text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
            <div className="p-3 rounded-xs border border-amber-300 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/25">
              <div className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300 mb-1">
                Hypercalciuria Step-Ladder (R.3.6)
              </div>
              <ol className="space-y-1 list-decimal list-inside">
                <li>Lower Ca supplements &amp;/or active vitamin D to avoid upper-normal serum Ca.</li>
                <li>Restrict dietary sodium (<strong>&lt;6 g NaCl / &lt;2.4 g Na/day</strong>).</li>
                <li>Add a thiazide diuretic (e.g., HCTZ 25–50 mg or chlorthalidone; monitor K⁺, Mg²⁺, Na⁺, BP).</li>
                <li>Escalate to PTH replacement if refractory.</li>
              </ol>
            </div>
            <div className="p-3 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
              <div className="font-mono text-[10px] font-bold uppercase text-ink-900 dark:text-sky-300 mb-1">
                Calcium Salt Choice &amp; Absorption
              </div>
              <p><strong>Carbonate</strong> (40% elem. Ca): take <strong>with meals</strong> (acid needed; also acts as PO₄ binder). <strong>Citrate</strong> (21% elem. Ca): preferred with <strong>PPIs, achlorhydria, bariatric surgery, or kidney stones</strong>.</p>
            </div>
          </div>
        </SectionCard>
      </section>

      {/* FIG 5A & 5B: SPECIAL GROUPS */}
      <section id="special-groups" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard tag="Fig 5A" title="Pregnancy & Lactation Protocol" subtitle="(R.5.2–5.5)" headerRight={<EvidencePill label="Prefer iCa²⁺" tone="sky" />}>
          <ul className="space-y-1.5 text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
            <li>• <strong>Pregnancy (iCa²⁺ every 2–3 weeks):</strong> Activated vitamin D + Ca supplements; keep iCa²⁺ low-normal. <strong>Stop thiazides.</strong> PTH replacement NOT recommended (insufficient human data).</li>
            <li>• <strong>Why iCa²⁺?</strong> Physiological haemodilution lowers albumin, making unadjusted total Ca misleading.</li>
            <li>• <strong>Lactation (iCa²⁺ every 1–2 weeks):</strong> Sudden surge in breast-derived <strong>PTHrP</strong> sharply lowers calcitriol/alfacalcidol needs (risk of acute hypercalcaemia!), then rebounds upon weaning.</li>
            <li>• <strong>Maternal-Fetal Risk:</strong> Maternal ↓Ca → miscarriage, preterm labour, neonatal 2° hyperPTH; maternal ↑Ca → neonatal hypoparathyroidism.</li>
          </ul>
        </SectionCard>

        <SectionCard tag="Fig 5B" title="ADH & Nonsurgical Genetics" subtitle="(R.1.2, R.5.1)" headerRight={<EvidencePill label="High Stone Risk" tone="red" />}>
          <div className="space-y-2 text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
            <p>
              <strong>Autosomal Dominant Hypocalcaemia (ADH1/2 · R.5.1):</strong> Activating <em>CASR</em> (ADH1) or <em>GNA11</em> (ADH2) mutations lower the renal Ca-sensing set point → marked hypercalciuria &amp; nephrocalcinosis even at low-normal serum Ca.
            </p>
            <p>
              <strong>Treat ONLY if symptomatic:</strong> Aim for the lowest symptom-free serum Ca (often just below LLN) and monitor urinary Ca closely. Screen syndromic causes (APS-1, 22q11.2, HDR) in nonsurgical HypoPT.
            </p>
          </div>
        </SectionCard>
      </section>

      {/* TBL 1: MONITORING */}
      <SectionCard id="monitoring" tag="Tbl 1" title="Biochemical & Comorbidity Surveillance Matrix" subtitle="(R.4.1–R.4.7)">
        <div className="space-y-4">
          {/* Mobile flattened cards */}
          <div className="md:hidden print:hidden space-y-2 text-[11px] leading-snug num">
            {[
              {
                title: 'iCa²⁺ / Adj. Ca, PO₄, Mg²⁺, eGFR',
                badges: ['Post Δ: q1–2 wks', 'q3–6 Mo'],
                note: 'Core routine biochemistry (R.4.2–4.3). Check 25(OH)D annually (≥75 nM).',
              },
              {
                title: 'Serum PTH (Recovery Check)',
                badges: ['Annual'],
                note: 'R.4.1 (2025): Assess endogenous parathyroid function yearly (late recovery).',
              },
              {
                title: '24-Hour Urinary Calcium',
                badges: ['Post Δ: If ↑uCa', 'q1–2 Yrs'],
                note: 'R.4.4: Pair with 24h urine Na⁺ & Cr to verify completeness.',
              },
              {
                title: 'Comorbidities & QoL Review',
                badges: ['q3–6 Mo: Symptoms', 'Annual'],
                note: 'R.4.6: Assess QoL, hypo/hyperCa Sx, cataracts, neuropsych & renal risk.',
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
                  <th className="py-2 px-3 font-semibold">Monitoring Parameter</th>
                  <th className="py-2 px-2 text-center font-semibold">Post Δ</th>
                  <th className="py-2 px-2 text-center font-semibold">q3–6 Mo</th>
                  <th className="py-2 px-2 text-center font-semibold">q1–2 Yrs</th>
                  <th className="py-2 px-3 font-semibold">ESE 2025 Clinical Guidance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr><td className="py-2 px-3 font-semibold">iCa²⁺ / Adj. Ca, PO₄, Mg²⁺, eGFR</td><td className="py-2 px-2 text-center font-mono text-[10px]">q1–2 wks</td><td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td><td className="py-2 px-2 text-center text-slate-400">—</td><td className="py-2 px-3 text-slate-700 dark:text-slate-300">Core routine biochemistry (R.4.2–4.3). Check 25(OH)D annually (≥75 nM).</td></tr>
                <tr><td className="py-2 px-3 font-semibold">Serum PTH (Recovery Check)</td><td className="py-2 px-2 text-center text-slate-400">—</td><td className="py-2 px-2 text-center text-slate-400">—</td><td className="py-2 px-2 text-center font-mono text-[10px] text-amber-800 dark:text-amber-300">Annual</td><td className="py-2 px-3 text-slate-700 dark:text-slate-300">R.4.1 (2025): Assess endogenous parathyroid function yearly (late recovery).</td></tr>
                <tr><td className="py-2 px-3 font-semibold">24-Hour Urinary Calcium</td><td className="py-2 px-2 text-center font-mono text-[10px]">If ↑uCa</td><td className="py-2 px-2 text-center text-slate-400">—</td><td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td><td className="py-2 px-3 text-slate-700 dark:text-slate-300">R.4.4: Pair with 24h urine Na⁺ &amp; Cr to verify completeness.</td></tr>
                <tr><td className="py-2 px-3 font-semibold">Comorbidities &amp; QoL Review</td><td className="py-2 px-2 text-center text-slate-400">—</td><td className="py-2 px-2 text-center font-mono text-[10px]">Symptoms</td><td className="py-2 px-2 text-center font-mono text-[10px]">Annual</td><td className="py-2 px-3 text-slate-700 dark:text-slate-300">R.4.6: Assess QoL, hypo/hyperCa Sx, cataracts, neuropsych &amp; renal risk.</td></tr>
              </tbody>
            </table>
          </div>
          <CollapsiblePearls
            items={[
              {
                title: 'Renal Imaging (R.4.5) & DXA / BMD (R.4.7)',
                badge: 'Not Routine',
                tone: 'slate',
                content:
                  'Renal Imaging (US/CT): Perform if symptoms of kidney stones or rising serum creatinine — NOT routine. BMD/DXA: Advise against routine DXA; BMD is typically normal or elevated in low-turnover HypoPT.',
              },
            ]}
          />
        </div>
      </SectionCard>

      <ReferralTriage
        tag="Tbl 2"
        title="Emergency & Specialist Referral Triage Matrix"
        subtitle="(Care Pathway)"
        columns={[
          {
            priorityLabel: 'Priority 1',
            title: 'Immediate Hospital / A&E',
            tone: 'red',
            items: [
              <><strong>Acute Symptomatic Hypocalcaemia:</strong> Tetany, carpopedal spasm, laryngospasm, seizures, or ↑QTc</>,
              <><strong>Severe Biochemical ↓Ca:</strong> Adjusted Ca &lt;1.80–1.90 mmol/L or rapid acute fall (e.g., malabsorption)</>,
              <><strong>Severe Hypercalcaemia:</strong> Vitamin D intoxication (Ca &gt;3 mmol/L, AKI, dehydration, confusion)</>,
              <><strong>Acute Renal Colic:</strong> With obstruction, sepsis, or AKI</>,
            ],
          },
          {
            priorityLabel: 'Priority 2',
            title: 'Endocrinology / MDT',
            tone: 'amber',
            items: [
              <><strong>PTH Replacement Evaluation:</strong> Any R.3.5.2 criterion despite optimised conventional Rx</>,
              <><strong>Pregnancy &amp; Lactation:</strong> Joint Endo + Obstetrics + Neonatology pathway (every 2–3 weeks / every 1–2 weeks iCa²⁺)</>,
              <><strong>Nonsurgical / Genetic HypoPT:</strong> Genetic counselling, ADH1/2, syndromic care (APS-1, 22q11.2, HDR)</>,
              <><strong>Refractory Complications:</strong> eGFR &lt;60, recurrent stones, bariatric/coeliac malabsorption, severe QoL loss</>,
            ],
          },
          {
            priorityLabel: 'Not Recommended',
            title: 'Experimental / Avoid',
            tone: 'slate',
            items: [
              <><strong>Parathyroid Allotransplantation (Q III):</strong> Not recommended for routine treatment of chronic HypoPT due to limited graft longevity and immunosuppression risks.</>,
            ],
          },
        ]}
        sourceNote={
          <>
            <strong>Source:</strong> Revised European Society of Endocrinology Clinical Practice Guideline: Treatment of Chronic Hypoparathyroidism in Adults (Bollerslev J et al., <em>Eur J Endocrinol</em> 2025;193(5):G83–G112).
          </>
        }
      />
    </div>
  );
}
