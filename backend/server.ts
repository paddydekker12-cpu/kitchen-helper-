import { createApp } from "./src/app";
import { env } from "./src/config/env";
import { prisma } from "./src/lib/prisma";

async function start(): Promise<void> {
  try {
    await prisma.$connect();
    const app = createApp();

    const server = app.listen(env.PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`EcoFridge API listening on http://localhost:${env.PORT}`);
    });

    const shutdown = async () => {
      // eslint-disable-next-line no-console
      console.log("Shutting down server...");
      server.close(async () => {
        await prisma.$disconnect();
        // eslint-disable-next-line no-console
        console.log("Server closed.");
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

void start();


