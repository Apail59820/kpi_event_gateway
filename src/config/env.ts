import "dotenv/config";

function getEnvVar(key: string, defaultValue?: string): string {
  const value = process.env[key] ?? defaultValue;
  if (value === undefined) {
    throw new Error(`Environment variable ${key} is required`);
  }
  return value;
}

function getEnvVarOptional(key: string, defaultValue = ""): string {
  return process.env[key] ?? defaultValue;
}

export const config = {
  port: parseInt(process.env.PORT ?? "3000", 10),
  corsOrigin: getEnvVar("CORS_ORIGIN", "http://localhost:3000"),
  kafka: {
    broker: getEnvVar("KAFKA_BROKER"),
    username: getEnvVarOptional("KAFKA_USERNAME"),
    password: getEnvVarOptional("KAFKA_PASSWORD"),
    topic: getEnvVar("KAFKA_TOPIC"),
    clientId: "kpi-event-gateway",
  },
} as const;

