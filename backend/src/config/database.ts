import { Pool } from 'pg';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://root@localhost:26257/webapp?sslmode=disable',
    ssl: false
});

pool.on('connect', () => {
    console.log('Connected to CockroachDB');
});

pool.on('error', (error) => {
    console.error('Database connection error:', error);
});

export default pool;