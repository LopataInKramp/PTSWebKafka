-- Create keyspace
CREATE KEYSPACE IF NOT EXISTS webapp
WITH replication = {'class': 'SimpleStrategy', 'replication_factor': 1};

USE webapp;

-- Create user_events table
CREATE TABLE IF NOT EXISTS user_events (
    event_id TEXT PRIMARY KEY,
    user_id TEXT,
    username TEXT,
    email TEXT,
    event_type TEXT,
    timestamp BIGINT
);

-- Create action_events table
CREATE TABLE IF NOT EXISTS action_events (
    event_id TEXT PRIMARY KEY,
    user_id TEXT,
    action_type TEXT,
    description TEXT,
    timestamp BIGINT
);

-- Create indexes for querying
CREATE INDEX IF NOT EXISTS ON user_events (user_id);
CREATE INDEX IF NOT EXISTS ON user_events (event_type);
CREATE INDEX IF NOT EXISTS ON action_events (user_id);
CREATE INDEX IF NOT EXISTS ON action_events (action_type);
