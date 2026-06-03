
import React from 'react';
import { Icon } from './Icon';
import { LOGO_PAULS_BOUNCY_CASTLES } from '../constants';

interface SidebarProps {
  onShowAnalytics: () => void;
  onShowList: () => void;
  onShowBookings: () => void;
  currentView: string;
  isOpen: boolean;
  onClose: () => void;
}

const ICONS = {
  dashboard: "M4 4.75A.75.75 0 014.75 4h4.5a.75.75 0 01.75.75v4.5a.75.75 0 01-.75.75h-4.5a.75.75 0 01-.75-.75V4.75zM4.75 14.5a.75.75 0 00-.75.75v4.5c0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75v-4.5a.75.75 0 00-.75-.75h-4.5zM14.5 4.75a.75.75 0 00-.75.75v4.5c0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75v-4.5a.75.75 0 00-.75-.75h-4.5zM14.5 14.5a.75.75 0 00-.75.75v4.5c0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75v-4.5a.75.75 0 00-.75-.75h-4.5z",
  castles: "M16.5 6.375a1.5 1.5 0 10-3 0 1.5 1.5 0 003 0zM19.5 6.375a1.5 1.5 0 10-3 0 1.5 1.5 0 003 0zM4.5 16.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM21 16.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM21 12a1.5 1.5 0 10-3 0 1.5 1.5 0 003 0zM4.5 12a1.5 1.5 0 10-3 0 1.5 1.5 0 003 0zM12 12a1.5 1.5 0 10-3 0 1.5 1.5 0 003 0zM12 21a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM12 4.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z",
  bookings: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zM12.5 7H11v6l5.25 3.15.75-1.23-4.5-2.67V7z",
  close: "M6 18L18 6M6 6l12 12",
};

const NavItem: React.FC<{ iconPath: string; label: string; onClick?: () => void; active?: boolean }> = ({ iconPath, label, onClick, active = false }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
      active
        ? 'bg-brand-blue/10 text-brand-blue font-bold'
        : 'text-gray-600 hover:bg-slate-200/60 hover:text-brand-dark-blue'
    }`}
  >
    <div className={`absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 bg-brand-blue rounded-r-full transition-opacity duration-200 ${active ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`} />
    <Icon path={iconPath} className="w-6 h-6" />
    <span className="font-semibold">{label}</span>
  </button>
);

export const Sidebar: React.FC<SidebarProps> = ({ onShowAnalytics, onShowList, onShowBookings, currentView, isOpen, onClose }) => {
  
  const handleNav = (action: () => void) => {
    action();
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div 
          className={`fixed inset-0 bg-black/50 z-30 md:hidden transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          onClick={onClose}
          aria-hidden="true"
      />
      <aside className={`fixed md:relative inset-y-0 left-0 w-64 bg-white p-4 flex flex-col shadow-lg shrink-0 z-40 transform transition-transform duration-300 ease-in-out md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between flex-shrink-0 mb-8 h-12">
           <div className="flex items-center gap-2 px-2 h-full w-full">
              <div className="flex items-center gap-3 w-full">
                 <div className="bg-white rounded-2xl p-1 flex items-center justify-center shadow-inner">
                    <img src={LOGO_PAULS_BOUNCY_CASTLES} alt="Paul's Bouncy Castles Logo" className="h-8 w-auto object-contain" />
                 </div>
                 <div className="text-left leading-tight text-gray-800">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.3em] opacity-80">Paul's</span>
                    <span className="block text-base font-display font-bold">Admin Area</span>
                 </div>
              </div>
           </div>
           <button onClick={onClose} className="md:hidden p-2 -mr-2">
                <Icon path={ICONS.close} className="w-6 h-6 text-brand-dark"/>
            </button>
        </div>
        <nav className="flex flex-col space-y-2">
          <NavItem 
            iconPath={ICONS.dashboard} 
            label="Analytics" 
            onClick={() => handleNav(onShowAnalytics)} 
            active={currentView === 'analytics'} 
          />
          <NavItem 
            iconPath={ICONS.castles} 
            label="Hire Items" 
            onClick={() => handleNav(onShowList)} 
            active={['list', 'detail'].includes(currentView)} 
          />
          <NavItem 
            iconPath={ICONS.bookings} 
            label="Bookings" 
            onClick={() => handleNav(onShowBookings)} 
            active={['bookingList', 'bookingDetail'].includes(currentView)} 
          />
        </nav>
      </aside>
    </>
  );
};