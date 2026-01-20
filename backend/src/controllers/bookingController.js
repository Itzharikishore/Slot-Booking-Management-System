// 📁 backend/src/controllers/bookingController.js
// PURPOSE: Handles booking operations (create, view, cancel)

import Booking from '../models/Booking.js';
import Slot from '../models/Slot.js';

/**
 * 📅 CREATE BOOKING
 * POST /api/bookings
 * Access: USER, MANAGER
 */
export const createBooking = async (req, res) => {
  try {
    const { slotId } = req.body;

    // Validate slot ID
    if (!slotId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide slot ID'
      });
    }

    // Find the slot
    const slot = await Slot.findById(slotId);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found'
      });
    }

    // Check if slot is blocked
    if (slot.isBlocked) {
      return res.status(400).json({
        success: false,
        message: 'This slot is currently blocked and cannot be booked'
      });
    }

    // Check if slot is in the past
    if (new Date(slot.startTime) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book a slot in the past'
      });
    }

    // Check if slot is already booked
    const existingBooking = await Booking.findOne({
      slotId,
      status: 'CONFIRMED'
    });

    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message: 'This slot is already booked'
      });
    }

    // Check if user already booked this slot
    const userBooking = await Booking.findOne({
      userId: req.user._id,
      slotId,
      status: 'CONFIRMED'
    });

    if (userBooking) {
      return res.status(400).json({
        success: false,
        message: 'You have already booked this slot'
      });
    }

    // Create the booking
    const booking = await Booking.create({
      userId: req.user._id,
      slotId
    });

    // Populate slot and user details
    await booking.populate([
      { path: 'slotId', select: 'title description startTime endTime' },
      { path: 'userId', select: 'name email' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: { booking }
    });
  } catch (error) {
    // Handle duplicate booking error (compound index violation)
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You have already booked this slot'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating booking',
      error: error.message
    });
  }
};

/**
 * 📋 GET MY BOOKINGS
 * GET /api/bookings/my
 * Access: USER, MANAGER
 * Returns all bookings for the logged-in user
 */
export const getMyBookings = async (req, res) => {
  try {
    // Use static method from Booking model
    const bookings = await Booking.getUserBookings(req.user._id);

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: { bookings }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching your bookings',
      error: error.message
    });
  }
};

/**
 * 📋 GET ALL BOOKINGS
 * GET /api/bookings/all
 * Access: MANAGER only
 * Returns all bookings in the system
 */
export const getAllBookings = async (req, res) => {
  try {
    // Find all bookings and populate user and slot info
    const bookings = await Booking.find()
      .populate('userId', 'name email role')
      .populate('slotId', 'title description startTime endTime isBlocked')
      .sort({ bookedAt: -1 });  // Newest first

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: { bookings }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching all bookings',
      error: error.message
    });
  }
};

/**
 * ❌ CANCEL BOOKING
 * DELETE /api/bookings/:id
 * Access: USER (own bookings only), MANAGER (any booking)
 */
export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user owns this booking (unless they're a manager)
    if (
      req.user.role !== 'MANAGER' &&
      booking.userId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'You can only cancel your own bookings'
      });
    }

    // Check if booking is already cancelled
    if (booking.status === 'CANCELLED') {
      return res.status(400).json({
        success: false,
        message: 'Booking is already cancelled'
      });
    }

    // Check if slot has already passed
    const slot = await Slot.findById(booking.slotId);
    if (slot && new Date(slot.startTime) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a booking for a past slot'
      });
    }

    // Cancel the booking using instance method
    await booking.cancel();

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: { booking }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error cancelling booking',
      error: error.message
    });
  }
};

/**
 * 📊 GET BOOKING STATISTICS
 * GET /api/bookings/stats
 * Access: MANAGER only
 * Returns booking statistics
 */
export const getBookingStats = async (req, res) => {
  try {
    // Total bookings
    const totalBookings = await Booking.countDocuments();

    // Confirmed bookings
    const confirmedBookings = await Booking.countDocuments({
      status: 'CONFIRMED'
    });

    // Cancelled bookings
    const cancelledBookings = await Booking.countDocuments({
      status: 'CANCELLED'
    });

    // Bookings by user (top 5)
    const bookingsByUser = await Booking.aggregate([
      { $match: { status: 'CONFIRMED' } },
      {
        $group: {
          _id: '$userId',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          userName: '$user.name',
          userEmail: '$user.email',
          bookingCount: '$count'
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        total: totalBookings,
        confirmed: confirmedBookings,
        cancelled: cancelledBookings,
        topUsers: bookingsByUser
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
};

/* 
📚 KEY CONCEPTS:
1. Validation: Check multiple conditions before creating booking
2. Authorization: Users can only cancel their own bookings
3. Populate: Get related user and slot data
4. Aggregation: Complex queries for statistics
5. Status Management: Track booking lifecycle

🎯 BOOKING RULES ENFORCED:
- Can't book blocked slots ✅
- Can't book past slots ✅
- Can't double-book slots ✅
- User can't book same slot twice ✅
- Users can only cancel own bookings ✅
- Managers can cancel any booking ✅
- Can't cancel past bookings ✅

💡 BOOKING FLOW:

1. User clicks "Book" on a slot
   ↓
2. Check if slot exists
   ↓
3. Check if slot is blocked
   ↓
4. Check if slot is in past
   ↓
5. Check if slot already booked
   ↓
6. Check if user already booked it
   ↓
7. Create booking
   ↓
8. Return success

📊 DATABASE QUERY EXAMPLES:

FIND USER'S BOOKINGS:
Booking.find({ userId: '123', status: 'CONFIRMED' })

FIND SLOT'S BOOKINGS:
Booking.find({ slotId: '456', status: 'CONFIRMED' })

CHECK IF SLOT IS BOOKED:
Booking.findOne({ slotId: '456', status: 'CONFIRMED' })
  ↓
  If result exists → Slot is booked
  If null → Slot is free

🔒 AUTHORIZATION LOGIC:

User wants to cancel booking:
  ↓
Is user the booking owner OR a MANAGER?
  ↓ Yes              ↓ No
Allow cancel    Deny (403 Forbidden)

🎭 ROLE-BASED ACCESS:

GET MY BOOKINGS:
- USER: See only their own bookings
- MANAGER: See only their own bookings (same as user)

GET ALL BOOKINGS:
- USER: Not allowed (403)
- MANAGER: See all bookings in system

CANCEL BOOKING:
- USER: Can cancel only their own bookings
- MANAGER: Can cancel any booking
*/