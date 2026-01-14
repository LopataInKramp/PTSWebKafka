# CockroachDB CDC to Kafka to MinIO Setup

Write-Host "=== CockroachDB CDC Setup ===" -ForegroundColor Cyan

# Enable CDC in CockroachDB
Write-Host "Enabling CDC in CockroachDB..." -ForegroundColor Yellow
docker exec cockroachdb ./cockroach sql --insecure --execute="SET CLUSTER SETTING kv.rangefeed.enabled = true;"
docker exec cockroachdb ./cockroach sql --insecure --execute="SET CLUSTER SETTING kv.closed_timestamp.target_duration = '1s';"

# Create Kafka topics for CDC
Write-Host "Creating CDC topics..." -ForegroundColor Yellow
docker exec kafka-kraft kafka-topics --bootstrap-server localhost:9092 --create --topic cdc-users --partitions 1 --replication-factor 1
docker exec kafka-kraft kafka-topics --bootstrap-server localhost:9092 --create --topic cdc-actions --partitions 1 --replication-factor 1

# Create MinIO bucket
Write-Host "Creating MinIO bucket (bronze zone)..." -ForegroundColor Yellow
docker exec minio mc alias set local http://localhost:9000 minioadmin minioadmin
docker exec minio mc mb local/bronze --ignore-existing

# Enable CDC changefeeds in CockroachDB
Write-Host "Creating CockroachDB changefeeds..." -ForegroundColor Yellow

# Changefeed for users table
docker exec cockroachdb ./cockroach sql --insecure --execute="
CREATE CHANGEFEED FOR TABLE webapp.public.users 
INTO 'kafka://kafka-broker:29092?topic_name=cdc-users' 
WITH updated, resolved='10s', format='json';
"

# Changefeed for actions table  
docker exec cockroachdb ./cockroach sql --insecure --execute="
CREATE CHANGEFEED FOR TABLE webapp.public.actions 
INTO 'kafka://kafka-broker:29092?topic_name=cdc-actions' 
WITH updated, resolved='10s', format='json';
"

# Register S3 Sink Connector
Write-Host "Registering S3 Sink Connector..." -ForegroundColor Yellow
Start-Sleep -Seconds 5
$body = Get-Content "$PSScriptRoot\connectors\s3-sink-cdc.json" -Raw
Invoke-RestMethod -Uri 'http://localhost:8083/connectors' -Method Post -ContentType 'application/json' -Body $body

Write-Host ""
Write-Host "CDC Pipeline Ready!" -ForegroundColor Green
Write-Host "Flow: CockroachDB → Kafka (cdc-users, cdc-actions) → MinIO (bronze)" -ForegroundColor White
Write-Host ""
Write-Host "Test:" -ForegroundColor White
Write-Host "1. Trigger action in web app" -ForegroundColor White
Write-Host "2. Check MinIO: http://localhost:9001 (minioadmin/minioadmin)" -ForegroundColor White
Write-Host "3. Or use AWS CLI: aws --endpoint-url http://localhost:9000 s3 ls s3://bronze/ --recursive" -ForegroundColor White
