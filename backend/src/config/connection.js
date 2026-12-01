const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI?.trim();

    if (!mongoUri) {
      throw new Error("MONGO_URI is missing from backend/.env.");
    }

    await mongoose.connect(mongoUri);
    console.log("MongoDB Connection Successfully");
  } catch (error) {
    console.error("Database connection error", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
