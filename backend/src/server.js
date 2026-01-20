// 📁 backend/src/server.js
// PURPOSE: Main entry point for the backend application

// ====================================
// 1️⃣ IMPORT DEPENDENCIES
// ====================================

import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';

// Import routes
import authRoutes from './routes/authRoutes.js';
import slotRoutes from './routes/slotRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';

// ====================================
// 2️⃣ LOAD ENVIRONMENT VARIABLES
// ====================================

// dotenv.config() - loads variables from .env file into process.env
dotenv.config();

// ====================================
// 3️⃣ CREATE EXPRESS APP
// ====================================

const app = express();

// ====================================
// 4️⃣ MIDDLEWARE SETUP
// ====================================

/**
 * 🌐 CORS - Cross-Origin Resource Sharing
 * Allows frontend (React) to make requests to backend
 * Without this, browser blocks requests from different origins
 */
app.use(cors({
  origin: function(origin, callback) {
    const allowedOrigins = ['http://localhost:5173', 'http://localhost:5174', process.env.CLIENT_URL];
    if (allowedOrigins.indexOf(origin) !== -1 || !origin) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true  // Allow cookies and authorization headers
}));

/**
 * 📦 JSON PARSER
 * Parses incoming JSON requests and puts data in req.body
 * Example: POST request with JSON → accessible via req.body
 */
app.use(express.json());

/**
 * 📝 URL ENCODED PARSER
 * Parses form data
 */
app.use(express.urlencoded({ extended: true }));

/**
 * 📊 REQUEST LOGGER (for development)
 * Logs every incoming request and response
 */
app.use((req, res, next) => {
  // Log incoming request
  console.log(`\n📨 ${req.method} ${req.path}`);
  if (req.body && Object.keys(req.body).length > 0) {
    console.log('📝 Request Body:', req.body);
  }
  
  // Capture the original send function
  const originalSend = res.send;
  
  // Override the send function to log responses
  res.send = function (data) {
    // Parse response data if it's JSON
    try {
      const responseData = typeof data === 'string' ? JSON.parse(data) : data;
      console.log(`✅ Response (${res.statusCode}):`, responseData);
    } catch (e) {
      console.log(`✅ Response (${res.statusCode}):`, data);
    }
    
    // Call the original send
    return originalSend.call(this, data);
  };
  
  next();  // Move to next middleware
});

// ====================================
// 5️⃣ CONNECT TO DATABASE
// ====================================

connectDB();

// ====================================
// 6️⃣ ROUTES
// ====================================

/**
 * 🏠 HEALTH CHECK ROUTE
 * Test if server is running
 * GET http://localhost:5000/
 */
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Slot Booking API is running! 🚀',
    timestamp: new Date().toISOString()
  });
});

/**
 * 🔐 AUTHENTICATION ROUTES
 * All routes starting with /api/auth
 * Examples:
 * - POST /api/auth/register
 * - POST /api/auth/login
 * - GET /api/auth/me
 */
app.use('/api/auth', authRoutes);

/**
 * 📅 SLOT ROUTES
 * All routes starting with /api/slots
 * Examples:
 * - GET /api/slots
 * - POST /api/slots
 * - PUT /api/slots/:id
 */
app.use('/api/slots', slotRoutes);

/**
 * 📋 BOOKING ROUTES
 * All routes starting with /api/bookings
 * Examples:
 * - POST /api/bookings
 * - GET /api/bookings/my
 * - DELETE /api/bookings/:id
 */
app.use('/api/bookings', bookingRoutes);

// ====================================
// 7️⃣ 404 ERROR HANDLER
// ====================================

/**
 * Catch all undefined routes
 * Must come AFTER all valid routes
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// ====================================
// 8️⃣ GLOBAL ERROR HANDLER
// ====================================

/**
 * Catches any errors that occur in routes
 * err parameter makes this an error handler
 */
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ====================================
// 9️⃣ START SERVER
// ====================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode`);
  console.log(`📡 Port: ${PORT}`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
});

/* 
📚 KEY CONCEPTS:

1. MIDDLEWARE:
   - Functions that run before route handlers
   - Have access to req, res, next
   - Can modify request/response
   - Must call next() to continue

2. MIDDLEWARE ORDER MATTERS:
   ✅ CORRECT ORDER:
   app.use(cors())          // 1. Enable CORS first
   app.use(express.json())  // 2. Parse JSON
   app.use('/api/auth', authRoutes)  // 3. Routes
   app.use(errorHandler)    // 4. Error handler last

3. REQUEST FLOW:
   Client Request
      ↓
   CORS middleware
      ↓
   JSON parser
      ↓
   Logger
      ↓
   Routes (matches /api/auth, /api/slots, etc.)
      ↓
   Controller
      ↓
   Response sent back to client

4. ENVIRONMENT VARIABLES:
   - Store sensitive data (DB password, JWT secret)
   - Different values for dev/production
   - Never commit .env to git

5. ERROR HANDLING:
   - 404 handler for undefined routes
   - Global error handler for all errors
   - Shows stack trace in development only

🎯 HOW ROUTES WORK:

app.use('/api/auth', authRoutes)
         ↓
Base path: /api/auth
         ↓
authRoutes has: router.post('/register', ...)
         ↓
Full path becomes: /api/auth/register

💡 TESTING THE SERVER:

1. Start server:
   npm run dev

2. Test health check:
   GET http://localhost:5000/
   Should return: { success: true, message: "API is running!" }

3. Test register:
   POST http://localhost:5000/api/auth/register
   Body: {
     "name": "John",
     "email": "john@example.com",
     "password": "123456"
   }

📊 SERVER LOGS:
When server starts, you'll see:
━━━━━━━━━━━━━━━━━━━━━━━━
🚀 Server running in development mode
📡 Port: 5000
🌐 URL: http://localhost:5000
━━━━━━━━━━━━━━━━━━━━━━━━
✅ MongoDB Connected: cluster0...
*/