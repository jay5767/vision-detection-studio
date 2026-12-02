import React, { useState, useEffect } from 'react';
import { Sidebar, AppViewId } from './components/layout/Sidebar';
import { TopNavbar } from './components/layout/TopNavbar';

// Views
import { HomeView } from './views/HomeView';
import { VisionLabView } from './views/VisionLabView';
import { FitnessView } from './views/FitnessView';
import { ToolsView } from './views/ToolsView';
import { ExtrasView } from './views/ExtrasView';
import { ServicesView } from './views/ServicesView';
import { ReviewsView } from './views/ReviewsView';
import { ContactView } from './views/ContactView';
import { AuthProfileView } from './views/AuthProfileView';
import { OnboardingView } from './views/OnboardingView';

export const App: React.FC = () => {
  // Current active view
  const [currentView, setCurrentView] = useState<AppViewId>('home');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Sub-routing state for target tabs in Extras or Fitness
  const [extraTab, setExtraTab] = useState<string | undefined>(undefined);
  const [initialFitnessExercise, setInitialFitnessExercise] = useState<any>(undefined);

  // User state (persisted in localStorage)
  const [user, setUser] = useState<any>(() => {
    try {
      const saved = localStorage.getItem('omnivision_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Global cleanup when switching views or unloading
  const handleNavigate = (view: AppViewId, targetTab?: string) => {
    // Dispatch global stop event to immediately cancel all active camera frames, timers & audio
    window.dispatchEvent(new CustomEvent('omnivision:stop-all-media'));

    if (view === 'extras' && targetTab) {
      setExtraTab(targetTab);
    } else {
      setExtraTab(undefined);
    }

    if (view === 'fitness' && targetTab) {
      setInitialFitnessExercise(targetTab);
    }

    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = (userData: any) => {
    try {
      localStorage.setItem('omnivision_user', JSON.stringify(userData));
    } catch {
      // ignore
    }
    setUser(userData);
    handleNavigate('signin');
  };

  const handleLogout = () => {
    window.dispatchEvent(new CustomEvent('omnivision:stop-all-media'));
    try {
      localStorage.removeItem('omnivision_user');
    } catch {
      // ignore
    }
    setUser(null);
    handleNavigate('signin');
  };

  // Close all media on window unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      window.dispatchEvent(new CustomEvent('omnivision:stop-all-media'));
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  return (
    <div
      style={{
        backgroundColor: '#000000',
        color: '#f6f7f9',
        fontFamily: "'Manrope', sans-serif"
      }}
      className="min-h-screen flex selection:bg-[#7b39fc]/30 selection:text-white"
    >
      {/* 1. Fixed Left Sidebar */}
      <Sidebar
        currentView={currentView}
        onNavigate={handleNavigate}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        user={user}
      />

      {/* 2. Main Content Area (Offset by sidebar width on desktop) */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Navbar */}
        <TopNavbar
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onNavigate={handleNavigate}
          user={user}
        />

        {/* View Viewport Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {currentView === 'home' && <HomeView onNavigate={handleNavigate} />}
          {currentView === 'vision-lab' && <VisionLabView onNavigate={handleNavigate} />}
          {currentView === 'fitness' && (
            <FitnessView
              onNavigate={handleNavigate}
              initialExercise={initialFitnessExercise}
            />
          )}
          {currentView === 'tools' && <ToolsView onNavigate={handleNavigate} />}
          {currentView === 'extras' && (
            <ExtrasView
              onNavigate={handleNavigate}
              initialSubTab={extraTab}
            />
          )}
          {currentView === 'services' && <ServicesView onNavigate={handleNavigate} />}
          {currentView === 'reviews' && <ReviewsView />}
          {currentView === 'contact' && <ContactView />}
          {currentView === 'signin' && (
            <AuthProfileView
              user={user}
              onLogin={handleLogin}
              onLogout={handleLogout}
              onNavigate={handleNavigate}
            />
          )}
          {currentView === 'onboarding' && <OnboardingView onNavigate={handleNavigate} />}
        </main>

        {/* Global Footer */}
        <footer className="border-t border-white/5 py-6 px-6 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-300">OmniVision</span>
            <span>•</span>
            <span>100% On-Device Edge Computer Vision</span>
          </div>
          <div>
            Engineered by <strong className="text-slate-300">Ashutosh Pandey</strong>, <strong className="text-slate-300">Arin Badgujar</strong> &amp; <strong className="text-slate-300">Anshika Gupta</strong>
          </div>
        </footer>
      </div>
    </div>
  );
};
export default App;
