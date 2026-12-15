import React, { useEffect, useState } from 'react';
import { SkillSwapProvider } from './context/SkillSwapContext';
import { DashboardShell, NavTabId } from './components/DashboardShell';
import { ToastViewport } from './components/ToastViewport';
import { LandingPage } from './pages/LandingPage';
import { OverviewView } from './views/OverviewView';
import { ExploreMarketplaceView } from './views/ExploreMarketplaceView';
import { SkillDnaView } from './views/SkillDnaView';
import { WalletView } from './views/WalletView';
import { MySessionsView } from './views/MySessionsView';
import { MentorDeskView } from './views/MentorDeskView';
import { GrowthZoneView } from './views/GrowthZoneView';

const VIEW_STORAGE_KEY = 'skillswap_active_route_v1';

interface RouteState {
  screen: 'landing' | 'dashboard';
  tab: NavTabId;
}

function loadInitialRoute(): RouteState {
  try {
    const raw = window.sessionStorage.getItem(VIEW_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as RouteState;
      if (parsed.screen === 'landing' || parsed.screen === 'dashboard') {
        return parsed;
      }
    }
  } catch {
    // Default to landing page so visitors & judges see the Hero + Roll Number immediately
  }
  return { screen: 'landing', tab: 'overview' };
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<RouteState>(() => loadInitialRoute());
  const [preselectedOfferId, setPreselectedOfferId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(VIEW_STORAGE_KEY, JSON.stringify(route));
    } catch {
      // Ignore
    }
  }, [route]);

  const handleEnterApp = (initialTab?: string, offerId?: string) => {
    const validTabs: NavTabId[] = [
      'overview',
      'explore',
      'dna',
      'wallet',
      'sessions',
      'mentor',
      'growth',
    ];
    const nextTab: NavTabId =
      initialTab && validTabs.includes(initialTab as NavTabId)
        ? (initialTab as NavTabId)
        : 'explore';

    if (offerId) {
      setPreselectedOfferId(offerId);
    }
    setRoute({ screen: 'dashboard', tab: nextTab });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateTab = (tab: NavTabId, offerId?: string) => {
    if (offerId) {
      setPreselectedOfferId(offerId);
    }
    setRoute({ screen: 'dashboard', tab });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <SkillSwapProvider>
      {route.screen === 'landing' ? (
        <LandingPage onEnterApp={handleEnterApp} />
      ) : (
        <DashboardShell
          activeTab={route.tab}
          onSelectTab={(tab) => handleNavigateTab(tab)}
          onBackToLanding={() => {
            setRoute({ screen: 'landing', tab: route.tab });
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          {route.tab === 'overview' && <OverviewView onNavigate={handleNavigateTab} />}
          {route.tab === 'explore' && (
            <ExploreMarketplaceView
              preselectedOfferId={preselectedOfferId}
              onClearPreselected={() => setPreselectedOfferId(null)}
              onGoToSessions={() => handleNavigateTab('sessions')}
            />
          )}
          {route.tab === 'dna' && (
            <SkillDnaView onBookMatch={(offerId) => handleNavigateTab('explore', offerId)} />
          )}
          {route.tab === 'wallet' && <WalletView />}
          {route.tab === 'sessions' && (
            <MySessionsView onBrowseMarketplace={() => handleNavigateTab('explore')} />
          )}
          {route.tab === 'mentor' && <MentorDeskView />}
          {route.tab === 'growth' && <GrowthZoneView onQuickJump={handleNavigateTab} />}
        </DashboardShell>
      )}
      <ToastViewport />
    </SkillSwapProvider>
  );
};

export default App;
