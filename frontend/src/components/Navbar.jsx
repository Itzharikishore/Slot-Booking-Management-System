// 📁 frontend/src/components/Navbar.jsx
// PURPOSE: Navigation bar with user info and logout

import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  // ====================================
  // HOOKS
  // ====================================
  
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // ====================================
  // EVENT HANDLERS
  // ====================================
  
  /**
   * 🚪 HANDLE LOGOUT
   * Logs out user and redirects to login page
   */
  const handleLogout = () => {
    // Call logout function from context
    logout();
    
    // Redirect to login page
    navigate('/login');
  };

  // ====================================
  // RENDER
  // ====================================
  
  return (
    <nav className="bg-gradient-to-r from-indigo-600 to-purple-700 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left side - Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center group-hover:scale-110 transition">
              <span className="text-indigo-600 font-bold text-xl">📅</span>
            </div>
            <span className="text-2xl font-bold text-white">SlotBook</span>
          </Link>

          {/* Center - Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            {user.role === 'MANAGER' ? (
              <>
                <Link
                  to="/manager"
                  className="text-white hover:bg-indigo-500 px-3 py-2 rounded-lg text-sm font-medium transition duration-200"
                >
                  📊 Dashboard
                </Link>
                <Link
                  to="/manager"
                  className="text-white hover:bg-indigo-500 px-3 py-2 rounded-lg text-sm font-medium transition duration-200"
                >
                  🎯 Manage Slots
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/dashboard"
                  className="text-white hover:bg-indigo-500 px-3 py-2 rounded-lg text-sm font-medium transition duration-200"
                >
                  🏠 Home
                </Link>
                <Link
                  to="/dashboard"
                  className="text-white hover:bg-indigo-500 px-3 py-2 rounded-lg text-sm font-medium transition duration-200"
                >
                  📅 My Bookings
                </Link>
              </>
            )}
          </div>

          {/* Right side - User Info and Logout */}
          <div className="flex items-center space-x-4">
            {/* User Info */}
            <div className="hidden sm:flex items-center space-x-2">
              <div className="w-10 h-10 rounded-full bg-white bg-opacity-20 flex items-center justify-center text-white font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden md:block">
                <div className="text-sm font-semibold text-white">{user.name}</div>
                <div className="text-xs text-indigo-100">{user.role}</div>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition duration-200 transform hover:scale-105"
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;