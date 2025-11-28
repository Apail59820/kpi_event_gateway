import { describe, it, expect, beforeEach, vi } from "vitest";
import request from "supertest";
import express from "express";
import eventsRouter from "../../routes/events.route.js";
import { errorMiddleware } from "../../middlewares/error.middleware.js";

const mockSendEvent = vi.hoisted(() => vi.fn());

vi.mock("../../services/kafka.service.js", () => ({
  kafkaService: {
    sendEvent: mockSendEvent,
  },
}));

describe("POST /events", () => {
  const app = express();
  app.use(express.json());
  app.use("/events", eventsRouter);
  app.use(errorMiddleware);

  beforeEach(() => {
    vi.clearAllMocks();
    mockSendEvent.mockClear();
  });

  const validEvent = {
    app: "diag2-frontend",
    env: "prod",
    type: "CREATE_UNIT",
    payload: {
      record: "LMH Multisites",
      accommodation: "N23",
      property: "Bâtiment NAQUET",
    },
    timestamp: "1764333714",
  };

  it("should accept a valid event", async () => {
    mockSendEvent.mockResolvedValue(undefined);

    const response = await request(app)
      .post("/events")
      .send(validEvent)
      .expect(202);

    expect(response.body).toHaveProperty("message", "Event accepted");
    expect(response.body).toHaveProperty("timestamp");
    expect(mockSendEvent).toHaveBeenCalledWith(validEvent);
  });

  it("should reject event with missing app", async () => {
    const invalidEvent = { ...validEvent, app: "" };

    const response = await request(app)
      .post("/events")
      .send(invalidEvent)
      .expect(400);

    expect(response.body).toHaveProperty("error", "Validation failed");
    expect(response.body).toHaveProperty("details");
    expect(mockSendEvent).not.toHaveBeenCalled();
  });

  it("should reject event with missing payload", async () => {
    const { payload: _payload, ...invalidEventWithoutPayload } = validEvent;

    const response = await request(app)
      .post("/events")
      .send(invalidEventWithoutPayload)
      .expect(400);

    expect(response.body).toHaveProperty("error", "Validation failed");
    expect(mockSendEvent).not.toHaveBeenCalled();
  });

  it("should handle Kafka errors", async () => {
    mockSendEvent.mockRejectedValue(new Error("Kafka connection failed"));

    const response = await request(app)
      .post("/events")
      .send(validEvent)
      .expect(503);

    expect(response.body).toHaveProperty("error");
    expect(response.body).toHaveProperty("code", "KAFKA_ERROR");
  });

  it("should reject invalid JSON structure", async () => {
    const response = await request(app)
      .post("/events")
      .send({ invalid: "structure" })
      .expect(400);

    expect(response.body).toHaveProperty("error", "Validation failed");
  });
});

