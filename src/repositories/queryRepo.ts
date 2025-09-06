import { QueryModel } from "../db";

/**
 * Save a rhyme query into MongoDB.
 */
export async function logQuery(params: {
  word: string;
  rhymes: string[];
  source: "api" | "cache";
  userId?: string;
}) {
  try {
    await QueryModel.create(params);
  } catch (err) {
    console.error("❌ Failed to log query:", err);
  }
}
