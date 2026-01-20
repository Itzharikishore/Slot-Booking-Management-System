// 📁 backend/src/controllers/slotController.js
// PURPOSE: Handles all slot-related operations (CRUD)

import Slot from '../models/Slot.js';
import Booking from '../models/Booking.js';

/**
 * 📋 GET ALL SLOTS
 * GET /api/slots
 * Access: USER, MANAGER
 */
export const getAllSlots = async (req, res) => {
  try {
    // Find all slots and populate creator info
    // .populate() - replaces createdBy ID with actual user data
    // .sort() - sort by startTime (earliest first)
    const slots = await Slot.find()
      .populate('createdBy', 'name email')  // Only get name and email of creator
      .sort({ startTime: 1 });  // 1 = ascending order

    res.status(200).json({
      success: true,
      count: slots.length,
      data: { slots }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching slots',
      error: error.message
    });
  }
};

/**
 * 📋 GET AVAILABLE SLOTS ONLY
 * GET /api/slots/available
 * Access: USER, MANAGER
 * Returns only slots that are not blocked and not fully booked
 */
export const getAvailableSlots = async (req, res) => {
  try {
    // Find slots that are:
    // 1. Not blocked
    // 2. Start time is in the future
    const slots = await Slot.find({
      isBlocked: false,
      startTime: { $gt: new Date() }  // $gt = greater than current time
    })
      .populate('createdBy', 'name email')
      .sort({ startTime: 1 });

    // For each slot, check if it's booked
    const availableSlots = [];
    
    for (const slot of slots) {
      // Check if slot is already booked
      const isBooked = await Booking.isSlotBooked(slot._id);
      
      if (!isBooked) {
        availableSlots.push(slot);
      }
    }

    res.status(200).json({
      success: true,
      count: availableSlots.length,
      data: { slots: availableSlots }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching available slots',
      error: error.message
    });
  }
};

/**
 * ➕ CREATE NEW SLOT
 * POST /api/slots
 * Access: MANAGER only
 */
export const createSlot = async (req, res) => {
  try {
    const { title, description, startTime, endTime } = req.body;

    // Validate required fields
    if (!title || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, start time, and end time'
      });
    }

    // Convert string dates to Date objects
    const start = new Date(startTime);
    const end = new Date(endTime);

    // Validate dates
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format'
      });
    }

    // Check for overlapping slots
    // This is THE CRITICAL BUSINESS RULE
    const overlapping = await Slot.findOverlapping(start, end);

    if (overlapping.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'This time slot overlaps with existing slot(s)',
        overlappingSlots: overlapping.map(s => ({
          id: s._id,
          title: s.title,
          startTime: s.startTime,
          endTime: s.endTime
        }))
      });
    }

    // Create the slot
    const slot = await Slot.create({
      title,
      description,
      startTime: start,
      endTime: end,
      createdBy: req.user._id  // From protect middleware
    });

    // Populate creator info before sending response
    await slot.populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Slot created successfully',
      data: { slot }
    });
  } catch (error) {
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating slot',
      error: error.message
    });
  }
};

/**
 * ✏️ UPDATE SLOT
 * PUT /api/slots/:id
 * Access: MANAGER only
 */
export const updateSlot = async (req, res) => {
  try {
    const { title, description, startTime, endTime, isBlocked } = req.body;

    // Find the slot
    const slot = await Slot.findById(req.params.id);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found'
      });
    }

    // If updating time, check for overlaps
    if (startTime || endTime) {
      const newStart = startTime ? new Date(startTime) : slot.startTime;
      const newEnd = endTime ? new Date(endTime) : slot.endTime;

      // Check for overlaps, excluding current slot
      const overlapping = await Slot.findOverlapping(
        newStart,
        newEnd,
        slot._id  // Exclude this slot from overlap check
      );

      if (overlapping.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Updated time overlaps with existing slot(s)'
        });
      }

      slot.startTime = newStart;
      slot.endTime = newEnd;
    }

    // Update other fields if provided
    if (title) slot.title = title;
    if (description !== undefined) slot.description = description;
    if (isBlocked !== undefined) slot.isBlocked = isBlocked;

    // Save changes
    await slot.save();
    await slot.populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Slot updated successfully',
      data: { slot }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating slot',
      error: error.message
    });
  }
};

/**
 * 🗑️ DELETE SLOT
 * DELETE /api/slots/:id
 * Access: MANAGER only
 */
export const deleteSlot = async (req, res) => {
  try {
    const slot = await Slot.findById(req.params.id);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found'
      });
    }

    // Check if slot has any bookings
    const hasBookings = await Booking.findOne({
      slotId: slot._id,
      status: 'CONFIRMED'
    });

    if (hasBookings) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete slot with active bookings'
      });
    }

    // Delete the slot
    await slot.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Slot deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting slot',
      error: error.message
    });
  }
};

/**
 * 🔒 BLOCK/UNBLOCK SLOT
 * PATCH /api/slots/:id/block
 * Access: MANAGER only
 */
export const toggleBlockSlot = async (req, res) => {
  try {
    const slot = await Slot.findById(req.params.id);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found'
      });
    }

    // Toggle the blocked status
    slot.isBlocked = !slot.isBlocked;
    await slot.save();

    res.status(200).json({
      success: true,
      message: `Slot ${slot.isBlocked ? 'blocked' : 'unblocked'} successfully`,
      data: { slot }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error toggling slot block status',
      error: error.message
    });
  }
};

/* 
📚 KEY CONCEPTS:
1. CRUD: Create, Read, Update, Delete operations
2. Populate: Get related data from other collections
3. Query Operators: $gt (greater than), $ne (not equal)
4. Overlap Detection: Critical for preventing double-booking
5. Validation: Check data before saving

🎯 BUSINESS RULES IMPLEMENTED:
- No overlapping slots ✅
- Only managers can create/edit/delete ✅
- Can't delete slots with bookings ✅
- Can block slots to prevent booking ✅
- Only show future slots as available ✅

💡 OVERLAP DETECTION EXPLAINED:
Slot A: [======]
Slot B:     [======]  ❌ Overlaps!

Slot A: [======]
Slot B:          [======]  ✅ No overlap

The findOverlapping() method checks all three cases:
1. New slot starts during existing slot
2. New slot ends during existing slot
3. New slot completely contains existing slot

📊 REQUEST/RESPONSE EXAMPLES:

CREATE SLOT:
Request: POST /api/slots
Body: {
  "title": "Meeting Room A",
  "description": "Main conference room",
  "startTime": "2026-01-25T14:00:00",
  "endTime": "2026-01-25T15:00:00"
}

Response: {
  "success": true,
  "message": "Slot created successfully",
  "data": { slot: {...} }
}
*/