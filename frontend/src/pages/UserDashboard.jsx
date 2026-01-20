// 📁 frontend/src/pages/UserDashboard.jsx

import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import SlotCard from '../components/SlotCard';
import {
  getAvailableSlots,
  getMyBookings,
  createBooking,
  cancelBooking,
} from '../services/api';

const UserDashboard = () => {
  const [availableSlots, setAvailableSlots] = useState([]);
  const [myBookings, setMyBookings] = useState([]);

  const [loadingSlots, setLoadingSlots] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('slots');

  // ================================
  // INITIAL LOAD
  // ================================
  useEffect(() => {
    fetchAvailableSlots();
    fetchMyBookings();
  }, []);

  // ================================
  // AUTO CLEAR MESSAGES
  // ================================
  useEffect(() => {
    if (!success && !error) return;

    const timer = setTimeout(() => {
      setSuccess('');
      setError('');
    }, 5000);

    return () => clearTimeout(timer);
  }, [success, error]);

  // ================================
  // API CALLS
  // ================================
  const fetchAvailableSlots = async () => {
    try {
      setLoadingSlots(true);
      const res = await getAvailableSlots();
      setAvailableSlots(res?.data?.data?.slots || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load slots');
    } finally {
      setLoadingSlots(false);
    }
  };

  const fetchMyBookings = async () => {
    try {
      setLoadingBookings(true);
      const res = await getMyBookings();
      setMyBookings(res?.data?.data?.bookings || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load bookings');
    } finally {
      setLoadingBookings(false);
    }
  };

  const handleBookSlot = async (slotId) => {
    try {
      setBookingLoading(slotId);
      setError('');
      setSuccess('');

      await createBooking({ slotId });

      await Promise.all([fetchAvailableSlots(), fetchMyBookings()]);
      setSuccess('Slot booked successfully!');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to book slot');
    } finally {
      setBookingLoading(null);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    try {
      setCancelLoading(bookingId);
      setError('');
      setSuccess('');

      await cancelBooking(bookingId);

      await Promise.all([fetchAvailableSlots(), fetchMyBookings()]);
      setSuccess('Booking cancelled successfully!');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setCancelLoading(null);
    }
  };

  // ================================
  // HELPERS
  // ================================
  const isSlotBooked = (slotId) =>
    myBookings.some(
      (b) => b.slotId?._id === slotId && b.status === 'CONFIRMED'
    );

  const formatDate = (date) =>
    new Date(date).toLocaleString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  // ================================
  // RENDER
  // ================================
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-indigo-900 to-gray-900">
      <Navbar />

      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">📅 My Slots</h1>
          <p className="text-indigo-200">Book meeting rooms and manage your bookings</p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 bg-green-500 border-l-4 border-green-700 rounded-lg text-white shadow-lg animate-pulse">
            <p className="font-semibold">✅ {success}</p>
          </div>
        )}

        {/* Error Message */}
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
            🎯 Available Slots ({availableSlots.length})
          </button>

          <button
            onClick={() => setActiveTab('bookings')}
            className={`flex-1 py-3 px-6 rounded-lg font-bold transition duration-200 ${
              activeTab === 'bookings'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            📋 My Bookings ({myBookings.length})
          </button>
        </div>

        {/* Available Slots Tab */}
        {activeTab === 'slots' && (
          <div>
            {loadingSlots ? (
              <div className="text-center py-12">
                <p className="text-indigo-200 text-lg">🔄 Loading slots...</p>
              </div>
            ) : availableSlots.length === 0 ? (
              <div className="text-center py-12 bg-indigo-900 bg-opacity-30 rounded-xl border border-indigo-700">
                <p className="text-indigo-200 text-lg">No slots available right now</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availableSlots.map((slot) => (
                  <div key={slot._id}>
                    <SlotCard
                      slot={slot}
                      isBooked={isSlotBooked(slot._id)}
                      loading={bookingLoading === slot._id}
                      onBook={handleBookSlot}
                    />
                    {/* Book Button */}
                    {!isSlotBooked(slot._id) && !slot.isBlocked && (
                      <button
                        onClick={() => handleBookSlot(slot._id)}
                        disabled={bookingLoading === slot._id}
                        className="w-full mt-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-200 transform hover:scale-105"
                      >
                        {bookingLoading === slot._id ? '⏳ Booking...' : '📌 Book Now'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* My Bookings Tab */}
        {activeTab === 'bookings' && (
          <div>
            {loadingBookings ? (
              <div className="text-center py-12">
                <p className="text-indigo-200 text-lg">🔄 Loading bookings...</p>
              </div>
            ) : myBookings.length === 0 ? (
              <div className="text-center py-12 bg-indigo-900 bg-opacity-30 rounded-xl border border-indigo-700">
                <p className="text-indigo-200 text-lg">No bookings yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {myBookings.map((booking) => (
                  <div
                    key={booking._id}
                    className="bg-indigo-900 bg-opacity-40 backdrop-blur border border-indigo-700 rounded-xl p-6 hover:border-indigo-500 transition"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-bold text-xl text-white mb-2">
                          📍 {booking.slotId?.title}
                        </h3>
                        <p className="text-indigo-200 text-sm mb-2">
                          {booking.slotId?.description}
                        </p>
                        <div className="flex flex-col space-y-1">
                          <p className="text-gray-300 text-sm">
                            🕐 {formatDate(booking.slotId?.startTime)}
                          </p>
                          <p className="text-gray-300 text-sm">
                            🕑 {formatDate(booking.slotId?.endTime)}
                          </p>
                        </div>
                        <div className="mt-3">
                          {booking.status === 'CONFIRMED' ? (
                            <span className="inline-block px-3 py-1 bg-green-500 text-white text-xs font-bold rounded-full">
                              ✅ Confirmed
                            </span>
                          ) : (
                            <span className="inline-block px-3 py-1 bg-yellow-500 text-white text-xs font-bold rounded-full">
                              ⏳ Pending
                            </span>
                          )}
                        </div>
                      </div>

                      {booking.status === 'CONFIRMED' && (
                        <button
                          onClick={() => handleCancelBooking(booking._id)}
                          disabled={cancelLoading === booking._id}
                          className="ml-4 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-bold transition duration-200 whitespace-nowrap"
                        >
                          {cancelLoading === booking._id ? '⏳ Cancelling...' : '❌ Cancel'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
