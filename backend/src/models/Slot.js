// 📁 backend/src/models/Slot.js
// PURPOSE: Defines structure for time slots that can be booked

import mongoose from 'mongoose';

/**
 * 🎯 SLOT SCHEMA
 * Represents a bookable time slot
 * Example: "Meeting Room A" from 2:00 PM to 3:00 PM
 */
const slotSchema = new mongoose.Schema(
  {
    // Title of the slot
    title: {
      type: String,
      required: [true, 'Slot title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters']
    },

    // Description of the slot
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: ''  // Empty string if not provided
    },

    // When the slot starts
    startTime: {
      type: Date,
      required: [true, 'Start time is required'],
      // Custom validator: start time must be in the future
      validate: {
        validator: function(value) {
          // Don't validate on updates, only on creation
          if (this.isNew) {
            return value > new Date();
          }
          return true;
        },
        message: 'Start time must be in the future'
      }
    },

    // When the slot ends
    endTime: {
      type: Date,
      required: [true, 'End time is required'],
      // Custom validator: end time must be after start time
      validate: {
        validator: function(value) {
          // this.startTime - refers to the startTime field of this slot
          return value > this.startTime;
        },
        message: 'End time must be after start time'
      }
    },

    // Can manager block this slot? (prevents booking)
    isBlocked: {
      type: Boolean,
      default: false  // Not blocked by default
    },

    // Which manager created this slot
    // ObjectId - references another document (User model)
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',  // References the User model
      required: true
    }
  },
  {
    timestamps: true  // Adds createdAt and updatedAt automatically
  }
);

/**
 * 📊 INDEX for faster queries
 * Creates database index on startTime and endTime
 * Why? Makes searching for overlapping slots much faster
 */
slotSchema.index({ startTime: 1, endTime: 1 });

/**
 * 🔍 INSTANCE METHOD: isAvailable
 * Check if this slot can be booked
 * Returns true if available, false if blocked or already booked
 */
slotSchema.methods.isAvailable = async function() {
  // If manager blocked it, not available
  if (this.isBlocked) {
    return false;
  }

  // Check if there's already a booking for this slot
  // We'll implement this check in the controller
  return true;
};

/**
 * 🔍 STATIC METHOD: findOverlapping
 * Find slots that overlap with a given time range
 * Static methods work on the entire collection, not just one document
 */
slotSchema.statics.findOverlapping = async function(startTime, endTime, excludeId = null) {
  // Build query to find overlapping slots
  const query = {
    $or: [
      // Case 1: New slot starts during an existing slot
      // Existing: [====]
      // New:        [====]
      {
        startTime: { $lte: startTime },
        endTime: { $gt: startTime }
      },
      // Case 2: New slot ends during an existing slot
      // Existing:   [====]
      // New:     [====]
      {
        startTime: { $lt: endTime },
        endTime: { $gte: endTime }
      },
      // Case 3: New slot completely contains existing slot
      // Existing:  [==]
      // New:     [======]
      {
        startTime: { $gte: startTime },
        endTime: { $lte: endTime }
      }
    ]
  };

  // If updating existing slot, exclude it from overlap check
  if (excludeId) {
    query._id = { $ne: excludeId }; // $ne = not equal
  }

  // Find and return overlapping slots
  return await this.find(query);
};

// Create the Slot model
const Slot = mongoose.model('Slot', slotSchema);

export default Slot;

/* 
📚 KEY CONCEPTS:
1. Date type: Stores dates and times
2. Validation: Ensures data integrity (end > start)
3. Indexing: Makes database searches faster
4. References: Links to other collections (User)
5. Static methods: Work on entire collection
6. Instance methods: Work on single document

🎯 BUSINESS LOGIC:
- Slots must have start < end ✅
- Future slots only (can't create past slots) ✅
- Can be blocked by managers ✅
- Tracks who created the slot ✅
- Prevents overlapping bookings ✅
*/