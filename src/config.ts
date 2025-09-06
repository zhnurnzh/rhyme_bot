// src/config.ts
import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT ?? 3000),
  mongoUri: process.env.MONGO_URI ?? 'mongodb://localhost:27017/rhymebot',
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
  tgToken: process.env.TELEGRAM_BOT_TOKEN ?? '',
  openaiKey: process.env.OPENAI_API_KEY ?? '',
  cacheTtl: Number(process.env.CACHE_TTL_SECONDS ?? 600),
};
