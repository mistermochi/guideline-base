import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { GuidelineErrorBoundary, LayoutShell } from './components/clinical';
import { HomeHub } from './components/HomeHub';
import { GUIDELINES } from './guidelines/registry';
import {
  AgentGuidePageLazy,
  DesignSystemGuideLazy,
  GUIDELINE_ROUTES,
  UpdatesConflictsPageLazy,
} from './guidelines/routes';

const THEME_KEY = 'clinical-suite-theme';
const RECENT_KEY = 'clinical-suite-recent';
const BASE_TITLE = 'Clinical Reference Suite — Unified Guideline Hub';

function parseHash(): { route: string; sectionId?: string } {
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (!raw) return { route: 'home' };
  const [routePart, sectionPart] = raw.split('#');
  const route = routePart || 'home';
  return { route, sectionId: sectionPart || undefined };
}

function getInitialDarkMode(): boolean {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // Ignore storage access errors in restricted iframes
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

function getInitialRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function GuidelineLoadingSkeleton() {
  return (
    <div
      className="space-y-4 animate-pulse"
      role="status"
      aria-live="polite"
      aria-label="Loading guideline reference"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-6 space-y-3">
        <div className="h-3 w-40 bg-slate-200 dark:bg-slate-800 rounded-xs" />
        <div className="h-7 w-2/3 bg-slate-200 dark:bg-slate-800 rounded-xs" />
        <div className="h-4 w-full bg-slate-100 dark:bg-slate-800/70 rounded-xs" />
        <div className="grid grid-cols-3 gap-3 pt-2">
          <div className="h-14 bg-slate-100 dark:bg-slate-800/70 rounded-xs" />
          <div className="h-14 bg-slate-100 dark:bg-slate-800/70 rounded-xs" />
          <div className="h-14 bg-slate-100 dark:bg-slate-800/70 rounded-xs" />
        </div>
      </div>
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-6 h-56" />
    </div>
  );
}

export default function App() {
  const [{ route, sectionId }, setLocation] = useState<{ route: string; sectionId?: string }>(parseHash);
  const [darkMode, setDarkMode] = useState<boolean>(getInitialDarkMode);
  const [recentSlugs, setRecentSlugs] = useState<string[]>(getInitialRecent);

  // Sync dark mode class on <html> and persist preference
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage access errors
    }
  }, [darkMode]);

  // Listen to browser hash navigation (back/forward or deep links)
  useEffect(() => {
    const onHashChange = () => setLocation(parseHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const activeGuideline = useMemo(
    () => GUIDELINES.find((g) => g.slug === route) ?? null,
    [route]
  );

  // Update browser tab title & PDF export filename per active guideline
  useEffect(() => {
    if (activeGuideline) {
      const id = activeGuideline.provenance?.canonicalId;
      document.title = id
        ? `${activeGuideline.shortTitle} (${id}) · Clinical Reference`
        : `${activeGuideline.shortTitle} · Clinical Reference`;
    } else if (route === 'design-system') {
      document.title = 'Component Kit · Clinical Reference Suite';
    } else if (route === 'agent-guide') {
      document.title = 'Agent Guide · Clinical Reference Suite';
    } else if (route === 'updates') {
      document.title = "What's New & Review Queue · Clinical Reference Suite";
    } else {
      document.title = BASE_TITLE;
    }
  }, [activeGuideline, route]);

  // Track recently viewed guidelines
  useEffect(() => {
    if (!activeGuideline) return;
    setRecentSlugs((prev) => {
      const next = [activeGuideline.slug, ...prev.filter((s) => s !== activeGuideline.slug)].slice(0, 6);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  }, [activeGuideline]);

  // Deterministic anchor scrolling compatible with lazy-loaded route chunks
  useEffect(() => {
    if (!sectionId) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    const scrollIfReady = () => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return true;
      }
      return false;
    };

    if (scrollIfReady()) return;

    const observer = new MutationObserver(() => {
      if (scrollIfReady()) {
        observer.disconnect();
        window.clearTimeout(timeoutId);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const timeoutId = window.setTimeout(() => observer.disconnect(), 4000);

    return () => {
      observer.disconnect();
      window.clearTimeout(timeoutId);
    };
  }, [route, sectionId]);

  const handleNavigate = useCallback((nextRoute: string, nextSectionId?: string) => {
    const targetHash =
      nextRoute === 'home'
        ? '#/'
        : nextSectionId
        ? `#/${nextRoute}#${nextSectionId}`
        : `#/${nextRoute}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setLocation({ route: nextRoute, sectionId: nextSectionId });
  }, []);

  const renderPage = () => {
    if (route === 'design-system') {
      return (
        <GuidelineErrorBoundary
          routeKey="design-system"
          onGoHome={() => handleNavigate('home')}
        >
          <Suspense fallback={<GuidelineLoadingSkeleton />}>
            <DesignSystemGuideLazy />
          </Suspense>
        </GuidelineErrorBoundary>
      );
    }

    if (route === 'agent-guide') {
      return (
        <GuidelineErrorBoundary
          routeKey="agent-guide"
          onGoHome={() => handleNavigate('home')}
        >
          <Suspense fallback={<GuidelineLoadingSkeleton />}>
            <AgentGuidePageLazy
              guidelines={GUIDELINES}
              onNavigate={handleNavigate}
            />
          </Suspense>
        </GuidelineErrorBoundary>
      );
    }

    if (route === 'updates') {
      return (
        <GuidelineErrorBoundary
          routeKey="updates"
          onGoHome={() => handleNavigate('home')}
        >
          <Suspense fallback={<GuidelineLoadingSkeleton />}>
            <UpdatesConflictsPageLazy
              guidelines={GUIDELINES}
              onNavigate={handleNavigate}
            />
          </Suspense>
        </GuidelineErrorBoundary>
      );
    }

    const LazyGuidelinePage = GUIDELINE_ROUTES[route];
    if (LazyGuidelinePage && activeGuideline) {
      return (
        <GuidelineErrorBoundary
          routeKey={activeGuideline.slug}
          onGoHome={() => handleNavigate('home')}
        >
          <Suspense fallback={<GuidelineLoadingSkeleton />}>
            <LazyGuidelinePage />
          </Suspense>
        </GuidelineErrorBoundary>
      );
    }

    return (
      <HomeHub
        guidelines={GUIDELINES}
        recentSlugs={recentSlugs}
        onNavigate={handleNavigate}
      />
    );
  };

  return (
    <LayoutShell
      guidelines={GUIDELINES}
      activeGuideline={activeGuideline}
      activeRoute={
        activeGuideline
          ? activeGuideline.slug
          : route === 'design-system'
          ? 'design-system'
          : route === 'agent-guide'
          ? 'agent-guide'
          : route === 'updates'
          ? 'updates'
          : 'home'
      }
      onNavigate={handleNavigate}
      darkMode={darkMode}
      onToggleTheme={() => setDarkMode((d) => !d)}
    >
      {renderPage()}
    </LayoutShell>
  );
}
