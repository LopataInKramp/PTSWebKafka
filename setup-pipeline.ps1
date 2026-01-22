# Run after: docker compose up -d

Start-Sleep -Seconds 30

# Kafka topics
docker exec kafka-kraft kafka-topics --bootstrap-server localhost:9092 --create --topic action-events --partitions 1 --replication-factor 1
docker exec kafka-kraft kafka-topics --bootstrap-server localhost:9092 --create --topic user-events --partitions 1 --replication-factor 1

# Cassandra
docker exec cassandra cqlsh -e "CREATE KEYSPACE webapp WITH replication = {'class': 'SimpleStrategy', 'replication_factor': 1};"
docker exec cassandra cqlsh -e "CREATE TABLE webapp.action_events (event_id text PRIMARY KEY, user_id text, action_type text, description text, timestamp bigint);"
docker exec cassandra cqlsh -e "CREATE TABLE webapp.user_events (event_id text PRIMARY KEY, user_id text, username text, email text, event_type text, timestamp bigint);"
docker exec cassandra cqlsh -e "CREATE TABLE IF NOT EXISTS webapp.user_action_counts_per_minute (user_id text, window_start timestamp, action_count bigint, PRIMARY KEY (user_id, window_start));"

# Connectors
Start-Sleep -Seconds 5
$body = Get-Content "$PSScriptRoot\connectors\cassandra-sink-action-events.json" -Raw
Invoke-RestMethod -Uri 'http://localhost:8083/connectors' -Method Post -ContentType 'application/json' -Body $body

$body = Get-Content "$PSScriptRoot\connectors\cassandra-sink-user-events.json" -Raw
Invoke-RestMethod -Uri 'http://localhost:8083/connectors' -Method Post -ContentType 'application/json' -Body $body

$body = Get-Content "$PSScriptRoot\connectors\cassandra-sink-user-action-counts.json" -Raw
Invoke-RestMethod -Uri 'http://localhost:8083/connectors' -Method Post -ContentType 'application/json' -Body $body

Write-Host "Done! Start backend: cd backend; npm run dev"
