// 📁 backend/src/middleware/roleCheck.js
// PURPOSE: Authorize users based on their role (USER or MANAGER)

/**
 * 🎭 AUTHORIZE MIDDLEWARE
 * Checks if user has the required role
 * 
 * @param {...String} roles - Allowed roles (e.g., 'MANAGER', 'USER')
 * @returns {Function} Middleware function
 * 
 * IMPORTANT: This middleware must run AFTER the 'protect' middleware
 * because it needs req.user to be set
 */
export const authorize = (...roles) => {
  // Return a middleware function
  return (req, res, next) => {
    // Check if user exists (should be set by protect middleware)
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Check if user's role is in the allowed roles array
    // roles - the roles we passed in (e.g., ['MANAGER'])
    // req.user.role - the user's actual role from database
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to access this route. Required: ${roles.join(' or ')}`
      });
    }

    // User has correct role, allow access
    next();
  };
};

/* 
📚 KEY CONCEPTS:
1. Higher-Order Function: Function that returns another function
2. Rest Parameters (...roles): Accept multiple arguments as array
3. Closure: Inner function remembers 'roles' from outer function
4. 401 vs 403: 
   - 401 = Not authenticated (not logged in)
   - 403 = Not authorized (logged in but wrong role)

🎯 HOW IT WORKS:

Step 1: Define which roles are allowed
authorize('MANAGER') or authorize('USER', 'MANAGER')
         ↓
Step 2: Returns middleware function that checks user's role
         ↓
Step 3: If user.role matches allowed roles → next()
        If not → 403 Forbidden

💡 USAGE EXAMPLES:

// Only managers can access
router.post('/slots', protect, authorize('MANAGER'), createSlot);
                       ↑              ↑
                   Check login    Check role

// Both users and managers can access
router.get('/slots', protect, authorize('USER', 'MANAGER'), getSlots);

// No role check (any authenticated user)
router.get('/profile', protect, getProfile);

🔐 SECURITY LAYERS:
Layer 1: protect → Verify user is logged in
Layer 2: authorize → Verify user has correct role
Layer 3: Controller → Process the actual request

🎭 ROLE HIERARCHY:
MANAGER → Can create/edit/delete slots, view all bookings
USER → Can view slots, make bookings, view own bookings
*/