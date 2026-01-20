// 📁 backend/src/controllers/authController.js
// PURPOSE: Handles user registration and login logic

import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * 🎯 HELPER FUNCTION: Generate JWT Token
 * Creates a token that identifies the user
 */
const generateToken = (id) => {
  // jwt.sign() - creates a token
  // Payload: { id: user._id } - data stored in token
  // Secret: used to verify token later
  // Options: token expires in 7 days
  return jwt.sign(
    { id },  // Payload - what data to store
    process.env.JWT_SECRET,  // Secret key
    { expiresIn: process.env.JWT_EXPIRE || '7d' }  // Expiration time
  );
};

/**
 * 📝 REGISTER NEW USER
 * POST /api/auth/register
 * Public route - anyone can register
 */
export const register = async (req, res) => {
  try {
    // Get data from request body
    const { name, email, password, role } = req.body;
    
    // Debug log to see what's being received
    console.log('📝 Register Request:', { name, email, password, role });

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password'
      });
    }

    // Check if user already exists
    // findOne() - finds first document matching condition
    const existingUser = await User.findOne({ email });
    
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create new user
    // Password will be automatically hashed by User model's pre-save middleware
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'USER'  // Default to USER if role not provided
    });

    // Send response - NO TOKEN on registration
    const responseData = {
      success: true,
      message: 'User registered successfully! Please login to continue.',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    };
    
    // Log response
    console.log('✅ Registration Response:', responseData);
    
    res.status(201).json(responseData);
  } catch (error) {
    // Log the actual error
    console.error('❌ Registration Error:', error);
    
    // Handle validation errors from Mongoose
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages
      });
    }

    // Handle other errors
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: error.message
    });
  }
};

/**
 * 🔐 LOGIN USER
 * POST /api/auth/login
 * Public route - anyone can attempt login
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Find user by email
    // .select('+password') - include password field (normally excluded)
    const user = await User.findOne({ email }).select('+password');

    // If user doesn't exist
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if password matches
    // comparePassword() - method from User model
    const isPasswordMatch = await user.comparePassword(password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate token
    const token = generateToken(user._id);

    // Send response
    const responseData = {
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        },
        token
      }
    };
    
    // Log response
    console.log('✅ Login Response:', responseData);
    
    res.status(200).json(responseData);
  } catch (error) {
    console.error('❌ Login Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: error.message
    });
  }
};

/**
 * 👤 GET CURRENT USER
 * GET /api/auth/me
 * Protected route - requires authentication
 */
export const getMe = async (req, res) => {
  try {
    // req.user - set by protect middleware
    res.status(200).json({
      success: true,
      data: {
        user: req.user
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

/* 
📚 KEY CONCEPTS:
1. JWT Token: Encrypted string that identifies user
2. Password Hashing: Automatic via User model middleware
3. async/await: Wait for database operations
4. Error Handling: Different errors return different status codes
5. Response Format: Consistent structure for all responses

🔐 SECURITY PRACTICES:
- Never return password in response ✅
- Hash passwords automatically ✅
- Generic error messages (don't reveal if email exists) ✅
- Validate all inputs ✅
- Use JWT for stateless authentication ✅

📊 HTTP STATUS CODES:
200 - Success (OK)
201 - Created (new user registered)
400 - Bad Request (missing data, validation failed)
401 - Unauthorized (wrong password)
500 - Server Error

💡 AUTHENTICATION FLOW:

REGISTER:
Client → Send {name, email, password} → Server
         ↓
      Check if email exists
         ↓
      Create user (password auto-hashed)
         ↓
      Generate JWT token
         ↓
      Send token to client

LOGIN:
Client → Send {email, password} → Server
         ↓
      Find user by email
         ↓
      Compare password with hashed version
         ↓
      Generate JWT token
         ↓
      Send token to client

🎯 TOKEN USAGE:
After login, client stores token and sends it with every request:
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
*/