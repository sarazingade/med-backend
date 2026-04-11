import mongoose from "mongoose";

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectToDatabase() {
  const MONGODB_URI = process.env.MONGODB_URI;
  console.log("🔍 Checking MONGODB_URI...");
  if (!MONGODB_URI) {
    console.error("❌ MONGODB_URI is missing in process.env!");
    throw new Error("❌ MONGODB_URI is missing! Please define it in your Vercel Environment Variables.");
  }
  console.log("🔗 URI found (starts with):", MONGODB_URI.substring(0, 15) + "...");

  if (cached.conn) {
    return cached.conn;
  }
  if (!cached.promise) {
    const opts = { bufferCommands: false };
    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log("✅ MongoDB Connected Successfully to medtechDB");
      return mongoose;
    }).catch((err) => {
      console.error("❌ MongoDB Connection Error:", err.message);
      throw err;
    });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

export default connectToDatabase;