export interface KpiEvent {
  app: string;
  env: string;
  type: string;
  //eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload?: any;
  timestamp: string;
}

