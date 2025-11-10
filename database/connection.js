const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.DB_URL);
    console.log("MongoDB Connected successfully");
    return conn;
  } catch (err) {
    console.error("MongoDB Connection Error:", err.message);
    throw err;
  }
};

module.exports = connectDB;
