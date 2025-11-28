import { kafkaClient } from "../config/kafka.js";
import { config } from "../config/env.js";
import { Partitioners } from "kafkajs";
import type { KpiEvent } from "../types/event.js";

export class KafkaService {
  private producer = kafkaClient.producer({
    createPartitioner: Partitioners.LegacyPartitioner,
  });

  async connect(): Promise<void> {
    await this.producer.connect();
  }

  async disconnect(): Promise<void> {
    await this.producer.disconnect();
  }

  async sendEvent(event: KpiEvent): Promise<void> {
    try {
      await this.producer.send({
        topic: config.kafka.topic,
        messages: [
          {
            key: `${event.app}-${event.type}`,
            value: JSON.stringify(event),
            timestamp: event.timestamp,
          },
        ],
      });
    } catch (error) {
      throw new Error(
        `Failed to send event to Kafka: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }
}

export const kafkaService = new KafkaService();

