import pool from '../config/database';

export class Action {
    id: string;
    userId: string;
    actionType: string;
    description: string;
    timestamp: Date;

    constructor(id: string, userId: string, actionType: string, description: string, timestamp: Date) {
        this.id = id;
        this.userId = userId;
        this.actionType = actionType;
        this.description = description;
        this.timestamp = timestamp;
    }

    static async create(data: { id: string; userId: string; actionType: string; description?: string }) {
        const { id, userId, actionType, description } = data;
        const result = await pool.query(
            'INSERT INTO actions (id, user_id, action_type, description, created_at) VALUES ($1, $2, $3, $4, NOW()) RETURNING *',
            [id, userId, actionType, description || '']
        );
        const row = result.rows[0];
        return new Action(row.id, row.user_id, row.action_type, row.description, row.created_at);
    }

    static async findByUserId(userId: string) {
        const result = await pool.query(
            'SELECT * FROM actions WHERE user_id = $1 ORDER BY created_at DESC',
            [userId]
        );
        return result.rows.map(row => new Action(row.id, row.user_id, row.action_type, row.description, row.created_at));
    }
}