
import React, { useState, useCallback, useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import AdminPanel from './components/AdminPanel';
import { mockCastles } from './constants';
import { WhyChooseUs } from './components/WhyChooseUs';
import { Icon } from './components/Icon';
import { AllProductsSection } from './components/AllProductsSection';
import { PopularHiresSection } from './components/PopularHiresSection';
import { GardenGamesSection } from './components/GardenGamesSection';
import { PackagesSection } from './components/PackagesSection';
import { PhotoBoothSection } from './components/PhotoBoothSection';
import { BouncyCastle } from './types';
import { HireItemDetail } from './components/HireItemDetail';
import { FAQPage } from './components/FAQPage';
import { TermsPage } from './components/TermsPage';
import { ContactPage } from './components/ContactPage';
import { trackPageView, trackClick, trackItemView, trackTimeOnPage } from './services/analyticsService';

export type Page = 'home' | 'castles' | 'faq' | 'terms' | 'contact';

type HistoryState = {
  page: Page;
  selectedCastleId?: number;
};

const DECORATIVE_BALLOONS: CSSProperties[] = [
  {
    top: '10%',
    left: '-70px',
    '--balloon-size': '240px',
    '--balloon-color-light': '#bfdbfe',
    '--balloon-color-dark': '#1d4ed8',
    '--balloon-duration': '18s',
  } as CSSProperties,
  {
    top: '58%',
    left: '6%',
    '--balloon-size': '140px',
    '--balloon-color-light': '#93c5fd',
    '--balloon-color-dark': '#1e3a8a',
    '--balloon-duration': '20s',
  } as CSSProperties,
  {
    top: '18%',
    right: '-60px',
    '--balloon-size': '200px',
    '--balloon-color-light': '#60a5fa',
    '--balloon-color-dark': '#1d4ed8',
    '--balloon-duration': '24s',
  } as CSSProperties,
  {
    bottom: '-40px',
    right: '12%',
    '--balloon-size': '180px',
    '--balloon-color-light': '#bfdbfe',
    '--balloon-color-dark': '#1e40af',
    '--balloon-duration': '19s',
  } as CSSProperties,
];

const validPages: Page[] = ['home', 'castles', 'faq', 'terms', 'contact'];

const App: React.FC = () => {
  const [showCms, setShowCms] = useState<boolean>(false);
  const [page, setPage] = useState<Page>(() => {
    if (typeof window !== 'undefined') {
      const hashCandidate = window.location.hash.replace('#', '') as Page;
      if (validPages.includes(hashCandidate)) {
        return hashCandidate;
      }
    }
    return 'home';
  });
  const [selectedCastle, setSelectedCastle] = useState<BouncyCastle | null>(null);
  const [customLogoUrl, setCustomLogoUrl] = useState<string | undefined>(() => {
    if (typeof window === 'undefined') return undefined;
    return localStorage.getItem('customLogoUrl') || undefined;
  });

  const initialPageRef = useRef<Page>(page);
  const previousPageRef = useRef<Page | null>(null);
  const pageEnterTimeRef = useRef<number | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page, selectedCastle]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (customLogoUrl) {
      localStorage.setItem('customLogoUrl', customLogoUrl);
    } else {
      localStorage.removeItem('customLogoUrl');
    }
  }, [customLogoUrl]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('scrollRestoration' in window.history) {
      const previous = window.history.scrollRestoration;
      window.history.scrollRestoration = 'manual';
      return () => {
        window.history.scrollRestoration = previous;
      };
    }
  }, []);

  // Track site page views and approximate time on page (public site only)
  useEffect(() => {
    if (showCms) {
      return;
    }

    const now = Date.now();
    const previousPage = previousPageRef.current;

    if (previousPage && pageEnterTimeRef.current !== null) {
      const durationMs = now - pageEnterTimeRef.current;
      trackTimeOnPage({ scope: 'site', page: previousPage, durationMs });
    }

    trackPageView({ scope: 'site', page });
    previousPageRef.current = page;
    pageEnterTimeRef.current = now;
  }, [page, showCms]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const initialPage = initialPageRef.current;
    const currentHash = window.location.hash.replace('#', '') as Page;
    const finalPage = validPages.includes(currentHash) ? currentHash : initialPage;
    if (finalPage !== page) {
      setPage(finalPage);
    }
    const state: HistoryState = { page: finalPage };
    window.history.replaceState(state, '', validPages.includes(currentHash) ? `#${finalPage}` : window.location.href);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as HistoryState | null;
      if (state?.page && validPages.includes(state.page)) {
        setPage(state.page);
      } else {
        setPage('home');
      }

      if (state?.selectedCastleId !== undefined) {
        const castle = mockCastles.find(c => c.id === state.selectedCastleId) ?? null;
        setSelectedCastle(castle);
      } else {
        setSelectedCastle(null);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const toggleView = useCallback(() => {
    setShowCms(prev => !prev);
  }, []);

  const handleNavigate = useCallback((newPage: Page) => {
    setSelectedCastle(null);
    setPage(prevPage => {
      const shouldPush = prevPage !== newPage || selectedCastle !== null;
      if (typeof window !== 'undefined' && shouldPush) {
        const nextState: HistoryState = { page: newPage };
        window.history.pushState(nextState, '', `#${newPage}`);
      }
      trackClick({ scope: 'site', page: prevPage, action: 'navigate', label: newPage });
      return newPage;
    });
  }, [selectedCastle]);

  const handleSelectCastle = useCallback((castle: BouncyCastle) => {
    setSelectedCastle(castle);
    if (typeof window !== 'undefined') {
      const state: HistoryState = { page, selectedCastleId: castle.id };
      window.history.pushState(state, '', `#${page}-castle-${castle.id}`);
    }
    trackItemView({ scope: 'site', page, itemId: castle.id, itemName: castle.name });
  }, [page]);

  const handleBackToList = useCallback(() => {
    setSelectedCastle(null);
    if (typeof window !== 'undefined') {
      const state: HistoryState = { page };
      window.history.pushState(state, '', `#${page}`);
    }
  }, [page]);

  const FOOTER_ICONS = {
    facebook: "M13.02,22.016h-3.953V12.23H6.953V8.85h2.114V6.52c0-1.852,0.934-4.52,4.52-4.52l3.328,0.019v3.256h-2.09c-0.88,0-1.074,0.39-1.074,1.074 l-0.001,2.501h3.28l-0.523,3.38H13.02V22.016z",
    twitter: "M22.016,6.332c-0.74,0.328-1.534,0.549-2.37,0.649c0.85-0.51,1.503-1.317,1.81-2.283c-0.795,0.472-1.676,0.814-2.607,0.996 C18.106,4.942,17.073,4.4,15.908,4.4c-2.28,0-4.128,1.848-4.128,4.128c0,0.323,0.036,0.638,0.106,0.942 c-3.43-0.172-6.471-1.815-8.508-4.312c-0.355,0.609-0.559,1.318-0.559,2.067c0,1.432,0.729,2.694,1.838,3.433 c-0.678-0.021-1.314-0.207-1.871-0.516v0.052c0,2.001,1.423,3.669,3.311,4.049c-0.346,0.094-0.71,0.145-1.082,0.145 c-0.266,0-0.524-0.026-0.776-0.074c0.526,1.64,2.05,2.835,3.856,2.868c-1.413,1.107-3.194,1.767-5.129,1.767 c-0.334,0-0.662-0.02-0.985-0.058c1.826,1.17,3.995,1.852,6.319,1.852c7.581,0,11.729-6.283,11.729-11.729 c0-0.179-0.004-0.357-0.012-0.534C20.762,7.893,21.464,7.168,22.016,6.332z",
    instagram: "M12,8.217c-2.083,0-3.783,1.7-3.783,3.783S9.917,15.783,12,15.783s3.783-1.7,3.783-3.783S14.083,8.217,12,8.217z M12,14.05 c-1.133,0-2.05-0.917-2.05-2.05s0.917-2.05,2.05-2.05s2.05,0.917,2.05,2.05S13.133,14.05,12,14.05z M16.65,7.783 c-0.617,0-1.117,0.5-1.117,1.117s0.5,1.117,1.117,1.117s1.117-0.5,1.117-1.117S17.267,7.783,16.65,7.783z M18.183,5.65 c-0.567-0.417-1.233-0.633-2.05-0.65H7.867c-0.817,0.017-1.483,0.233-2.05,0.65C5.233,6.1,5.017,6.767,5,7.583v9.033 c0.017,0.817,0.233,1.483,0.817,2.05c0.417,0.567,1.067,0.8,1.9,0.817h9.033c0.833-0.017,1.5-0.25,2.05-0.817 c0.567-0.567,0.783-1.233,0.8-2.05V7.583C18.983,6.767,18.75,6.083,18.183,5.65z M17.25,16.617c0,0.433-0.15,0.783-0.417,1.033 c-0.267,0.267-0.617,0.417-1.033,0.417H8.2c-0.417,0-0.767-0.15-1.033-0.417c-0.267-0.25-0.417-0.6-0.417-1.033V7.583 c0-0.417,0.15-0.767,0.417-1.033S7.783,6.133,8.2,6.133h8.6c0.417,0,0.767,0.15,1.033,0.417s0.417,0.617,0.417,1.033V16.617z",
    phone: "M20.01,15.38c-1.23,0.71-2.46,1.42-3.69,2.13c-0.96-0.95-1.93-1.89-2.89-2.84c1.42-1.43,2.84-2.86,4.26-4.29c-1.18-1.18-2.36-2.36-3.54-3.54c-1.43,1.42-2.86,2.84-4.29,4.26c0.95,0.96,1.89,1.93,2.84,2.89c-0.71,1.23-1.42,2.46-2.13,3.69c-2.57-2.57-5.13-5.13-7.7-7.7c0.71-1.23,1.42-2.46,2.13-3.69c0.95,0.96,1.93,1.89,2.89,2.84c-1.42,1.43-2.84,2.86-4.26,4.29c1.18,1.18,2.36,2.36,3.54,3.54c1.43-1.42,2.86-2.84,4.29-4.26c-0.96-0.95-1.89-1.93-2.84-2.89C14.88,10.25,17.44,12.81,20.01,15.38z",
    email: "M20,4H4C2.9,4,2,4.9,2,6v12c0,1.1,0.9,2,2,2h16c1.1,0,2-0.9,2-2V6C22,4.9,21.1,4,20,4z M20,8l-8,5l-8-5V6l8,5l8-5V8z",
  };
  
  const renderPage = () => {
    if (selectedCastle) {
      return <HireItemDetail castle={selectedCastle} onBack={handleBackToList} />;
    }
    switch (page) {
      case 'castles':
        return <AllProductsSection castles={mockCastles} onSelectCastle={handleSelectCastle} />;
      case 'faq':
        return <FAQPage />;
      case 'terms':
        return <TermsPage />;
      case 'contact':
        return <ContactPage castles={mockCastles} />;
      case 'home':
      default:
        return (
          <>
            <WhyChooseUs />
            <PopularHiresSection castles={mockCastles} onSelectCastle={handleSelectCastle} />
            <PackagesSection />
            <GardenGamesSection castles={mockCastles} onSelectCastle={handleSelectCastle} />
            <PhotoBoothSection />
          </>
        );
    }
  };

  return (
    <div className="relative flex flex-col min-h-screen bg-brand-background text-brand-dark-blue font-sans overflow-hidden">
      {!showCms && (
        <>
          <div className="confetti-overlay" aria-hidden="true" />
          {DECORATIVE_BALLOONS.map((style, index) => (
            <span
              key={index}
              aria-hidden="true"
              className="balloon animate-float-slow"
              style={style}
            />
          ))}
        </>
      )}
      {showCms && (
        <Header onToggleView={toggleView} isCmsVisible={showCms} currentPage={page} onNavigate={handleNavigate} />
      )}
      <main className="relative z-10 flex-grow">
        {showCms ? (
          <AdminPanel logoUrl={customLogoUrl} onLogoChange={setCustomLogoUrl} />
        ) : (
          <>
            <HeroSection
              onNavigate={handleNavigate}
              variant={selectedCastle ? 'compact' : page === 'home' ? 'extended' : 'compact'}
              logoUrl={customLogoUrl}
            />
            <div className="relative z-10">
              {renderPage()}
            </div>
          </>
        )}
      </main>
      
      {!showCms && (
        <footer className="relative z-10 bg-brand-dark-blue text-white">
          <div className="container mx-auto px-4 py-12">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {/* About */}
              <div className="md:col-span-2">
                <p className="text-slate-300 max-w-md">
                  A family-run business providing top-quality bouncy castle and party hire in West Sussex, committed to making your event unforgettable.
                </p>
                <div className="flex space-x-4 mt-6">
                   <a
                     href="#"
                     aria-label="Facebook"
                     onClick={() => trackClick({ scope: 'site', page, action: 'social_click', label: 'facebook' })}
                     className="text-slate-300 hover:text-brand-pink transition transform hover:scale-110 duration-300"
                   >
                     <Icon path={FOOTER_ICONS.facebook} className="w-6 h-6"/>
                   </a>
                   <a
                     href="#"
                     aria-label="Twitter"
                     onClick={() => trackClick({ scope: 'site', page, action: 'social_click', label: 'twitter' })}
                     className="text-slate-300 hover:text-brand-pink transition transform hover:scale-110 duration-300"
                   >
                     <Icon path={FOOTER_ICONS.twitter} className="w-6 h-6"/>
                   </a>
                   <a
                     href="#"
                     aria-label="Instagram"
                     onClick={() => trackClick({ scope: 'site', page, action: 'social_click', label: 'instagram' })}
                     className="text-slate-300 hover:text-brand-pink transition transform hover:scale-110 duration-300"
                   >
                     <Icon path={FOOTER_ICONS.instagram} className="w-6 h-6"/>
                   </a>
                </div>
              </div>
              {/* Quick Links */}
              <div>
                <h3 className="text-lg font-display font-semibold mb-4 text-slate-200">Quick Links</h3>
                <nav className="flex flex-col space-y-2">
                  <button onClick={() => handleNavigate('home')} className="text-slate-300 hover:text-brand-pink transition text-left">Home</button>
                  <button onClick={() => handleNavigate('castles')} className="text-slate-300 hover:text-brand-pink transition text-left">All Hires</button>
                  <button onClick={() => handleNavigate('faq')} className="text-slate-300 hover:text-brand-pink transition text-left">FAQs</button>
                  <button onClick={() => handleNavigate('terms')} className="text-slate-300 hover:text-brand-pink transition text-left">Terms & Conditions</button>
                   <button onClick={() => handleNavigate('contact')} className="text-slate-300 hover:text-brand-pink transition text-left">Contact & Bookings</button>
                </nav>
              </div>
              {/* Contact */}
              <div>
                  <h3 className="text-lg font-display font-semibold mb-4 text-slate-200">Contact Us</h3>
                  <ul className="space-y-4">
                    <li className="flex items-center gap-3">
                       <Icon path={FOOTER_ICONS.phone} className="w-5 h-5 text-brand-pink flex-shrink-0"/> <a href="tel:07806801905" className="text-slate-300 hover:text-white transition">07806 801905</a>
                    </li>
                     <li className="flex items-center gap-3">
                       <Icon path={FOOTER_ICONS.email} className="w-5 h-5 text-brand-pink flex-shrink-0"/> <a href="mailto:info@paulsbouncycastles.co.uk" className="text-slate-300 hover:text-white transition">info@paulsbouncycastles.co.uk</a>
                    </li>
                  </ul>
              </div>
            </div>
            <div className="mt-10 pt-8 border-t border-slate-700 flex flex-col sm:flex-row justify-between items-center text-sm">
              <p className="text-slate-400">&copy; {new Date().getFullYear()} All Rights Reserved.</p>
              <button
                onClick={() => {
                  trackClick({ scope: 'site', page, action: 'staff_login' });
                  toggleView();
                }}
                className="mt-4 sm:mt-0 text-slate-400 hover:text-white transition"
              >
                Staff Login
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};

export default App;