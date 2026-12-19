import cors from 'cors';
import express, { Request, Response } from 'express';
import { HybridPredictionBus } from './bus/sourceAdapter.js';
import { loadConfig } from './config.js';
import { PostgresRepository } from './db/postgresRepository.js';
import { PredictorStore } from './store/predictorStore.js';

async function bootstrap() {
  const config = loadConfig();
  const bus = new HybridPredictionBus(config);
  const db = new PostgresRepository(config.databaseUrl);
  const store = new PredictorStore(bus, db);

  await store.init();

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', async (_req: Request, res: Response) => {
    const status = await store.getSyncStatusPayload();
    res.json({
      ok: true,
      service: 'lemon-predictor',
      mode: config.sourceMode,
      remoteDriver: status.bus.remoteDriver,
      database: status.database,
      updatesCount: store.getAllUpdates().length,
      quarantineCount: status.quarantine.length,
      lastSyncAt: status.lastSyncAt,
    });
  });

  app.get('/api/overview', async (_req: Request, res: Response) => {
    const overview = await store.getOverviewPayload();
    res.json(overview);
  });

  app.get('/api/topics', (_req: Request, res: Response) => {
    res.json({ topics: store.getTopicsOverview() });
  });

  app.get('/api/topics/:topicId', (req: Request, res: Response) => {
    const detail = store.getTopicDetail(req.params.topicId);
    if (!detail) {
      res.status(404).json({ error: 'Topic not found' });
      return;
    }
    res.json(detail);
  });

  app.get('/api/feed', (req: Request, res: Response) => {
    const onlyMoving =
      req.query.onlyMoving === 'true' || req.query.onlyMoving === '1';

    const items = store.queryFeed({
      topicId: typeof req.query.topicId === 'string' ? req.query.topicId : undefined,
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      date: typeof req.query.date === 'string' ? req.query.date : undefined,
      onlyMoving,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
    });

    res.json({
      items,
      total: items.length,
      availableDates: store.getAvailableDates(),
    });
  });

  app.get('/api/updates/:id', (req: Request, res: Response) => {
    const decoded = decodeURIComponent(req.params.id);
    const update = store.getUpdateById(decoded);
    if (!update) {
      res.status(404).json({ error: 'Daily update not found' });
      return;
    }
    res.json(update);
  });

  app.get('/api/briefing', (req: Request, res: Response) => {
    const date = typeof req.query.date === 'string' ? req.query.date : undefined;
    res.json(store.getDailyBriefing(date));
  });

  app.get('/api/sync/status', async (_req: Request, res: Response) => {
    const payload = await store.getSyncStatusPayload();
    res.json(payload);
  });

  app.post('/api/sync', async (req: Request, res: Response) => {
    const includeRemote = req.body?.remote !== false;
    try {
      const syncRun = await store.reload({
        trigger: 'manual',
        includeRemote,
      });
      const status = await store.getSyncStatusPayload();
      res.json({ syncRun, status });
    } catch (err) {
      res.status(500).json({ error: `Sync failed: ${String(err)}` });
    }
  });

  // SSE stream for live feed / sync notifications
  app.get('/api/stream', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendEvent = (event: string, data: unknown) => {
      res.write(`event: ${event}\n`);
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    sendEvent('connected', {
      service: 'lemon-predictor',
      mode: config.sourceMode,
      timestamp: new Date().toISOString(),
    });

    const onSync = (payload: unknown) => {
      sendEvent('sync_completed', payload);
    };

    store.on('sync', onSync);

    const heartbeat = setInterval(() => {
      sendEvent('heartbeat', { timestamp: new Date().toISOString() });
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      store.off('sync', onSync);
    });
  });

  // Watch local folder in hybrid & local modes
  const stopWatch = bus.watchLocal(() => {
    void store.reload({ trigger: 'fs-watch', includeRemote: false });
  });

  // Optional background sync interval
  let intervalHandle: NodeJS.Timeout | null = null;
  if (config.syncIntervalMinutes > 0 && config.sourceMode !== 'local') {
    intervalHandle = setInterval(() => {
      void store.reload({ trigger: 'interval', includeRemote: true });
    }, config.syncIntervalMinutes * 60 * 1000);
  }

  const server = app.listen(config.port, config.host, () => {
    const dbStatus = db.getStatus();
    console.log(
      `[lemon-predictor] API listening on http://${config.host}:${config.port} (mode=${config.sourceMode}, db=${dbStatus.engine}:${dbStatus.host || 'none'}:${dbStatus.port || ''}/${dbStatus.database || ''}, localDir=${config.localAnalyticsDir})`
    );
  });

  const shutdown = () => {
    stopWatch();
    if (intervalHandle) clearInterval(intervalHandle);
    server.close(() => {
      void store.close().finally(() => process.exit(0));
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  console.error('[lemon-predictor] Fatal startup error:', err);
  process.exit(1);
});
