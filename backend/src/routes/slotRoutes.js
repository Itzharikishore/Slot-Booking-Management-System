
// ====================================
// 📁 backend/src/routes/slotRoutes.js
// PURPOSE: Define slot management endpoints
// ====================================

import express from 'express';
import {
  getAllSlots,
  getAvailableSlots,
  createSlot,
  updateSlot,
  deleteSlot,
  toggleBlockSlot
} from '../controllers/slotController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

/**
 * 📋 GET /api/slots
 * Get all slots (including blocked and booked)
 * Access: Authenticated users only
 */
router.get('/', protect, authorize('USER', 'MANAGER'), getAllSlots);

/**
 * 📋 GET /api/slots/available
 * Get only available slots (not blocked, not booked, future only)
 * Access: Authenticated users only
 */
router.get('/available', protect, authorize('USER', 'MANAGER'), getAvailableSlots);

/**
 * ➕ POST /api/slots
 * Create a new slot
 * Access: MANAGER only
 */
router.post('/', protect, authorize('MANAGER'), createSlot);

/**
 * ✏️ PUT /api/slots/:id
 * Update a slot
 * Access: MANAGER only
 * :id is a route parameter (dynamic value)
 */
router.put('/:id', protect, authorize('MANAGER'), updateSlot);

/**
 * 🗑️ DELETE /api/slots/:id
 * Delete a slot
 * Access: MANAGER only
 */
router.delete('/:id', protect, authorize('MANAGER'), deleteSlot);

/**
 * 🔒 PATCH /api/slots/:id/block
 * Block or unblock a slot
 * Access: MANAGER only
 */
router.patch('/:id/block', protect, authorize('MANAGER'), toggleBlockSlot);

export default router;

/* 
📚 ROUTE PARAMETERS:
/:id → Dynamic value in URL
Example: /api/slots/123456
         req.params.id = '123456'

💡 MIDDLEWARE STACK:
Request → protect → authorize → controller
          ↓         ↓
       Check JWT  Check role

🎯 ACCESS CONTROL:
GET /api/slots → Any authenticated user
POST /api/slots → MANAGER only
PUT /api/slots/:id → MANAGER only
DELETE /api/slots/:id → MANAGER only
*/

