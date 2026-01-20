
// ====================================
// 📁 backend/src/routes/bookingRoutes.js
// PURPOSE: Define booking endpoints
// ====================================

import express from 'express';
import {
  createBooking,
  getMyBookings,
  getAllBookings,
  cancelBooking,
  getBookingStats
} from '../controllers/bookingController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

/**
 * 📅 POST /api/bookings
 * Create a new booking
 * Access: Any authenticated user (USER or MANAGER)
 */
router.post('/', protect, authorize('USER', 'MANAGER'), createBooking);

/**
 * 📋 GET /api/bookings/my
 * Get current user's bookings
 * Access: Any authenticated user
 */
router.get('/my', protect, authorize('USER', 'MANAGER'), getMyBookings);

/**
 * 📋 GET /api/bookings/all
 * Get all bookings in the system
 * Access: MANAGER only
 */
router.get('/all', protect, authorize('MANAGER'), getAllBookings);

/**
 * 📊 GET /api/bookings/stats
 * Get booking statistics
 * Access: MANAGER only
 */
router.get('/stats', protect, authorize('MANAGER'), getBookingStats);

/**
 * ❌ DELETE /api/bookings/:id
 * Cancel a booking
 * Access: User (own bookings), Manager (any booking)
 */
router.delete('/:id', protect, authorize('USER', 'MANAGER'), cancelBooking);

export default router;

/* 
📚 ROUTE ORDER MATTERS!

✅ CORRECT:
router.get('/my', ...)      // Specific route first
router.get('/all', ...)     // Specific route
router.get('/:id', ...)     // Dynamic route last

❌ WRONG:
router.get('/:id', ...)     // This catches everything!
router.get('/my', ...)      // Never reached (Express thinks 'my' is an ID)

💡 WHY?
Express matches routes from top to bottom.
/:id matches ANY string, so it must come last.

🎯 BOOKING ENDPOINTS SUMMARY:

POST /api/bookings
  ↓
Body: { "slotId": "123" }
  ↓
Creates booking for current user

GET /api/bookings/my
  ↓
Returns logged-in user's bookings

GET /api/bookings/all
  ↓
Returns all bookings (MANAGER only)

DELETE /api/bookings/:id
  ↓
Cancels the booking
*/