// 📁 backend/src/models/Booking.js
// PURPOSE: Represents a user's booking of a slot

import mongoose from 'mongoose';

/**
 * 🎯 BOOKING SCHEMA
 * Links a User to a Slot (User books a Slot)
 * Example: "John booked Meeting Room A from 2-3 PM"
 */
const bookingSchema = new mongoose.Schema(
  {
    // Which user made this booking
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',  // References User model
      required: [true, 'User ID is required']
    },

    // Which slot was booked
    slotId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Slot',  // References Slot model
      required: [true, 'Slot ID is required']
    },

    // Status of the booking
    status: {
      type: String,
      enum: ['CONFIRMED', 'CANCELLED'],  // Only these values allowed
      default: 'CONFIRMED'
    },

    // When the booking was made
    bookedAt: {
      type: Date,
      default: Date.now  // Automatically set to current time
    }
  },
  {
    timestamps: true  // Adds createdAt and updatedAt
  }
);

/**
 * 📊 COMPOUND INDEX
 * Ensures one user can't book the same slot twice
 * { userId: 1, slotId: 1 } - both fields together must be unique
 */
bookingSchema.index(
  { userId: 1, slotId: 1 },
  { unique: true }  // No duplicate user+slot combinations
);

/**
 * 📊 INDEX for faster queries
 * Makes it faster to find all bookings by a user
 */
bookingSchema.index({ userId: 1 });

/**
 * 📊 INDEX for faster slot queries
 * Makes it faster to find all bookings for a slot
 */
bookingSchema.index({ slotId: 1 });

/**
 * 🔍 STATIC METHOD: isSlotBooked
 * Check if a slot is already booked
 * Returns true if slot has an active booking
 */
bookingSchema.statics.isSlotBooked = async function(slotId) {
  // Find any confirmed booking for this slot
  const booking = await this.findOne({
    slotId: slotId,
    status: 'CONFIRMED'
  });

  // If booking exists, slot is booked (return true)
  // If no booking, slot is free (return false)
  return !!booking;  // !! converts to boolean
};

/**
 * 🔍 STATIC METHOD: getUserBookings
 * Get all bookings for a specific user
 * Useful for "My Bookings" page
 */
bookingSchema.statics.getUserBookings = async function(userId) {
  // Find all bookings for this user
  // .populate() - replaces slotId with actual slot data
  return await this.find({ userId })
    .populate('slotId', 'title description startTime endTime')  // Get slot details
    .sort({ bookedAt: -1 });  // Newest bookings first
};

/**
 * 🔍 INSTANCE METHOD: cancel
 * Cancel this booking
 */
bookingSchema.methods.cancel = async function() {
  this.status = 'CANCELLED';
  await this.save();
  return this;
};

// Create the Booking model
const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;

/* 
📚 KEY CONCEPTS:
1. References: Links multiple collections together
2. Compound Index: Uniqueness across multiple fields
3. Populate: Automatically fetches related data
4. Status enum: Limits field to specific values
5. Static methods: Query entire collection

🎯 BUSINESS RULES:
- One user can't book same slot twice ✅
- Cancelled bookings stay in database (audit trail) ✅
- Track when booking was made ✅
- Fast queries for user's bookings ✅
- Fast queries for slot's bookings ✅

💡 HOW IT WORKS:
User (John) --[books]--> Slot (Room A, 2-3 PM) = Booking
   ↓                          ↓                     ↓
 userId                    slotId                status: CONFIRMED
*/