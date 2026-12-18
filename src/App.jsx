import React, { useState, useCallback, useEffect, Suspense, lazy } from 'react';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { generateSample100Recipients } from './utils/sampleData';

const RecipientManager = lazy(() =>
  import('./components/RecipientManager').then((m) => ({ default: m.RecipientManager }))
);
const VisualEditor = lazy(() =>
  import('./components/VisualEditor').then((m) => ({ default: m.VisualEditor }))
);
const BatchExporter = lazy(() =>
  import('./components/BatchExporter').then((m) => ({ default: m.BatchExporter }))
);
const HowToUse = lazy(() =>
  import('./components/HowToUse').then((m) => ({ default: m.HowToUse }))
);

const STORAGE_KEY_FIELDS = 'batchcert_fields_v1';

const defaultFieldStyle = (index, total) => ({
  enabled: true,
  x: 50,
  y: Math.round(35 + index * (45 / Math.max(total, 1))),
  fontSize: index === 0 ? 58 : 26,
  fontFamily: index === 0 ? 'Playfair Display' : 'Montserrat',
  color: index === 0 ? '#0f172a' : '#334155',
  align: 'center',
  fontWeight: index === 0 ? '700' : '600',
  fontStyle: 'normal',
  isUppercase: false,
  shadow: false,
  maxWidthPct: 85
});

const getInitialView = () => {
  if (typeof window === 'undefined') return { showLanding: true, currentPage: 'app' };
  const params = new URLSearchParams(window.location.search);
  const hash = window.location.hash;
  if (params.get('start') === '1' || hash === '#app') {
    return { showLanding: false, currentPage: 'app' };
  }
  if (params.get('guide') === '1' || hash === '#guide') {
    return { showLanding: false, currentPage: 'howToUse' };
  }
  return { showLanding: true, currentPage: 'app' };
};

const loadSavedFields = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FIELDS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export function App() {
  const initial = getInitialView();
  const [showLanding, setShowLanding] = useState(initial.showLanding);
  const [currentPage, setCurrentPage] = useState(initial.currentPage);
  const [activeTab, setActiveTab] = useState('recipients');
  const [templateDataUrl, setTemplateDataUrl] = useState(null);
  const [fields, setFields] = useState(loadSavedFields);
  const [recipients, setRecipients] = useState([]);
  const [selectedRecipientIdx, setSelectedRecipientIdx] = useState(0);
  const [mappedColumns, setMappedColumns] = useState([]);

  // Sync saved fields to localStorage so layout tweaks survive accidental refreshes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_FIELDS, JSON.stringify(fields));
    } catch {
      // Ignore quota/private mode errors
    }
  }, [fields]);

  // Support browser Back/Forward between landing, workspace, and guide
  useEffect(() => {
    const onPopState = () => {
      const next = getInitialView();
      setShowLanding(next.showLanding);
      setCurrentPage(next.currentPage);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openApp = useCallback((initialTab = 'recipients') => {
    setShowLanding(false);
    setCurrentPage('app');
    setActiveTab(initialTab);
    if (window.location.hash !== '#app') {
      window.history.pushState(null, '', '/#app');
    }
  }, []);

  const openLanding = useCallback(() => {
    setShowLanding(true);
    setCurrentPage('app');
    window.history.pushState(null, '', '/');
  }, []);

  const openGuide = useCallback(() => {
    setShowLanding(false);
    setCurrentPage('howToUse');
    window.history.pushState(null, '', '/#guide');
  }, []);

  // Merge new column headers with any existing field positions/styles by column name
  const handleColumnsApplied = useCallback((columns) => {
    setMappedColumns(columns);

    if (columns.length === 0) {
      setFields((prev) => prev.filter((f) => f.isStatic));
      return;
    }

    setFields((prev) => {
      const prevById = new Map(prev.map((f) => [f.id, f]));
      const columnFields = columns.map((col, index) => {
        const existing = prevById.get(col);
        if (existing) return existing;
        return {
          id: col,
          label: col,
          ...defaultFieldStyle(index, columns.length)
        };
      });
      const staticFields = prev.filter((f) => f.isStatic);
      return [...columnFields, ...staticFields];
    });
  }, []);

  const handleLoadSampleWorkspace = useCallback(() => {
    const sample = generateSample100Recipients();
    const cols = ['name', 'course', 'date', 'certId'];
    setRecipients(sample);
    setSelectedRecipientIdx(0);
    handleColumnsApplied(cols);
    openApp('recipients');
  }, [handleColumnsApplied, openApp]);

  const loadingFallback = (
    <div className="glass-panel" style={{ padding: '48px', textAlign: 'center', color: '#94a3b8' }}>
      Loading workspace...
    </div>
  );

  if (showLanding) {
    return (
      <LandingPage
        onGetStarted={() => openApp('recipients')}
        onTrySample={handleLoadSampleWorkspace}
        onNavigateHowToUse={openGuide}
        hasActiveData={recipients.length > 0}
      />
    );
  }

  if (currentPage === 'howToUse') {
    return (
      <Suspense fallback={loadingFallback}>
        <HowToUse onBack={() => openApp(activeTab)} />
      </Suspense>
    );
  }

  return (
    <div style={{ minHeight: '100vh', padding: '0 20px 40px 20px', maxWidth: '1400px', margin: '0 auto' }}>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        recipientCount={recipients.length}
        hasTemplate={Boolean(templateDataUrl)}
        onOpenHowToUse={openGuide}
        onGoHome={openLanding}
      />

      <main className="animate-fade">
        <Suspense fallback={loadingFallback}>
          {activeTab === 'recipients' && (
            <RecipientManager
              recipients={recipients}
              setRecipients={setRecipients}
              setSelectedRecipientIdx={setSelectedRecipientIdx}
              onColumnsApplied={handleColumnsApplied}
              mappedColumns={mappedColumns}
              onNextStep={() => setActiveTab('editor')}
            />
          )}

          {activeTab === 'editor' && (
            <VisualEditor
              templateDataUrl={templateDataUrl}
              setTemplateDataUrl={setTemplateDataUrl}
              fields={fields}
              setFields={setFields}
              recipients={recipients}
              selectedRecipientIdx={selectedRecipientIdx}
              setSelectedRecipientIdx={setSelectedRecipientIdx}
              onNextStep={() => setActiveTab('export')}
              onGoToImport={() => setActiveTab('recipients')}
            />
          )}

          {activeTab === 'export' && (
            <BatchExporter
              templateDataUrl={templateDataUrl}
              fields={fields}
              recipients={recipients}
              mappedColumns={mappedColumns}
              onGoToImport={() => setActiveTab('recipients')}
              onGoToEditor={() => setActiveTab('editor')}
            />
          )}
        </Suspense>
      </main>
    </div>
  );
}

export default App;
