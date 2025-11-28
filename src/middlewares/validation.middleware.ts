import type { Request, Response, NextFunction } from "express";
import { validateEventSafe } from "../validators/event.validator.js";

export function validateEventMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const result = validateEventSafe(req.body);

  if (!result.success) {
    res.status(400).json({
      error: "Validation failed",
      details: result.error?.errors.map((err) => ({
        path: err.path.join("."),
        message: err.message,
      })),
    });
    return;
  }

  req.body = result.data;
  next();
}

