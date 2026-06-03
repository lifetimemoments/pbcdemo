
import React, { useState, useEffect } from 'react';
import { Page } from '../App';
import { Icon } from './Icon';

interface HeaderProps {
  onToggleView: () => void;
  isCmsVisible: boolean;
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

const ICONS = {
    menu: "M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5",
    close: "M6 18L18 6M6 6l12 12",
};

export const Header: React.FC<HeaderProps> = ({ onToggleView, isCmsVisible, currentPage, onNavigate }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  const navLinkClasses = "font-semibold text-gray-600 hover:text-brand-pink transition-all duration-200";
  const activeLinkClasses = "font-semibold text-brand-pink";

  useEffect(() => {
    // Prevent body scroll when the mobile menu is open
    document.body.style.overflow = isMenuOpen ? 'hidden' : 'unset';
    // Cleanup function
    return () => {
        document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);

  const handleMobileNav = (page: Page) => {
    onNavigate(page);
    setIsMenuOpen(false);
  };

  const MobileNavMenu = () => (
    <div className="fixed inset-0 bg-white z-[100] flex flex-col items-center justify-center animate-bounceIn">
      <button 
        onClick={() => setIsMenuOpen(false)}
        className="absolute top-6 right-6 p-2"
        aria-label="Close menu"
      >
        <Icon path={ICONS.close} className="w-8 h-8 text-brand-dark" />
      </button>
      <nav className="flex flex-col items-center gap-8">
        <button 
          onClick={() => handleMobileNav('home')} 
          className={`text-3xl font-display ${currentPage === 'home' ? 'text-brand-pink' : 'text-gray-600 hover:text-brand-pink'}`}
        >
          Home
        </button>
        <button 
          onClick={() => handleMobileNav('castles')} 
          className={`text-3xl font-display ${currentPage === 'castles' ? 'text-brand-pink' : 'text-gray-600 hover:text-brand-pink'}`}
        >
          All Hires
        </button>
        <button 
          onClick={() => handleMobileNav('faq')} 
          className={`text-3xl font-display ${currentPage === 'faq' ? 'text-brand-pink' : 'text-gray-600 hover:text-brand-pink'}`}
        >
          FAQs
        </button>
        <button 
          onClick={() => handleMobileNav('terms')} 
          className={`text-3xl font-display ${currentPage === 'terms' ? 'text-brand-pink' : 'text-gray-600 hover:text-brand-pink'}`}
        >
          T&Cs
        </button>
        <button 
          onClick={() => handleMobileNav('contact')} 
          className={`px-8 py-3 mt-4 text-2xl font-display text-white bg-gradient-to-r from-brand-pink to-brand-yellow rounded-full shadow-md`}
        >
          Contact & Bookings
        </button>
      </nav>
    </div>
  );

  return (
    <>
      <header className="bg-white/90 backdrop-blur-lg shadow-soft sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-end h-20">
            {/* Navigation & Actions */}
            <div className="flex items-center justify-end w-full">
              {!isCmsVisible ? (
                <>
                  {/* Desktop Nav */}
                  <nav className="hidden md:flex space-x-6 items-center">
                    <button 
                      onClick={() => onNavigate('home')} 
                      className={currentPage === 'home' ? activeLinkClasses : navLinkClasses}
                    >
                      Home
                    </button>
                    <button 
                      onClick={() => onNavigate('castles')} 
                      className={currentPage === 'castles' ? activeLinkClasses : navLinkClasses}
                    >
                      All Hires
                    </button>
                    <button 
                      onClick={() => onNavigate('faq')} 
                      className={currentPage === 'faq' ? activeLinkClasses : navLinkClasses}
                    >
                      FAQs
                    </button>
                    <button 
                      onClick={() => onNavigate('terms')} 
                      className={currentPage === 'terms' ? activeLinkClasses : navLinkClasses}
                    >
                      T&Cs
                    </button>
                     <button 
                      onClick={() => onNavigate('contact')} 
                      className="ml-4 px-5 py-2.5 !font-semibold text-white bg-gradient-to-r from-brand-pink to-brand-yellow rounded-full shadow-md hover:shadow-large hover:from-brand-yellow hover:to-brand-pink transform hover:-translate-y-0.5 transition-all duration-300"
                    >
                      Contact & Bookings
                    </button>
                  </nav>
                  {/* Mobile Hamburger Menu Button */}
                  <div className="md:hidden">
                    <button onClick={() => setIsMenuOpen(true)} aria-label="Open menu" className="p-2 -mr-2 group">
                      <Icon path={ICONS.menu} className="w-7 h-7 text-brand-dark group-hover:text-brand-pink transition-colors"/>
                    </button>
                  </div>
                </>
              ) : (
                // CMS Exit Button
                <button
                  onClick={onToggleView}
                  className="px-4 py-2 sm:px-5 sm:py-2.5 text-sm sm:text-base font-semibold text-white bg-brand-purple rounded-full shadow-lg hover:bg-opacity-90 transform hover:-translate-y-0.5 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-purple"
                >
                  <span>Exit</span>
                  <span className="hidden sm:inline"> Staff Area</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>
      {isMenuOpen && <MobileNavMenu />}
    </>
  );
};