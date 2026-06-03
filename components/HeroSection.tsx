import React from 'react';
import type { CSSProperties } from 'react';
import { Page } from '../App';
import { LOGO_PAULS_BOUNCY_CASTLES } from '../constants';
import { trackClick } from '../services/analyticsService';

type ConfettiPieceStyle = CSSProperties & {
  '--confetti-x-offset'?: string;
  '--confetti-rotation'?: string;
};

const CONFETTI_PIECES = [
  {
    left: '6%',
    top: '-12%',
    width: '8px',
    height: '22px',
    background: '#f472b6',
    animationDelay: '0s',
    animationDuration: '9s',
    '--confetti-x-offset': '36px',
    '--confetti-rotation': '320deg',
  },
  {
    left: '18%',
    top: '-18%',
    width: '10px',
    height: '26px',
    background: '#fde047',
    animationDelay: '1.2s',
    animationDuration: '11s',
    '--confetti-x-offset': '-28px',
    '--confetti-rotation': '280deg',
  },
  {
    left: '28%',
    top: '-16%',
    width: '7px',
    height: '18px',
    background: '#22d3ee',
    animationDelay: '2.6s',
    animationDuration: '8.5s',
    '--confetti-x-offset': '18px',
    '--confetti-rotation': '360deg',
  },
  {
    left: '36%',
    top: '-14%',
    width: '9px',
    height: '24px',
    background: '#f97316',
    animationDelay: '0.8s',
    animationDuration: '10.2s',
    '--confetti-x-offset': '52px',
    '--confetti-rotation': '400deg',
  },
  {
    left: '45%',
    top: '-20%',
    width: '6px',
    height: '20px',
    background: '#a855f7',
    animationDelay: '1.8s',
    animationDuration: '9.5s',
    '--confetti-x-offset': '-32px',
    '--confetti-rotation': '300deg',
  },
  {
    left: '56%',
    top: '-10%',
    width: '8px',
    height: '24px',
    background: '#34d399',
    animationDelay: '0.4s',
    animationDuration: '12s',
    '--confetti-x-offset': '24px',
    '--confetti-rotation': '420deg',
  },
  {
    left: '65%',
    top: '-15%',
    width: '7px',
    height: '22px',
    background: '#f59e0b',
    animationDelay: '2.4s',
    animationDuration: '10.8s',
    '--confetti-x-offset': '-22px',
    '--confetti-rotation': '340deg',
  },
  {
    left: '73%',
    top: '-18%',
    width: '9px',
    height: '26px',
    background: '#fbcfe8',
    animationDelay: '1.1s',
    animationDuration: '9.8s',
    '--confetti-x-offset': '40px',
    '--confetti-rotation': '360deg',
  },
  {
    left: '82%',
    top: '-12%',
    width: '6px',
    height: '20px',
    background: '#fb7185',
    animationDelay: '2.1s',
    animationDuration: '8.8s',
    '--confetti-x-offset': '-18px',
    '--confetti-rotation': '300deg',
  },
  {
    left: '90%',
    top: '-16%',
    width: '8px',
    height: '24px',
    background: '#22d3ee',
    animationDelay: '0.6s',
    animationDuration: '11.4s',
    '--confetti-x-offset': '28px',
    '--confetti-rotation': '380deg',
  },
  {
    left: '12%',
    top: '-24%',
    width: '5px',
    height: '18px',
    background: '#f472b6',
    animationDelay: '3.2s',
    animationDuration: '10.6s',
    '--confetti-x-offset': '48px',
    '--confetti-rotation': '360deg',
  },
  {
    left: '32%',
    top: '-26%',
    width: '7px',
    height: '20px',
    background: '#f97316',
    animationDelay: '2.8s',
    animationDuration: '12.4s',
    '--confetti-x-offset': '-26px',
    '--confetti-rotation': '300deg',
  },
  {
    left: '52%',
    top: '-22%',
    width: '6px',
    height: '18px',
    background: '#a855f7',
    animationDelay: '3.4s',
    animationDuration: '9.2s',
    '--confetti-x-offset': '34px',
    '--confetti-rotation': '420deg',
  },
  {
    left: '70%',
    top: '-25%',
    width: '8px',
    height: '24px',
    background: '#34d399',
    animationDelay: '3.1s',
    animationDuration: '11.8s',
    '--confetti-x-offset': '-34px',
    '--confetti-rotation': '340deg',
  },
  {
    left: '88%',
    top: '-22%',
    width: '5px',
    height: '18px',
    background: '#fde68a',
    animationDelay: '2.9s',
    animationDuration: '10.1s',
    '--confetti-x-offset': '38px',
    '--confetti-rotation': '310deg',
  },
] satisfies ConfettiPieceStyle[];

const HERO_NAV_ITEMS: { label: string; page: Page; variant?: 'primary' | 'secondary' }[] = [
  { label: 'Home', page: 'home', variant: 'secondary' },
  { label: 'All Hires', page: 'castles', variant: 'secondary' },
  { label: 'FAQs', page: 'faq', variant: 'secondary' },
  { label: 'Terms & Conditions', page: 'terms', variant: 'secondary' },
  { label: 'Contact & Bookings', page: 'contact', variant: 'primary' },
];

type HeroSectionProps = {
  onNavigate: (page: Page) => void;
  variant?: 'extended' | 'compact';
  logoUrl?: string;
};

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate, variant = 'extended', logoUrl }) => {
  const getNavButtonClasses = (variant: 'primary' | 'secondary' = 'secondary') => {
    if (variant === 'primary') {
      return 'px-8 py-3.5 rounded-full font-display text-lg font-extrabold text-brand-dark-blue bg-gradient-to-r from-brand-yellow via-yellow-300 to-brand-yellow border-[3px] border-white/80 shadow-[0_10px_0_rgba(15,23,42,0.4)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_0_rgba(15,23,42,0.5)] hover:brightness-110';
    }
    return 'px-6 py-3 rounded-full font-display text-lg font-semibold text-brand-dark-blue bg-white/90 hover:bg-white border-[3px] border-white/80 shadow-[0_8px_0_rgba(15,23,42,0.25)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_0_rgba(15,23,42,0.35)]';
  };
  
  const showHighlight = variant === 'extended';
  const paddingClasses = showHighlight
    ? 'pt-14 pb-8 sm:pt-28 sm:pb-20 lg:pt-20 lg:pb-24'
    : 'pt-12 pb-6 sm:pt-16 sm:pb-12 lg:pt-18 lg:pb-14';
  const [isMobileNavOpen, setIsMobileNavOpen] = React.useState(false);
    
  return (
    <div className={`relative bg-brand-blue overflow-hidden ${paddingClasses}`}>
      {/* Decorative shapes */}
      <div aria-hidden="true" className="absolute inset-0 z-0">
        {CONFETTI_PIECES.map((style, index) => (
          <span key={index} className="confetti-piece" style={style} />
        ))}
        <div className="absolute top-[10%] left-[5%] w-24 h-24 bg-brand-pink/40 rounded-[999px] ring-4 ring-white/70 filter blur-xl animate-float [animation-duration:8s]" />
        <div className="absolute top-[20%] right-[10%] w-16 h-16 bg-brand-yellow/40 rounded-[32px] ring-4 ring-white/70 filter blur-xl animate-float [animation-duration:10s] [animation-delay:1s]" />
        <div className="absolute bottom-[15%] left-[15%] w-20 h-20 bg-brand-green/40 rotate-6 rounded-[40px] ring-4 ring-white/60 filter blur-xl animate-float [animation-duration:12s]" />
        <div className="absolute bottom-[20%] right-[25%] w-12 h-12 bg-white/40 rounded-full ring-4 ring-brand-blue/40 filter blur-lg animate-float [animation-duration:7s] [animation-delay:2s]" />
        <div className="absolute top-[60%] left-[40%] w-10 h-10 bg-brand-yellow/40 rounded-[24px] ring-4 ring-white/70 filter blur-lg animate-float [animation-duration:9s] [animation-delay:0.5s]" />
        <div className="absolute top-[70%] right-[40%] w-14 h-14 bg-brand-green/40 rounded-full ring-4 ring-white/70 filter blur-xl animate-float [animation-duration:11s] [animation-delay:3s]" />

        <div className="balloon animate-float-slow" style={{ top: '14%', left: '58%', '--balloon-size': '150px', '--balloon-color-light': '#f9a8d4', '--balloon-color-dark': '#be185d' } as React.CSSProperties} />
        <div className="balloon animate-float-slow" style={{ top: '54%', left: '6%', '--balloon-size': '130px', '--balloon-color-light': '#bfdbfe', '--balloon-color-dark': '#1d4ed8', '--balloon-duration': '18s' } as React.CSSProperties} />
        <div className="balloon animate-float-slow" style={{ top: '62%', right: '4%', '--balloon-size': '110px', '--balloon-color-light': '#bbf7d0', '--balloon-color-dark': '#16a34a', '--balloon-duration': '20s' } as React.CSSProperties} />

        {/* Floating sparkles */}
        <svg className="absolute top-[18%] left-[12%] w-5 h-5 text-white/60 animate-sparkle" style={{ animationDelay: '0s' } as React.CSSProperties} viewBox="0 0 24 24" fill="currentColor"><path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z"/></svg>
        <svg className="absolute top-[35%] right-[18%] w-4 h-4 text-brand-yellow/70 animate-sparkle" style={{ animationDelay: '1.2s' } as React.CSSProperties} viewBox="0 0 24 24" fill="currentColor"><path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z"/></svg>
        <svg className="absolute top-[55%] left-[8%] w-6 h-6 text-white/40 animate-sparkle" style={{ animationDelay: '2.5s' } as React.CSSProperties} viewBox="0 0 24 24" fill="currentColor"><path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z"/></svg>
        <svg className="absolute top-[75%] right-[12%] w-5 h-5 text-brand-yellow/50 animate-sparkle" style={{ animationDelay: '0.8s' } as React.CSSProperties} viewBox="0 0 24 24" fill="currentColor"><path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z"/></svg>
        <svg className="absolute top-[42%] left-[45%] w-3 h-3 text-white/50 animate-sparkle" style={{ animationDelay: '1.8s' } as React.CSSProperties} viewBox="0 0 24 24" fill="currentColor"><path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z"/></svg>
      </div>
      
      {/* Navigation & Actions */}
      <div className="absolute top-0 left-0 right-0 z-20 px-4 pt-4 space-y-3">
        <div className="flex items-center justify-between lg:hidden">
          <button
            onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
            className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/20 px-4 py-2 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/30"
            aria-expanded={isMobileNavOpen}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            Menu
          </button>
          <button
            onClick={() => onNavigate('contact')}
            className="inline-flex items-center gap-2 rounded-full bg-brand-yellow px-4 py-2 text-sm font-extrabold text-brand-dark-blue shadow-[0_8px_0_rgba(15,23,42,0.35)] border-2 border-white/70"
          >
            Contact
          </button>
        </div>

        {isMobileNavOpen && (
          <div className="flex flex-col gap-2 rounded-3xl border border-white/25 bg-white/10 p-4 text-sm font-semibold text-white backdrop-blur-lg lg:hidden">
            {HERO_NAV_ITEMS.filter(item => item.variant === 'secondary').map(({ label, page }) => (
              <button
                key={label}
                onClick={() => {
                  onNavigate(page);
                  setIsMobileNavOpen(false);
                }}
                className="w-full rounded-2xl bg-white/85 px-4 py-3 text-left text-brand-dark-blue transition hover:bg-white"
              >
                {label}
              </button>
            ))}
            <button
              onClick={() => {
                onNavigate('contact');
                setIsMobileNavOpen(false);
              }}
              className="w-full rounded-2xl border-2 border-white px-4 py-3 text-left font-extrabold"
            >
              Contact & Bookings
            </button>
          </div>
        )}

        <div className="hidden lg:flex justify-center items-center px-4 pt-5 pb-3">
          <div className="flex flex-wrap justify-center gap-1 text-white/90 text-sm font-semibold bg-white/10 backdrop-blur-lg border border-white/20 rounded-full px-6 py-2.5 shadow-lg">
            {HERO_NAV_ITEMS.filter(item => item.variant === 'secondary').map(({ label, page }) => (
              <button
                key={label}
                onClick={() => onNavigate(page)}
                className="px-4 py-1.5 rounded-full hover:bg-white/15 hover:text-white transition-all duration-200"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="hidden lg:block absolute top-5 right-6">
          <button
            onClick={() => onNavigate('contact')}
            className="px-6 py-3 rounded-full font-display text-base font-extrabold text-brand-dark-blue bg-brand-yellow border-[3px] border-white/80 shadow-[0_10px_0_rgba(15,23,42,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_0_rgba(15,23,42,0.45)] hover:brightness-110"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Contact & Bookings
          </button>
        </div>
      </div>

      {/* Subtle radial glow behind content */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-radial-gradient from-white/10 to-transparent rounded-full blur-3xl pointer-events-none z-0" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className={`flex flex-col ${showHighlight ? 'lg:flex-row items-center justify-center gap-8 lg:gap-12 xl:gap-20' : 'items-center text-center gap-4'} pt-4 sm:pt-8 lg:pt-14`}>
          <div
            className={`flex-1 max-w-md lg:max-w-lg animate-bounceIn text-center ${showHighlight ? 'lg:text-left' : 'lg:text-center'}`}
            aria-label="Paul's Bouncy Castles branding"
          >
            <img
              src={logoUrl || LOGO_PAULS_BOUNCY_CASTLES}
              alt="Paul's Bouncy Castles Logo"
              className={`w-full max-w-[340px] sm:max-w-[360px] lg:max-w-[420px] mx-auto ${showHighlight ? 'lg:mx-0' : ''} drop-shadow-[0_20px_40px_rgba(15,23,42,0.4)] hover:scale-105 transition-transform duration-500`}
            />
          </div>
          <div className={`${showHighlight ? 'flex-1 max-w-xl' : 'w-full'} animate-bounceIn flex flex-col justify-center text-center ${showHighlight ? 'lg:text-left' : 'lg:text-center'} mt-4 lg:mt-0`}>
            {showHighlight ? (
              <>
                <h1 className="bubbly-hero-title bubbly-pop text-5xl sm:text-6xl lg:text-7xl font-normal leading-[1.05] mb-4 tracking-tight text-center lg:text-left">
                  Ready, Set,{' '}
                  <span className="inline-block transition-transform duration-300 hover:scale-110 hover:animate-boing cursor-default">Bounce!</span>
                </h1>

                <div className="flex items-center justify-center lg:justify-start gap-3 mb-6">
                  <span className="inline-flex items-center rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-4 py-1.5 text-sm font-display font-semibold text-white shadow-sm">
                    Bouncy Castle Hire
                  </span>
                  <span className="inline-flex items-center rounded-full bg-brand-yellow/20 backdrop-blur-md border border-brand-yellow/30 px-4 py-1.5 text-sm font-display font-bold text-brand-yellow shadow-sm">
                    West Sussex
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                  <button
                    onClick={() => {
                      trackClick({ scope: 'site', page: 'hero', action: 'hero_cta', label: 'Explore Our Hires' });
                      onNavigate('castles');
                    }}
                    className="group relative inline-flex items-center justify-center px-10 py-4 font-extrabold text-lg text-brand-dark-blue bg-gradient-to-r from-brand-yellow via-yellow-300 to-brand-yellow rounded-full border-4 border-white/90 shadow-[0_12px_0_rgba(15,23,42,0.4)] transition-all duration-300 transform hover:-translate-y-1 hover:shadow-[0_18px_0_rgba(15,23,42,0.45)] hover:brightness-110 animate-glow"
                  >
                    Explore Our Hires
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2 transition-transform duration-300 group-hover:translate-x-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                    <span className="absolute inset-0 rounded-full border-2 border-white/50 animate-ping-slow pointer-events-none" />
                  </button>
                </div>

                <p className="mt-4 text-white/70 text-sm font-medium tracking-wide">
                  Trusted by 500+ families across West Sussex
                </p>
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* Double-layer wave for depth */}
      <div className="absolute -bottom-px left-0 w-full z-10 text-white/30">
        <svg viewBox="0 0 1440 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" className="w-full h-[60px] sm:h-[80px] lg:h-[100px]">
          <path d="M0,48L48,64C96,80,192,112,288,101.3C384,91,480,37,576,37.3C672,37,768,91,864,96C960,101,1056,59,1152,48C1248,37,1344,59,1392,69.3L1440,80L1440,121L1392,121C1344,121,1248,121,1152,121C1056,121,960,121,864,121C768,121,672,121,576,121C480,121,384,121,288,121C192,121,96,121,48,121L0,121Z" fill="currentColor"></path>
        </svg>
      </div>
      <div className="absolute -bottom-px left-0 w-full z-20 text-brand-background">
        <svg viewBox="0 0 1440 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" className="w-full h-[40px] sm:h-[55px] lg:h-[70px]">
          <path d="M0,64L48,80C96,96,192,128,288,117.3C384,107,480,53,576,53.3C672,53,768,107,864,112C960,117,1056,75,1152,64C1248,53,1344,75,1392,85.3L1440,96L1440,121L1392,121C1344,121,1248,121,1152,121C1056,121,960,121,864,121C768,121,672,121,576,121C480,121,384,121,288,121C192,121,96,121,48,121L0,121Z" fill="currentColor"></path>
        </svg>
      </div>

    </div>
  );
};