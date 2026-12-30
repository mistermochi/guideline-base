import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

/**
 * Route-level lazy loaders for all guideline pages and suite utility views.
 * Keeps initial bundle light and ensures every guideline chunk
 * loads on demand behind a Suspense fallback and ErrorBoundary.
 */
export const GUIDELINE_ROUTES: Record<string, LazyExoticComponent<ComponentType>> = {
  'hk-htn': lazy(() => import('./HkHypertensionPage').then((m) => ({ default: m.HkHypertensionPage }))),
  'hk-dm': lazy(() => import('./HkDiabetesPage').then((m) => ({ default: m.HkDiabetesPage }))),
  'gold-copd': lazy(() => import('./GoldCopdPage').then((m) => ({ default: m.GoldCopdPage }))),
  'gina-asthma': lazy(() => import('./GinaAsthmaPage').then((m) => ({ default: m.GinaAsthmaPage }))),
  'kdigo-anemia': lazy(() => import('./KdigoAnemiaPage').then((m) => ({ default: m.KdigoAnemiaPage }))),
  'nice-uti': lazy(() => import('./NiceUtiPage').then((m) => ({ default: m.NiceUtiPage }))),
  'ese-hypopt': lazy(() => import('./EseHypoptPage').then((m) => ({ default: m.EseHypoptPage }))),
  'nice-acne': lazy(() => import('./NiceAcnePage').then((m) => ({ default: m.NiceAcnePage }))),
  'hk-chb': lazy(() => import('./HkChbPage').then((m) => ({ default: m.HkChbPage }))),
  'hk-scas-pep': lazy(() => import('./HkScasPepPage').then((m) => ({ default: m.HkScasPepPage }))),
  'hk-msk': lazy(() => import('./HkMskPage').then((m) => ({ default: m.HkMskPage }))),
  'hkcog-aub': lazy(() => import('./HkcogAubPage').then((m) => ({ default: m.HkcogAubPage }))),
  'acc-aha-cvd': lazy(() => import('./AccAhaCvdPrevPage').then((m) => ({ default: m.AccAhaCvdPrevPage }))),
  'hk-gout': lazy(() => import('./HkGoutPage').then((m) => ({ default: m.HkGoutPage }))),
  'hkcog-fibroid': lazy(() => import('./HkcogFibroidPage').then((m) => ({ default: m.HkcogFibroidPage }))),
  'eular-ra': lazy(() => import('./EularRaPage').then((m) => ({ default: m.EularRaPage }))),
  'eular-sle': lazy(() => import('./EularSlePage').then((m) => ({ default: m.EularSlePage }))),
  'nice-cg95': lazy(() => import('./NiceCg95Page').then((m) => ({ default: m.NiceCg95Page }))),
  'nice-ng141': lazy(() => import('./NiceNg141Page').then((m) => ({ default: m.NiceNg141Page }))),
  'nice-ng182': lazy(() => import('./NiceNg182Page').then((m) => ({ default: m.NiceNg182Page }))),
  'nice-ng79': lazy(() => import('./NiceNg79Page').then((m) => ({ default: m.NiceNg79Page }))),
  'nice-ng91': lazy(() => import('./NiceNg91Page').then((m) => ({ default: m.NiceNg91Page }))),
  'nice-ng120': lazy(() => import('./NiceNg120Page').then((m) => ({ default: m.NiceNg120Page }))),
  'nice-ng84': lazy(() => import('./NiceNg84Page').then((m) => ({ default: m.NiceNg84Page }))),
  'nice-ng59': lazy(() => import('./NiceNg59Page').then((m) => ({ default: m.NiceNg59Page }))),
  'esc-af-2024': lazy(() => import('./EscAf2024Page').then((m) => ({ default: m.EscAf2024Page }))),
  'nice-ng143': lazy(() => import('./NiceNg143Page').then((m) => ({ default: m.NiceNg143Page }))),
  'nice-cg84': lazy(() => import('./NiceCg84Page').then((m) => ({ default: m.NiceCg84Page }))),
  'aao-hnsf-tinnitus': lazy(() => import('./AaoHnsfTinnitusPage').then((m) => ({ default: m.AaoHnsfTinnitusPage }))),
  'aga-masld': lazy(() => import('./AgaMasldPage').then((m) => ({ default: m.AgaMasldPage }))),
};

export const DesignSystemGuideLazy = lazy(() =>
  import('../components/DesignSystemGuide').then((m) => ({ default: m.DesignSystemGuide }))
);

export const AgentGuidePageLazy = lazy(() =>
  import('../components/AgentGuidePage').then((m) => ({ default: m.AgentGuidePage }))
);

export const UpdatesConflictsPageLazy = lazy(() =>
  import('../components/UpdatesConflictsPage').then((m) => ({ default: m.UpdatesConflictsPage }))
);


