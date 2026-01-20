// 📁 backend/src/middleware/auth.js
// PURPOSE: Protect routes - only logged-in users can access

import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * 🔐 PROTECT MIDDLEWARE
 * Verifies JWT token and authenticates user
 * 
 * HOW IT WORKS:
 * 1. User sends request with JWT token in header
 * 2. We verify the token is valid
 * 3. We find the user from the token
 * 4. We attach user to request object
 * 5. Allow request to continue
 */
export const protect = async (req, res, next) => {
  try {
    let token;

    // Check if Authorization header exists and starts with 'Bearer'
    // Format: "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      // Extract token from "Bearer TOKEN_HERE"
      // Split by space and take second part
      token = req.headers.authorization.split(' ')[1];
    }

    // If no token found, user is not logged in
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route. Please login.'
      });
    }

    try {
      // Verify token using secret key
      // jwt.verify() - checks if token is valid and not expired
      // Returns the payload we stored when creating the token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // decoded.id - the user ID we stored in the token
      // Find user in database and exclude password
      // .select('-password') - don't return password field
      req.user = await User.findById(decoded.id).select('-password');

      // If user not found in database (maybe deleted)
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User no longer exists'
        });
      }

      // User authenticated successfully!
      // Move to next middleware/controller
      next();
    } catch (error) {
      // Token is invalid or expired
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token failed',
        error: error.message
      });
    }
  } catch (error) {
    // Unexpected error
    return res.status(500).json({
      success: false,
      message: 'Server error in authentication',
      error: error.message
    });
  }
};

/* 
📚 KEY CONCEPTS:
1. Middleware: Function that runs before route handler
2. JWT Verification: Ensures token is valid
3. req.user: Attaches user info to request for later use
4. next(): Passes control to next middleware
5. Authorization Header: Standard way to send tokens

🔐 SECURITY:
- Validates token on every protected request ✅
- Checks if user still exists ✅
- Handles expired tokens ✅
- Never exposes password ✅

💡 FLOW:
Client Request → Check Token → Verify Token → Find User → Attach to req → next()
                     ↓              ↓            ↓
                  No Token    Invalid Token  User Deleted
                     ↓              ↓            ↓
                  401 Error    401 Error    401 Error

🎯 USAGE:
// In routes file:
router.get('/protected', protect, controllerFunction);
                         ↑
                    This middleware runs first!
*/