// 📁 backend/src/config/db.js
// PURPOSE: This file connects our application to MongoDB database

// Import mongoose library - it helps us interact with MongoDB
import mongoose from 'mongoose';

/**
 * 🎯 FUNCTION: connectDB
 * What it does: Establishes connection to MongoDB database
 * Why we need it: Without database connection, we can't save/read data
 */
const connectDB = async () => {
  try {
    // mongoose.connect() - connects to MongoDB using connection string from .env file
    // process.env.MONGODB_URI - gets the database URL from environment variables
    const conn = await mongoose.connect(process.env.MONGODB_URI);

    // If connection successful, log success message
    // conn.connection.host - shows which server we connected to
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database Name: ${conn.connection.name}`);
  } catch (error) {
    // If connection fails, show error and stop the application
    console.error(`❌ Database Connection Error: ${error.message}`);
    
    // process.exit(1) - stops the entire application
    // We use '1' to indicate there was an error (0 means success)
    process.exit(1);
  }
};

// Export the function so we can use it in server.js
export default connectDB;

/* 
📚 KEY CONCEPTS:
1. async/await: Waits for database connection before moving forward
2. try/catch: Handles errors gracefully
3. process.env: Keeps sensitive data (like passwords) out of code
4. export default: Makes this function available to other files
*/