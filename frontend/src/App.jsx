// 📁 frontend/src/App.jsx
// PURPOSE: Main application component - sets up routing and authentication context

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import ManagerDashboard from './pages/ManagerDashboard';

/**
 * 🎯 MAIN APP COMPONENT
 * Sets up the entire application structure
 */
function App() {
  return (
    // AuthProvider wraps everything - makes auth available everywhere
    <AuthProvider>
      {/* Router enables client-side routing */}
      <Router>
        {/* Routes defines all URL paths */}
        <Routes>
          {/* Public Routes - No authentication required */}
          
          {/* Root path redirects to login */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Login page */}
          <Route path="/login" element={<Login />} />
          
          {/* Register page */}
          <Route path="/register" element={<Register />} />

          {/* Protected Routes - Require authentication */}
          
          {/* User Dashboard - Any authenticated user */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <UserDashboard />
              </PrivateRoute>
            }
          />

          {/* Manager Dashboard - Only MANAGER role */}
          <Route
            path="/manager"
            element={
              <PrivateRoute requiredRole="MANAGER">
                <ManagerDashboard />
              </PrivateRoute>
            }
          />

          {/* Catch-all route - 404 Not Found */}
          <Route
            path="*"
            element={
              <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="text-center">
                  <h1 className="text-6xl font-bold text-gray-800">404</h1>
                  <p className="text-xl text-gray-600 mt-4">Page Not Found</p>
                  <a
                    href="/login"
                    className="mt-6 inline-block px-6 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                  >
                    Go to Login
                  </a>
                </div>
              </div>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

/* 
📚 KEY CONCEPTS:

1. COMPONENT HIERARCHY:
   App
   ├── AuthProvider (global auth state)
   │   └── Router (routing)
   │       └── Routes (route definitions)
   │           ├── Public Routes
   │           └── Protected Routes

2. ROUTER COMPONENTS:
   - BrowserRouter: Enables routing using browser URL
   - Routes: Container for all route definitions
   - Route: Individual route mapping (path → component)
   - Navigate: Programmatic redirect component

3. ROUTE PROTECTION:
   - PrivateRoute checks authentication
   - Redirects to /login if not authenticated
   - Can also check for specific roles

4. ROUTE TYPES:
   - Public: Login, Register (anyone can access)
   - Protected: Dashboard, Manager (need auth)
   - Redirect: / → /login
   - Catch-all: * → 404 page

💡 ROUTING FLOW:

User visits URL
  ↓
Router matches path
  ↓
Is route protected?
  ↓ Yes              ↓ No
PrivateRoute      Render component
checks auth          directly
  ↓
Authenticated?
  ↓ Yes         ↓ No
Has role?    Redirect to /login
  ↓ Yes    ↓ No
Render    Redirect to
component  default dashboard

🎯 URL MAPPINGS:

/                   → Redirects to /login
/login              → Login Page (public)
/register           → Register Page (public)
/dashboard          → User Dashboard (protected, any role)
/manager            → Manager Dashboard (protected, MANAGER only)
/anything-else      → 404 Page

🔒 PROTECTION EXAMPLES:

// No protection (public)
<Route path="/login" element={<Login />} />

// Basic protection (any authenticated user)
<Route path="/dashboard" element={
  <PrivateRoute>
    <UserDashboard />
  </PrivateRoute>
} />

// Role-based protection (specific role)
<Route path="/manager" element={
  <PrivateRoute requiredRole="MANAGER">
    <ManagerDashboard />
  </PrivateRoute>
} />

🎨 COMPONENT NESTING:

<AuthProvider>           ← Provides: user, login, logout, etc.
  <Router>               ← Provides: navigation, location
    <Routes>             ← Container for routes
      <Route>            ← Individual route
        <PrivateRoute>   ← Auth check
          <Dashboard />  ← Actual page component
        </PrivateRoute>
      </Route>
    </Routes>
  </Router>
</AuthProvider>

📊 USER JOURNEY EXAMPLES:

Example 1: First-time visitor
/any-url → Not logged in → Redirect to /login

Example 2: Logging in as USER
/login → Enter credentials → Login success → Redirect to /dashboard

Example 3: Logging in as MANAGER
/login → Enter credentials → Login success → Redirect to /manager

Example 4: USER tries to access /manager
/manager → Check auth → Authenticated ✓ → Check role → Not MANAGER ✗ → Redirect to /dashboard

Example 5: Direct URL access
Type /dashboard in browser → Not logged in → Redirect to /login

💡 WHY WRAP IN AuthProvider?

Without AuthProvider:
Components can't access user data ❌

With AuthProvider:
All components can use useAuth() ✅
- Get current user
- Login/logout functions
- Check roles
- Check authentication status

🔄 NAVIGATION FLOW:

User clicks link
  ↓
<Link to="/dashboard">
  ↓
Router changes URL
  ↓
Routes finds matching path
  ↓
Renders corresponding component
  ↓
Page changes (no reload!)

🎯 BEST PRACTICES IMPLEMENTED:

✅ AuthProvider wraps entire app (global auth state)
✅ Protected routes use PrivateRoute component
✅ Role-based access control
✅ Redirect root to login
✅ 404 page for invalid URLs
✅ Clean, organized route structure
✅ Reusable protection logic

🚀 HOW TO ADD NEW ROUTES:

// Public route:
<Route path="/about" element={<About />} />

// Protected route (any user):
<Route path="/profile" element={
  <PrivateRoute>
    <Profile />
  </PrivateRoute>
} />

// Protected route (specific role):
<Route path="/admin" element={
  <PrivateRoute requiredRole="ADMIN">
    <AdminPanel />
  </PrivateRoute>
} />
*/