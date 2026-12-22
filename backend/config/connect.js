const mongoose = require("mongoose");

// Connects to MongoDB using the MONGO_URI from .env.
// Stops the process when the database is unreachable, so the API never runs half-broken.
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
