// 📁 frontend/src/pages/ManagerDashboard.jsx
// PURPOSE: Dashboard for managers to create/manage slots and view all bookings

import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import {
  getAllSlots,
  createSlot,
  deleteSlot,
  toggleBlockSlot,
  getAllBookings
} from '../services/api';

const ManagerDashboard = () => {
  // ====================================
  // STATE MANAGEMENT
  // ====================================
  
  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('slots');
  
  // Loading states
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  
  // Messages
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Modal state for creating new slot
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newSlot, setNewSlot] = useState({
    title: '',
    description: '',
    startTime: '',
    endTime: ''
  });

  // ====================================
  // LOAD DATA
  // ====================================
  
  useEffect(() => {
    fetchAllSlots();
    fetchAllBookings();
  }, []);

  useEffect(() => {
    if (success || error) {
      const timer = setTimeout(() => {
        setSuccess('');
        setError('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [success, error]);

  /**
   * 📋 FETCH ALL SLOTS
   */
  const fetchAllSlots = async () => {
    try {
      setLoadingSlots(true);
      const response = await getAllSlots();
      setSlots(response.data.data.slots);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load slots');
    } finally {
      setLoadingSlots(false);
    }
  };

  /**
   * 📋 FETCH ALL BOOKINGS
   */
  const fetchAllBookings = async () => {
    try {
      setLoadingBookings(true);
      const response = await getAllBookings();
      setBookings(response.data.data.bookings);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load bookings');
    } finally {
      setLoadingBookings(false);
    }
  };

  // ====================================
  // SLOT MANAGEMENT
  // ====================================
  
  /**
   * ➕ HANDLE CREATE SLOT
   */
  const handleCreateSlot = async (e) => {
    e.preventDefault();
    
    if (!newSlot.title || !newSlot.startTime || !newSlot.endTime) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setActionLoading('create');
      await createSlot(newSlot);
      
      setSuccess('Slot created successfully!');
      setShowCreateModal(false);
      setNewSlot({ title: '', description: '', startTime: '', endTime: '' });
      
      await fetchAllSlots();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create slot');
    } finally {
      setActionLoading(null);
    }
  };

  /**
   * 🗑️ HANDLE DELETE SLOT
   */
  const handleDeleteSlot = async (slotId) => {
    if (!window.confirm('Are you sure you want to delete this slot?')) {
      return;
    }

    try {
      setActionLoading(`delete-${slotId}`);
      await deleteSlot(slotId);
      
      setSuccess('Slot deleted successfully!');
      await fetchAllSlots();
      await fetchAllBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete slot');
    } finally {
      setActionLoading(null);
    }
  };

  /**
   * 🔒 HANDLE BLOCK/UNBLOCK SLOT
   */
  const handleToggleBlock = async (slotId, currentStatus) => {
    try {
      setActionLoading(`block-${slotId}`);
      await toggleBlockSlot(slotId);
      
      setSuccess(`Slot ${currentStatus ? 'unblocked' : 'blocked'} successfully!`);
      await fetchAllSlots();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update slot');
    } finally {
      setActionLoading(null);
    }
  };

  // ====================================
  // HELPER FUNCTIONS
  // ====================================
  
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getMinDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  };

  // ====================================
  // RENDER
  // ====================================
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-indigo-900 to-gray-900">
      <Navbar />

      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">👨‍💼 Manager Dashboard</h1>
            <p className="text-indigo-200">Create, manage slots and track all bookings</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-lg font-bold shadow-lg transition duration-200 transform hover:scale-105"
          >
            ➕ Create Slot
          </button>
        </div>

        {/* Messages */}
        {success && (
          <div className="mb-6 p-4 bg-green-500 border-l-4 border-green-700 rounded-lg text-white shadow-lg animate-pulse">
            <p className="font-semibold">✅ {success}</p>
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 bg-red-500 border-l-4 border-red-700 rounded-lg text-white shadow-lg">
            <p className="font-semibold">❌ {error}</p>
          </div>
        )}

        {/* Tabs */}
        <div className="flex space-x-2 mb-8 bg-indigo-900 bg-opacity-50 p-2 rounded-lg backdrop-blur">
          <button
            onClick={() => setActiveTab('slots')}
            className={`flex-1 py-3 px-6 rounded-lg font-bold transition duration-200 ${
              activeTab === 'slots'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            🎯 All Slots ({slots.length})
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`flex-1 py-3 px-6 rounded-lg font-bold transition duration-200 ${
              activeTab === 'bookings'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            📋 All Bookings ({bookings.filter(b => b.status === 'CONFIRMED').length})
          </button>
        </div>

        {/* Tab Content - Slots Tab */}
        {activeTab === 'slots' && (
          <div>
            {loadingSlots ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              </div>
            ) : slots.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500 text-lg">No slots created yet</p>
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="mt-4 text-indigo-600 hover:text-indigo-800 font-medium"
                  >
                    Create First Slot
                  </button>
                </div>
              ) : (
                <div className="bg-white shadow overflow-hidden sm:rounded-md">
                  <ul className="divide-y divide-gray-200">
                    {slots.map((slot) => (
                      <li key={slot._id} className="px-4 py-4 sm:px-6">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center">
                              <h3 className="text-lg font-medium text-gray-900">{slot.title}</h3>
                              <span className={`ml-3 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                slot.isBlocked
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-green-100 text-green-800'
                              }`}>
                                {slot.isBlocked ? 'Blocked' : 'Active'}
                              </span>
                            </div>
                            {slot.description && (
                              <p className="mt-1 text-sm text-gray-600">{slot.description}</p>
                            )}
                            <p className="mt-2 text-sm text-gray-500">
                              {formatDate(slot.startTime)} → {formatDate(slot.endTime)}
                            </p>
                          </div>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleToggleBlock(slot._id, slot.isBlocked)}
                              disabled={actionLoading === `block-${slot._id}`}
                              className={`px-3 py-1 rounded-md text-sm font-medium ${
                                slot.isBlocked
                                  ? 'bg-green-600 hover:bg-green-700 text-white'
                                  : 'bg-yellow-600 hover:bg-yellow-700 text-white'
                              }`}
                            >
                              {actionLoading === `block-${slot._id}` 
                                ? 'Loading...' 
                                : slot.isBlocked ? 'Unblock' : 'Block'}
                            </button>
                            <button
                              onClick={() => handleDeleteSlot(slot._id)}
                              disabled={actionLoading === `delete-${slot._id}`}
                              className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm font-medium"
                            >
                              {actionLoading === `delete-${slot._id}` ? 'Deleting...' : 'Delete'}
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Bookings Tab */}
          {activeTab === 'bookings' && (
            <div>
              {loadingBookings ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
              ) : bookings.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500 text-lg">No bookings yet</p>
                </div>
              ) : (
                <div className="bg-white shadow overflow-hidden sm:rounded-md">
                  <ul className="divide-y divide-gray-200">
                    {bookings.map((booking) => (
                      <li key={booking._id} className="px-4 py-4 sm:px-6">
                        <div>
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-medium text-indigo-600">
                              {booking.slotId.title}
                            </h3>
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              booking.status === 'CONFIRMED'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {booking.status}
                            </span>
                          </div>
                          <div className="mt-2 grid grid-cols-2 gap-4 text-sm text-gray-600">
                            <div>
                              <p className="font-medium">User:</p>
                              <p>{booking.userId.name} ({booking.userId.email})</p>
                            </div>
                            <div>
                              <p className="font-medium">Time:</p>
                              <p>{formatDate(booking.slotId.startTime)}</p>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

      {/* Create Slot Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
          <div className="relative bg-white rounded-lg shadow-xl p-8 m-4 max-w-xl w-full">
            <h2 className="text-2xl font-bold mb-4 text-gray-900">Create New Slot</h2>
            <form onSubmit={handleCreateSlot} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Title *</label>
                <input
                  type="text"
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                  value={newSlot.title}
                  onChange={(e) => setNewSlot({ ...newSlot, title: e.target.value })}
                  placeholder="e.g., Meeting Room A"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                  rows="3"
                  value={newSlot.description}
                  onChange={(e) => setNewSlot({ ...newSlot, description: e.target.value })}
                  placeholder="Optional description"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Start Time *</label>
                <input
                  type="datetime-local"
                  required
                  min={getMinDateTime()}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                  value={newSlot.startTime}
                  onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">End Time *</label>
                <input
                  type="datetime-local"
                  required
                  min={newSlot.startTime || getMinDateTime()}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                  value={newSlot.endTime}
                  onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setNewSlot({ title: '', description: '', startTime: '', endTime: '' });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading === 'create'}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-indigo-400"
                >
                  {actionLoading === 'create' ? 'Creating...' : 'Create Slot'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  </div>
  );
};

export default ManagerDashboard;