import rhymeRoutes from "./routes/rhymeRoutes";
import express, { Request, Response } from "express";
import { connectMongo } from "./db";
import { connectRedis, disconnectRedis } from "./cahce";
import { config } from "./config";

async function main() {
  await connectMongo();
  await connectRedis();

  const app = express();
  app.use(express.json());
  app.use("/api", rhymeRoutes);

  app.get("/", async (_req: Request, res: Response) => {
    res.send("Hello, MongoDB + Redis are connected!");
  });

  app.listen(config.port, () => {
    console.log(`🚀 Server running on http://localhost:${config.port}`);
  });

  // graceful shutdown (Ctrl+C)
  process.on("SIGINT", async () => {
    await disconnectRedis();
    process.exit(0);
  });
}

main();
