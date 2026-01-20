// 📁 frontend/src/services/api.js
// PURPOSE: Centralized API configuration and HTTP requests

import axios from 'axios';

/**
 * 🌐 AXIOS INSTANCE
 * Pre-configured axios instance with base URL
 * All API calls will use this instance
 */
const api = axios.create({
  // Base URL from environment variable
  // All requests will be prefixed with this URL
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  
  // Headers sent with every request
  headers: {
    'Content-Type': 'application/json'
  }
});

/**
 * 🔐 REQUEST INTERCEPTOR
 * Runs BEFORE every request is sent
 * Adds JWT token to Authorization header if user is logged in
 */
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage
    // JSON.parse() converts string back to object
    const user = JSON.parse(localStorage.getItem('user'));
    
    // If token exists, add it to request headers
    if (user && user.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
    
    return config;  // Continue with request
  },
  (error) => {
    // Handle request error
    return Promise.reject(error);
  }
);

/**
 * 📥 RESPONSE INTERCEPTOR
 * Runs AFTER receiving response from server
 * Handles common response scenarios
 */
api.interceptors.response.use(
  (response) => {
    // If response is successful (2xx status), return data
    return response;
  },
  (error) => {
    // Handle specific error cases
    
    // 401 Unauthorized - token expired or invalid
    if (error.response && error.response.status === 401) {
      // Clear user data from localStorage
      localStorage.removeItem('user');
      
      // Redirect to login page
      window.location.href = '/login';
    }
    
    // Return error for component to handle
    return Promise.reject(error);
  }
);

// ====================================
// 🔐 AUTHENTICATION API CALLS
// ====================================

/**
 * 📝 REGISTER NEW USER
 * @param {Object} userData - {name, email, password, role}
 * @returns {Promise} - Response with user data and token
 */
export const register = (userData) => {
  return api.post('/auth/register', userData);
};

/**
 * 🔐 LOGIN USER
 * @param {Object} credentials - {email, password}
 * @returns {Promise} - Response with user data and token
 */
export const login = (credentials) => {
  return api.post('/auth/login', credentials);
};

/**
 * 👤 GET CURRENT USER
 * @returns {Promise} - Current user data
 */
export const getCurrentUser = () => {
  return api.get('/auth/me');
};

// ====================================
// 📅 SLOT API CALLS
// ====================================

/**
 * 📋 GET ALL SLOTS
 * @returns {Promise} - All slots
 */
export const getAllSlots = () => {
  return api.get('/slots');
};

/**
 * 📋 GET AVAILABLE SLOTS
 * @returns {Promise} - Only available slots
 */
export const getAvailableSlots = () => {
  return api.get('/slots/available');
};

/**
 * ➕ CREATE SLOT (Manager only)
 * @param {Object} slotData - {title, description, startTime, endTime}
 * @returns {Promise} - Created slot
 */
export const createSlot = (slotData) => {
  return api.post('/slots', slotData);
};

/**
 * ✏️ UPDATE SLOT (Manager only)
 * @param {String} id - Slot ID
 * @param {Object} slotData - Updated data
 * @returns {Promise} - Updated slot
 */
export const updateSlot = (id, slotData) => {
  return api.put(`/slots/${id}`, slotData);
};

/**
 * 🗑️ DELETE SLOT (Manager only)
 * @param {String} id - Slot ID
 * @returns {Promise} - Success message
 */
export const deleteSlot = (id) => {
  return api.delete(`/slots/${id}`);
};

/**
 * 🔒 BLOCK/UNBLOCK SLOT (Manager only)
 * @param {String} id - Slot ID
 * @returns {Promise} - Updated slot
 */
export const toggleBlockSlot = (id) => {
  return api.patch(`/slots/${id}/block`);
};

// ====================================
// 📋 BOOKING API CALLS
// ====================================

/**
 * 📅 CREATE BOOKING
 * @param {Object} bookingData - {slotId}
 * @returns {Promise} - Created booking
 */
export const createBooking = (bookingData) => {
  return api.post('/bookings', bookingData);
};

/**
 * 📋 GET MY BOOKINGS
 * @returns {Promise} - Current user's bookings
 */
export const getMyBookings = () => {
  return api.get('/bookings/my');
};

/**
 * 📋 GET ALL BOOKINGS (Manager only)
 * @returns {Promise} - All bookings in system
 */
export const getAllBookings = () => {
  return api.get('/bookings/all');
};

/**
 * 📊 GET BOOKING STATS (Manager only)
 * @returns {Promise} - Booking statistics
 */
export const getBookingStats = () => {
  return api.get('/bookings/stats');
};

/**
 * ❌ CANCEL BOOKING
 * @param {String} id - Booking ID
 * @returns {Promise} - Cancelled booking
 */
export const cancelBooking = (id) => {
  return api.delete(`/bookings/${id}`);
};

// Export the configured axios instance as default
export default api;

/* 
📚 KEY CONCEPTS:

1. AXIOS INSTANCE:
   - Pre-configured HTTP client
   - Automatically adds base URL to all requests
   - Centralized configuration

2. INTERCEPTORS:
   - Request interceptor: Runs before sending request
   - Response interceptor: Runs after receiving response
   - Perfect for adding auth tokens automatically

3. ENVIRONMENT VARIABLES (Vite):
   - import.meta.env.VITE_API_URL
   - Must start with VITE_ prefix
   - Defined in .env file

4. LOCALSTORAGE:
   - Browser storage for user data
   - Persists even after page refresh
   - Stores JWT token

💡 HOW IT WORKS:

Component calls: login({email, password})
  ↓
api.post('/auth/login', data)
  ↓
Request Interceptor adds token
  ↓
Full URL: http://localhost:5000/api/auth/login
  ↓
Server responds
  ↓
Response Interceptor checks for errors
  ↓
Data returned to component

🔐 AUTHENTICATION FLOW:

1. User logs in
2. Server returns token
3. Frontend stores token in localStorage
4. Request interceptor adds token to all future requests
5. If token expires (401 error), clear storage and redirect to login

📊 USAGE IN COMPONENTS:

import { login, getAllSlots, createBooking } from '../services/api';

// Login
const response = await login({email, password});

// Get slots
const { data } = await getAllSlots();

// Create booking
await createBooking({slotId: '123'});

🎯 ERROR HANDLING:

try {
  const response = await login(credentials);
  // Success
} catch (error) {
  // Handle error
  console.error(error.response.data.message);
}
*/