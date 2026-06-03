import React, { useState, useEffect } from 'react';
import { BookingList } from './BookingList';
import { BookingWithCastleDetails, Booking } from '../types';
import DatabaseService from '../services/tursoService';

const AdminBookingList: React.FC = () => {
  const [bookingsWithDetails, setBookingsWithDetails] = useState<BookingWithCastleDetails[]>([]);
  const [castles, setCastles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [bookingsData, castlesData] = await Promise.all([
        DatabaseService.getBookings(),
        DatabaseService.getBouncyCastles()
      ]);

      const castleMap = new Map(castlesData.map(c => [c.id, c]));

      const bookingsWithDetailsData: BookingWithCastleDetails[] = bookingsData.map(booking => {
        const mainHireItem = castleMap.get(booking.mainHireItemId);
        const addOnItems = booking.addOnHireItemIds.map(id => castleMap.get(id)).filter(Boolean);
        
        return {
          ...booking,
          mainHireItemName: mainHireItem?.name || 'Unknown Item',
          mainHireItemImageUrl: mainHireItem?.imageUrl || '',
          addOnItems: addOnItems,
        };
      }).sort((a, b) => a.bookingDate.getTime() - b.bookingDate.getTime());

      setBookingsWithDetails(bookingsWithDetailsData);
      setCastles(castlesData);
    } catch (error) {
      console.error('Failed to load booking data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectBooking = (booking: Booking) => {
    console.log('Selected booking:', booking);
    // TODO: Implement booking detail view
  };

  const handleDeleteBooking = async (id: string) => {
    try {
      // TODO: Implement delete booking in DatabaseService
      console.log('Delete booking:', id);
      await loadData(); // Refresh data
    } catch (error) {
      console.error('Failed to delete booking:', error);
    }
  };

  const handleAddBooking = () => {
    console.log('Add new booking');
    // TODO: Implement add booking modal
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Bookings Management</h2>
        <p className="text-gray-600">View and manage all your bookings</p>
      </div>
      
      <BookingList
        bookings={bookingsWithDetails}
        onSelectBooking={handleSelectBooking}
        onDeleteBooking={handleDeleteBooking}
        onAddBooking={handleAddBooking}
      />
    </div>
  );
};

export default AdminBookingList;
