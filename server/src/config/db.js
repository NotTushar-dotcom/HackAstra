import mongoose from "mongoose";

let connected = false;

export async function connectDB(uri) {
  if (!uri) {
    console.warn("[DB] MONGO_URI not set — running in read-only fallback mode.");
    connected = false;
    return false;
  }

  try {
    mongoose.set("strictQuery", true);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    connected = true;
    console.log(`[DB] MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
    return true;
  } catch (err) {
    connected = false;
    console.warn(`[DB] MongoDB connection failed (${err.message}). Serving fallback seed data until DB is reachable.`);
    return false;
  }
}

export function isDBConnected() {
  return connected && mongoose.connection.readyState === 1;
}
