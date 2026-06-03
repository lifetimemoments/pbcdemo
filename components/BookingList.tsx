
import React from 'react';
import { BookingWithCastleDetails, Booking, BookingStatus } from '../types';
import { Icon } from './Icon';

interface BookingListProps {
  bookings: BookingWithCastleDetails[];
  onSelectBooking: (booking: Booking) => void;
  onDeleteBooking: (id: string) => void;
  onAddBooking: () => void;
}

const statusStyles: Record<BookingStatus, string> = {
  'Confirmed': 'bg-green-100 text-green-800',
  'Pending': 'bg-yellow-100 text-yellow-800',
  'Completed': 'bg-blue-100 text-blue-800',
  'Cancelled': 'bg-red-100 text-red-800',
};

const ICONS = {
    edit: "M17.7,4.3c-0.4-0.4-1-0.4-1.4,0l-1.8,1.8l2.8,2.8l1.8-1.8c0.4-0.4,0.4-1,0-1.4L17.7,4.3z M13.1,7.5L5,15.6V19h3.4l8.1-8.1 L13.1,7.5z",
    delete: "M19,4h-3.5l-1-1h-5l-1,1H5v2h14V4z M6,19c0,1.1,0.9,2,2,2h8c1.1,0,2-0.9,2-2V7H6V19z",
    calendar: "M12.75 12.75a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM12.75 15a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM12.75 17.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM15 12.75a.75.75 0 100-1.5.75.75 0 000 1.5zM15 15a.75.75 0 100-1.5.75.75 0 000 1.5zM15 17.25a.75.75 0 100-1.5.75.75 0 000 1.5zM17.25 12.75a.75.75 0 100-1.5.75.75 0 000 1.5zM17.25 15a.75.75 0 100-1.5.75.75 0 000 1.5zM17.25 17.25a.75.75 0 100-1.5.75.75 0 000 1.5zM9 12.75a.75.75 0 100-1.5.75.75 0 000 1.5zM9 15a.75.75 0 100-1.5.75.75 0 000 1.5zM9 17.25a.75.75 0 100-1.5.75.75 0 000 1.5zM6.75 12.75a.75.75 0 100-1.5.75.75 0 000 1.5zM6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zM6.75 17.25a.75.75 0 100-1.5.75.75 0 000 1.5zM4.5 6.75A.75.75 0 015.25 6h13.5a.75.75 0 01.75.75v10.5a.75.75 0 01-.75-.75H5.25a.75.75 0 01-.75-.75V6.75zM5.25 4.5A2.25 2.25 0 003 6.75v10.5A2.25 2.25 0 005.25 19.5h13.5A2.25 2.25 0 0021 17.25V6.75A2.25 2.25 0 0018.75 4.5H5.25zM15.75 3a.75.75 0 00-1.5 0V4.5a.75.75 0 001.5 0V3zM8.25 3a.75.75 0 00-1.5 0V4.5a.75.75 0 001.5 0V3z",
};

export const BookingList: React.FC<BookingListProps> = ({ bookings, onSelectBooking, onDeleteBooking, onAddBooking }) => {
  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this booking?')) {
      onDeleteBooking(id);
    }
  };
  
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric'
    });
  };

  const calculateTotal = (b: Booking) => b.hireCost + b.deliveryFee + b.overnightFee;

  return (
    <>
      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {bookings.map((booking) => (
          <div key={booking.id} className="bg-white rounded-lg shadow-soft p-4" onClick={() => onSelectBooking(booking)}>
            <div className="flex gap-4">
              <img className="h-20 w-20 rounded-md object-cover flex-shrink-0" src={booking.mainHireItemImageUrl} alt={booking.mainHireItemName} />
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-brand-dark-blue truncate">{booking.customerName}</h3>
                <p className="text-sm text-slate-600 font-semibold truncate">{booking.mainHireItemName}</p>
                {booking.addOnItems.length > 0 && (
                    <span className="text-xs text-brand-blue font-bold">+ {booking.addOnItems.length} add-on{booking.addOnItems.length > 1 ? 's' : ''}</span>
                )}
                 <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                    <Icon path={ICONS.calendar} className="w-4 h-4 text-slate-400"/>
                    <span>{formatDate(booking.bookingDate)}</span>
                 </div>
                 <span className={`mt-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[booking.bookingStatus]}`}>
                    {booking.bookingStatus}
                 </span>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between items-center">
              <p className="text-lg font-semibold text-brand-purple">£{calculateTotal(booking).toFixed(2)}</p>
              <div className="flex items-center justify-end gap-2">
                <button 
                    onClick={(e) => { e.stopPropagation(); onSelectBooking(booking); }}
                    className="p-2 text-brand-blue hover:bg-brand-blue/10 rounded-md transition-colors"
                    aria-label={`Edit booking for ${booking.customerName}`}
                >
                    <Icon path={ICONS.edit} className="w-5 h-5"/>
                </button>
                <button 
                    onClick={(e) => handleDelete(e, booking.id)}
                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-md transition-colors"
                    aria-label={`Delete booking for ${booking.customerName}`}
                >
                    <Icon path={ICONS.delete} className="w-5 h-5"/>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white rounded-xl shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Customer
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Hire Item
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Booking Date
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Total
                </th>
                 <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="relative px-6 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {bookings.map((booking, index) => (
                <tr key={booking.id} className={`transition-colors cursor-pointer ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'} hover:bg-brand-blue/10`} onClick={() => onSelectBooking(booking)}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-brand-dark-blue">{booking.customerName}</div>
                     <div className="text-sm text-slate-500">{booking.customerPhone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <img className="h-10 w-10 rounded-md object-cover" src={booking.mainHireItemImageUrl} alt={booking.mainHireItemName} />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-brand-dark-blue">{booking.mainHireItemName}</div>
                         {booking.addOnItems.length > 0 && (
                            <div className="text-xs text-slate-500">+ {booking.addOnItems.map(i => i.name).join(', ')}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {formatDate(booking.bookingDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-brand-purple">
                    £{calculateTotal(booking).toFixed(2)}
                  </td>
                   <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[booking.bookingStatus]}`}>
                      {booking.bookingStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                          onClick={(e) => { e.stopPropagation(); onSelectBooking(booking); }}
                          className="p-2 text-brand-blue hover:bg-brand-blue/20 rounded-md transition-colors"
                          aria-label={`Edit booking for ${booking.customerName}`}
                      >
                          <Icon path={ICONS.edit} className="w-5 h-5"/>
                      </button>
                      <button 
                          onClick={(e) => handleDelete(e, booking.id)}
                          className="p-2 text-red-500 hover:bg-red-500/10 rounded-md transition-colors"
                          aria-label={`Delete booking for ${booking.customerName}`}
                      >
                          <Icon path={ICONS.delete} className="w-5 h-5"/>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
       {bookings.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl shadow-soft">
                <p className="text-slate-500">No bookings found.</p>
                <button onClick={onAddBooking} className="mt-4 px-5 py-2.5 font-semibold text-white bg-brand-pink rounded-full shadow-md hover:bg-opacity-90 transform hover:scale-105 transition-all duration-300">
                    Add the first one!
                </button>
            </div>
        )}
    </>
  );
};