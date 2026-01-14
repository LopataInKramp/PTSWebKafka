import pool from '../config/database';

class User {
    id: string;
    username: string;
    email: string;
    password: string;

    constructor(id: string, username: string, email: string, password: string) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.password = password;
    }

    static async create(data: { username: string; password: string; email?: string }) {
        const { username, password, email } = data;
        const result = await pool.query(
            'INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING *',
            [username, email || '', password]
        );
        const row = result.rows[0];
        return new User(row.id, row.username, row.email, row.password);
    }

    static async findOne(where: { username?: string; password?: string; id?: string }) {
        let query = 'SELECT * FROM users WHERE ';
        const conditions: string[] = [];
        const values: any[] = [];
        let paramCount = 1;

        if (where.id) {
            conditions.push(`id = $${paramCount++}`);
            values.push(where.id);
        }
        if (where.username) {
            conditions.push(`username = $${paramCount++}`);
            values.push(where.username);
        }
        if (where.password) {
            conditions.push(`password = $${paramCount++}`);
            values.push(where.password);
        }

        query += conditions.join(' AND ');
        const result = await pool.query(query, values);
        
        if (result.rows.length === 0) {
            return null;
        }
        
        const row = result.rows[0];
        return new User(row.id, row.username, row.email, row.password);
    }
}

export default User;