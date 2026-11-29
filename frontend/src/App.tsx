import React, { useState, Suspense } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { AlertsBanner } from './components/AlertsBanner';
import { OnboardingModal } from './components/OnboardingModal';
import { SettingsModal } from './components/SettingsModal';
import { CompareModal } from './components/CompareModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPageView } from './views/LandingPageView';

import { AirProvider } from './context/AirContext';
import { useAirContext } from './hooks/useAirContext';
import { AlertCircle, Wind, CheckCircle2 } from 'lucide-react';

// Route-level code-splitting: Lazy load complex analytics, Recharts, and secondary views
const DashboardView = React.lazy(() =>
  import('./views/DashboardView').then((m) => ({ default: m.DashboardView }))
);
const AIAssistantView = React.lazy(() =>
  import('./views/AIAssistantView').then((m) => ({ default: m.AIAssistantView }))
);
const DailyPlannerView = React.lazy(() =>
  import('./views/DailyPlannerView').then((m) => ({ default: m.DailyPlannerView }))
);
const IndoorAirView = React.lazy(() =>
  import('./views/IndoorAirView').then((m) => ({ default: m.IndoorAirView }))
);
const SustainableLivingView = React.lazy(() =>
  import('./views/SustainableLivingView').then((m) => ({ default: m.SustainableLivingView }))
);
const ImpactTrackerView = React.lazy(() =>
  import('./views/ImpactTrackerView').then((m) => ({ default: m.ImpactTrackerView }))
);
const CommunityView = React.lazy(() =>
  import('./views/CommunityView').then((m) => ({ default: m.CommunityView }))
);

const ViewSuspenseFallback: React.FC = () => (
  <div className="min-h-[450px] flex flex-col items-center justify-center p-8 text-center space-y-3">
    <div className="w-10 h-10 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
    <p className="text-xs font-semibold text-slate-500">Loading atmospheric view module...</p>
  </div>
);

const AppWorkspace: React.FC = () => {
  const {
    currentTab,
    setCurrentTab,
    airData,
    userProfile,
    loading,
    error,
    toastMessage,
    loadAirQuality,
    handleSelectCity,
    handleSaveProfile,
    refreshCurrentCity,
    assistantPrompt,
    openAssistantWithTopic,
  } = useAirContext();

  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Accessibility: Skip to Main Content Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-emerald-700 focus:text-white focus:rounded-xl focus:shadow-xl focus:font-bold focus:text-xs focus:ring-2 focus:ring-white"
      >
        Skip to main content
      </a>

      {/* Screen Reader Live Telemetry Status Region */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {airData
          ? `Current air quality in ${airData.city}: US AQI ${airData.pollutants.aqi_us}, categorized as ${airData.pollutants.aqi_category}.`
          : 'Loading air quality data.'}
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-semibold animate-in slide-in-from-bottom-3 duration-200"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Render EITHER Landing Page OR App Workspace */}
      {currentTab === 'landing' ? (
        <LandingPageView
          airData={airData}
          userProfile={userProfile}
          onLaunchDashboard={() => setCurrentTab('dashboard')}
          onOpenAssistant={() => setCurrentTab('assistant')}
          onOpenOnboarding={() => setShowOnboarding(true)}
        />
      ) : (
        <>
          {/* Top Navigation Bar */}
          <Navbar
            airData={airData}
            userProfile={userProfile}
            loading={loading}
            onRefresh={refreshCurrentCity}
            onSelectCity={handleSelectCity}
            onOpenOnboarding={() => setShowOnboarding(true)}
            onOpenSettings={() => setShowSettings(true)}
            onOpenCompare={() => setShowCompare(true)}
            onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
            onNavigateToLanding={() => setCurrentTab('landing')}
          />

          {/* Atmospheric Context Alerts Banner */}
          {airData && (
            <AlertsBanner
              alerts={airData.alerts}
              onOpenAssistantWithTopic={openAssistantWithTopic}
            />
          )}

          {/* Main Body with Sidebar + Active Content View */}
          <div className="w-full px-3 sm:px-5 lg:px-6 py-5 flex-1 flex gap-5">
            {/* Navigation Sidebar */}
            <Sidebar
              currentTab={currentTab}
              onSelectTab={(tab) => {
                if (tab === 'settings') {
                  setShowSettings(true);
                } else {
                  setCurrentTab(tab);
                }
              }}
              airData={airData}
              mobileOpen={mobileMenuOpen}
              onCloseMobile={() => setMobileMenuOpen(false)}
              onOpenOnboarding={() => setShowOnboarding(true)}
            />

            {/* Content Area wrapped in ErrorBoundary & Suspense */}
            <main id="main-content" tabIndex={-1} className="flex-1 min-w-0 focus:outline-none">
              <ErrorBoundary fallbackTitle="Could not render view">
                {loading && !airData && (
                  <div className="min-h-[500px] flex flex-col items-center justify-center p-8 text-center space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-sm animate-pulse">
                      <Wind className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-lg text-slate-800">
                        Connecting to Atmospheric Sensors...
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm">
                        Fetching live US AQI, PM2.5 concentrations, and meteorological dispersion data.
                      </p>
                    </div>
                  </div>
                )}

                {error && !airData && (
                  <div className="p-8 bg-rose-50 border border-rose-200 rounded-3xl text-center space-y-4 max-w-md mx-auto my-12">
                    <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">Atmospheric Feed Unavailable</h3>
                      <p className="text-xs text-rose-800 mt-1">{error}</p>
                    </div>
                    <button
                      onClick={() => loadAirQuality('New Delhi', 28.6139, 77.209)}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-xs transition"
                    >
                      Load Default Delhi Hub
                    </button>
                  </div>
                )}

                {airData && (
                  <Suspense fallback={<ViewSuspenseFallback />}>
                    {currentTab === 'dashboard' && (
                      <DashboardView
                        airData={airData}
                        userProfile={userProfile}
                        onNavigateToAssistant={(topic) => openAssistantWithTopic(topic || '')}
                        onNavigateToTab={setCurrentTab}
                        onSelectCity={handleSelectCity}
                      />
                    )}

                    {currentTab === 'assistant' && (
                      <AIAssistantView
                        airData={airData}
                        userProfile={userProfile}
                        initialPrompt={assistantPrompt}
                      />
                    )}

                    {currentTab === 'planner' && (
                      <DailyPlannerView airData={airData} userProfile={userProfile} />
                    )}

                    {currentTab === 'indoor' && <IndoorAirView airData={airData} />}

                    {currentTab === 'sustainable' && (
                      <SustainableLivingView
                        userProfile={userProfile}
                        onNavigateToImpact={() => setCurrentTab('impact')}
                      />
                    )}

                    {currentTab === 'impact' && <ImpactTrackerView userProfile={userProfile} />}

                    {currentTab === 'community' && <CommunityView airData={airData} />}
                  </Suspense>
                )}
              </ErrorBoundary>
            </main>
          </div>

          {/* Footer for App Workspace */}
          <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
            <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
              <p>© 2026 AeroPulse Clean-Air Companion | Built with GenAI & Open Atmospheric Physics</p>
              <div className="flex items-center gap-4 text-[11px] text-slate-400">
                <button
                  onClick={() => setCurrentTab('landing')}
                  className="hover:text-emerald-700 underline"
                >
                  Back to Landing Page
                </button>
                <span>•</span>
                <span>WHO Guidelines</span>
                <span>•</span>
                <span>US EPA AQI Standard</span>
              </div>
            </div>
          </footer>
        </>
      )}

      {/* Global Modals */}
      <OnboardingModal
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        currentProfile={userProfile}
        onSaveProfile={handleSaveProfile}
      />

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        profile={userProfile}
        onSaveProfile={handleSaveProfile}
        onOpenOnboarding={() => setShowOnboarding(true)}
      />

      {airData && (
        <CompareModal
          isOpen={showCompare}
          onClose={() => setShowCompare(false)}
          currentAirData={airData}
        />
      )}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AirProvider>
      <AppWorkspace />
    </AirProvider>
  );
};

export default App;
