import React, { Suspense, lazy, useEffect } from 'react';
import { ChatCircle } from './components/icons';
import { CastlyProvider, useCastly, usePlay } from './context/CastlyContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CollectionModal from './components/CollectionModal';
import Toast from './components/Toast';
import ErrorBoundary from './components/ErrorBoundary';
import StoryBar from './components/StoryBar';
import AssistantDrawer from './components/AssistantDrawer';
import MiniPlayer from './components/MiniPlayer';
import Skeleton from './components/Skeleton';
import HomePage from './pages/HomePage';

const SearchPage = lazy(() => import('./pages/SearchPage'));
const loadPodcastPage = () => import('./pages/PodcastPage');
const PodcastPage = lazy(loadPodcastPage);
const EpisodePage = lazy(() => import('./pages/EpisodePage'));
const TopicsPage = lazy(() => import('./pages/TopicsPage'));
const LearningPage = lazy(() => import('./pages/LearningPage'));
const DailyPage = lazy(() => import('./pages/DailyPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const LibraryPage = lazy(() => import('./pages/LibraryPage'));
const LandingPage = lazy(() => import('./pages/LandingPage'));
const PricingPage = lazy(() => import('./pages/PricingPage'));
const GemsPage = lazy(() => import('./pages/GemsPage'));
const AtlasPage = lazy(() => import('./pages/AtlasPage'));
const IntelligencePage = lazy(() => import('./pages/IntelligencePage'));
const LanguagePage = lazy(() => import('./pages/LanguagePage'));
const CreatorPage = lazy(() => import('./pages/CreatorPage'));

function CastlyShell() {
  const { screen, openFeature, storyOpen, t } = useCastly();
  const playerActive = usePlay((play) => play.playing || play.pos > 0 || play.status === 'error');
  const miniOpen = screen !== 'episode' && playerActive;

  // Fetched ahead so the cover transition has a page to land on
  useEffect(() => {
    const id = setTimeout(() => loadPodcastPage().catch(() => {}), 1500);
    return () => clearTimeout(id);
  }, []);

  const renderScreen = () => {
    switch (screen) {
      case 'map':
        return <AtlasPage />;
      case 'search':
        return <SearchPage />;
      case 'podcast':
        return <PodcastPage />;
      case 'episode':
        return <EpisodePage />;
      case 'topics':
        return <TopicsPage />;
      case 'learning':
        return <LearningPage />;
      case 'language':
        return <LanguagePage />;
      case 'daily':
        return <DailyPage />;
      case 'features':
        return <IntelligencePage />;
      case 'auth':
        return <AuthPage />;
      case 'onboarding':
        return <OnboardingPage />;
      case 'profile':
        return <ProfilePage />;
      case 'library':
        return <LibraryPage />;
      case 'landing':
        return <LandingPage />;
      case 'pricing':
        return <PricingPage />;
      case 'gems':
        return <GemsPage />;
      case 'creator':
        return <CreatorPage />;
      case 'home':
      default:
        return <HomePage />;
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--color-bg)', color: 'var(--color-text)' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <ErrorBoundary onReset={() => window.location.reload()}>
          <Suspense
            fallback={
              <div className="pa-page">
                <Skeleton label={t('nav.loadingView')} title />
              </div>
            }
          >
            {renderScreen()}
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />

      <div className="pa-floating-ask" data-story-open={String(storyOpen)} data-mini-open={String(miniOpen)}>
        <button
          type="button"
          className="btn pa-ask"
          onClick={() => openFeature('assistant')}
        >
          <ChatCircle size={16} aria-hidden="true" />
          <span>{t('home.askCastly')}</span>
        </button>
      </div>

      <MiniPlayer />
      <CollectionModal />
      <Toast />
      <StoryBar />
      <AssistantDrawer />
    </div>
  );
}

export default function App() {
  return (
    <CastlyProvider>
      <CastlyShell />
    </CastlyProvider>
  );
}
