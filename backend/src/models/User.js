// 📁 backend/src/models/User.js
// PURPOSE: Defines how user data is structured in the database
// yenna data vennum is called models work 

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

/**
 * 🎯 USER SCHEMA
 * Think of this like a blueprint for creating users
 * It defines what information we store for each user
 */
const userSchema = new mongoose.Schema(
  {
    // Name field
    name: {
      type: String,              // Must be text
      required: [true, 'Name is required'],  // Cannot be empty
      trim: true,                // Removes extra spaces
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters']
    },

    // Email field
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,              // No two users can have same email
      lowercase: true,           // Converts to lowercase automatically
      trim: true,
      // Regular expression to validate email format
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email'
      ]
    },

    // Password field
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false              // Don't return password when fetching users
    },

    // Role field - determines user permissions
    role: {
      type: String,
      enum: ['USER', 'MANAGER'], // Can only be one of these two values
      default: 'USER'            // New users are 'USER' by default
    }
  },
  {
    // Automatically adds 'createdAt' and 'updatedAt' fields
    timestamps: true
  }
);

/**
 * 🔐 PRE-SAVE MIDDLEWARE
 * This runs BEFORE saving a user to database
 * Purpose: Hash the password so we don't store plain text passwords
 */
userSchema.pre('save', async function () {
  // Only hash password if it's new or being changed
  // this.isModified() - checks if password field was changed
  if (!this.isModified('password')) {
    return; // Skip hashing, move to next step
  }

  // Generate a "salt" - random data added to password before hashing
  // 10 is the "cost factor" - higher = more secure but slower
  const salt = await bcrypt.genSalt(10);
  
  // Hash the password using the salt
  // this.password - the plain text password user entered
  this.password = await bcrypt.hash(this.password, salt);
});

/**
 * 🔍 INSTANCE METHOD: comparePassword
 * Purpose: Check if entered password matches stored hashed password
 * Used during login
 */
userSchema.methods.comparePassword = async function (enteredPassword) {
  // bcrypt.compare() - compares plain text with hashed password
  // Returns true if they match, false if they don't
  return await bcrypt.compare(enteredPassword, this.password);
};

// Create the User model from the schema
// 'User' - name of the model (creates 'users' collection in MongoDB)
const User = mongoose.model('User', userSchema);

export default User;

/* 
📚 KEY CONCEPTS:
1. Schema: Blueprint for how data should look
2. Hashing: One-way encryption (can't reverse it)
3. Middleware: Code that runs automatically at certain times
4. Instance Methods: Functions that work on individual user documents
5. Validation: Ensures data meets requirements before saving

🔐 SECURITY BEST PRACTICES:
- Never store plain text passwords ✅
- Use bcrypt for password hashing ✅
- Validate email format ✅
- Set password minimum length ✅
*/