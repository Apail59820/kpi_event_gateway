import { Router } from "express";
import { kafkaService } from "../services/kafka.service.js";
import { validateEventMiddleware } from "../middlewares/validation.middleware.js";
import { AppError } from "../middlewares/error.middleware.js";
import type { Request, Response, NextFunction } from "express";
import type { KpiEvent } from "../types/event.js";

const router = Router();

router.post("/", validateEventMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const event = req.body as KpiEvent;

    await kafkaService.sendEvent(event);

    res.status(202).json({
      message: "Event accepted",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(
      new AppError(
        error instanceof Error ? error.message : "Failed to process event",
        503,
        "KAFKA_ERROR"
      )
    );
  }
});

export default router;

