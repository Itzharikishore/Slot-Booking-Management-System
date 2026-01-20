// ====================================
// 📁 backend/src/routes/authRoutes.js
// PURPOSE: Define authentication endpoints
// ====================================

import express from 'express';
import { register, login, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

// Create a router instance
// Router lets us define routes in separate files
const router = express.Router();

/**
 * 📝 POST /api/auth/register
 * Public route - anyone can register
 * No authentication required
 */
router.post('/register', register);

/**
 * 🔐 POST /api/auth/login
 * Public route - anyone can attempt login
 * No authentication required
 */
router.post('/login', login);

/**
 * 👤 GET /api/auth/me
 * Protected route - get current user info
 * Requires authentication (JWT token)
 */
router.get('/me', protect, getMe);

export default router;

/* 
📚 ROUTE EXPLANATION:
- router.post() → Handle POST requests
- router.get() → Handle GET requests
- First param → URL path
- Second param → Middleware (optional)
- Last param → Controller function

💡 MIDDLEWARE CHAIN:
Request → protect → controller
          ↓
       Verifies JWT
          ↓
       Sets req.user
*/

