import React, { useState, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addMonths, subMonths, isSameMonth, isSameDay, isToday, getDay, eachWeekOfInterval, eachDayOfInterval } from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar, Clock, Users, MapPin, Phone, Mail, Plus, X, Edit, Trash2, Check, AlertCircle } from 'lucide-react';
import DatabaseService from '../services/tursoService';
import { Booking, BouncyCastle } from '../types';

interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  type: 'booking' | 'event';
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  deliveryAddress?: string;
  castleName?: string;
  status: string;
  color: string;
}

interface NewEvent {
  title: string;
  date: Date;
  type: 'booking' | 'event';
  notes?: string;
}

const AdminCalendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [castles, setCastles] = useState<BouncyCastle[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showNewEventModal, setShowNewEventModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [newEvent, setNewEvent] = useState<NewEvent>({
    title: '',
    date: new Date(),
    type: 'event',
    notes: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [currentDate]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [bookingsData, castlesData] = await Promise.all([
        DatabaseService.getBookings(),
        DatabaseService.getBouncyCastles()
      ]);

      const castleMap = new Map(castlesData.map(c => [c.id, c.name]));

      const calendarEvents: CalendarEvent[] = bookingsData.map(booking => ({
        id: booking.id,
        title: `${castleMap.get(booking.mainHireItemId) || 'Unknown Castle'} - ${booking.customerName}`,
        date: new Date(booking.bookingDate),
        type: 'booking',
        customerName: booking.customerName,
        customerPhone: booking.customerPhone,
        customerEmail: booking.customerEmail,
        deliveryAddress: booking.deliveryAddress,
        castleName: castleMap.get(booking.mainHireItemId) || 'Unknown Castle',
        status: booking.bookingStatus,
        color: getStatusColor(booking.bookingStatus)
      }));

      setEvents(calendarEvents);
      setCastles(castlesData);
    } catch (error) {
      console.error('Failed to load calendar data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Confirmed': return 'bg-green-500';
      case 'Pending': return 'bg-yellow-500';
      case 'Completed': return 'bg-blue-500';
      case 'Cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const renderHeader = () => (
    <div className="flex items-center justify-between mb-6 p-4 bg-white rounded-lg shadow">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => setCurrentDate(subMonths(currentDate, 1))}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-2xl font-bold text-gray-800">
          {format(currentDate, 'MMMM yyyy')}
        </h2>
        <button
          onClick={() => setCurrentDate(addMonths(currentDate, 1))}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
      
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setViewMode('month')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            viewMode === 'month' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Month
        </button>
        <button
          onClick={() => setViewMode('week')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            viewMode === 'week' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Week
        </button>
        <button
          onClick={() => setCurrentDate(new Date())}
          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
        >
          Today
        </button>
        <button
          onClick={() => {
            setNewEvent({ title: '', date: new Date(), type: 'event', notes: '' });
            setShowNewEventModal(true);
          }}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Event</span>
        </button>
      </div>
    </div>
  );

  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const days = eachDayOfInterval({ start: startDate, end: endDate });
    const weeks = eachWeekOfInterval({ start: startDate, end: endDate });

    return (
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="grid grid-cols-7 bg-gray-50 border-b">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="p-3 text-center text-sm font-semibold text-gray-700 border-r">
              {day}
            </div>
          ))}
        </div>
        
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="grid grid-cols-7 border-b">
            {eachDayOfInterval({ 
              start: week, 
              end: addDays(week, 6) 
            }).map((day, dayIndex) => {
              const dayEvents = events.filter(event => isSameDay(event.date, day));
              const isCurrentMonth = isSameMonth(day, currentDate);
              const isSelected = selectedDate && isSameDay(day, selectedDate);
              
              return (
                <div
                  key={dayIndex}
                  onClick={() => {
                    setSelectedDate(day);
                    if (dayEvents.length > 0) {
                      setSelectedEvent(dayEvents[0]);
                      setShowEventModal(true);
                    }
                  }}
                  className={`min-h-[100px] p-2 border-r cursor-pointer transition-colors ${
                    !isCurrentMonth ? 'bg-gray-50' : 'bg-white'
                  } ${isToday(day) ? 'bg-blue-50' : ''} 
                  ${isSelected ? 'ring-2 ring-blue-500' : ''}
                  hover:bg-gray-50`}
                >
                  <div className={`text-sm font-medium mb-1 ${
                    !isCurrentMonth ? 'text-gray-400' : 
                    isToday(day) ? 'text-blue-600' : 'text-gray-900'
                  }`}>
                    {format(day, 'd')}
                  </div>
                  
                  <div className="space-y-1">
                    {dayEvents.slice(0, 3).map((event, index) => (
                      <div
                        key={index}
                        className={`text-xs p-1 rounded truncate ${event.color} text-white`}
                      >
                        {event.title}
                      </div>
                    ))}
                    {dayEvents.length > 3 && (
                      <div className="text-xs text-gray-500">
                        +{dayEvents.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  const renderWeekView = () => {
    const weekStart = startOfWeek(currentDate);
    const weekEnd = endOfWeek(weekStart);
    const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

    return (
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="grid grid-cols-8 bg-gray-50 border-b">
          <div className="p-3 text-center text-sm font-semibold text-gray-700 border-r">Time</div>
          {days.map((day, index) => (
            <div key={index} className="p-3 text-center border-r">
              <div className="text-sm font-semibold text-gray-700">
                {format(day, 'EEE')}
              </div>
              <div className={`text-lg font-bold ${
                isToday(day) ? 'text-blue-600' : 'text-gray-900'
              }`}>
                {format(day, 'd')}
              </div>
            </div>
          ))}
        </div>
        
        {Array.from({ length: 12 }, (_, hourIndex) => {
          const hour = hourIndex + 8; // 8 AM to 8 PM
          return (
            <div key={hourIndex} className="grid grid-cols-8 border-b">
              <div className="p-2 text-sm text-gray-600 border-r bg-gray-50">
                {hour === 12 ? '12 PM' : hour > 12 ? `${hour - 12} PM` : `${hour} AM`}
              </div>
              {days.map((day, dayIndex) => {
                const dayEvents = events.filter(event => 
                  isSameDay(event.date, day)
                );
                
                return (
                  <div
                    key={dayIndex}
                    className="p-2 border-r min-h-[60px] cursor-pointer hover:bg-gray-50"
                    onClick={() => {
                      setSelectedDate(day);
                      if (dayEvents.length > 0) {
                        setSelectedEvent(dayEvents[0]);
                        setShowEventModal(true);
                      }
                    }}
                  >
                    {dayEvents.map((event, eventIndex) => (
                      <div
                        key={eventIndex}
                        className={`text-xs p-1 rounded mb-1 ${event.color} text-white truncate`}
                      >
                        {event.title}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  };

  const renderEventModal = () => {
    if (!selectedEvent) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">
                {selectedEvent.type === 'booking' ? 'Booking Details' : 'Event Details'}
              </h3>
              <button
                onClick={() => setShowEventModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedEvent.type === 'booking' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Customer</p>
                      <p className="font-medium">{selectedEvent.customerName}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Date</p>
                      <p className="font-medium">{format(selectedEvent.date, 'PPP')}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Phone</p>
                      <p className="font-medium">{selectedEvent.customerPhone}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium">{selectedEvent.customerEmail}</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Delivery Address</p>
                    <p className="font-medium">{selectedEvent.deliveryAddress}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${selectedEvent.color}`}></div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <p className="font-medium">{selectedEvent.status}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Event Title</p>
                  <p className="font-medium text-lg">{selectedEvent.title}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Date</p>
                    <p className="font-medium">{format(selectedEvent.date, 'PPP')}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-2 mt-6">
              <button
                onClick={() => setShowEventModal(false)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
              {selectedEvent.type === 'booking' && (
                <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center space-x-2">
                  <Edit className="w-4 h-4" />
                  <span>Edit Booking</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const handleCreateEvent = async () => {
    if (!newEvent.title.trim()) {
      alert('Please enter an event title');
      return;
    }

    try {
      if (newEvent.type === 'booking') {
        // Create a new booking
        const booking = {
          mainHireItemId: 1, // Default castle
          addOnHireItemIds: [],
          customerName: newEvent.title,
          customerEmail: 'admin@example.com',
          customerPhone: '00000000000',
          deliveryAddress: 'Admin Created',
          bookingDate: newEvent.date,
          durationHours: 8,
          eventType: 'Admin Event',
          deliveryTime: '09:00',
          collectionTime: '17:00',
          overnightHire: false,
          setupSurface: 'Outdoors on Grass',
          accessDetails: '',
          hasSteps: false,
          powerDistance: 'Within 10m',
          hireCost: 60,
          deliveryFee: 0,
          overnightFee: 0,
          depositPaid: 0,
          paymentStatus: 'Pending' as const,
          bookingStatus: 'Pending' as const,
          internalNotes: newEvent.notes || '',
        };

        await DatabaseService.createBooking(booking);
      } else {
        // Add to events list (personal event)
        const personalEvent: CalendarEvent = {
          id: `event_${Date.now()}`,
          title: newEvent.title,
          date: newEvent.date,
          type: 'event',
          status: 'Personal',
          color: 'bg-purple-500'
        };
        
        setEvents([...events, personalEvent]);
      }

      setNewEvent({ title: '', date: new Date(), type: 'event', notes: '' });
      setShowNewEventModal(false);
      await loadData(); // Refresh data
    } catch (error) {
      console.error('Failed to create event:', error);
      alert('Failed to create event. Please try again.');
    }
  };

  const renderNewEventModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">Add New Event</h3>
            <button
              onClick={() => setShowNewEventModal(false)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Event Title
              </label>
              <input
                type="text"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter event title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date
              </label>
              <input
                type="date"
                value={format(newEvent.date, 'yyyy-MM-dd')}
                onChange={(e) => setNewEvent({ ...newEvent, date: new Date(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type
              </label>
              <select
                value={newEvent.type}
                onChange={(e) => setNewEvent({ ...newEvent, type: e.target.value as 'booking' | 'event' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="event">Personal Event</option>
                <option value="booking">Booking</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                value={newEvent.notes}
                onChange={(e) => setNewEvent({ ...newEvent, notes: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder="Add any notes..."
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2 mt-6">
            <button
              onClick={() => setShowNewEventModal(false)}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateEvent}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Event</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking Calendar</h1>
          <p className="text-gray-600">Manage your bookings and personal events in one place</p>
        </div>

        {renderHeader()}
        
        <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 text-blue-600" />
            <p className="text-sm text-blue-800">
              Click on any date to see details. Use the buttons above to switch between month and week views.
            </p>
          </div>
        </div>

        {viewMode === 'month' ? renderMonthView() : renderWeekView()}

        {showEventModal && renderEventModal()}
        {showNewEventModal && renderNewEventModal()}
      </div>
    </div>
  );
};

export default AdminCalendar;
