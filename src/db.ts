import mongoose from "mongoose";
import { config } from "./config";

export async function connectMongo() {
  try {
    await mongoose.connect(config.mongoUri);
    console.log("✅ MongoDB connected");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  }
}

// Schema for logged rhyme queries
const QuerySchema = new mongoose.Schema({
  word: { type: String, required: true, index: true },
  rhymes: [String],
  source: { type: String, enum: ["api", "cache"], required: true },
  userId: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export const QueryModel = mongoose.model("Query", QuerySchema);
