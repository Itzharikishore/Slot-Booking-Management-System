// 📁 frontend/src/pages/Login.jsx
// PURPOSE: Login page component with form handling

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  // ====================================
  // HOOKS
  // ====================================
  
  // Get login function from auth context
  const { login } = useAuth();
  
  // Navigation hook for redirecting after login
  const navigate = useNavigate();

  // ====================================
  // STATE MANAGEMENT
  // ====================================
  
  // Form data state
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  // Loading state for submit button
  const [loading, setLoading] = useState(false);
  
  // Error message state
  const [error, setError] = useState('');

  // ====================================
  // EVENT HANDLERS
  // ====================================

  /**
   * 📝 HANDLE INPUT CHANGE
   * Updates form data as user types
   * @param {Event} e - Input change event
   */
  const handleChange = (e) => {
    // e.target.name - input field name ('email' or 'password')
    // e.target.value - current value in input
    setFormData({
      ...formData,  // Keep existing fields
      [e.target.name]: e.target.value  // Update only changed field
    });
    
    // Clear error when user starts typing
    if (error) setError('');
  };

  /**
   * 🚀 HANDLE FORM SUBMIT
   * Processes login form submission
   * @param {Event} e - Form submit event
   */
  const handleSubmit = async (e) => {
    // Prevent default form submission (page refresh)
    e.preventDefault();
    
    // Clear previous errors
    setError('');
    
    // Validate form inputs
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    try {
      // Show loading state
      setLoading(true);
      
      // Call login function from context
      console.log('🔐 Attempting login with:', formData);
      const response = await login(formData);
      
      console.log('✅ Login Response:', response);
      
      // Check if response exists and has user
      if (!response || !response.user) {
        throw new Error('Invalid response from server');
      }
      
      // Get user role from response (response is already data.data from context)
      const userRole = response.user.role;
      console.log('👤 User role:', userRole);
      
      // Redirect based on role
      if (userRole === 'MANAGER') {
        navigate('/manager');  // Manager dashboard
      } else {
        navigate('/dashboard');  // User dashboard
      }
    } catch (err) {
      // Log full error for debugging
      console.error('❌ Login Error:', err);
      console.error('Error details:', err.response?.data || err.message);
      
      // Show error message
      setError(err.response?.data?.message || err.message || 'Login failed. Please try again.');
    } finally {
      // Hide loading state (runs whether success or error)
      setLoading(false);
    }
  };

  // ====================================
  // RENDER
  // ====================================
  
  const demoLogin = async (email, password) => {
    setFormData({ email, password });
    setLoading(true);
    try {
      const response = await login({ email, password });
      const userRole = response.user.role;
      if (userRole === 'MANAGER') {
        navigate('/manager');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError('Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-700 px-6 py-8">
            <div className="flex items-center justify-center mb-4">
              <div className="text-4xl">📅</div>
            </div>
            <h1 className="text-3xl font-bold text-white text-center">SlotBook</h1>
            <p className="text-indigo-100 text-center mt-2">Smart Slot Booking System</p>
          </div>

          {/* Content */}
          <div className="px-6 py-8">
            {/* Title */}
            <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">Welcome Back</h2>
            <p className="text-gray-600 text-center mb-6">Sign in to your account to continue</p>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded">
                <p className="text-red-700 text-sm font-medium">❌ {error}</p>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email Input */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none transition duration-200 bg-gray-50"
                  required
                />
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none transition duration-200 bg-gray-50"
                  required
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-200 transform hover:scale-105"
              >
                {loading ? '🔄 Signing in...' : '🔓 Sign In'}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or use demo account</span>
              </div>
            </div>

            {/* Demo Buttons */}
            <div className="space-y-3 mb-6">
              <button
                type="button"
                onClick={() => demoLogin('user@test.com', '123456')}
                className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold py-2 px-4 rounded-lg border-2 border-blue-200 transition duration-200"
              >
                👤 Demo User
              </button>
              <button
                type="button"
                onClick={() => demoLogin('manager@test.com', '123456')}
                className="w-full bg-green-50 hover:bg-green-100 text-green-700 font-semibold py-2 px-4 rounded-lg border-2 border-green-200 transition duration-200"
              >
                👨‍💼 Demo Manager
              </button>
            </div>

            {/* Register Link */}
            <div className="text-center">
              <p className="text-gray-600">Don't have an account? </p>
              <Link
                to="/register"
                className="text-indigo-600 hover:text-indigo-700 font-bold transition duration-200"
              >
                Create one now →
              </Link>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-white text-center text-sm mt-6">
          🔒 Your data is secure and encrypted
        </p>
      </div>
    </div>
  );
};

export default Login;

/* 
📚 KEY CONCEPTS:

1. CONTROLLED COMPONENTS:
   - Input value controlled by React state
   - value={formData.email}
   - onChange updates state
   - Single source of truth

2. FORM HANDLING:
   - e.preventDefault() - stops page refresh
   - Validation before submission
   - Error handling with try/catch
   - Loading states for better UX

3. DYNAMIC STYLING:
   - Template literals for conditional classes
   - Disabled state changes button color
   - Tailwind CSS utility classes

4. NAVIGATION:
   - useNavigate() hook from react-router
   - Programmatic navigation after login
   - Role-based redirect

💡 FORM FLOW:

User types in email
  ↓
onChange triggers
  ↓
handleChange updates state
  ↓
Input re-renders with new value
  ↓
User submits form
  ↓
handleSubmit runs
  ↓
Validate inputs
  ↓
Call login API
  ↓
Redirect based on role

🎯 STATE MANAGEMENT:

formData: {
  email: 'user@test.com',
  password: '123456'
}
  ↓
User types → onChange → setFormData
  ↓
Submit → login(formData)
  ↓
Success → navigate('/dashboard')

🔒 ERROR HANDLING:

try {
  await login(formData)
} catch (err) {
  setError(err.message)
}

If error:
- Red error box shows
- Button re-enabled
- User can try again

📊 TAILWIND CLASSES EXPLAINED:

min-h-screen - minimum height = viewport height
flex items-center justify-center - center content
bg-gradient-to-br - background gradient
from-blue-50 to-indigo-100 - gradient colors
rounded-xl - rounded corners (extra large)
shadow-lg - large shadow
*/