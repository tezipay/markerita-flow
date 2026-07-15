#!/usr/bin/env zx

const cleanVolumes = argv.volumes || argv.v;
const cleanNetwork = argv.network || argv.n;

const downFlags = cleanVolumes ? ['down', '-v'] : ['down'];

console.log('Stopping infrastructure...');
await $`docker compose --env-file .env -f infra/docker-compose.yml ${downFlags}`;

if (cleanNetwork) {
  const networkName = 'mflow-network';
  try {
    console.log(`Removing Docker network "${networkName}"...`);
    await $`docker network rm ${networkName}`;
  } catch {
    console.log(`Failed to remove network "${networkName}" or it does not exist.`);
  }
}

console.log('Infrastructure stopped successfully!');
