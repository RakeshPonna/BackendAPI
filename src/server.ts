import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import path from "path";
import { env } from "./config/env";
import { connectToDatabase } from "./config/db";
import routes from "./routes";
import { errorHandler, notFound } from "./middleware/errorHandler";

async function bootstrap() {
  await connectToDatabase();

  const app = express();

  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigins,
      credentials: true,
    })
  );
  app.use(morgan("dev"));
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
  app.use(limiter);

  const uploadsPath = path.resolve(process.cwd(), "uploads");
  app.use("/uploads", express.static(uploadsPath));

  app.use("/api", routes);

  // Centralized error and 404 handling to ensure JSON responses
  app.use(notFound);
  app.use(errorHandler);

  const server = app.listen(env.port, () => {
    console.log(`BackendApi listening on http://localhost:${env.port}`);
  });

  process.on("SIGINT", () => server.close(() => process.exit(0)));
  process.on("SIGTERM", () => server.close(() => process.exit(0)));
}

bootstrap().catch((err) => {
  console.error("Failed to start server", err);
  process.exit(1);
});
