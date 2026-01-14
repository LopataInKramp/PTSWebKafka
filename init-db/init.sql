-- Initialize the database and create the users table
CREATE DATABASE IF NOT EXISTS webapp;

USE webapp;

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username STRING NOT NULL UNIQUE,
    email STRING,
    password STRING NOT NULL,
    created_at TIMESTAMP DEFAULT current_timestamp()
);

CREATE TABLE IF NOT EXISTS actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    action_type STRING NOT NULL,
    description STRING,
    created_at TIMESTAMP DEFAULT current_timestamp()
);

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_actions_user_id ON actions(user_id);
