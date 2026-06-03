import React, { useState, useEffect } from 'react';
import { MessageSquare, Mail, Phone, Calendar, User, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import DatabaseService from '../services/tursoService';
import { Enquiry } from '../types';

const AdminEnquiries: React.FC = () => {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'new' | 'contacted' | 'converted' | 'closed'>('all');

  useEffect(() => {
    loadEnquiries();
  }, []);

  const loadEnquiries = async () => {
    try {
      setLoading(true);
      const enquiriesData = await DatabaseService.getEnquiries();
      setEnquiries(enquiriesData);
    } catch (error) {
      console.error('Failed to load enquiries:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateEnquiryStatus = async (id: string, status: 'New' | 'Contacted' | 'Converted' | 'Closed') => {
    try {
      await DatabaseService.updateEnquiryStatus(id, status);
      await loadEnquiries(); // Refresh data
    } catch (error) {
      console.error('Failed to update enquiry status:', error);
    }
  };

  const filteredEnquiries = enquiries.filter(enquiry => {
    if (filter === 'all') return true;
    return enquiry.status === filter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'New': return 'bg-blue-100 text-blue-800';
      case 'Contacted': return 'bg-yellow-100 text-yellow-800';
      case 'Converted': return 'bg-green-100 text-green-800';
      case 'Closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'New': return <AlertCircle className="w-4 h-4" />;
      case 'Contacted': return <Clock className="w-4 h-4" />;
      case 'Converted': return <CheckCircle className="w-4 h-4" />;
      case 'Closed': return <XCircle className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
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
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Customer Enquiries</h2>
        <p className="text-gray-600">Manage customer enquiries and follow-ups</p>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {(['all', 'new', 'contacted', 'converted', 'closed'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`py-2 px-1 border-b-2 font-medium text-sm capitalize ${
                filter === status
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {status} ({status === 'all' ? enquiries.length : enquiries.filter(e => e.status === status).length})
            </button>
          ))}
        </nav>
      </div>

      {/* Enquiries List */}
      <div className="space-y-4">
        {filteredEnquiries.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No enquiries found</p>
          </div>
        ) : (
          filteredEnquiries.map((enquiry) => (
            <div key={enquiry.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{enquiry.name}</h3>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(enquiry.status)}`}>
                      {getStatusIcon(enquiry.status)}
                      <span className="ml-1">{enquiry.status}</span>
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Mail className="w-4 h-4" />
                      <span>{enquiry.email}</span>
                    </div>
                    {enquiry.phone && (
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Phone className="w-4 h-4" />
                        <span>{enquiry.phone}</span>
                      </div>
                    )}
                    {enquiry.eventType && (
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>{enquiry.eventType}</span>
                      </div>
                    )}
                    {enquiry.eventDate && (
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>{enquiry.eventDate.toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-gray-700">{enquiry.message}</p>
                  </div>
                  
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <Clock className="w-4 h-4" />
                    <span>Received {enquiry.createdAt.toLocaleDateString()} at {enquiry.createdAt.toLocaleTimeString()}</span>
                  </div>
                </div>
                
                <div className="ml-4">
                  <select
                    value={enquiry.status}
                    onChange={(e) => updateEnquiryStatus(enquiry.id, e.target.value as any)}
                    className="text-sm border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Converted">Converted</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminEnquiries;
