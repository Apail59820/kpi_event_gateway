import { describe, it, expect } from "vitest";
import { validateEvent, validateEventSafe } from "../../validators/event.validator.js";
import type { KpiEvent } from "../../types/event.js";

describe("Event Validator", () => {
  const validEvent: KpiEvent = {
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

  it("should validate a valid event", () => {
    const result = validateEventSafe(validEvent);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(validEvent);
    }
  });

  it("should validate event with validateEvent function", () => {
    const validated = validateEvent(validEvent);
    expect(validated).toEqual(validEvent);
  });

  it("should reject event with missing app", () => {
    const invalidEvent = { ...validEvent, app: "" };
    const result = validateEventSafe(invalidEvent);
    expect(result.success).toBe(false);
  });

  it("should reject event with missing env", () => {
    const invalidEvent = { ...validEvent, env: "" };
    const result = validateEventSafe(invalidEvent);
    expect(result.success).toBe(false);
  });

  it("should reject event with missing type", () => {
    const invalidEvent = { ...validEvent, type: "" };
    const result = validateEventSafe(invalidEvent);
    expect(result.success).toBe(false);
  });

  it("should reject event with missing timestamp", () => {
    const invalidEvent = { ...validEvent, timestamp: "" };
    const result = validateEventSafe(invalidEvent);
    expect(result.success).toBe(false);
  });

  it("should reject event with missing payload", () => {
    const { payload: _payload, ...invalidEvent } = validEvent;
    const result = validateEventSafe(invalidEvent);
    expect(result.success).toBe(false);
  });

  it("should accept event with empty payload object", () => {
    const eventWithEmptyPayload = { ...validEvent, payload: {} };
    const result = validateEventSafe(eventWithEmptyPayload);
    expect(result.success).toBe(true);
  });

  it("should reject completely invalid data", () => {
    const result = validateEventSafe("not an object");
    expect(result.success).toBe(false);
  });

  it("should reject null", () => {
    const result = validateEventSafe(null);
    expect(result.success).toBe(false);
  });
});

