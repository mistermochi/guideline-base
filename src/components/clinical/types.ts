import type { ReactNode } from 'react';

export type GuidelineCategory =
  | 'Cardiometabolic & Cardiovascular'
  | 'Respiratory & ENT'
  | 'Infectious Disease & Hepatology'
  | 'Rheumatology & MSK'
  | 'Renal & Endocrine'
  | "Women's Health (OB/GYN)"
  | 'Paediatrics'
  | 'Dermatology';

export type JurisdictionCode = 'HK' | 'UK-NICE' | 'EU' | 'US' | 'Global';

export type GuidelineStatus = 'active' | 'updated' | 'review-due' | 'superseded';

export type ChangeType = 'threshold' | 'drug' | 'removal' | 'new' | 'editorial';

export interface ChangeLogEntry {
  id: string;
  date: string;
  sectionId: string;
  type: ChangeType;
  summary: string;
  previousValue?: string;
  currentValue?: string;
  rationale?: string;
}

export interface KeyThreshold {
  metric: string;
  context: string;
  value: string;
  unit?: string;
  evidenceGrade?: string;
  sectionId: string;
}

export interface DrugSummaryItem {
  name: string;
  drugClass: string;
  role: string;
  keyConstraint?: string;
  sectionId: string;
}

export interface JurisdictionConflict {
  topic: string;
  peerSlug: string;
  localStance: string;
  peerStance: string;
  implication: string;
}

export interface GuidelineProvenance {
  canonicalId: string;
  issuer: string;
  jurisdiction: JurisdictionCode;
  versionLabel: string;
  status: GuidelineStatus;
  publishedDate: string;
  lastUpdatedDate: string;
  lastVerifiedDate: string;
  nextReviewDate?: string;
  officialUrl?: string;
  sourceAttachment: string;
  supersedes?: string;
  supersededBy?: string;
  relatedSlugs: string[];
  overlapTopics: string[];
  jurisdictionConflicts: JurisdictionConflict[];
  changeLog: ChangeLogEntry[];
  keyThresholds: KeyThreshold[];
  drugSummary: DrugSummaryItem[];
}

export type ClinicalTone =
  | 'ink'
  | 'emerald'
  | 'sky'
  | 'amber'
  | 'orange'
  | 'red'
  | 'teal'
  | 'slate';

export interface EvidenceKeyItem {
  badge: string;
  tone: Exclude<ClinicalTone, 'ink' | 'orange' | 'teal'>;
  title: string;
  description: ReactNode;
}

export interface TocItem {
  id: string;
  label: string;
}

export interface SearchEntry {
  label: string;
  sublabel?: string;
  sectionId: string;
  keywords: string;
}

export interface GuidelineMeta {
  slug: string;
  shortTitle: string;
  title: string;
  headerBrand: string;
  headerSubtitle: string;
  sourceLine: string;
  audienceTag: string;
  editionBadge: string;
  category: GuidelineCategory;
  accentTone: ClinicalTone;
  hasInteractiveTools: boolean;
  toolCount?: number;
  toolNames?: string[];
  summary: string;
  keyStats: Array<{ label: string; value: string; tone?: ClinicalTone }>;
  suiteIndexTitle: string;
  suiteIndexItems: string[];
  toc: TocItem[];
  evidenceModalTitle: string;
  evidenceButtonLabel: string;
  evidenceItems: EvidenceKeyItem[];
  searchEntries: SearchEntry[];
  searchPlaceholder: string;
  provenance?: GuidelineProvenance;
}

export interface CoreParameter {
  label: string;
  value: string;
  sublabel?: string;
  tone?: ClinicalTone;
}

export interface BottomLineItem {
  tag: string;
  tone: ClinicalTone;
  content: ReactNode;
}

export interface SpectrumSegment {
  label: string;
  widthPct: number;
  tone: 'red' | 'orange' | 'amber' | 'hatch-amber' | 'hatch-red' | 'emerald' | 'sky' | 'teal' | 'slate' | 'ink' | 'dark-slate';
  title?: string;
  borderLeft?: 'white' | 'amber' | 'emerald' | 'none';
}

export interface SpectrumTick {
  label: string;
  leftPct?: number;
  align?: 'left' | 'right' | 'center';
  tone?: ClinicalTone;
  bold?: boolean;
}

export interface AlgoBranch {
  id: string;
  stepTag: string;
  title: string;
  subtitle?: string;
  tone: 'emerald' | 'sky' | 'amber' | 'orange' | 'red' | 'teal' | 'slate' | 'ink';
  highlight?: boolean;
  body: ReactNode;
  footer?: ReactNode;
}

export interface SeverityTierCardData {
  id: string;
  badge: string;
  title: string;
  subtitle?: string;
  tone: 'emerald' | 'amber' | 'orange' | 'red' | 'sky' | 'slate';
  criteria?: ReactNode;
  items: ReactNode[];
  footer?: ReactNode;
}

export interface ReferralPriorityColumn {
  priorityLabel: string;
  title: string;
  tone: 'red' | 'amber' | 'slate' | 'sky';
  items: ReactNode[];
}

export interface PearlItem {
  title: string;
  badge?: string;
  tone?: ClinicalTone;
  content: ReactNode;
}
