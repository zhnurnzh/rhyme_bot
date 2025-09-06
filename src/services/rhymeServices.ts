import axios from "axios";

const FALLBACK = (w: string) => {
  const base = String(w).toLowerCase().replace(/[^a-zA-Zğüşöçıöüİ]/g, "");
  const stems = [base, base.slice(0, -1), base.slice(0, -2)].filter(Boolean);
  const ends = ["ur", "ir", "er", "ar", "or", "ür", "yr", "oor", "our", "ır", "ür"];
  const out = new Set<string>();
  stems.forEach(s => ends.forEach(e => out.add((s || base) + e)));
  return Array.from(out).filter(Boolean).slice(0, 20);
};

function parseArray(text: string): string[] {
  try {
    const j = JSON.parse(text);
    if (Array.isArray(j)) return j.filter((x) => typeof x === "string");
    if (Array.isArray((j as any)?.rhymes)) return (j as any).rhymes.filter((x: any) => typeof x === "string");
  } catch {
    // not JSON → split plain text
  }
  return text.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
}

/** Axios-based OpenAI call. Never throws; always returns a list. */
export async function getRhymes(word: string): Promise<string[]> {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      console.warn("OPENAI_API_KEY missing; using fallback");
      return FALLBACK(word);
    }

    const prompt = `Return a JSON array (strings only) of up to 10 personal names and words that rhyme with "${word}". Respond with JSON only, no prose.`;

    const { data } = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
      },
      {
        headers: { Authorization: `Bearer ${apiKey}` },
        timeout: 20000,
      }
    );

    const text = data?.choices?.[0]?.message?.content ?? "";
    const list = parseArray(text);
    return list.length ? list.slice(0, 20) : FALLBACK(word);
  } catch (e: any) {
    const status = e?.response?.status;
    const body = e?.response?.data;
    console.error("getRhymes axios error:", status, e?.message, body ?? "");
    return FALLBACK(word);
  }
}
