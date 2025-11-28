export interface EventPayload {
  record?: string;
  accommodation?: string;
  property?: string;
  [key: string]: unknown;
}

export interface KpiEvent {
  app: string;
  env: string;
  type: string;
  payload: EventPayload;
  timestamp: string;
}

