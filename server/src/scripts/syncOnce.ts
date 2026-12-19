import { HybridPredictionBus } from '../bus/sourceAdapter.js';
import { loadConfig } from '../config.js';
import { PostgresRepository } from '../db/postgresRepository.js';
import { PredictorStore } from '../store/predictorStore.js';

async function main() {
  const config = loadConfig();
  const bus = new HybridPredictionBus(config);
  const db = new PostgresRepository(config.databaseUrl);
  const store = new PredictorStore(bus, db);
  try {
    await store.init();
    const run = await store.reload({ trigger: 'manual', includeRemote: true });
    const dbTelemetry = await store.getDatabaseTelemetry();
    console.log(JSON.stringify({ run, database: dbTelemetry }, null, 2));
  } finally {
    await store.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
