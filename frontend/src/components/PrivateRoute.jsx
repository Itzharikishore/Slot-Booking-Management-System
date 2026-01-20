// 📁 frontend/src/components/PrivateRoute.jsx
// PURPOSE: Protected route component - only authenticated users can access

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * 🔐 PRIVATE ROUTE COMPONENT
 * Wrapper component that checks authentication before rendering children
 * 
 * @param {Object} props
 * @param {ReactNode} props.children - Component to render if authenticated
 * @param {String} props.requiredRole - Optional role requirement ('USER', 'MANAGER')
 */
const PrivateRoute = ({ children, requiredRole }) => {
  // Get auth state from context
  const { user, isAuthenticated, hasRole } = useAuth();

  // Check if user is authenticated
  if (!isAuthenticated) {
    // Not logged in - redirect to login page
    // Navigate component from react-router-dom
    // replace={true} - replaces current history entry (can't go back)
    return <Navigate to="/login" replace />;
  }

  // If requiredRole is specified, check if user has that role
  if (requiredRole && !hasRole(requiredRole)) {
    // User doesn't have required role
    // Redirect based on their actual role
    if (user.role === 'MANAGER') {
      return <Navigate to="/manager" replace />;
    } else {
      return <Navigate to="/dashboard" replace />;
    }
  }

  // User is authenticated and has required role (if any)
  // Render the protected component
  return children;
};

export default PrivateRoute;

/* 
📚 KEY CONCEPTS:

1. PROTECTED ROUTES:
   - Routes that require authentication
   - Automatically redirect if not logged in
   - Can also check for specific roles

2. NAVIGATE COMPONENT:
   - From react-router-dom
   - Programmatic navigation (redirect)
   - replace={true} prevents going back

3. CHILDREN PROP:
   - React's way of passing components
   - Whatever you wrap gets passed as 'children'

💡 HOW TO USE:

import PrivateRoute from './components/PrivateRoute';

// In App.jsx routes:

// Any authenticated user can access
<Route 
  path="/dashboard" 
  element={
    <PrivateRoute>
      <UserDashboard />
    </PrivateRoute>
  } 
/>

// Only managers can access
<Route 
  path="/manager" 
  element={
    <PrivateRoute requiredRole="MANAGER">
      <ManagerDashboard />
    </PrivateRoute>
  } 
/>

🔒 AUTHORIZATION FLOW:

User tries to access /dashboard
  ↓
PrivateRoute component runs
  ↓
Is user authenticated?
  ↓ No                    ↓ Yes
Redirect to /login    Check requiredRole
                           ↓
                    Does user have required role?
                           ↓ No                ↓ Yes
                    Redirect to their    Render dashboard
                    default dashboard

📊 EXAMPLES:

1. Not logged in → tries /dashboard
   Result: Redirected to /login

2. USER tries /manager (requires MANAGER role)
   Result: Redirected to /dashboard (USER's home)

3. MANAGER tries /dashboard (no role requirement)
   Result: Dashboard renders successfully

4. Logged in USER tries /dashboard
   Result: Dashboard renders successfully

🎯 WHY WE NEED THIS:

Without PrivateRoute:
- Users could access pages by typing URL directly
- No authentication check
- Security risk!

With PrivateRoute:
- Automatic auth check on every protected page
- Auto-redirect if not logged in
- Role-based access control
- Cleaner route definitions

💡 ALTERNATIVE SYNTAX:

// Instead of:
<PrivateRoute>
  <UserDashboard />
</PrivateRoute>

// You could write:
<PrivateRoute component={UserDashboard} />

// But the children pattern is more flexible!
*/