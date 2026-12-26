# AGENTS.md — Clinical Reference Suite Maintenance Guide

> **Canonical Source of Truth:** This file (`AGENTS.md` at the repository root) is the **only** authoritative guide for working in this repository. The in-app **Agent Guide** (`#/agent-guide`) imports this file directly as a raw asset. **Never** create parallel copies of these rules or playbooks inside React components or other markdown files—edit `AGENTS.md` directly.

---

## 1. Quick Repository Contract

- **Application Type**: Pure client-side React + TypeScript + Vite + Tailwind CSS point-of-care clinical reference suite.
- **No Unrequested Infrastructure**: Do **not** add backends, databases, auth, chatbots, or LLM API calls.
- **Preserve Original HTML Archives**: All uploaded raw source HTML files live inside `public/assets/aistudio/`. **Never delete, move, or rename** any existing attachment. Every guideline's `provenance.sourceAttachment` must point to its exact `/assets/aistudio/<filename>.html` path.
- **Lazy Route Splitting Only**: Register every guideline page in `src/guidelines/routes.ts` via `React.lazy(...)`. **Never** statically import guideline page components into `src/App.tsx`.
- **Single Specialty Config**: All specialty keys, ordering, short labels, and descriptions live exclusively in `src/guidelines/categories.ts`.
- **Single-Source Responsive Tables**: Prefer `ResponsiveMatrix` from `src/components/clinical` for drug, dosing, or triage matrices so mobile flattened cards and desktop/print tables share one typed array.
- **Print Pagination Rule**: Put `.print-keep` on individual cards/rows/callouts that must not split across A4 pages. **Never** apply `break-inside: avoid` to entire multi-screen `<section>` blocks.
- **No Hardcoded Counts**: Never hardcode guideline totals (e.g., `"8 guidelines"`) in components or comments—derive counts dynamically from `GUIDELINES` and `SPECIALTY_ORDER`.

---

## 2. Non-Negotiable Clinical Safety & HK/UK SI Rules

Every live guideline page (`src/guidelines/*.tsx`), `src/guidelines/registry.ts`, `src/guidelines/provenance.ts`, and calculator copy-to-clipboard note **must** pass these rules (automatically enforced by `npm run validate`).

### A. Medication-Safety & Dosing Notation

| Rule | Do NOT Use | MUST Use | Notes |
| :--- | :--- | :--- | :--- |
| Once daily | `OD`, `QD` | `once daily` | `OD` collides with *oculus dexter* (right eye); `QD` is ISMP error-prone. |
| Repeated daily dosing | `QDS` | `BD`, `TDS`, `QID` | Keep `BD` (2×/d), `TDS` (3×/d), `QID` (4×/d). Standardize `QDS` → `QID`. |
| Units of medication | Bare `U` (e.g. `0.2 U/kg`) | `units` (e.g. `0.2 units/kg`) | Bare `U` is misread as `0` or `4`. Enzyme rates (`U/L`) remain `U/L`. |
| Trailing zeros | `2.0 mg`, `25.0 mmol/L` | `2 mg`, `25 mmol/L` | Prevents 10× decimal-point misread errors. |
| Micrograms | `µg` | `mcg` | Avoids glyph rendering ambiguity and `mg` confusion. |
| Millilitres | `ml`, `ml/kg`, `ml/hr` | `mL`, `mL/kg`, `mL/hr` | Capital `L` prevents confusion with digit `1`. |
| Molar concentration | `mM` | `mmol/L` | Full SI notation everywhere. |
| Ambiguous time shorthand | `q6m`, `q2–3w`, bare `m` | `every 6 months`, `every 2–3 weeks`, `min` / `mo` | Never use bare `m` for both minutes and months on the same page. |
| Collision acronyms | `IM rash` | `infectious mononucleosis rash` | Disambiguate `IM` (intramuscular vs. infectious mononucleosis). |

### B. Regional Language & Drug Naming (HK / UK English)

- **Drug names**: `paracetamol` (not `acetaminophen`), `adrenaline` (not `epinephrine`), `salbutamol` (not `albuterol`), `co-trimoxazole` (not `TMP-SMX`).
- **Clinical spelling**: `paediatric`, `anaemia`, `haemoglobin`, `diarrhoea`, `oedema`, `haematuria`, `haemorrhage`, `ischaemia`, `aetiology`, `hypernatraemia`. *(Keep existing route slugs like `kdigo-anemia` and component filenames intact so deep links never break.)*

### C. HK SI Reference Ranges & Mandatory Conversion Table

| Analyte | HK SI Unit | Conversion From US / Source Units | Reference / Key Cutoff |
| :--- | :--- | :--- | :--- |
| **CRP / hsCRP** | `mg/L` | `mg/dL × 10 = mg/L` | Boolean 2.0 `CRP ≤10 mg/L`; **EULAR RA SDAI divides `mg/L` by `10` internally** |
| **Urine UPCR** | `mg/mmol` | `mg/g ÷ 8.84 ≈ mg/mmol` | `500 mg/g ≈ 57 mg/mmol`; `700 mg/g ≈ 79 mg/mmol` |
| **Urine ACR** | `mg/mmol` | `mg/g ÷ 8.84 ≈ mg/mmol` | HK A2: `>2.5 (M) / >3.5 (F) mg/mmol` |
| **LDL-Cholesterol** | `mmol/L` | `mg/dL ÷ 38.67 = mmol/L` | `160–189 mg/dL ≈ 4.1–4.9 mmol/L` |
| **Triglycerides** | `mmol/L` | `mg/dL ÷ 88.57 = mmol/L` | `150 ≈ 1.7`, `175 ≈ 2.0 mmol/L` |
| **ApoB / Lp(a)** | `g/L` · `nmol/L` | `ApoB mg/dL ÷ 100 = g/L` | `ApoB ≥1.2 g/L`; `Lp(a) ≥125 nmol/L` |
| **Glucose** | `mmol/L` | `mg/dL ÷ 18.02 = mmol/L` | Emergency hyperglycaemia `≥25 mmol/L` |
| **Calcium (adjusted)** | `mmol/L` | `mg/dL ÷ 4.0 = mmol/L` | HypoPT target `~2.0–2.2 mmol/L` (no unlabeled `mg/dL` parens) |
| **Serum Urate (SUA)** | `mmol/L` | `mg/dL × 0.0595 = mmol/L` | ULT `<0.36 mmol/L` (tophi `<0.30 mmol/L`) |
| **Haemoglobin (Hb)** | `g/dL` | `g/L ÷ 10 = g/dL` | HK HA standard: M `13–17`, F `11.5–15.5 g/dL` |
| **Platelets (Plt)** | `×10⁹/L` | Numerically equal to `K/µL` | Always show `/L` on calculator inputs |
| **ALT / AST** | `U/L` | Standard enzyme units | HK ALT ULN: `35 (M) / 25 (F)` · AST ULN: `40` |
| **eGFR / CrCl** | Defined in Glossary | `eGFR ≠ Cockcroft-Gault CrCl` | **Keep inline `eGFR`/`CrCl` thresholds concise**—do not spam `mL/min/1.73 m²` on every row |

*(Note: Topical drug concentrations like phenazone `40 mg/g` ear drops and immunoassay drug levels/ferritin in `ng/mL` [= `µg/L`] are valid and should NOT be misconverted.)*

---

## 3. Conflict Resolution Policy (Newest Publication Date Wins)

Whenever two guidelines overlap and give conflicting cutoffs, drug preferences, or diagnostic rules:

1. **Compare Dates Deterministically**: Compare the ISO date (`YYYY-MM` or `YYYY-MM-DD`). Use `lastUpdatedDate` when a substantive surveillance update/amendment modified the recommendation; otherwise use `publishedDate`.
2. **Newest Date Governs**: Adopt the **newer** guideline's stance as the primary clinical recommendation across summaries and comparison takeaways.
3. **Always Record Both Stances**: Never silently overwrite history. Add a structured entry to `jurisdictionConflicts[]` on **both** affected guidelines in `src/guidelines/provenance.ts` noting:
   - `topic`: Exact clinical question.
   - `peerSlug`: Counterpart guideline slug.
   - `localStance` / `peerStance`: Concise side-by-side positions with dates.
   - `implication`: Clear guidance stating that the newer publication date takes precedence.
4. **Log Shifts in `changeLog[]`**: Record `previousValue` → `currentValue` whenever a conflict update changes a cutoff or recommendation shown to clinicians.
5. **Direct Edition Replacement**: If a newer document directly replaces an older edition from the same issuer, follow the **Retire / Supersede** playbook below.

---

## 4. Specialty Classification Matrix (8 Specialties)

Assign every guideline to **exactly one** key defined in `src/guidelines/categories.ts`:

| Specialty Key | Scope |
| :--- | :--- |
| `Cardiometabolic & Cardiovascular` | Hypertension, type 2 DM, primary CVD prevention, chest pain/ACS, atrial fibrillation |
| `Respiratory & ENT` | COPD, asthma, acute cough, acute sinusitis, otitis media, sore throat |
| `Infectious Disease & Hepatology` | Chronic hepatitis B, post-exposure prophylaxis, UTI, cellulitis, insect bites/stings |
| `Rheumatology & MSK` | Primary care MSK, gout, rheumatoid arthritis, SLE/lupus nephritis, low back pain |
| `Renal & Endocrine` | CKD anaemia, chronic hypoparathyroidism |
| `Women's Health (OB/GYN)` | Premenopausal abnormal uterine bleeding, uterine leiomyoma |
| `Paediatrics` | Acute paediatric assessment & fluid triage (e.g., fever / gastroenteritis under 5s) |
| `Dermatology` | Acne vulgaris and dermatological therapeutics |

When a single specialty exceeds ~10 guidelines or splits cleanly across unrelated care pathways, update `SPECIALTY_ORDER` and `SPECIALTY_META` in `src/guidelines/categories.ts`—all sidebar accordions, hub filters, and validators adapt automatically.

---

## 5. Lifecycle Playbooks

### Playbook A — Add a New Guideline

- [ ] **1. Verify Source Archive**: Confirm the raw HTML attachment exists inside `public/assets/aistudio/<filename>.html`. Do **not** rename or remove it.
- [ ] **2. Check Duplicates & Overlaps**: Search `src/guidelines/provenance.ts` for matching `canonicalId`, topic keywords, and overlapping peers. If the same `canonicalId` already exists, switch to **Playbook B (Update)** or **Playbook C (Retire / Supersede)**.
- [ ] **3. Classify Specialty**: Pick one valid specialty key from Section 4.
- [ ] **4. Build Guideline Page**: Create `src/guidelines/<PascalName>Page.tsx`.
  - Reuse `TopicOverview`, `SectionCard`, `SpectrumBar`, `AlgorithmFlowchart`, `SeverityTierCards`, `ReferralTriage`, `CollapsiblePearls`, `ResponsiveMatrix`, and `ToolPrimitives` from `src/components/clinical`.
  - Ensure every `toc[].id` and `searchEntries[].sectionId` matches a real `id="..."` attribute (`<TopicOverview>` supplies `overview` and `<ReferralTriage>` supplies `referrals` by default).
  - Apply all HK/UK English, `BD`/`TDS`/`QID`, no `OD`/`QD`/bare `U`/trailing `.0`, and HK SI conversions (Section 2).
- [ ] **5. Register Lazy Route**: Add `'<slug>': lazy(() => import('./<PascalName>Page').then((m) => ({ default: m.<PascalName>Page })))` in `src/guidelines/routes.ts`.
- [ ] **6. Register Catalog Entry**: Append metadata to `RAW_GUIDELINES` in `src/guidelines/registry.ts`. Keep `toolCount === toolNames.length` whenever `hasInteractiveTools` is `true`.
- [ ] **7. Add Provenance Record**: Add `'<slug>'` to `GUIDELINE_PROVENANCE` in `src/guidelines/provenance.ts` with `canonicalId`, `issuer`, `jurisdiction`, `versionLabel`, `status`, ISO dates, exact `sourceAttachment`, `relatedSlugs`, `overlapTopics`, `jurisdictionConflicts`, `changeLog`, `keyThresholds`, and `drugSummary`.
- [ ] **8. Apply Newest-Date Conflict Check**: For every overlapping peer, compare dates (Section 3) and add `jurisdictionConflicts[]` on both sides if guidance diverges.
- [ ] **9. Run Verification Gate**: Execute `npm run validate && npm run lint && npm run build`. Fix all errors and warnings before finishing.

### Playbook B — Incrementally Update an Existing Guideline

- [ ] **1. Read Baseline Metadata First**: Open only the guideline's block in `src/guidelines/provenance.ts` (`sourceAttachment`, `keyThresholds`, `drugSummary`, `changeLog`)—avoid reading thousands of unchanged JSX lines blindly.
- [ ] **2. Diff Incoming Source**: Compare the newly supplied guideline HTML against `keyThresholds`, `drugSummary`, and `changeLog` to isolate exact deltas (thresholds, drug additions/removals, new surveillance links).
- [ ] **3. Preserve Old Archive**: Keep the previous HTML file untouched in `public/assets/aistudio/`. Point `sourceAttachment` to the newest attachment file path.
- [ ] **4. Apply Surgical Content Edits**: Patch only the affected sections/calculators in `src/guidelines/<PascalName>Page.tsx`. Verify calculator math if any input unit or cutoff changes!
- [ ] **5. Update Provenance & Registry**:
  - Append structured `changeLog[]` items (`date`, `sectionId`, `type`, `summary`, `previousValue`, `currentValue`, `rationale`).
  - Update `keyThresholds[]`, `drugSummary[]`, `versionLabel`, `lastUpdatedDate`, `lastVerifiedDate`, and `status: 'updated'`.
  - Update `editionBadge`, `sourceLine`, `keyStats`, or `summary` in `registry.ts` only if headline values changed.
- [ ] **6. Re-Check Peer Conflicts**: Compare the new `lastUpdatedDate` against all `relatedSlugs` peers per Section 3.
- [ ] **7. Run Verification Gate**: Execute `npm run validate && npm run lint && npm run build`.

### Playbook C — Retire / Supersede a Guideline

- [ ] **1. Never Delete Deep Links or Archives**: Keep the existing route in `routes.ts`, the existing entry in `registry.ts`, and the raw HTML attachment in `public/assets/aistudio/` so historical links and provenance audits stay intact.
- [ ] **2. Mark Superseded Status**: In `src/guidelines/provenance.ts`, set:
  - `status: 'superseded'`
  - `supersededBy: '<newer-canonical-id>'`
  - Add `<newer-slug>` to `relatedSlugs`
  - Append an `editorial` entry in `changeLog[]` documenting the replacement date and peer link.
- [ ] **3. Link From Replacement**: On the newer guideline, set `supersedes: '<old-canonical-id>'` and include the old slug in `relatedSlugs`.
- [ ] **4. Update Conflict Precedence**: Ensure the newer guideline's clinical stance governs any overlapping comparisons (Section 3).
- [ ] **5. Run Verification Gate**: Execute `npm run validate && npm run lint && npm run build`.

### Playbook D — Validation & Failure Recovery

Always run this sequence in order before finishing any task:

```bash
npm run validate   # Integrity checks + clinical safety & HK/UK SI linter
npm run lint       # TypeScript strict type check (tsc --noEmit)
npm run build      # Production Vite build (checks lazy chunks & ?raw imports)
```

| Error Pattern | Root Cause | Exact Fix |
| :--- | :--- | :--- |
| `Duplicate slug` / `Duplicate canonicalId` | Two entries share an ID | Choose a unique kebab-case `slug` / uppercase `canonicalId`, or switch to Playbook B (Update). |
| `Invalid specialty "..."` | Key missing from `SPECIALTY_ORDER` | Use one of the 8 keys in `src/guidelines/categories.ts` (check apostrophe quoting). |
| `toolCount !== toolNames.length` | Out-of-sync tool count badge | Make `toolCount` match the exact length of `toolNames[]`. |
| `Missing lazy route` / `Orphan route` | `registry.ts` and `routes.ts` diverged | Ensure every `slug` exists in both `registry.ts` and `routes.ts`. |
| `Missing preserved attachment on disk` | Broken `sourceAttachment` path | Verify exact filename under `public/assets/aistudio/` and prefix with `/assets/aistudio/`. |
| `Unresolved relatedSlugs / peerSlug` | Typo in cross-link slug | Match the exact target `slug` declared in `registry.ts`. |
| `Section id "..." not literally found` | TOC/search anchor mismatch | Add matching `id="..."` to the target `<SectionCard>` or JSX block. |
| `[SAFETY] Do-Not-Use OD / QD / QDS` | Forbidden dosing shorthand | Replace `OD`/`QD` → `once daily`; `QDS` → `QID`. |
| `[SAFETY] Trailing .0 / bare U / µg / ml / mM` | Formatting safety violation | Strip `.0`, write `units` (not `U`), `mcg`, `mL`, and `mmol/L`. |
| `[SAFETY] US drug name / spelling / CRP mg/dL` | Regional or unit drift | Convert to HK/UK terms and HK SI units (`mg/L`, `mg/mmol`, `mmol/L`). |
| `Missing root AGENTS.md` | Canonical doc deleted/emptied | Restore root `AGENTS.md` (required for the in-app `?raw` viewer). |
| `tsc --noEmit` prop error on `SectionCard` | Invalid prop (e.g. `noPadding`) | Use `bodyClassName=""` or inspect `src/components/clinical/SectionCard.tsx`. |

---

## 6. Copy-Ready Templates

### Lazy Route (`src/guidelines/routes.ts`)

```ts
'<slug>': lazy(() => import('./<PascalName>Page').then((m) => ({ default: m.<PascalName>Page }))),
```

### Provenance Record (`src/guidelines/provenance.ts`)

```ts
'<slug>': {
  canonicalId: 'ISSUER-CODE-YYYY',
  issuer: 'Full Issuing Society Name',
  jurisdiction: 'HK', // 'HK' | 'UK-NICE' | 'EU' | 'US' | 'Global'
  versionLabel: 'YYYY Update',
  status: 'updated', // 'active' | 'updated' | 'review-due' | 'superseded'
  publishedDate: 'YYYY-MM',
  lastUpdatedDate: 'YYYY-MM',
  lastVerifiedDate: 'YYYY-MM',
  nextReviewDate: 'YYYY',
  sourceAttachment: '/assets/aistudio/<exact-filename>.html',
  relatedSlugs: [],
  overlapTopics: [],
  jurisdictionConflicts: [],
  changeLog: [
    {
      id: '<slug>-yyyy-change',
      date: 'YYYY-MM',
      sectionId: 'overview',
      type: 'new', // 'threshold' | 'drug' | 'new' | 'removal' | 'editorial'
      summary: 'Concise clinical summary of the update.',
      previousValue: 'Prior value (optional)',
      currentValue: 'Updated HK SI value',
    },
  ],
  keyThresholds: [
    { metric: 'Metric Name', context: 'Population', value: '<X', unit: 'mmol/L', sectionId: 'overview' },
  ],
  drugSummary: [
    { name: 'Generic UK Name', drugClass: 'Class', role: '1st-line role', keyConstraint: 'Safety floor', sectionId: 'pharmacology' },
  ],
},
```

### Repository Map (Mental Model)

- `AGENTS.md` — Canonical agent-facing rules & playbooks (imported verbatim into `#/agent-guide`).
- `public/assets/aistudio/` — Preserved raw source HTML archive (never delete or rename).
- `src/guidelines/categories.ts` — Single source of truth for the 8 specialties & status/jurisdiction labels.
- `src/guidelines/registry.ts` — Guideline display metadata, TOC, evidence keys, and search entries.
- `src/guidelines/provenance.ts` — Structured agent-diffable provenance, conflicts, thresholds, drugs, and change logs.
- `src/guidelines/routes.ts` — Lazy-loaded route map for all guidelines, Component Kit, and Agent Guide.
- `src/components/clinical/` — Shared UI primitives (`ResponsiveMatrix`, `GlossaryModal`, `ProvenanceBar`, `ChangeLogDrawer`, `CompareRelatedModal`, `GuidelineErrorBoundary`, `LayoutShell`).
- `scripts/validate-guidelines.mjs` — Automated integrity + clinical safety linter (`npm run validate`).
