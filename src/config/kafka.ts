import { Kafka, type KafkaConfig } from "kafkajs";
import { config } from "./env.js";

function createKafkaConfig(): KafkaConfig {
  const brokers = config.kafka.broker.split(",").map((b) => b.trim());

  const kafkaConfig: KafkaConfig = {
    clientId: config.kafka.clientId,
    brokers,
    ssl: true,
    sasl: {
      mechanism: "plain",
      username: config.kafka.username,
      password: config.kafka.password,
    },
  };

  return kafkaConfig;
}

export const kafkaClient = new Kafka(createKafkaConfig());

