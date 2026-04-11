import mongoose from "mongoose";
import dotenv from "dotenv";
import { readFileSync } from "fs";

// Load .env.local manually
const envContent = readFileSync(".env.local", "utf-8");
const match = envContent.match(/MONGODB_URI="(.+?)"/);
const MONGODB_URI = match ? match[1] : null;

console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("🔍 AuraMed MongoDB Connection Diagnostic");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("");
console.log("📌 URI Present:", !!MONGODB_URI);
console.log("📌 URI Protocol:", MONGODB_URI ? MONGODB_URI.split("://")[0] : "N/A");
console.log("📌 URI Preview:", MONGODB_URI ? MONGODB_URI.substring(0, 40) + "..." : "N/A");
console.log("📌 Mongoose Version:", mongoose.version);
console.log("");
console.log("⏳ Attempting connection (30s timeout)...");
console.log("");

const startTime = Date.now();

try {
  await mongoose.connect(MONGODB_URI, {
    bufferCommands: false,
    serverSelectionTimeoutMS: 30000,
    connectTimeoutMS: 30000,
  });

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log(`✅ CONNECTION SUCCESSFUL in ${elapsed}s`);
  console.log("📌 Database Name:", mongoose.connection.db.databaseName);
  console.log("📌 Connection State:", mongoose.connection.readyState === 1 ? "Connected" : "Other");
  console.log("📌 Host:", mongoose.connection.host);
  console.log("📌 Port:", mongoose.connection.port);

  // List collections
  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log("");
  console.log("📦 Collections found:", collections.length);
  collections.forEach((c) => console.log(`   └─ ${c.name}`));

} catch (err) {
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
  console.error(`❌ CONNECTION FAILED after ${elapsed}s`);
  console.error("📌 Error Name:", err.name);
  console.error("📌 Error Message:", err.message);
  if (err.reason) console.error("📌 Reason:", JSON.stringify(err.reason, null, 2));
} finally {
  await mongoose.disconnect();
  console.log("");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  process.exit(0);
}
