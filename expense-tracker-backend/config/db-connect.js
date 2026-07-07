const mongoose = require("mongoose");

const dbConnect = async () => {
  try {
    console.log("Connecting to MongoDB Atlas...");
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: process.env.DB_NAME,
      serverSelectionTimeoutMS: 30000, // Wait for 30 sec befor timeout
      socketTimeoutMS: 45000,
    });
    console.log("Database Connected Successfully ");
  } catch (error) {
    console.log(`Database Connection Error: ${error.message}`);
  }
};

module.exports = dbConnect;