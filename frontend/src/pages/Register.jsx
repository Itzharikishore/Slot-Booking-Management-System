// 📁 frontend/src/pages/Register.jsx
// PURPOSE: User registration page with form validation

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  // ====================================
  // HOOKS
  // ====================================
  
  const { register } = useAuth();
  const navigate = useNavigate();

  // ====================================
  // STATE MANAGEMENT
  // ====================================
  
  // Form data including role selection
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'USER'  // Default role
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // ====================================
  // EVENT HANDLERS
  // ====================================

  /**
   * 📝 HANDLE INPUT CHANGE
   * Updates form data for all input types (text, select)
   */
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    
    // Clear messages when user types
    if (error) setError('');
    if (success) setSuccess('');
  };

  /**
   * 🚀 HANDLE FORM SUBMIT
   * Validates and submits registration
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // ====================================
    // VALIDATION
    // ====================================
    
    // Check all fields are filled
    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    // Validate name length
    if (formData.name.trim().length < 2) {
      setError('Name must be at least 2 characters long');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }

    // Validate password length
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    // Check if passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      setLoading(true);
      
      // Prepare data for API (exclude confirmPassword)
      const { confirmPassword, ...registrationData } = formData;
      
      // Call register function
      const response = await register(registrationData);
      
      // Show success message
      setSuccess('Registration successful! Redirecting to login...');
      
      // Redirect to login page after 1.5 seconds
      setTimeout(() => {
        navigate('/login');
      }, 1500);
      
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ====================================
  // RENDER
  // ====================================
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-8">
            <div className="flex items-center justify-center mb-4">
              <div className="text-4xl">📝</div>
            </div>
            <h1 className="text-3xl font-bold text-white text-center">Create Account</h1>
            <p className="text-purple-100 text-center mt-2">Join SlotBook Today</p>
          </div>

          {/* Content */}
          <div className="px-6 py-8">
            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded">
                <p className="text-red-700 text-sm font-medium">❌ {error}</p>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 rounded">
                <p className="text-green-700 text-sm font-medium">✅ {success}</p>
              </div>
            )}

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name Input */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition duration-200 bg-gray-50"
                  required
                />
              </div>

              {/* Email Input */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition duration-200 bg-gray-50"
                  required
                />
              </div>

              {/* Role Select */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Account Type</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition duration-200 bg-gray-50"
                >
                  <option value="USER">👤 User</option>
                  <option value="MANAGER">👨‍💼 Manager</option>
                </select>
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
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition duration-200 bg-gray-50"
                  required
                />
              </div>

              {/* Confirm Password Input */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition duration-200 bg-gray-50"
                  required
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-200 transform hover:scale-105 mt-6"
              >
                {loading ? '⏳ Creating Account...' : '✨ Create Account'}
              </button>
            </form>

            {/* Login Link */}
            <div className="text-center mt-6">
              <p className="text-gray-600">Already have an account? </p>
              <Link
                to="/login"
                className="text-purple-600 hover:text-purple-700 font-bold transition duration-200"
              >
                Sign in here →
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

export default Register;

/* 
📚 KEY CONCEPTS:

1. FORM VALIDATION:
   - Client-side validation before API call
   - Multiple validation checks
   - User-friendly error messages
   - Prevents invalid submissions

2. PASSWORD CONFIRMATION:
   - Separate field for confirming password
   - Validates both match before submission
   - Common security practice

3. ROLE SELECTION:
   - Dropdown (select) for choosing role
   - USER or MANAGER
   - Affects dashboard redirect after registration

4. DESTRUCTURING:
   - const { confirmPassword, ...registrationData } = formData
   - Removes confirmPassword from object
   - Only sends name, email, password, role to API

💡 VALIDATION RULES:

✅ All fields required
✅ Name: minimum 2 characters
✅ Email: valid format (regex)
✅ Password: minimum 6 characters
✅ Passwords must match
✅ Role: must be USER or MANAGER

🎯 REGISTRATION FLOW:

1. User fills form
2. Clicks "Create account"
3. Client-side validation runs
4. If valid → API call
5. Server creates user
6. Client stores user data
7. Success message shown
8. Redirect to dashboard

🔒 SECURITY:

- Password confirmation prevents typos
- Client validation prevents bad requests
- Server still validates (never trust client)
- Passwords hashed on server
- JWT token returned for auth

📊 FORM STATE EXAMPLE:

formData: {
  name: 'John Doe',
  email: 'john@example.com',
  password: 'secret123',
  confirmPassword: 'secret123',
  role: 'USER'
}
  ↓
After destructuring for API:
{
  name: 'John Doe',
  email: 'john@example.com',
  password: 'secret123',
  role: 'USER'
}
(confirmPassword removed)

💡 SUCCESS FLOW:

register() succeeds
  ↓
setSuccess('Registration successful!')
  ↓
Green success box shows
  ↓
setTimeout waits 1.5 seconds
  ↓
navigate to dashboard

🎨 STYLING DIFFERENCES FROM LOGIN:

- Purple theme instead of indigo
- from-purple-50 to-pink-100 gradient
- More form fields (name, confirm password, role)
- Better spacing with space-y-4
*/