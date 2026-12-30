import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];
const warnings = [];

const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(root, rel));

const categoriesSrc = read('src/guidelines/categories.ts');
const registrySrc = read('src/guidelines/registry.ts');
const provenanceSrc = read('src/guidelines/provenance.ts');
const routesSrc = read('src/guidelines/routes.ts');
const indexHtml = read('index.html');
const layoutShellSrc = read('src/components/clinical/LayoutShell.tsx');

// 1. Parse valid specialties from categories.ts
const specOrderBlock = categoriesSrc.match(/export const SPECIALTY_ORDER[^=]*=\s*\[([\s\S]*?)\];/);
const validSpecialties = new Set(
  specOrderBlock
    ? [...specOrderBlock[1].matchAll(/"([^"]+)"|'([^']+)'/g)].map((m) => m[1] || m[2])
    : []
);
if (validSpecialties.size !== 8) {
  warnings.push(`Expected 8 specialties in SPECIALTY_ORDER, found ${validSpecialties.size}`);
}

// 2. Parse guideline blocks from registry.ts
const blocks = registrySrc.split(/\n  \{\n/).slice(1);
const slugSet = new Set();
const entries = [];

for (const block of blocks) {
  const slugMatch = block.match(/^\s*slug:\s*'([^']+)'/m);
  if (!slugMatch) continue;
  const slug = slugMatch[1];
  if (slugSet.has(slug)) {
    errors.push(`Duplicate slug in registry.ts: "${slug}"`);
  }
  slugSet.add(slug);

  const catMatch = block.match(/^\s*category:\s*(?:'([^']+)'|"([^"]+)")/m);
  const category = catMatch ? (catMatch[1] || catMatch[2]) : '';
  if (!validSpecialties.has(category)) {
    errors.push(`Invalid specialty "${category}" on guideline "${slug}"`);
  }

  const hasToolsMatch = block.match(/^\s*hasInteractiveTools:\s*(true|false)/m);
  const hasTools = hasToolsMatch?.[1] === 'true';
  const toolCountMatch = block.match(/^\s*toolCount:\s*(\d+)/m);
  const toolNamesMatch = block.match(/^\s*toolNames:\s*\[([^\]]*)\]/m);
  if (hasTools) {
    const toolCount = toolCountMatch ? Number(toolCountMatch[1]) : -1;
    const names = toolNamesMatch
      ? [...toolNamesMatch[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1])
      : [];
    if (toolCount !== names.length) {
      errors.push(
        `toolCount (${toolCount}) !== toolNames.length (${names.length}) on "${slug}"`
      );
    }
  }

  const tocIds = [...block.matchAll(/\{\s*id:\s*'([^']+)',\s*label:/g)].map((m) => m[1]);
  const searchIds = [...block.matchAll(/sectionId:\s*'([^']+)'/g)].map((m) => m[1]);
  entries.push({ slug, category, tocIds, searchIds });
}

// 3. Parse routes.ts lazy map
const routeMatches = [...routesSrc.matchAll(/^\s*'([^']+)':\s*lazy\(\(\)\s*=>\s*import\('\.\/([^']+)'\)/gm)];
const routeFileBySlug = new Map(routeMatches.map((m) => [m[1], `${m[2]}.tsx`]));

for (const e of entries) {
  const pageFile = routeFileBySlug.get(e.slug);
  if (!pageFile) {
    errors.push(`Missing lazy route in routes.ts for slug "${e.slug}"`);
    continue;
  }
  const relPage = `src/guidelines/${pageFile}`;
  if (!exists(relPage)) {
    errors.push(`Route page file missing: ${relPage} (slug "${e.slug}")`);
    continue;
  }
  const pageSrc = read(relPage);
  for (const id of new Set([...e.tocIds, ...e.searchIds])) {
    const re = new RegExp(`id=(?:\\{\\s*['"]${id}['"]\\s*\\}|['"]${id}['"])`);
    const providedByDefault =
      (id === 'overview' && /<TopicOverview\b/.test(pageSrc)) ||
      (id === 'referrals' && /<ReferralTriage\b/.test(pageSrc));
    if (!re.test(pageSrc) && !providedByDefault) {
      warnings.push(`Section id "${id}" in registry for "${e.slug}" not literally found in ${relPage}`);
    }
  }
}

for (const slug of routeFileBySlug.keys()) {
  if (!slugSet.has(slug)) {
    errors.push(`Orphan route in routes.ts not found in registry.ts: "${slug}"`);
  }
}

// 4. Parse provenance.ts records
const provKeys = [...provenanceSrc.matchAll(/^\s{2}'([^']+)':\s*\{/gm)].map((m) => m[1]);
const canonicalIds = new Set();

for (const slug of slugSet) {
  if (!provKeys.includes(slug)) {
    errors.push(`Missing provenance record in provenance.ts for slug "${slug}"`);
  }
}

for (const key of provKeys) {
  if (!slugSet.has(key)) {
    errors.push(`Orphan provenance record in provenance.ts: "${key}"`);
  }
}

for (const m of provenanceSrc.matchAll(/canonicalId:\s*'([^']+)'/g)) {
  if (canonicalIds.has(m[1])) {
    errors.push(`Duplicate canonicalId in provenance.ts: "${m[1]}"`);
  }
  canonicalIds.add(m[1]);
}

// 5. Verify preserved HTML source attachments exist
const attachments = [...provenanceSrc.matchAll(/sourceAttachment:\s*'([^']+)'/g)].map((m) => m[1]);
if (attachments.length !== slugSet.size) {
  errors.push(`Expected ${slugSet.size} sourceAttachment links, found ${attachments.length}`);
}
for (const att of attachments) {
  if (!att.startsWith('/assets/aistudio/')) {
    errors.push(`sourceAttachment must point to /assets/aistudio/: "${att}"`);
    continue;
  }
  const diskPath = path.join('public', att.slice(1));
  if (!exists(diskPath)) {
    errors.push(`Missing preserved attachment on disk: ${diskPath}`);
  }
}

// 6. Verify relatedSlugs references resolve
for (const m of provenanceSrc.matchAll(/relatedSlugs:\s*\[([^\]]*)\]/g)) {
  const refs = [...m[1].matchAll(/'([^']+)'/g)].map((r) => r[1]);
  for (const r of refs) {
    if (!slugSet.has(r)) {
      errors.push(`Unresolved relatedSlugs reference: "${r}"`);
    }
  }
}

// 7. Check for stale hardcoded "8 guidelines" copy
if (/combining 8 condensed/i.test(indexHtml)) {
  errors.push('Stale "combining 8 condensed" metadata found in index.html');
}
if (/All 8 Guidelines/i.test(layoutShellSrc)) {
  errors.push('Stale "All 8 Guidelines" comment or copy found in LayoutShell.tsx');
}

// 7b. Verify canonical single-source root AGENTS.md exists for #/agent-guide ?raw import
if (!exists('AGENTS.md') || !read('AGENTS.md').trim()) {
  errors.push('Missing or empty root AGENTS.md (required for in-app Agent Guide ?raw import)');
}

// 8. Clinical safety & HK/UK SI formatting linter across live guideline modules
const guidelineFiles = fs
  .readdirSync(path.join(root, 'src/guidelines'))
  .filter((f) => f.endsWith('.tsx') || f === 'registry.ts' || f === 'provenance.ts');

const safetyPatterns = [
  { name: 'Leaked regex backreference ($1/$2) — restore exact value from archived HTML', re: /(?<!US|HK|AU|CA|SG|NT)\$[0-9]/ },
  { name: 'Dangling mL/ unit without denominator', re: /\bmL\/(?=\s|['"`.,;)\]]|$)/ },
  { name: 'Do-Not-Use OD dosing abbreviation (use "once daily")', re: /\bOD\b/ },
  { name: 'Do-Not-Use QD dosing abbreviation (use "once daily")', re: /\bQD\b/ },
  { name: 'Non-standard QDS (standardize to QID alongside BD/TDS)', re: /\bQDS\b/i },
  { name: 'Microgram glyph µg (use "mcg")', re: /µg\b/ },
  { name: 'Lowercase ml (use "mL")', re: /(?:(?<![a-zA-Z0-9-])\d+(?:\.\d+)?|\$\{[^}]+\})\s*ml(?:\/kg|\/h|\/hr|\/d|\/day|\/min|\/stool|(?![a-zA-Z0-9-]))|(?<![a-zA-Z0-9-])ml\/(?:kg|h|hr|d|day|min|stool)\b/ },
  { name: 'mM shorthand (use "mmol/L")', re: /\b\d+(?:\.\d+)?\s*mM\b/ },
  { name: 'Trailing .0 zero on dose/lab', re: /\b\d+\.0\s*(?:mg|mcg|g|mL|mmol|IU|units|%)\b/ },
  { name: 'Bare U dose (use "units"; U/L is allowed)', re: /\b\d+(?:\.\d+)?\s*U(?:\b(?!\/L))/ },
  { name: 'US drug name (use paracetamol/adrenaline/co-trimoxazole)', re: /\b(?:acetaminophen|epinephrine|TMP-SMX)\b/i },
  { name: 'US clinical spelling (use HK/UK spelling)', re: /\b(?:diarrhea|edema|hematuria|hemorrhage|ischemia|hemoglobin|pediatrics?)\b/i },
  { name: 'CRP/UPCR US unit leakage (use mg/L or mg/mmol)', re: /(?:CRP[^,\n;]{0,20}mg\/dL|UPCR[^,\n;]{0,20}mg\/g)/ },
  { name: 'US mg/dL lipid target leakage (use mmol/L for LDL/HDL/non-HDL/TG, g/L for ApoB)', re: /\b(?:LDL(?:-C)?|non-HDL(?:-C)?|HDL(?:-C)?|ApoB)\s*(?:goal\s*)?(?:&lt;|&gt;|[<>≥≤=])\s*(?:5[0-9]|6[0-9]|7[0-9]|8[0-9]|9[0-9]|[1-9][0-9]{2})\b/i },
];

const walkTsFiles = (dirRel) => {
  const results = [];
  const fullDir = path.join(root, dirRel);
  if (!fs.existsSync(fullDir)) return results;
  for (const entry of fs.readdirSync(fullDir, { withFileTypes: true })) {
    const rel = path.posix.join(dirRel, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkTsFiles(rel));
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      results.push(rel);
    }
  }
  return results;
};

const safetyTargets = [
  ...guidelineFiles.map((gf) => `src/guidelines/${gf}`),
  ...walkTsFiles('src/components').filter((rel) => !rel.endsWith('GlossaryModal.tsx')),
];

for (const rel of safetyTargets) {
  const lines = read(rel).split('\n');
  lines.forEach((line, idx) => {
    for (const rule of safetyPatterns) {
      if (rule.re.test(line)) {
        errors.push(`[SAFETY] ${rule.name} at ${rel}:${idx + 1}`);
      }
    }
  });
}

// Check GlossaryModal separately for leaked backreferences & dangling units only
if (exists('src/components/clinical/GlossaryModal.tsx')) {
  const glossaryLines = read('src/components/clinical/GlossaryModal.tsx').split('\n');
  glossaryLines.forEach((line, idx) => {
    for (const rule of safetyPatterns.slice(0, 2)) {
      if (rule.re.test(line)) {
        errors.push(`[SAFETY] ${rule.name} at src/components/clinical/GlossaryModal.tsx:${idx + 1}`);
      }
    }
  });
}

console.log(`Validated ${entries.length} guidelines, ${validSpecialties.size} specialties, ${canonicalIds.size} canonical IDs, ${attachments.length} preserved HTML attachments.`);
if (warnings.length > 0) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const w of warnings) console.log(`  [WARN] ${w}`);
}
if (errors.length > 0) {
  console.error(`\nErrors (${errors.length}):`);
  for (const e of errors) console.error(`  [ERR]  ${e}`);
  process.exit(1);
}
console.log('All guideline integrity checks PASSED.');
