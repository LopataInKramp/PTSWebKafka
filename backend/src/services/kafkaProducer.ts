import { Kafka, Producer, logLevel } from 'kafkajs';
import avro from 'avsc';
import { readFileSync } from 'fs';
import path from 'path';
import axios from 'axios';

class KafkaProducerService {
    private kafka: Kafka;
    private producer: Producer;
    private userEventSchema: avro.Type;
    private actionEventSchema: avro.Type;
    private userEventSchemaJson: string;
    private actionEventSchemaJson: string;
    private schemaRegistryUrl: string;
    private isConnected: boolean = false;

    constructor() {
        this.kafka = new Kafka({
            clientId: 'webapp-backend',
            brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
            logLevel: logLevel.ERROR
        });

        this.producer = this.kafka.producer();
        this.schemaRegistryUrl = process.env.SCHEMA_REGISTRY_URL || 'http://localhost:8081';

        // Load Avro schemas
        const userSchemaPath = path.join(__dirname, '../../schemas/user-event.avsc');
        const actionSchemaPath = path.join(__dirname, '../../schemas/action-event.avsc');

        this.userEventSchemaJson = readFileSync(userSchemaPath, 'utf-8');
        this.actionEventSchemaJson = readFileSync(actionSchemaPath, 'utf-8');

        this.userEventSchema = avro.parse(JSON.parse(this.userEventSchemaJson));
        this.actionEventSchema = avro.parse(JSON.parse(this.actionEventSchemaJson));
    }

    async connect(): Promise<void> {
        if (!this.isConnected) {
            await this.producer.connect();
            this.isConnected = true;
            console.log('Kafka producer connected');

            // Register schemas with Schema Registry
            await this.registerSchemas();
        }
    }

    async disconnect(): Promise<void> {
        if (this.isConnected) {
            await this.producer.disconnect();
            this.isConnected = false;
            console.log('Kafka producer disconnected');
        }
    }

    private async registerSchemas(): Promise<void> {
        try {
            // Register user event schema
            await axios.post(`${this.schemaRegistryUrl}/subjects/user-events-value/versions`, {
                schema: this.userEventSchemaJson
            }, {
                headers: { 'Content-Type': 'application/vnd.schemaregistry.v1+json' }
            });

            // Register action event schema
            await axios.post(`${this.schemaRegistryUrl}/subjects/action-events-value/versions`, {
                schema: this.actionEventSchemaJson
            }, {
                headers: { 'Content-Type': 'application/vnd.schemaregistry.v1+json' }
            });

            console.log('Schemas registered successfully');
        } catch (error: any) {
            if (error.response?.status !== 409) { // 409 means schema already exists
                console.error('Error registering schemas:', error.message);
            }
        }
    }

    async sendUserEvent(eventData: {
        event_id: string;
        user_id: string;
        username: string;
        email?: string;
        event_type: string;
        timestamp: number;
    }): Promise<void> {
        try {
            if (!this.isConnected) {
                await this.connect();
            }

            // Get schema ID from registry
            const schemaResponse = await axios.get(`${this.schemaRegistryUrl}/subjects/user-events-value/versions/latest`);
            const schemaId = (schemaResponse.data as any).id;

            // Encode with Confluent wire format: magic byte (0) + schema ID (4 bytes) + Avro data
            const avroData = this.userEventSchema.toBuffer(eventData);
            const buffer = Buffer.alloc(5 + avroData.length);
            buffer.writeUInt8(0, 0); // Magic byte
            buffer.writeUInt32BE(schemaId, 1); // Schema ID
            avroData.copy(buffer, 5); // Avro data

            await this.producer.send({
                topic: 'user-events',
                messages: [{
                    key: eventData.user_id,
                    value: buffer
                }]
            });

            console.log(`User event sent: ${eventData.event_type} for user ${eventData.username}`);
        } catch (error) {
            console.error('Error sending user event to Kafka:', error);
            throw error;
        }
    }

    async sendActionEvent(eventData: {
        event_id: string;
        user_id: string;
        action_type: string;
        description?: string;
        timestamp: number;
    }): Promise<void> {
        try {
            if (!this.isConnected) {
                await this.connect();
            }

            // Get schema ID from registry
            const schemaResponse = await axios.get(`${this.schemaRegistryUrl}/subjects/action-events-value/versions/latest`);
            const schemaId = (schemaResponse.data as any).id;

            // Encode with Confluent wire format: magic byte (0) + schema ID (4 bytes) + Avro data
            const avroData = this.actionEventSchema.toBuffer(eventData);
            const buffer = Buffer.alloc(5 + avroData.length);
            buffer.writeUInt8(0, 0); // Magic byte
            buffer.writeUInt32BE(schemaId, 1); // Schema ID
            avroData.copy(buffer, 5); // Avro data

            await this.producer.send({
                topic: 'action-events',
                messages: [{
                    key: eventData.user_id,
                    value: buffer
                }]
            });

            console.log(`Action event sent: ${eventData.action_type} for user ${eventData.user_id}`);
        } catch (error) {
            console.error('Error sending action event to Kafka:', error);
            throw error;
        }
    }
}

export default new KafkaProducerService();
