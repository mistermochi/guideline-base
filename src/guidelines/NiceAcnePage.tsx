import {
  AlgorithmFlowchart,
  EvidencePill,
  ReferralTriage,
  SectionCard,
  SpectrumBar,
  TopicOverview,
} from '../components/clinical';

type AcneCell = 'pref' | 'opt' | 'contra';

const REGIMENS: Array<{
  name: string;
  dose: string;
  tag: string;
  mild: AcneCell;
  modsev: AcneCell;
  preg: AcneCell;
  u12: AcneCell;
  adv: string;
  caut: string;
}> = [
  {
    name: 'Adapalene + Benzoyl Peroxide',
    dose: '0.1% or 0.3% / 2.5% gel · once daily nocte',
    tag: 'Table 1 · Any',
    mild: 'pref',
    modsev: 'pref',
    preg: 'contra',
    u12: 'opt',
    adv: 'Topical only; contains NO antibiotic (zero AMR risk). Also 1st-line maintenance.',
    caut: 'Not for pregnancy; caution breastfeeding. Skin irritation, photosensitivity, fabric bleaching.',
  },
  {
    name: 'Tretinoin + Clindamycin',
    dose: '0.025% / 1% gel · once daily nocte',
    tag: 'Table 1 · Any',
    mild: 'pref',
    modsev: 'pref',
    preg: 'contra',
    u12: 'contra',
    adv: 'Topical fixed combo without BPO (no fabric bleaching).',
    caut: 'Not for pregnancy; caution breastfeeding. Contains topical antibiotic; irritation & photosensitivity.',
  },
  {
    name: 'Benzoyl Peroxide + Clindamycin',
    dose: '3% or 5% / 1% gel · once daily nocte',
    tag: 'Table 1 · Mild–Mod',
    mild: 'pref',
    modsev: 'contra',
    preg: 'opt',
    u12: 'contra',
    adv: 'Retinoid-free option; usable with caution in pregnancy/breastfeeding.',
    caut: 'Mild–mod only. Contains topical antibiotic; irritation, photosensitivity, fabric bleaching.',
  },
  {
    name: 'Adapalene + BPO + Oral Tetracycline',
    dose: 'Gel once daily nocte + Lymecycline 408mg OR Doxycycline 100mg once daily',
    tag: 'Table 1 · Mod–Sev',
    mild: 'contra',
    modsev: 'pref',
    preg: 'contra',
    u12: 'contra',
    adv: 'Oral component treats hard-to-reach trunk/back; meets MHRA prerequisite for isotretinoin.',
    caut: 'No pregnancy, breastfeeding, or <12y. Systemic ADRs, AMR, photosensitivity (doxy), max 6 mo.',
  },
  {
    name: 'Azelaic Acid + Oral Tetracycline',
    dose: '15% gel / 20% cream BD + Lymecycline 408mg OR Doxycycline 100mg once daily',
    tag: 'Table 1 · Mod–Sev',
    mild: 'contra',
    modsev: 'pref',
    preg: 'contra',
    u12: 'contra',
    adv: 'No retinoid or BPO bleaching; good for hyperpigmentation-prone skin; meets isotretinoin prereq.',
    caut: 'Oral tetracycline CI in pregnancy, breastfeeding & <12y. Mild topical stinging/irritation.',
  },
  {
    name: 'Benzoyl Peroxide Monotherapy',
    dose: '5% gel/wash · once daily–BD (Alternative)',
    tag: 'Alt · Non-Abx',
    mild: 'opt',
    modsev: 'opt',
    preg: 'pref',
    u12: 'pref',
    adv: 'Option if Table 1 contraindicated or patient declines retinoids & antibiotics. OTC available.',
    caut: 'Skin dryness/irritation (use short-contact start); bleaches hair, towels & bedding.',
  },
  {
    name: 'Alt Oral Abx (+ Non-Abx Topical)',
    dose: 'Erythromycin 500mg BD (250mg <12y) OR Trimethoprim 200–300mg BD',
    tag: 'Alt · Mod–Sev',
    mild: 'contra',
    modsev: 'opt',
    preg: 'opt',
    u12: 'opt',
    adv: 'Replaces lymecycline/doxycycline when tetracyclines are contraindicated or not tolerated.',
    caut: 'Always pair with non-abx topical. Avoid trimethoprim in 1st trimester; erythromycin GI/QT risk.',
  },
];

function StatusDot({ state }: { state: AcneCell }) {
  if (state === 'pref') {
    return (
      <span
        className="inline-block w-3 h-3 rounded-full bg-emerald-600"
        title="Preferred / 1st-Line"
      />
    );
  }
  if (state === 'opt') {
    return (
      <span
        className="inline-block w-3 h-3 rounded-full border-2 border-slate-300 dark:border-slate-600"
        title="Acceptable / Option"
      />
    );
  }
  return (
    <span className="font-bold text-red-700 dark:text-red-400 text-xs" title="Avoid / Contraindicated">
      ✕
    </span>
  );
}

export function NiceAcnePage() {
  return (
    <div className="space-y-5 sm:space-y-8">
      <TopicOverview
        sourceLine="National Institute for Health and Care Excellence (NICE) · NG198 (Updated Apr–Aug 2026)"
        title="Acne Vulgaris: Management — Clinical Reference Guide"
        audienceTag="Primary Care & Derm · ≥9y / Adults"
        parameters={[
          { label: '1st-Line Course', value: '12 Weeks', sublabel: 'Review response', tone: 'ink' },
          { label: 'Oral Abx Max', value: '≤6 Months', sublabel: 'Stop at 12w if clear', tone: 'amber' },
          { label: 'Abx Monotherapy', value: 'NEVER', sublabel: 'Always pair non-Abx', tone: 'red' },
          { label: 'Maintenance', value: 'Adap + BPO', sublabel: 'Zero AMR risk', tone: 'emerald' },
          { label: 'Isotretinoin Cum.', value: '120–150 mg/kg', sublabel: '0.5–1 mg/kg/d', tone: 'sky' },
          { label: '2026 MHRA Δ', value: 'Single HCP <18y', sublabel: '2-HCP rule removed', tone: 'amber' },
        ]}
        bottomLine={[
          {
            tag: '[1.5.1]',
            tone: 'emerald',
            content: (
              <>
                <strong>12-Week Fixed Combinations:</strong> Offer a 12-week course of one of the <strong>Table 1 fixed combinations</strong> matching severity (topical only for mild–mod; + oral tetracycline for mod–sev).
              </>
            ),
          },
          {
            tag: '[1.5.10]',
            tone: 'red',
            content: (
              <>
                <strong>Zero Antibiotic Monotherapy:</strong> <strong>NEVER</strong> prescribe topical or oral antibiotics alone, or combine topical + oral antibiotics. Always pair oral Abx with adapalene+BPO or azelaic acid.
              </>
            ),
          },
          {
            tag: '[1.5.4]',
            tone: 'sky',
            content: (
              <>
                <strong>Screen Distress Every Visit:</strong> Psychological distress, depression, anxiety, BDD, and self-harm risk do <strong>not</strong> correlate with lesion count — assess at every severity.
              </>
            ),
          },
          {
            tag: '[2026 Δ]',
            tone: 'amber',
            content: (
              <>
                <strong>Apr 2026 Isotretinoin Update:</strong> MHRA &amp; NICE removed the mandatory <strong>2-independent-HCP approval for under-18s</strong>; continue PPP, mental health, and sexual function monitoring.
              </>
            ),
          },
        ]}
      />

      {/* FIG 1 */}
      <SectionCard
        id="severity-spectrum"
        tag="Fig 1"
        title="Severity Classification & Course Timeline"
        subtitle="(NG198 Terms · 1.5)"
      >
        <div className="space-y-4">
          <SpectrumBar
            label="Acne Severity Spectrum"
            sublabel="Guides Table 1 choice"
            segments={[
              { label: 'Mild–Moderate (Topical 1st)', widthPct: 45, tone: 'emerald', borderLeft: 'none' },
              { label: 'Moderate–Severe (+ Oral Abx)', widthPct: 35, tone: 'hatch-amber', borderLeft: 'amber' },
              { label: 'Severe / Fulminans', widthPct: 20, tone: 'red', borderLeft: 'white' },
            ]}
            ticks={[
              { label: 'Comedones / Papules', align: 'left' },
              { label: 'Trunk / Scarring risk', leftPct: 45, bold: true, tone: 'amber' },
              { label: 'Refer Derm ≤24h if fulminans', align: 'right', tone: 'red' },
            ]}
          />
          <SpectrumBar
            label="Antibiotic Course Timeline"
            sublabel="AMR stewardship limit"
            segments={[
              { label: 'Weeks 1–12: 1st Course Review', widthPct: 50, tone: 'emerald', borderLeft: 'none' },
              { label: 'Wks 13–24: Max Extension', widthPct: 30, tone: 'hatch-amber', borderLeft: 'amber' },
              { label: '>6 Mo: STOP / Switch', widthPct: 20, tone: 'red', borderLeft: 'white' },
            ]}
            ticks={[
              { label: 'Start', align: 'left' },
              { label: '12 wks (Stop if clear)', leftPct: 50, bold: true, tone: 'emerald' },
              { label: '6 mo MAX', leftPct: 80, bold: true, tone: 'red' },
            ]}
          />
        </div>
      </SectionCard>

      {/* FIG 2 */}
      <AlgorithmFlowchart
        id="algorithm"
        tag="Fig 2"
        title="Acne Vulgaris Treatment Algorithm"
        subtitle="(1.5)"
        rootEyebrow="Baseline Assessment & Skincare (All Patients · 1.1–1.5)"
        rootTitle="Non-alkaline syndet wash BD · Water-based non-comedogenic SPF/moisturiser · Screen psychological distress & pregnancy"
        urgentCallout={
          <>
            <strong>Acne Fulminans (Fever / Ulcerating)?</strong> → On-Call Derm ≤24h (1.4.1)
          </>
        }
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'mild', label: 'Mild–Mod' },
          { id: 'modsev', label: 'Mod–Sev' },
          { id: 'alt', label: 'Alt / Preg' },
          { id: 'iso', label: 'Refractory' },
        ]}
        branches={[
          {
            id: 'mild',
            stepTag: '12-Wk Topical',
            title: 'Mild to Moderate',
            subtitle: 'Any of 3 Fixed Combos',
            tone: 'emerald',
            body: (
              <ul className="space-y-1">
                <li>• Adapalene + BPO (no Abx!)</li>
                <li>• Tretinoin + Clindamycin</li>
                <li>• BPO + Clindamycin (no retinoid)</li>
              </ul>
            ),
            footer: <span>Review at 12 weeks</span>,
          },
          {
            id: 'modsev',
            stepTag: '12-Wk Systemic',
            title: 'Moderate to Severe',
            subtitle: 'Topical + Oral Tetracycline',
            tone: 'sky',
            body: (
              <ul className="space-y-1">
                <li>• Adapalene + BPO + Lymecycline / Doxycycline</li>
                <li>• Azelaic acid + Lymecycline / Doxycycline</li>
                <li>• Or topical-only fixed combo (Adap+BPO / Tret+Clin)</li>
              </ul>
            ),
            footer: <span>Oral Abx max ≤6 months</span>,
          },
          {
            id: 'alt',
            stepTag: 'Alternatives',
            title: 'Intolerant / Pregnancy',
            subtitle: 'Non-Teratogenic Options',
            tone: 'amber',
            body: (
              <ul className="space-y-1">
                <li>• BPO 5% monotherapy (any age / preg)</li>
                <li>• Azelaic acid (pigment-prone / preg)</li>
                <li>• Oral erythromycin (+ non-Abx topical) if Abx needed</li>
              </ul>
            ),
            footer: <span>Avoid retinoids &amp; tetracyclines in preg</span>,
          },
          {
            id: 'iso',
            stepTag: 'Specialist Derm',
            title: 'Refractory / Scarring',
            subtitle: 'Oral Isotretinoin Pathway',
            tone: 'red',
            body: (
              <ul className="space-y-1">
                <li>• Mild–mod failing 2 × 12w courses</li>
                <li>• Mod–sev failing oral Abx + topical</li>
                <li>• Conglobate, nodulo-cystic, or scarring risk</li>
              </ul>
            ),
            footer: <span>PPP + mood/sexual function checks</span>,
          },
        ]}
      />

      {/* FIG 3: REGIMEN MATRIX */}
      <SectionCard
        id="firstline-matrix"
        tag="Fig 3"
        title="First-Line & Alternative Regimen Matrix"
        subtitle="(NG198 Table 1 · 12 Weeks)"
        headerRight={
          <div className="flex items-center gap-2.5 text-[10px] font-mono text-slate-500">
            <span className="inline-flex items-center gap-1"><StatusDot state="pref" />1st</span>
            <span className="inline-flex items-center gap-1"><StatusDot state="opt" />Opt</span>
            <span className="inline-flex items-center gap-1"><StatusDot state="contra" />Avoid</span>
          </div>
        }
      >
        {/* Mobile flattened cards */}
        <div className="md:hidden print:hidden space-y-2.5 num">
          {REGIMENS.map((r) => (
            <div
              key={r.name}
              className="p-3 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/30 space-y-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-xs text-ink-900 dark:text-white leading-snug">{r.name}</div>
                  <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400 leading-snug">{r.dose}</div>
                </div>
                <div className="shrink-0">
                  <EvidencePill label={r.tag} tone={r.tag.startsWith('Table 1') ? 'emerald' : 'slate'} />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-2.5 py-1.5 rounded-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[10px] font-mono text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1"><StatusDot state={r.mild} />Mild–Mod</span>
                <span className="inline-flex items-center gap-1"><StatusDot state={r.modsev} />Mod–Sev</span>
                <span className="inline-flex items-center gap-1"><StatusDot state={r.preg} />Preg</span>
                <span className="inline-flex items-center gap-1"><StatusDot state={r.u12} />&lt;12y</span>
              </div>
              <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
                <strong className="text-slate-900 dark:text-slate-100">Advantage:</strong> {r.adv}
              </p>
              <p className="text-[10.5px] text-slate-600 dark:text-slate-400 leading-snug">
                <strong className="text-amber-800 dark:text-amber-300">Cautions:</strong> {r.caut}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop & print table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full text-[11px] text-left border-collapse num">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="py-2 px-3 font-semibold">Regimen &amp; Dose</th>
                <th className="py-2 px-2 text-center font-semibold">Mild–Mod</th>
                <th className="py-2 px-2 text-center font-semibold">Mod–Sev</th>
                <th className="py-2 px-2 text-center font-semibold">Preg</th>
                <th className="py-2 px-2 text-center font-semibold">&lt;12y</th>
                <th className="py-2 px-2 font-semibold">Key Advantage</th>
                <th className="py-2 px-3 font-semibold">Key Cautions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {REGIMENS.map((r) => (
                <tr key={r.name} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-3 align-top">
                    <div className="font-bold text-ink-900 dark:text-white">{r.name}</div>
                    <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">{r.dose}</div>
                    <div className="mt-1"><EvidencePill label={r.tag} tone={r.tag.startsWith('Table 1') ? 'emerald' : 'slate'} /></div>
                  </td>
                  <td className="py-2.5 px-2 text-center align-middle"><StatusDot state={r.mild} /></td>
                  <td className="py-2.5 px-2 text-center align-middle"><StatusDot state={r.modsev} /></td>
                  <td className="py-2.5 px-2 text-center align-middle"><StatusDot state={r.preg} /></td>
                  <td className="py-2.5 px-2 text-center align-middle"><StatusDot state={r.u12} /></td>
                  <td className="py-2.5 px-2 align-top text-slate-700 dark:text-slate-300 max-w-[190px] leading-snug">{r.adv}</td>
                  <td className="py-2.5 px-3 align-top text-slate-600 dark:text-slate-400 max-w-[200px] leading-snug">{r.caut}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* FIG 4A & 4B */}
      <section id="stewardship-safety" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard tag="Fig 4A" title="Antibiotic Pairing Rules" subtitle="(1.5.10)" headerRight={<EvidencePill label="AMR Stewardship" tone="red" />}>
          <div>
            <table className="w-full table-fixed text-[10.5px] sm:text-[11px] text-center border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-[9.5px] sm:text-[10px] uppercase tracking-wide text-slate-500 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-2 px-1.5 sm:px-2 text-left w-[28%]">Pairing</th>
                  <th className="py-2 px-1 sm:px-2">Alone</th>
                  <th className="py-2 px-1 sm:px-2">+ BPO / Ret</th>
                  <th className="py-2 px-1 sm:px-2">+ Oral Abx</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-[9.5px] sm:text-[10.5px]">
                <tr><td className="py-2 px-1.5 sm:px-2 text-left font-sans font-semibold leading-tight">Topical Abx</td><td className="py-2 px-1 text-red-700 dark:text-red-400 font-bold">✕ NEVER</td><td className="py-2 px-1 text-emerald-700 dark:text-emerald-400 font-bold">✓ Fixed</td><td className="py-2 px-1 text-red-700 dark:text-red-400 font-bold">✕ NEVER</td></tr>
                <tr><td className="py-2 px-1.5 sm:px-2 text-left font-sans font-semibold leading-tight">Oral Abx</td><td className="py-2 px-1 text-red-700 dark:text-red-400 font-bold">✕ NEVER</td><td className="py-2 px-1 text-emerald-700 dark:text-emerald-400 font-bold">✓✓ Mod–Sev</td><td className="py-2 px-1 text-slate-400">—</td></tr>
                <tr><td className="py-2 px-1.5 sm:px-2 text-left font-sans font-semibold leading-tight">Adap+BPO / AzA</td><td className="py-2 px-1 text-emerald-700 dark:text-emerald-400 font-bold">✓✓ Safe</td><td className="py-2 px-1 text-slate-400">—</td><td className="py-2 px-1 text-emerald-700 dark:text-emerald-400 font-bold">✓✓ Mod–Sev</td></tr>
              </tbody>
            </table>
          </div>
          <p className="mt-2.5 text-[10.5px] text-slate-600 dark:text-slate-400 leading-snug">
            Co-prescribing a non-antibiotic topical prevents <em>Cutibacterium acnes</em> resistance. Limit oral antibiotics to <strong>≤6 months</strong>; stop at 12 wks if cleared.
          </p>
        </SectionCard>

        <SectionCard tag="Fig 4B" title="Special Group Safety Matrix" subtitle="(1.5.8)">
          <div>
            <table className="w-full table-fixed text-[10px] sm:text-[11px] text-center border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-[9px] sm:text-[10px] uppercase tracking-wide text-slate-500 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-2 px-1.5 sm:px-2 text-left w-[34%]">Agent</th>
                  <th className="py-2 px-0.5 sm:px-2">Preg</th>
                  <th className="py-2 px-0.5 sm:px-2">Feed</th>
                  <th className="py-2 px-0.5 sm:px-2">&lt;12y</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-[9.5px] sm:text-[10px]">
                <tr><td className="py-1.5 px-1.5 sm:px-2 text-left font-sans font-semibold leading-tight">Topical Retinoids</td><td className="py-1.5 px-0.5 text-red-700 dark:text-red-400">✕ Avoid</td><td className="py-1.5 px-0.5 text-amber-700 dark:text-amber-400">! No chest</td><td className="py-1.5 px-0.5 text-amber-700 dark:text-amber-400">! Off-label*</td></tr>
                <tr><td className="py-1.5 px-1.5 sm:px-2 text-left font-sans font-semibold leading-tight">Oral Tetracyclines</td><td className="py-1.5 px-0.5 text-red-700 dark:text-red-400">✕ Avoid</td><td className="py-1.5 px-0.5 text-red-700 dark:text-red-400">✕ Avoid</td><td className="py-1.5 px-0.5 text-red-700 dark:text-red-400">✕ Avoid</td></tr>
                <tr><td className="py-1.5 px-1.5 sm:px-2 text-left font-sans font-semibold leading-tight">BPO / Azelaic Acid</td><td className="py-1.5 px-0.5 text-emerald-700 dark:text-emerald-400">✓ Option</td><td className="py-1.5 px-0.5 text-emerald-700 dark:text-emerald-400">✓ Option</td><td className="py-1.5 px-0.5 text-emerald-700 dark:text-emerald-400">✓ Option</td></tr>
                <tr><td className="py-1.5 px-1.5 sm:px-2 text-left font-sans font-semibold leading-tight">BPO + Clindamycin</td><td className="py-1.5 px-0.5 text-amber-700 dark:text-amber-400">! Caution</td><td className="py-1.5 px-0.5 text-amber-700 dark:text-amber-400">! Caution</td><td className="py-1.5 px-0.5 text-emerald-700 dark:text-emerald-400">✓ (≥12y lic)</td></tr>
                <tr><td className="py-1.5 px-1.5 sm:px-2 text-left font-sans font-semibold leading-tight">Oral Erythromycin</td><td className="py-1.5 px-0.5 text-emerald-700 dark:text-emerald-400">✓ Alt Abx</td><td className="py-1.5 px-0.5 text-emerald-700 dark:text-emerald-400">✓ Alt Abx</td><td className="py-1.5 px-0.5 text-emerald-700 dark:text-emerald-400">✓ 250mg BD</td></tr>
                <tr><td className="py-1.5 px-1.5 sm:px-2 text-left font-sans font-semibold leading-tight">Oral Isotretinoin</td><td className="py-1.5 px-0.5 text-red-700 dark:text-red-400 font-bold">✕✕ PPP</td><td className="py-1.5 px-0.5 text-red-700 dark:text-red-400">✕ Avoid</td><td className="py-1.5 px-0.5 text-red-700 dark:text-red-400">✕ (&gt;12y)</td></tr>
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[10px] text-slate-500">
            *Adapalene 0.1% + BPO 2.5% licensed ≥9y in UK. Avoid trimethoprim in 1st-trimester pregnancy.
          </p>
        </SectionCard>
      </section>

      {/* FIG 5A & 5B */}
      <section id="isotretinoin-relapse" className="scroll-mt-16 grid lg:grid-cols-2 gap-5">
        <SectionCard tag="Fig 5A" title="Oral Isotretinoin & MHRA Safety" subtitle="(1.5.18–28)" headerRight={<EvidencePill label="Consultant Derm" tone="red" />}>
          <div className="space-y-2.5 text-[11px] text-slate-700 dark:text-slate-300 leading-snug num">
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 rounded-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="text-[9.5px] font-mono uppercase text-slate-500">Daily Dose (&gt;12y)</div>
                <div className="font-mono font-bold text-ink-900 dark:text-sky-300">0.5–1 mg/kg/d</div>
                <div className="text-[9.5px] text-slate-500">&lt;0.5 if intolerance</div>
              </div>
              <div className="p-2 rounded-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="text-[9.5px] font-mono uppercase text-slate-500">Cumulative Endpoint</div>
                <div className="font-mono font-bold text-ink-900 dark:text-sky-300">120–150 mg/kg</div>
                <div className="text-[9.5px] text-slate-500">Or 4–8w post-clearance</div>
              </div>
            </div>
            <ul className="space-y-1">
              <li>• <strong>Mental Health &amp; Sexual Function:</strong> Assess baseline &amp; monitor throughout; urgent stop/review if severe mood or sexual dysfunction emerges.</li>
              <li>• <strong>Pregnancy Prevention Programme (PPP):</strong> Mandatory effective contraception, Acknowledgement of Risk form &amp; pregnancy testing.</li>
              <li>• <strong>Apr 2026 Regulatory Δ:</strong> MHRA &amp; NICE removed mandatory 2-independent-HCP approval for under-18s.</li>
            </ul>
          </div>
        </SectionCard>

        <SectionCard tag="Fig 5B" title="Maintenance, Relapse & Scarring" subtitle="(1.6–1.8)">
          <div className="space-y-2.5 text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
            <div className="p-2.5 rounded-xs border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20">
              <strong className="text-emerald-800 dark:text-emerald-300">1.7 Maintenance (Review at 12 wks):</strong> Offer if frequent relapse — 1st-line fixed <strong>Adapalene + BPO</strong>. Alt: adapalene, azelaic acid, or BPO monotherapy. <strong>Never maintain on antibiotics.</strong>
            </div>
            <div className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40">
              <strong>1.6 Relapse After Clearance:</strong> Restart an effective Table 1 regimen; refer dermatology early if scarring develops or after 2nd failed oral Abx course.
            </div>
          </div>
        </SectionCard>
      </section>

      {/* TBL 1 */}
      <SectionCard id="skincare-monitoring" tag="Tbl 1" title="Consultation Counselling & Review Schedule" subtitle="(1.1–1.5)">
        {/* Mobile flattened cards */}
        <div className="md:hidden print:hidden space-y-2 text-[11px] leading-snug num">
          {[
            {
              title: 'Skincare & Cosmetics (1.2)',
              badges: ['Baseline', '12w: Reinforce', '24w: Ongoing'],
              note: 'Non-alkaline syndet wash BD; water-based non-comedogenic moisturiser/SPF; avoid picking.',
            },
            {
              title: 'Diet Counselling (1.3)',
              badges: ['Baseline'],
              note: 'Healthy balanced diet; insufficient evidence to recommend specific restrictive diets.',
            },
            {
              title: 'Mental Health & Distress (1.5.4)',
              badges: ['Baseline', '12 Wks', '24 Wks'],
              note: 'Screen depression, anxiety, BDD & suicidal ideation/self-harm regardless of lesion count.',
            },
            {
              title: 'Treatment Review (1.5.12)',
              badges: ['12 Wks', '24w: Max Abx'],
              note: 'Stop oral Abx if clear; max 6 mo. Review co-cyprindiol at 6 mo (VTE/meningioma).',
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
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-[10px] uppercase tracking-wider text-slate-500 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="py-2 px-3 font-semibold">Clinical Domain</th>
                <th className="py-2 px-2 text-center font-semibold">Baseline</th>
                <th className="py-2 px-2 text-center font-semibold">12 Wks</th>
                <th className="py-2 px-2 text-center font-semibold">24 Wks</th>
                <th className="py-2 px-3 font-semibold">Actionable NG198 Guidance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <tr><td className="py-2 px-3 font-semibold">Skincare &amp; Cosmetics (1.2)</td><td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td><td className="py-2 px-2 text-center font-mono text-[10px]">Reinforce</td><td className="py-2 px-2 text-center font-mono text-[10px]">Ongoing</td><td className="py-2 px-3 text-slate-700 dark:text-slate-300">Non-alkaline syndet wash BD; water-based non-comedogenic moisturiser/SPF; avoid picking.</td></tr>
              <tr><td className="py-2 px-3 font-semibold">Diet Counselling (1.3)</td><td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td><td className="py-2 px-2 text-center text-slate-400">—</td><td className="py-2 px-2 text-center text-slate-400">—</td><td className="py-2 px-3 text-slate-700 dark:text-slate-300">Healthy balanced diet; insufficient evidence to recommend specific restrictive diets.</td></tr>
              <tr><td className="py-2 px-3 font-semibold">Mental Health &amp; Distress (1.5.4)</td><td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td><td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td><td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td><td className="py-2 px-3 text-slate-700 dark:text-slate-300">Screen depression, anxiety, BDD &amp; suicidal ideation/self-harm regardless of lesion count.</td></tr>
              <tr><td className="py-2 px-3 font-semibold">Treatment Review (1.5.12)</td><td className="py-2 px-2 text-center text-slate-400">—</td><td className="py-2 px-2 text-center text-emerald-700 dark:text-emerald-400">●</td><td className="py-2 px-2 text-center font-mono text-[10px] text-amber-800 dark:text-amber-300">Max Abx</td><td className="py-2 px-3 text-slate-700 dark:text-slate-300">Stop oral Abx if clear; max 6 mo. Review co-cyprindiol at 6 mo (VTE/meningioma).</td></tr>
            </tbody>
          </table>
        </div>
      </SectionCard>

      <ReferralTriage
        tag="Tbl 2"
        title="Specialist & Urgent Referral Triage Matrix"
        subtitle="(Section 1.4)"
        columns={[
          {
            priorityLabel: 'Urgent (≤24h)',
            title: 'On-Call Dermatology / Crisis',
            tone: 'red',
            items: [
              <><strong>Acne Fulminans (1.4.1):</strong> Same-day referral to on-call hospital dermatology (abrupt ulcerating/haemorrhagic nodules ± fever, arthralgia, leukocytosis).</>,
              <><strong>Mental Health Crisis (1.4.5):</strong> Current/past suicidal ideation or self-harm, severe depression/anxiety, or suspected BDD.</>,
            ],
          },
          {
            priorityLabel: 'Specialist Derm',
            title: 'Derm Team / GPwER',
            tone: 'amber',
            items: [
              <><strong>Mandatory (1.4.2):</strong> Diagnostic uncertainty, acne conglobata, or nodulo-cystic acne.</>,
              <><strong>Treatment Failure (1.4.3):</strong> Mild–mod failing 2 × 12w courses, or mod–sev failing oral Abx course.</>,
              <><strong>Complications:</strong> Scarring, persistent pigmentary changes, or persistent psychological distress (1.4.4).</>,
            ],
          },
          {
            priorityLabel: 'Underlying Cause',
            title: 'Endocrine / Med Review',
            tone: 'slate',
            items: [
              <><strong>Condition-specific (1.4.6):</strong> Consider reproductive endocrinology if underlying disorder (severe PCOS, CAH, Cushing&apos;s) or medication (anabolic steroids, lithium, systemic steroids) drives acne.</>,
            ],
          },
        ]}
        sourceNote={
          <>
            <strong>Source:</strong> NICE Guideline NG198: Acne vulgaris: management (updated Apr–Aug 2026), nice.org.uk.
          </>
        }
      />
    </div>
  );
}
