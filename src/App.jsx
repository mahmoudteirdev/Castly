import React, { Suspense, lazy } from 'react';
import { Sparkles } from 'lucide-react';
import { CastlyProvider, useCastly } from './context/CastlyContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CollectionModal from './components/CollectionModal';
import Toast from './components/Toast';
import ErrorBoundary from './components/ErrorBoundary';
import StoryBar from './components/StoryBar';
import AssistantDrawer from './components/AssistantDrawer';
import MiniPlayer from './components/MiniPlayer';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import PodcastPage from './pages/PodcastPage';
import EpisodePage from './pages/EpisodePage';
import TopicsPage from './pages/TopicsPage';
import LearningPage from './pages/LearningPage';
import DailyPage from './pages/DailyPage';
import AuthPage from './pages/AuthPage';
import OnboardingPage from './pages/OnboardingPage';
import ProfilePage from './pages/ProfilePage';
import LibraryPage from './pages/LibraryPage';
import LandingPage from './pages/LandingPage';
import PricingPage from './pages/PricingPage';
import GemsPage from './pages/GemsPage';

const AtlasPage = lazy(() => import('./pages/AtlasPage'));
const IntelligencePage = lazy(() => import('./pages/IntelligencePage'));
const LanguagePage = lazy(() => import('./pages/LanguagePage'));
const CreatorPage = lazy(() => import('./pages/CreatorPage'));

function CastlyShell() {
  const { screen, openFeature, storyOpen, play, t } = useCastly();
  const miniOpen = screen !== 'episode' && (play.playing || play.pos > 0 || play.status === 'error');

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
              <div className="pa-page text-muted" style={{ padding: 48 }}>
                {t('nav.loadingView')}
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
          className="btn btn-primary elev-lg"
          style={{ boxShadow: 'var(--shadow-lg)', fontSize: 14, padding: '12px 20px' }}
          onClick={() => openFeature('assistant')}
        >
          <Sparkles size={15} aria-hidden="true" />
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
