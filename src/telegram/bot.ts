import { Telegraf } from "telegraf";
import axios from "axios";
import { config } from "../config";

export function startBot() {
  if (!config.tgToken) {
    console.warn("⚠️ TELEGRAM_BOT_TOKEN missing; bot not started.");
    return;
  }

  const bot = new Telegraf(config.tgToken);


  bot.telegram
    .setMyCommands([{ command: "start", description: "Welcome message" }])
    .catch(() => {

    });

  bot.start((ctx) =>
    ctx.reply(
      "Hi! Send me a *name* or *single word*, and I'll reply with rhymes.\n\nExamples:\n`Misha`\n`John`\n`Bilge`",
      { parse_mode: "Markdown" }
    )
  );


  const handleWord = async (ctx: any, rawText: string) => {

    let word = (rawText ?? "").trim();
    word = word.replace(/^["'<(\[]+|[>"')\]]+$/g, "");

    if (!word) {
      return ctx.reply("Please send me a word or name.");
    }

    try {
      const base =
        process.env.API_BASE_URL?.replace(/\/+$/, "") ||
        `http://127.0.0.1:${config.port}`;

      const { data } = await axios.get(`${base}/api/rhymes`, {
        params: { word },
        timeout: 15000,
      });

      const list: string[] = Array.isArray(data?.rhymes) ? data.rhymes : [];
      const out = list.slice(0, 5).join(" / ") || "No rhymes found.";
      await ctx.reply(`${word} → ${out}`);
    } catch (e: any) {
      const status = e?.response?.status;
      const body = e?.response?.data;
      const msg = e?.message;
      console.error("Telegram rhyme error:", { status, body, msg });
      await ctx.reply("Sorry, something went wrong. Try again.");
    }
  };


  bot.hears(
    /^\s*["'(\[]?([\p{L}\p{M}][\p{L}\p{M}\-']{0,63})(?:\s+[\p{L}\p{M}\-']{1,63})?\s*["')\]]?\s*$/u,
    async (ctx) => {

      const text = ctx.message?.text ?? "";
      if (text.trim().startsWith("/")) return;

      await handleWord(ctx, text);
    }
  );



  bot.catch((err, ctx) => {
    console.error(`Telegraf error for ${ctx.updateType}:`, err);
  });


  bot.launch().then(() => console.log("🤖 Telegram bot is running"));
  process.once("SIGINT", () => bot.stop("SIGINT"));
  process.once("SIGTERM", () => bot.stop("SIGTERM"));
}
