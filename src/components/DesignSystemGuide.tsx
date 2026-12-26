import { useState } from 'react';
import {
  AlgorithmFlowchart,
  CollapsiblePearls,
  EvidencePill,
  FlagToggle,
  RangeStepper,
  ResponsiveMatrix,
  SectionCard,
  SegmentedControl,
  SeverityTierCards,
  SpectrumBar,
  ToolCard,
  ToolOutputBox,
  YesNoRow,
} from './clinical';

export function DesignSystemGuide() {
  const [tier, setTier] = useState<'low' | 'mod' | 'high'>('mod');
  const [score, setScore] = useState(45);
  const [urgent, setUrgent] = useState(false);
  const [renalFlag, setRenalFlag] = useState(true);

  const demoOutputTone = urgent ? 'red' : tier === 'high' ? 'amber' : 'emerald';

  return (
    <div className="space-y-5 sm:space-y-8">
      {/* Intro Header */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            src/components/clinical · Shared Editorial Primitives
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink-900 dark:text-white tracking-tight mt-0.5">
            Clinical Design System &amp; Component Kit
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 mt-1 max-w-3xl leading-relaxed">
            Live reference of the reusable components shared across all guidelines in the suite. Compose future guideline pages directly from <code className="font-mono text-[11px] bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded-xs">../components/clinical</code> to inherit consistent typography, semantic colors, dark mode, responsive mobile grids, and A4 print pagination.
          </p>
        </div>
        <div className="px-5 py-3 bg-slate-50/70 dark:bg-slate-800/40 flex flex-wrap gap-2 items-center text-[11px]">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            Semantic Badges:
          </span>
          <EvidencePill label="ink · Primary" tone="ink" />
          <EvidencePill label="emerald · Target / Gr A" tone="emerald" />
          <EvidencePill label="sky · Moderate / Info" tone="sky" />
          <EvidencePill label="amber · Caution / 2026 Δ" tone="amber" />
          <EvidencePill label="orange · High Risk" tone="orange" />
          <EvidencePill label="red · Urgent / Avoid" tone="red" />
          <EvidencePill label="teal · Special Pathway" tone="teal" />
          <EvidencePill label="slate · Consensus / GPP" tone="slate" />
        </div>
      </section>

      {/* Color & Typography Tokens */}
      <SectionCard
        tag="Tokens"
        title="Palette, Typography &amp; Hatch Patterns"
        subtitle="(src/index.css)"
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[11px]">
          <div className="border border-slate-200 dark:border-slate-700 rounded-xs p-2.5 space-y-1.5">
            <div className="h-8 rounded-xs bg-ink-900 flex items-center justify-center font-mono text-[10px] text-white">
              #0f2942 · ink-900
            </div>
            <div className="font-semibold text-slate-800 dark:text-slate-200">Editorial Primary</div>
            <div className="text-[10px] text-slate-500">Headers, section tags, root algorithm node, active rails.</div>
          </div>
          <div className="border border-slate-200 dark:border-slate-700 rounded-xs p-2.5 space-y-1.5">
            <div className="h-8 rounded-xs bg-hatch-amber border border-amber-400 flex items-center justify-center font-mono text-[10px] font-bold text-amber-950 dark:text-amber-200">
              .bg-hatch-amber
            </div>
            <div className="font-semibold text-slate-800 dark:text-slate-200">Borderline / Overlap</div>
            <div className="text-[10px] text-slate-500">Use in SpectrumBar for ADA vs WHO gray zones.</div>
          </div>
          <div className="border border-slate-200 dark:border-slate-700 rounded-xs p-2.5 space-y-1.5">
            <div className="h-8 rounded-xs bg-hatch-red border border-red-400 flex items-center justify-center font-mono text-[10px] font-bold text-red-900 dark:text-red-200">
              .bg-hatch-red
            </div>
            <div className="font-semibold text-slate-800 dark:text-slate-200">Restricted / Hold</div>
            <div className="text-[10px] text-slate-500">Use for contraindicated or high-risk caution bands.</div>
          </div>
          <div className="border border-slate-200 dark:border-slate-700 rounded-xs p-2.5 space-y-1.5">
            <div className="h-8 rounded-xs bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-mono text-[11px] font-bold text-ink-900 dark:text-sky-300 num">
              12.4 / 130/80
            </div>
            <div className="font-semibold text-slate-800 dark:text-slate-200">Inter + JetBrains Mono</div>
            <div className="text-[10px] text-slate-500">Add <code className="font-mono">.num</code> for aligned tabular numerals.</div>
          </div>
        </div>
      </SectionCard>

      {/* SpectrumBar Demo */}
      <SectionCard
        tag="SpectrumBar"
        title="Proportional Threshold Spectrum Bar"
        subtitle="(Diagnostic cutoffs &amp; toxicity bands)"
      >
        <div className="space-y-4">
          <SpectrumBar
            label="Sample Biomarker"
            sublabel="units · cutoffs"
            mobileBadge="Target: Low-Normal"
            mobileBadgeTone="emerald"
            segments={[
              { label: 'Optimal', widthPct: 35, tone: 'emerald' },
              { label: 'Overlap', widthPct: 15, tone: 'hatch-amber', borderLeft: 'white' },
              { label: 'Borderline', widthPct: 22, tone: 'amber', borderLeft: 'white' },
              { label: 'Action / High', widthPct: 28, tone: 'red', borderLeft: 'white' },
            ]}
            ticks={[
              { label: '0', leftPct: 0, align: 'left' },
              { label: 'Cut A', leftPct: 35, align: 'center', tone: 'emerald', bold: true },
              { label: 'Cut B', leftPct: 50, align: 'center', tone: 'amber' },
              { label: 'Dx Threshold', leftPct: 72, align: 'center', tone: 'red', bold: true },
            ]}
          />
        </div>
      </SectionCard>

      {/* Interactive AlgorithmFlowchart Demo */}
      <AlgorithmFlowchart
        id="ds-algorithm"
        tag="AlgorithmFlowchart"
        title="Interactive Highlight &amp; Branching Flowchart"
        rootEyebrow="Entry Criterion"
        rootTitle="Confirmed presentation after excluding urgent red flags"
        urgentCallout={
          <>
            <strong className="font-mono uppercase text-[9.5px] mr-1">Red Flag:</strong>
            Optional urgent A&amp;E bypass callout displayed alongside the vertical connector.
          </>
        }
        tabs={[
          { id: 'all', label: 'All Paths' },
          { id: 'low', label: 'Path A' },
          { id: 'mod', label: 'Path B' },
          { id: 'high', label: 'Path C' },
        ]}
        branches={[
          {
            id: 'low',
            stepTag: 'BRANCH A · MILD',
            title: 'Conservative / 1st-Line',
            subtitle: 'Click card or tab to focus',
            tone: 'emerald',
            body: <>Foundational lifestyle or single-agent therapy with structured review interval.</>,
            footer: 'Reassess in 4–12 weeks',
          },
          {
            id: 'mod',
            stepTag: 'BRANCH B · MODERATE',
            title: 'Combination Therapy',
            subtitle: 'Preferred dual pathway',
            tone: 'sky',
            body: <>Combine synergistic mechanisms with monitoring for safety thresholds.</>,
            footer: 'Recheck labs post-titration',
          },
          {
            id: 'high',
            stepTag: 'BRANCH C · SEVERE',
            title: 'Escalation / Specialist',
            subtitle: 'Refractory or acute disease',
            tone: 'amber',
            body: <>Exclude non-adherence and secondary drivers; escalate or refer via triage matrix.</>,
            footer: 'Document safety netting',
          },
        ]}
      />

      {/* Interactive ToolPrimitives Demo */}
      <div className="grid lg:grid-cols-2 gap-5">
        <ToolCard
          tag="ToolCard"
          title="Interactive Calculator Primitives"
          subtitle="(Live demo)"
          onReset={() => {
            setTier('mod');
            setScore(45);
            setUrgent(false);
            setRenalFlag(true);
          }}
          output={
            <ToolOutputBox
              tone={demoOutputTone}
              eyebrow={urgent ? 'Urgent Override' : 'Calculated Recommendation'}
              title={
                urgent
                  ? 'Immediate escalation triggered'
                  : `Tier: ${tier.toUpperCase()} · eGFR ${score}${renalFlag ? ' · Renal flag active' : ''}`
              }
              copyText={`Demo Note | Tier: ${tier.toUpperCase()} | eGFR: ${score} | Urgent: ${urgent ? 'Yes' : 'No'} | Renal flag: ${renalFlag ? 'ON' : 'OFF'}`}
            >
              Use <code className="font-mono">copyText</code> on <code className="font-mono">ToolOutputBox</code> for iframe-safe clinical note copying with automatic clipboard fallback.
            </ToolOutputBox>
          }
        >
          <SegmentedControl
            label="SegmentedControl"
            value={tier}
            onChange={setTier}
            cols={3}
            options={[
              { value: 'low', label: 'Low', sublabel: 'Standard' },
              { value: 'mod', label: 'Moderate', sublabel: 'Adjusted' },
              { value: 'high', label: 'High', sublabel: 'Intensive' },
            ]}
          />
          <RangeStepper
            label="RangeStepper (eGFR)"
            hint="Steps of 5 · tabular monospace readout"
            value={score}
            displayValue={`${score} mL/min`}
            min={10}
            max={120}
            step={5}
            onChange={setScore}
            marks={['10', '30', '45', '60', '90', '120']}
          />
          <div className="border border-slate-200 dark:border-slate-700 rounded-xs overflow-hidden divide-y divide-slate-200 dark:divide-slate-700">
            <YesNoRow
              label="YesNoRow: Urgent Red Flag Present?"
              sublabel="Demonstrates red override state"
              value={urgent}
              onToggle={() => setUrgent((v) => !v)}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <FlagToggle
              label="Renal Adjust"
              sublabel="FlagToggle primitive"
              active={renalFlag}
              tone="amber"
              onToggle={() => setRenalFlag((v) => !v)}
            />
            <FlagToggle
              label="Pregnancy Hold"
              sublabel="Optional safety toggle"
              active={false}
              tone="red"
              onToggle={() => setUrgent((v) => !v)}
            />
          </div>
        </ToolCard>

        <div className="space-y-5">
          <SectionCard tag="Pearls" title="CollapsiblePearls (Print-Friendly Accordion)">
            <CollapsiblePearls
              items={[
                {
                  title: 'Semantic <details> / <summary> Pattern',
                  badge: 'A11y + Print',
                  tone: 'emerald',
                  content: (
                    <>
                      All pearl cards rotate their chevron smoothly and remain natively accessible and CSS print-safe.
                    </>
                  ),
                },
                {
                  title: 'Adding or Updating Guidelines',
                  badge: 'AGENTS.md',
                  tone: 'sky',
                  content: (
                    <>
                      Read the canonical root <code className="font-mono">AGENTS.md</code> (rendered live at <code className="font-mono">#/agent-guide</code>) for add, update, retire, recovery, and HK/UK SI safety rules, then run <code className="font-mono">npm run validate</code>.
                    </>
                  ),
                },
              ]}
            />
          </SectionCard>

          <SectionCard tag="Tiers" title="SeverityTierCards (2 / 3 / 4 Columns)">
            <SeverityTierCards
              tiers={[
                {
                  id: 't1',
                  badge: 'Tier 1',
                  title: 'Outpatient',
                  tone: 'emerald',
                  items: [<>Oral regimen</>, <>Routine follow-up</>],
                },
                {
                  id: 't2',
                  badge: 'Tier 2',
                  title: 'Acute / Inpatient',
                  tone: 'red',
                  items: [<>IV therapy / monitoring</>, <>Escalate if unstable</>],
                },
              ]}
            />
          </SectionCard>
        </div>
      </div>

      <SectionCard
        tag="Matrix"
        title="ResponsiveMatrix (Single-Source Cards + Table)"
        subtitle="Renders flattened cards on mobile and a structured table on desktop/print from one typed array."
      >
        <ResponsiveMatrix
          rows={[
            {
              agent: 'First-Line Oral Regimen',
              class: 'Standard Choice',
              dose: 'See guideline matrix',
              note: 'Preferred baseline unless contraindicated',
              tier: '1st Line',
              tone: 'emerald' as const,
            },
            {
              agent: 'Alternative Regimen',
              class: 'Allergy / Intolerance',
              dose: 'Adjust for eGFR / age',
              note: 'Check renal floor and drug interactions',
              tier: 'Alt',
              tone: 'amber' as const,
            },
          ]}
          getRowKey={(r) => r.agent}
          renderCardTitle={(r) => r.agent}
          renderCardBadge={(r) => ({ label: r.tier, tone: r.tone })}
          renderCardMeta={(r) => r.class}
          columns={[
            { key: 'agent', header: 'Regimen', hideOnCardHeader: true, render: (r) => <span className="font-semibold text-ink-900 dark:text-white">{r.agent}</span> },
            { key: 'class', header: 'Role', hideOnCardHeader: true, render: (r) => r.class },
            { key: 'dose', header: 'Dosing Rule', mono: true, render: (r) => r.dose },
            { key: 'note', header: 'Key Safety Note', render: (r) => r.note },
          ]}
        />
      </SectionCard>
    </div>
  );
}
