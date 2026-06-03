import React, { useState, useEffect } from 'react';
import { Calendar, BarChart3, Castle, Users, DollarSign, TrendingUp, Clock } from 'lucide-react';
import DatabaseService from '../services/tursoService';

const AdminAnalytics: React.FC = () => {
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalRevenue: 0,
    activeCastles: 0,
    pendingBookings: 0,
    completedBookings: 0,
    confirmedBookings: 0,
    cancelledBookings: 0,
    averageBookingValue: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const [bookings, castles] = await Promise.all([
        DatabaseService.getBookings(),
        DatabaseService.getBouncyCastles()
      ]);

      const totalBookings = bookings.length;
      const totalRevenue = bookings.reduce((sum, booking) => sum + booking.hireCost, 0);
      const pendingBookings = bookings.filter(b => b.bookingStatus === 'Pending').length;
      const confirmedBookings = bookings.filter(b => b.bookingStatus === 'Confirmed').length;
      const completedBookings = bookings.filter(b => b.bookingStatus === 'Completed').length;
      const cancelledBookings = bookings.filter(b => b.bookingStatus === 'Cancelled').length;
      const activeCastles = castles.filter(c => c.status === 'Available').length;
      const averageBookingValue = totalBookings > 0 ? totalRevenue / totalBookings : 0;

      setStats({
        totalBookings,
        totalRevenue,
        activeCastles,
        pendingBookings,
        completedBookings,
        confirmedBookings,
        cancelledBookings,
        averageBookingValue
      });
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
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
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Analytics Dashboard</h2>
        <p className="text-gray-600">Track your business performance and metrics</p>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Bookings</p>
              <p className="text-2xl font-bold">{stats.totalBookings}</p>
            </div>
            <Calendar className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Revenue</p>
              <p className="text-2xl font-bold">£{stats.totalRevenue.toFixed(2)}</p>
            </div>
            <DollarSign className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Castles</p>
              <p className="text-2xl font-bold">{stats.activeCastles}</p>
            </div>
            <Castle className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending</p>
              <p className="text-2xl font-bold">{stats.pendingBookings}</p>
            </div>
            <Clock className="w-8 h-8 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Detailed Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Booking Status Breakdown */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Status Breakdown</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-gray-700">Confirmed</span>
              </div>
              <span className="font-semibold">{stats.confirmedBookings}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-gray-700">Pending</span>
              </div>
              <span className="font-semibold">{stats.pendingBookings}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-gray-700">Completed</span>
              </div>
              <span className="font-semibold">{stats.completedBookings}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-gray-700">Cancelled</span>
              </div>
              <span className="font-semibold">{stats.cancelledBookings}</span>
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <TrendingUp className="w-5 h-5 text-gray-500" />
                <span className="text-gray-700">Average Booking Value</span>
              </div>
              <span className="font-semibold">£{stats.averageBookingValue.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <BarChart3 className="w-5 h-5 text-gray-500" />
                <span className="text-gray-700">Completion Rate</span>
              </div>
              <span className="font-semibold">
                {stats.totalBookings > 0 
                  ? `${((stats.completedBookings / stats.totalBookings) * 100).toFixed(1)}%`
                  : '0%'
                }
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Users className="w-5 h-5 text-gray-500" />
                <span className="text-gray-700">Confirmation Rate</span>
              </div>
              <span className="font-semibold">
                {stats.totalBookings > 0 
                  ? `${(((stats.confirmedBookings + stats.completedBookings) / stats.totalBookings) * 100).toFixed(1)}%`
                  : '0%'
                }
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
