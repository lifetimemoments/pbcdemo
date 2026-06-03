
import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { CastleList } from './CastleList';
import { CastleDetail } from './CastleDetail';
import { BookingList } from './BookingList';
import { BookingDetail } from './BookingDetail';
import { BouncyCastle, Booking, BookingWithCastleDetails } from '../types';
import { mockCastles, mockBookings, availableThemes as initialThemes } from '../constants';
import { Icon } from './Icon';
import { CastleListTableView } from './CastleListTableView';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { trackPageView, trackTimeOnPage, trackItemView } from '../services/analyticsService';

type CmsView = 'list' | 'detail' | 'bookingList' | 'bookingDetail' | 'analytics';
type ListViewMode = 'grid' | 'list';

export const CmsDashboard: React.FC = () => {
  const [castles, setCastles] = useState<BouncyCastle[]>(mockCastles);
  const [bookings, setBookings] = useState<Booking[]>(mockBookings);
  const [selectedCastle, setSelectedCastle] = useState<BouncyCastle | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [view, setView] = useState<CmsView>('bookingList');
  const [listViewMode, setListViewMode] = useState<ListViewMode>('list');
  const [availableThemes, setAvailableThemes] = useState<string[]>(initialThemes);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const cmsViewEnterRef = useRef<number | null>(null);
  const previousCmsViewRef = useRef<CmsView | null>(null);

  // Memoize the joined booking data
  const bookingsWithDetails = useMemo((): BookingWithCastleDetails[] => {
    return bookings.map(booking => {
      const mainHireItem = castles.find(c => c.id === booking.mainHireItemId);
      const addOnItems = booking.addOnHireItemIds.map(id => castles.find(c => c.id === id)).filter((c): c is BouncyCastle => !!c);
      
      return {
        ...booking,
        mainHireItemName: mainHireItem?.name || 'Unknown Item',
        mainHireItemImageUrl: mainHireItem?.imageUrl || '',
        addOnItems: addOnItems,
      };
    }).sort((a, b) => a.bookingDate.getTime() - b.bookingDate.getTime());
  }, [bookings, castles]);

  // Track CMS view changes and approximate time spent per view
  useEffect(() => {
    const now = Date.now();
    const previousView = previousCmsViewRef.current;

    if (previousView && cmsViewEnterRef.current !== null) {
      const durationMs = now - cmsViewEnterRef.current;
      trackTimeOnPage({ scope: 'cms', page: `cms_${previousView}`, durationMs });
    }

    trackPageView({ scope: 'cms', page: `cms_${view}` });
    previousCmsViewRef.current = view;
    cmsViewEnterRef.current = now;
  }, [view]);

  // Castle Handlers
  const handleShowItems = useCallback(() => {
    setView('list');
    setSelectedCastle(null);
    setIsSidebarOpen(false);
  }, []);

  const handleSelectCastle = useCallback((castle: BouncyCastle) => {
    setSelectedCastle(castle);
    setView('detail');
    trackItemView({ scope: 'cms', page: 'cms_castles', itemId: castle.id, itemName: castle.name });
  }, []);

  const handleUpdateCastle = (updatedCastle: BouncyCastle) => {
    setCastles(prev => prev.map(c => c.id === updatedCastle.id ? updatedCastle : c));
    setSelectedCastle(updatedCastle);
  };

  const handleDeleteCastle = useCallback((id: number) => {
    setCastles(prev => prev.filter(c => c.id !== id));
    if (selectedCastle?.id === id) {
      handleShowItems();
    }
  }, [selectedCastle, handleShowItems]);

  // Booking Handlers
  const handleShowBookings = useCallback(() => {
    setView('bookingList');
    setSelectedBooking(null);
    setIsSidebarOpen(false);
  }, []);
  
  const handleSelectBooking = useCallback((booking: Booking) => {
    setSelectedBooking(booking);
    setView('bookingDetail');
  }, []);

  const handleAddBooking = useCallback(() => {
    setSelectedBooking(null);
    setView('bookingDetail');
  }, []);

  const handleDeleteBooking = useCallback((id: string) => {
    setBookings(prev => prev.filter(b => b.id !== id));
    handleShowBookings();
  }, [handleShowBookings]);
  
  const handleSaveBooking = useCallback((bookingToSave: Booking) => {
    setBookings(prev => {
      const exists = prev.some(b => b.id === bookingToSave.id);
      if (exists) {
        return prev.map(b => b.id === bookingToSave.id ? bookingToSave : b);
      }
      return [...prev, bookingToSave];
    });
    handleShowBookings();
  }, [handleShowBookings]);

  const handleShowAnalytics = useCallback(() => {
    setView('analytics');
    setIsSidebarOpen(false);
  }, []);

  const handleAddNewTheme = useCallback((theme: string) => {
    if (theme && !availableThemes.includes(theme)) {
      setAvailableThemes(prev => [...prev, theme].sort());
    }
  }, [availableThemes]);
  
  const ICONS = {
    add: "M12 4.5C7.305 4.5 3.5 8.305 3.5 13c0 4.695 3.805 8.5 8.5 8.5s8.5-3.805 8.5-8.5c0-4.695-3.805-8.5-8.5-8.5zM11 8h2v4h4v2h-4v4h-2v-4H7v-2h4V8z",
    back: "M10.828 12l4.95 4.95-1.414 1.414L8 12l6.364-6.364 1.414 1.414L10.828 12z",
    grid: "M3.375 3.375a.375.375 0 00-.375.375v4.5c0 .207.168.375.375.375h4.5a.375.375 0 00.375-.375v-4.5a.375.375 0 00-.375-.375h-4.5zM3.375 15.375a.375.375 0 00-.375.375v4.5c0 .207.168.375.375.375h4.5a.375.375 0 00.375-.375v-4.5a.375.375 0 00-.375-.375h-4.5zM15.375 3.375a.375.375 0 00-.375.375v4.5c0 .207.168.375.375.375h4.5a.375.375 0 00.375-.375v-4.5a.375.375 0 00-.375-.375h-4.5zM15.375 15.375a.375.375 0 00-.375.375v4.5c0 .207.168.375.375.375h4.5a.375.375 0 00.375-.375v-4.5a.375.375 0 00-.375-.375h-4.5z",
    list: "M3.75 6.75a.75.75 0 000 1.5h16.5a.75.75 0 000-1.5H3.75zM3.75 11.25a.75.75 0 000 1.5h16.5a.75.75 0 000-1.5H3.75zM3.75 15.75a.75.75 0 000 1.5h16.5a.75.75 0 000-1.5H3.75z",
    menu: "M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5",
  };

  const renderContent = () => {
    switch (view) {
      case 'detail':
        return selectedCastle && (
          <CastleDetail 
            castle={selectedCastle} 
            onUpdate={handleUpdateCastle}
            onDelete={handleDeleteCastle}
            availableThemes={availableThemes}
            onAddNewTheme={handleAddNewTheme}
          />
        );
      case 'analytics':
        return <AnalyticsDashboard />;
      case 'bookingList':
        return <BookingList bookings={bookingsWithDetails} onSelectBooking={handleSelectBooking} onDeleteBooking={handleDeleteBooking} onAddBooking={handleAddBooking} />;
      case 'bookingDetail':
        return <BookingDetail booking={selectedBooking} castles={castles} onSave={handleSaveBooking} onDelete={handleDeleteBooking} onBack={handleShowBookings}/>;
      case 'list':
      default:
        return listViewMode === 'grid' ? (
          <CastleList castles={castles} onSelectCastle={handleSelectCastle} onDeleteCastle={handleDeleteCastle} />
        ) : (
          <CastleListTableView castles={castles} onSelectCastle={handleSelectCastle} onDeleteCastle={handleDeleteCastle} />
        );
    }
  };
  
  const getTitle = () => {
     switch (view) {
      case 'detail':
        return selectedCastle ? `Editing: ${selectedCastle.name}` : 'Castle Details';
      case 'analytics':
        return "Site Analytics";
       case 'bookingList':
        return "All Bookings";
      case 'bookingDetail':
        return selectedBooking ? `Booking: ${selectedBooking.customerName}` : 'Add New Booking';
      case 'list':
      default:
        return "All Hire Items";
    }
  }
  
  const handleBack = () => {
      if (view === 'detail') {
          handleShowItems();
      } else if (view === 'bookingDetail') {
          handleShowBookings();
      }
  }

  const ViewSwitcher = () => (
    <div className="flex items-center gap-1 p-1 bg-slate-200 rounded-lg">
        <button 
            onClick={() => setListViewMode('grid')}
            className={`p-2 rounded-md transition-colors ${listViewMode === 'grid' ? 'bg-white text-brand-blue shadow-sm' : 'text-slate-500 hover:bg-slate-300'}`}
            aria-label="Grid View"
        >
            <Icon path={ICONS.grid} className="w-5 h-5"/>
        </button>
        <button 
            onClick={() => setListViewMode('list')}
            className={`p-2 rounded-md transition-colors ${listViewMode === 'list' ? 'bg-white text-brand-blue shadow-sm' : 'text-slate-500 hover:bg-slate-300'}`}
            aria-label="List View"
        >
            <Icon path={ICONS.list} className="w-5 h-5"/>
        </button>
    </div>
  );

  return (
    <div className="flex h-[calc(100vh-80px)] bg-slate-100">
      <Sidebar 
        onShowAnalytics={handleShowAnalytics}
        onShowList={handleShowItems}
        onShowBookings={handleShowBookings}
        currentView={view}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-2 sm:gap-4">
                    <button onClick={() => setIsSidebarOpen(true)} className="md:hidden p-2 -ml-2">
                        <Icon path={ICONS.menu} className="w-6 h-6 text-brand-dark"/>
                    </button>
                    {view === 'detail' || view === 'bookingDetail' ? (
                        <button onClick={handleBack} className="p-2 rounded-full bg-white shadow-soft hover:bg-slate-200 transition">
                            <Icon path={ICONS.back} className="w-6 h-6 text-brand-dark-blue"/>
                        </button>
                    ): null}
                    <h1 className="text-2xl sm:text-3xl font-titan font-extrabold text-brand-dark-blue">{getTitle()}</h1>
                </div>
                {view === 'list' ? (
                  <div className="flex items-center gap-2 sm:gap-4 self-end sm:self-center">
                    <ViewSwitcher />
                    <button className="flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 font-semibold text-white bg-brand-pink rounded-full shadow-lg hover:bg-opacity-90 transform hover:-translate-y-0.5 transition duration-300">
                        <Icon path={ICONS.add} className="w-5 h-5"/>
                        <span className="hidden sm:inline">Add New Item</span>
                        <span className="sm:hidden text-sm">Add</span>
                    </button>
                  </div>
                ) : view === 'bookingList' ? (
                    <div className="flex items-center gap-2 sm:gap-4 self-end sm:self-center">
                        <button onClick={handleAddBooking} className="flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 font-semibold text-white bg-brand-pink rounded-full shadow-lg hover:bg-opacity-90 transform hover:-translate-y-0.5 transition duration-300">
                            <Icon path={ICONS.add} className="w-5 h-5"/>
                            <span className="hidden sm:inline">Add New Booking</span>
                            <span className="sm:hidden text-sm">Add</span>
                        </button>
                  </div>
                ) : null}
            </div>
            <div className="animate-bounceIn">
                {renderContent()}
            </div>
        </div>
      </main>
    </div>
  );
};