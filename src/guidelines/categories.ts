import type {
  ChangeType,
  ClinicalTone,
  GuidelineCategory,
  GuidelineStatus,
  JurisdictionCode,
} from '../components/clinical/types';

export interface SpecialtyConfig {
  label: GuidelineCategory;
  shortLabel: string;
  description: string;
  tone: ClinicalTone;
}

export const SPECIALTY_ORDER: GuidelineCategory[] = [
  'Cardiometabolic & Cardiovascular',
  'Respiratory & ENT',
  'Infectious Disease & Hepatology',
  'Rheumatology & MSK',
  'Renal & Endocrine',
  "Women's Health (OB/GYN)",
  'Paediatrics',
  'Dermatology',
];

export const SPECIALTY_META: Record<GuidelineCategory, SpecialtyConfig> = {
  'Cardiometabolic & Cardiovascular': {
    label: 'Cardiometabolic & Cardiovascular',
    shortLabel: 'Cardiometabolic',
    description: 'Hypertension, diabetes, primary CVD prevention, chest pain, and atrial fibrillation.',
    tone: 'ink',
  },
  'Respiratory & ENT': {
    label: 'Respiratory & ENT',
    shortLabel: 'Respiratory & ENT',
    description: 'Chronic airway disease, tinnitus, and acute upper / lower respiratory tract antimicrobial stewardship.',
    tone: 'sky',
  },
  'Infectious Disease & Hepatology': {
    label: 'Infectious Disease & Hepatology',
    shortLabel: 'ID & Hepatology',
    description: 'Chronic hepatitis B, MASLD/MASH, post-exposure prophylaxis, UTI, skin/soft tissue infection, and bites.',
    tone: 'teal',
  },
  'Rheumatology & MSK': {
    label: 'Rheumatology & MSK',
    shortLabel: 'Rheum & MSK',
    description: 'Primary care MSK, gout, rheumatoid arthritis, SLE/lupus nephritis, and low back pain.',
    tone: 'emerald',
  },
  'Renal & Endocrine': {
    label: 'Renal & Endocrine',
    shortLabel: 'Renal & Endocrine',
    description: 'CKD anemia management and chronic hypoparathyroidism.',
    tone: 'amber',
  },
  "Women's Health (OB/GYN)": {
    label: "Women's Health (OB/GYN)",
    shortLabel: "Women's Health",
    description: 'Premenopausal abnormal uterine bleeding and uterine leiomyoma pathways.',
    tone: 'orange',
  },
  Paediatrics: {
    label: 'Paediatrics',
    shortLabel: 'Paediatrics',
    description: 'Acute assessment and fluid/red-flag triage for children under 5 years.',
    tone: 'red',
  },
  Dermatology: {
    label: 'Dermatology',
    shortLabel: 'Dermatology',
    description: 'Evidence-based topical, oral, and stewardship regimens for acne vulgaris.',
    tone: 'slate',
  },
};

export const JURISDICTION_LABEL: Record<JurisdictionCode, string> = {
  HK: 'HK Local',
  'UK-NICE': 'UK NICE',
  EU: 'European',
  US: 'US ACC/AHA',
  Global: 'International',
};

export const JURISDICTION_FILTER_GROUPS = [
  { id: 'all', label: 'All Issuers' },
  { id: 'HK', label: 'Hong Kong' },
  { id: 'UK-NICE', label: 'UK NICE' },
  { id: 'intl', label: 'International' },
] as const;

export type JurisdictionFilter = (typeof JURISDICTION_FILTER_GROUPS)[number]['id'];

export function matchesJurisdictionFilter(
  code: JurisdictionCode | undefined,
  filter: JurisdictionFilter
): boolean {
  if (filter === 'all') return true;
  if (!code) return false;
  if (filter === 'intl') return code === 'EU' || code === 'US' || code === 'Global';
  return code === filter;
}

export const STATUS_META: Record<
  GuidelineStatus,
  { label: string; tone: ClinicalTone }
> = {
  updated: { label: 'Recently Updated', tone: 'emerald' },
  active: { label: 'Current', tone: 'sky' },
  'review-due': { label: 'Review Due', tone: 'amber' },
  superseded: { label: 'Superseded', tone: 'red' },
};

export const CHANGE_TYPE_META: Record<
  ChangeType,
  { label: string; tone: ClinicalTone }
> = {
  threshold: { label: 'Threshold', tone: 'amber' },
  drug: { label: 'Drug / Dose', tone: 'sky' },
  new: { label: 'New Rec', tone: 'emerald' },
  removal: { label: 'Removed / Avoid', tone: 'red' },
  editorial: { label: 'Editorial', tone: 'slate' },
};
