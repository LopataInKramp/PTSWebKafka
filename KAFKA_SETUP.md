# Web Application with Kafka and Cassandra Integration

This project demonstrates a web application with Kafka producer sending events to Cassandra using Kafka Connect.

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Start All Services

```bash
cd ..
docker-compose up -d
```

This will start:
- Zookeeper
- Kafka
- Schema Registry
- Cassandra
- Kafka Connect
- CockroachDB

### 3. Wait for Services to Initialize

Wait about 60 seconds for all services to be ready, especially Cassandra and Kafka Connect.

### 4. Initialize Cassandra Schema

```bash
docker exec -it cassandra cqlsh -f /docker-entrypoint-initdb.d/init.cql
```

Or manually:

```bash
docker exec -it cassandra cqlsh
```

Then run:

```cql
CREATE KEYSPACE IF NOT EXISTS webapp
WITH replication = {'class': 'SimpleStrategy', 'replication_factor': 1};

USE webapp;

CREATE TABLE IF NOT EXISTS user_events (
    event_id TEXT PRIMARY KEY,
    user_id TEXT,
    username TEXT,
    email TEXT,
    event_type TEXT,
    timestamp BIGINT
);

CREATE TABLE IF NOT EXISTS action_events (
    event_id TEXT PRIMARY KEY,
    user_id TEXT,
    action_type TEXT,
    description TEXT,
    timestamp BIGINT
);

CREATE INDEX IF NOT EXISTS ON user_events (user_id);
CREATE INDEX IF NOT EXISTS ON user_events (event_type);
CREATE INDEX IF NOT EXISTS ON action_events (user_id);
CREATE INDEX IF NOT EXISTS ON action_events (action_type);
```

### 5. Register Kafka Connect Connectors

```bash
# User events connector
curl -X POST http://localhost:8083/connectors -H "Content-Type: application/json" -d @connectors/cassandra-sink-user-events.json

# Action events connector
curl -X POST http://localhost:8083/connectors -H "Content-Type: application/json" -d @connectors/cassandra-sink-action-events.json
```

### 6. Start Backend Server

```bash
cd backend
npm run dev
```

### 7. Start Frontend

```bash
cd frontend
npm run dev
```

## Testing the Integration

### 1. Create a User (Signup)

Open http://localhost:3000 and sign up with a username and password.

### 2. Send Actions

Click the "Send Action" button to send action events.

### 3. Verify Data in Cassandra

```bash
docker exec -it cassandra cqlsh
```

Then query the data:

```cql
USE webapp;

-- View all user events
SELECT * FROM user_events;

-- View all action events
SELECT * FROM action_events;

-- View events by user_id
SELECT * FROM user_events WHERE user_id = 'some-user-id' ALLOW FILTERING;

-- View events by type
SELECT * FROM user_events WHERE event_type = 'signup' ALLOW FILTERING;
```

## Architecture

1. **Frontend** (React) → sends HTTP requests
2. **Backend** (Node.js/Express) → receives requests and:
   - Saves to CockroachDB
   - Sends Avro-encoded events to Kafka topics
3. **Kafka** → stores events in topics with Avro schema validation
4. **Schema Registry** → manages Avro schemas
5. **Kafka Connect** → reads from Kafka topics and writes to Cassandra
6. **Cassandra** → stores events for analytics

## Kafka Topics

- `user-events` - User signup and login events
- `action-events` - User action events

## Avro Schemas

Located in `backend/schemas/`:
- `user-event.avsc` - User event schema
- `action-event.avsc` - Action event schema

## Monitoring

- Kafka Connect: http://localhost:8083
- Schema Registry: http://localhost:8081
- CockroachDB Admin UI: http://localhost:8080

## Troubleshooting

### Check Kafka Connect Status

```bash
curl http://localhost:8083/connectors
curl http://localhost:8083/connectors/cassandra-sink-user-events/status
curl http://localhost:8083/connectors/cassandra-sink-action-events/status
```

### View Kafka Topics

```bash
docker exec -it kafka kafka-topics --list --bootstrap-server localhost:9092
```

### View Kafka Messages

```bash
docker exec -it kafka kafka-console-consumer --bootstrap-server localhost:9092 --topic user-events --from-beginning
```

### Check Cassandra Tables

```bash
docker exec -it cassandra cqlsh -e "DESCRIBE TABLES;"
```
