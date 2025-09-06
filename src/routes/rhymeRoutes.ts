import { Router, Request, Response } from "express";
import { cacheGet, cacheSet } from "../cahce";
import { getRhymes } from "../services/rhymeServices";
import { logQuery } from "../repositories/queryRepo";

const router = Router();
const TTL = Number(process.env.CACHE_TTL_SECONDS || 3600);

router.get("/rhymes", async (req: Request, res: Response) => {
  const debug: any = {};
  try {
    // sanitize word
    let word = String(req.query.word ?? "").trim();
    word = word.replace(/^["'<(\[]+|[>"')\]]+$/g, "");
    if (!word) return res.status(400).json({ error: "word is required" });

    const key = `rhyme:${word.toLowerCase()}`;

    // === CACHE READ (non-fatal) ===
    try {
      const cached = await cacheGet<string[]>(key);
      debug.cacheRead = Array.isArray(cached) ? cached.length : typeof cached;
      if (Array.isArray(cached) && cached.length) {
        logQuery({ word, rhymes: cached, source: "cache" }).catch(e => {
          console.warn("logQuery(cache) failed:", e?.message);
          debug.logCacheErr = e?.message;
        });
        return res.json({ ok: true, word, rhymes: cached, source: "cache", debug });
      }
    } catch (e: any) {
      console.warn("cacheGet failed:", e?.message);
      debug.cacheReadErr = e?.message;
    }

    // === SERVICE (the missing call) ===
    let rhymes: string[] = [];
    try {
      rhymes = await getRhymes(word);           // <-- you were missing this line
      debug.service = { count: rhymes?.length ?? 0 };
    } catch (e: any) {
      console.error("getRhymes threw:", e?.message, e?.stack);
      debug.serviceErr = e?.message || "service_threw";
      rhymes = [];
    }

    // === CACHE WRITE (non-fatal) ===
    cacheSet(key, rhymes, TTL).catch((e: any) => {
      console.warn("cacheSet failed:", e?.message);
      debug.cacheWriteErr = e?.message;
    });

    // === LOG (non-fatal) ===
    logQuery({ word, rhymes, source: "api" }).catch((e: any) => {
      console.warn("logQuery(api) failed:", e?.message);
      debug.logApiErr = e?.message;
    });

    return res.json({ ok: true, word, rhymes, source: "api", debug });
  } catch (e: any) {
    console.error("GET /api/rhymes failed (outer):", e?.message, e?.stack);
    return res.status(500).json({ error: "internal_error", debug });
  }
});

export default router;
