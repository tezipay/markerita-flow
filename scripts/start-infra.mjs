#!/usr/bin/env zx

// Check if docker network exists
const networkName = 'mflow-network';
try {
  await $`docker network inspect ${networkName}`;
  console.log(`Docker network "${networkName}" already exists.`);
} catch {
  console.log(`Creating Docker network "${networkName}"...`);
  await $`docker network create ${networkName}`;
}

console.log('Starting infrastructure...');
await $`docker compose --env-file .env -f infra/docker-compose.yml up -d`;

console.log('Infrastructure started successfully!');
