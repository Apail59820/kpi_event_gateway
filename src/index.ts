import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { config } from "./config/env.js";
import { kafkaService } from "./services/kafka.service.js";
import eventsRouter from "./routes/events.route.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";

const app = express();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests from this IP, please try again later.",
});

app.set('trust proxy', 'loopback, linklocal, uniquelocal')

app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use(limiter);

app.use("/events", eventsRouter);

app.use(errorMiddleware);

async function startServer(): Promise<void> {
  try {
    await kafkaService.connect();
    console.log("Connected to Kafka");

    app.listen(config.port, () => {
      console.log(`Server is running on port ${config.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

async function gracefulShutdown(): Promise<void> {
  console.log("Shutting down gracefully...");
  try {
    await kafkaService.disconnect();
    console.log("Disconnected from Kafka");
    process.exit(0);
  } catch (error) {
    console.error("Error during shutdown:", error);
    process.exit(1);
  }
}

process.on("SIGTERM", gracefulShutdown);
process.on("SIGINT", gracefulShutdown);

startServer();
