import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import ProgramDetail from './pages/ProgramDetail';
import KabarBeasiswa from './pages/KabarBeasiswa';
import CekStatus from './pages/CekStatus';
import TentangKami from './pages/TentangKami';
import FAQ from './pages/FAQ';
import DonationView from './components/DonationView';
import BackOfficeLogin from './backoffice/pages/Login';
import BackOfficeDashboardShell from './backoffice/pages/DashboardShell';

export default function App() {
  const [currentView, setCurrentView] = useState<string>(() => {
    const path = window.location.pathname;
    if (path === '/backoffice/login' || path === '/backoffice/login/') {
      return 'backoffice_login';
    }
    if (path === '/backoffice' || path === '/backoffice/' || path === '/backoffice/dashboard' || path === '/backoffice/dashboard/') {
      return 'backoffice_dashboard';
    }
    return 'beranda';
  });
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [selectedProgramId, setSelectedProgramId] = useState<string>('beasiswa-pelajar');

  const handleNavigate = (view: string, tabIndex?: number) => {
    // Reset article detail view when navigating
    setSelectedArticleId(null);

    if (view === 'program') {
      setCurrentView('beranda');
      setTimeout(() => {
        const el = document.getElementById('pilih-program-section');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
        // If tab index is specified, we can auto click or handle it
        if (tabIndex !== undefined) {
          const tabButtons = document.querySelectorAll('#program-tabs button');
          if (tabButtons && tabButtons[tabIndex]) {
            (tabButtons[tabIndex] as HTMLButtonElement).click();
          }
        }
      }, 200);
      return;
    }

    if (view === 'backoffice_login') {
      window.history.pushState({}, '', '/backoffice/login');
    } else if (view === 'backoffice_dashboard') {
      window.history.pushState({}, '', '/backoffice/dashboard');
    } else {
      // If navigating back to a public view, update path accordingly
      const targetPath = view === 'beranda' ? '/' : `/${view}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    }

    setCurrentView(view);
  };

  // Check and sync path updates
  useEffect(() => {
    const handleLocationChange = () => {
      const path = window.location.pathname;
      if (path === '/backoffice/login' || path === '/backoffice/login/') {
        setCurrentView('backoffice_login');
      } else if (path === '/backoffice' || path === '/backoffice/' || path === '/backoffice/dashboard' || path === '/backoffice/dashboard/') {
        setCurrentView('backoffice_dashboard');
      } else {
        const view = path.substring(1) || 'beranda';
        if (['beranda', 'program-detail', 'kabar_beasiswa', 'cek_status', 'tentang_kami', 'faq', 'donasi'].includes(view)) {
          setCurrentView(view);
        } else {
          setCurrentView('beranda');
        }
      }
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, []);

  // Scroll to top on view change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [currentView]);

  useEffect(() => {
    const handleNavigateEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ view: string }>;
      if (customEvent.detail && customEvent.detail.view) {
        handleNavigate(customEvent.detail.view);
      }
    };
    window.addEventListener('navigate-view', handleNavigateEvent);
    return () => {
      window.removeEventListener('navigate-view', handleNavigateEvent);
    };
  }, []);

  // Bypass entire layout for Back Office login/dashboard to prevent leakage with public pages
  if (currentView === 'backoffice_login') {
    return <BackOfficeLogin />;
  }
  if (currentView === 'backoffice_dashboard') {
    return <BackOfficeDashboardShell />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-white font-sans text-gray-900 selection:bg-[#FDB72B]/30 selection:text-[#10377E]" id="root-layout">
      {/* Top sticky Navbar */}
      <Navbar currentView={currentView} onNavigate={handleNavigate} />

      {/* Main interactive content views */}
      <main className="flex-grow">
        {currentView === 'beranda' && (
          <Home onNavigate={handleNavigate} onSelectProgram={setSelectedProgramId} />
        )}
        {currentView === 'program-detail' && (
          <ProgramDetail selectedProgramId={selectedProgramId} onNavigate={handleNavigate} />
        )}
        {currentView === 'kabar_beasiswa' && (
          <KabarBeasiswa 
            onNavigate={handleNavigate} 
            selectedArticleId={selectedArticleId}
            onSelectArticle={setSelectedArticleId}
          />
        )}
        {currentView === 'cek_status' && (
          <CekStatus />
        )}
        {currentView === 'tentang_kami' && (
          <TentangKami onNavigate={handleNavigate} />
        )}
        {currentView === 'faq' && (
          <FAQ />
        )}
        {currentView === 'donasi' && (
          <DonationView />
        )}
      </main>

      {/* Main Footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
