import { z } from "zod";
import type { KpiEvent } from "../types/event.js";

const eventPayloadSchema = z.record(z.string(), z.unknown());

const kpiEventSchema = z.object({
  app: z.string().min(1, "app is required"),
  env: z.string().min(1, "env is required"),
  type: z.string().min(1, "type is required"),
  payload: eventPayloadSchema,
  timestamp: z.string().min(1, "timestamp is required"),
});

export function validateEvent(data: unknown): KpiEvent {
  return kpiEventSchema.parse(data);
}

export function validateEventSafe(data: unknown): {
  success: boolean;
  data?: KpiEvent;
  error?: z.ZodError;
} {
  const result = kpiEventSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, error: result.error };
}

