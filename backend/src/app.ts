import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './config/database';
import { setAuthRoutes } from './routes/authRoutes';
import { setActionRoutes } from './routes/actionRoutes';
import kafkaProducer from './services/kafkaProducer';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

setAuthRoutes(app);
setActionRoutes(app);

// Initialize Kafka producer
kafkaProducer.connect().catch(console.error);

// Graceful shutdown
process.on('SIGTERM', async () => {
    console.log('SIGTERM signal received: closing Kafka producer');
    await kafkaProducer.disconnect();
    process.exit(0);
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});