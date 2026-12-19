import { Pool } from 'pg';
import {
  CachedDriveFileMeta,
  DailyUpdateRecord,
  PredictionSignal,
  PredictionWatchpoint,
  SyncRunRecord,
  TopicDefinition,
} from '../types.js';

export interface DatabaseStatusInfo {
  engine: 'postgresql' | 'memory-fallback';
  connected: boolean;
  host: string | null;
  port: number | null;
  database: string | null;
  error?: string;
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS predictor_topics (
  topic_id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  short_title TEXT NOT NULL,
  category TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '🧭',
  description TEXT NOT NULL DEFAULT '',
  primary_prediction TEXT NOT NULL DEFAULT '',
  resolution_criteria JSONB NOT NULL DEFAULT '{}'::jsonb,
  horizon TEXT NOT NULL DEFAULT '2026-2028',
  cron_utc TEXT NOT NULL DEFAULT '0 12 * * *',
  schedule_label_utc TEXT NOT NULL DEFAULT '12:00 UTC',
  drive_prompt_url TEXT NOT NULL DEFAULT '',
  drive_folder_id TEXT,
  domain_hint TEXT NOT NULL DEFAULT '',
  sub_predictions JSONB NOT NULL DEFAULT '[]'::jsonb,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS predictor_daily_updates (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL REFERENCES predictor_topics(topic_id) ON DELETE CASCADE,
  report_date TEXT NOT NULL,
  topic_title TEXT NOT NULL,
  prediction_status TEXT NOT NULL,
  sub_predictions_status JSONB NOT NULL DEFAULT '[]'::jsonb,
  progress_score INTEGER NOT NULL,
  previous_progress_score INTEGER,
  delta INTEGER NOT NULL DEFAULT 0,
  direction TEXT NOT NULL DEFAULT 'FLAT',
  confidence_score DOUBLE PRECISION NOT NULL DEFAULT 0.65,
  confidence_raw TEXT,
  quiet_day BOOLEAN NOT NULL DEFAULT FALSE,
  is_baseline BOOLEAN NOT NULL DEFAULT FALSE,
  summary_bullets JSONB NOT NULL DEFAULT '[]'::jsonb,
  impact_analysis TEXT NOT NULL DEFAULT '',
  domain_metrics JSONB NOT NULL DEFAULT '{}'::jsonb,
  markdown_body TEXT NOT NULL DEFAULT '',
  source_file_name TEXT NOT NULL,
  source_path TEXT NOT NULL,
  source_origin TEXT NOT NULL,
  source_mime_type TEXT NOT NULL,
  source_drive_file_id TEXT,
  source_drive_file_url TEXT,
  source_modified_time TEXT,
  needs_review BOOLEAN NOT NULL DEFAULT FALSE,
  validation_warnings JSONB NOT NULL DEFAULT '[]'::jsonb,
  parsed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (topic_id, report_date)
);

CREATE INDEX IF NOT EXISTS idx_predictor_daily_updates_date
  ON predictor_daily_updates (report_date DESC);

CREATE INDEX IF NOT EXISTS idx_predictor_daily_updates_topic_date
  ON predictor_daily_updates (topic_id, report_date DESC);

CREATE INDEX IF NOT EXISTS idx_predictor_daily_updates_review
  ON predictor_daily_updates (needs_review)
  WHERE needs_review = TRUE;

CREATE TABLE IF NOT EXISTS predictor_signals (
  id TEXT PRIMARY KEY,
  update_id TEXT NOT NULL REFERENCES predictor_daily_updates(id) ON DELETE CASCADE,
  topic_id TEXT NOT NULL,
  report_date TEXT NOT NULL,
  signal_key TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT,
  tier TEXT NOT NULL DEFAULT 'TIER_1',
  severity TEXT NOT NULL DEFAULT 'MODERATE',
  impact TEXT NOT NULL DEFAULT 'NEUTRAL',
  unverified_claim BOOLEAN NOT NULL DEFAULT FALSE,
  domain TEXT,
  entity TEXT,
  signal_date TEXT,
  sources JSONB NOT NULL DEFAULT '[]'::jsonb,
  position INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_predictor_signals_update
  ON predictor_signals (update_id, position);

CREATE TABLE IF NOT EXISTS predictor_watchpoints (
  id TEXT PRIMARY KEY,
  update_id TEXT NOT NULL REFERENCES predictor_daily_updates(id) ON DELETE CASCADE,
  topic_id TEXT NOT NULL,
  report_date TEXT NOT NULL,
  wp_key TEXT NOT NULL,
  event TEXT NOT NULL,
  target_date TEXT,
  category TEXT,
  status TEXT NOT NULL DEFAULT 'UPCOMING',
  position INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_predictor_watchpoints_update
  ON predictor_watchpoints (update_id, position);

CREATE TABLE IF NOT EXISTS predictor_drive_files (
  file_id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL,
  name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  modified_time TEXT NOT NULL,
  local_relative_path TEXT NOT NULL,
  drive_web_url TEXT NOT NULL,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS predictor_sync_runs (
  id TEXT PRIMARY KEY,
  started_at TIMESTAMPTZ NOT NULL,
  finished_at TIMESTAMPTZ NOT NULL,
  mode TEXT NOT NULL,
  trigger_source TEXT NOT NULL,
  status TEXT NOT NULL,
  scanned_files INTEGER NOT NULL DEFAULT 0,
  updated_files INTEGER NOT NULL DEFAULT 0,
  skipped_unchanged INTEGER NOT NULL DEFAULT 0,
  quarantined_files INTEGER NOT NULL DEFAULT 0,
  message TEXT NOT NULL DEFAULT '',
  errors JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_predictor_sync_runs_finished
  ON predictor_sync_runs (finished_at DESC);
`;

function parseDbCoordinates(databaseUrl: string | null): {
  host: string | null;
  port: number | null;
  database: string | null;
} {
  if (!databaseUrl) return { host: null, port: null, database: null };
  try {
    const parsed = new URL(databaseUrl);
    return {
      host: parsed.hostname || null,
      port: parsed.port ? Number(parsed.port) : 5432,
      database: parsed.pathname.replace(/^\//, '') || null,
    };
  } catch {
    return { host: null, port: null, database: null };
  }
}

export class PostgresRepository {
  private pool: Pool | null = null;
  private status: DatabaseStatusInfo;

  constructor(private readonly databaseUrl: string | null) {
    const coords = parseDbCoordinates(databaseUrl);
    this.status = {
      engine: databaseUrl ? 'postgresql' : 'memory-fallback',
      connected: false,
      host: coords.host,
      port: coords.port,
      database: coords.database,
    };
  }

  getStatus(): DatabaseStatusInfo {
    return this.status;
  }

  isConnected(): boolean {
    return Boolean(this.pool && this.status.connected);
  }

  async init(): Promise<DatabaseStatusInfo> {
    if (!this.databaseUrl) {
      this.status = {
        engine: 'memory-fallback',
        connected: false,
        host: null,
        port: null,
        database: null,
      };
      return this.status;
    }

    const coords = parseDbCoordinates(this.databaseUrl);
    try {
      this.pool = new Pool({
        connectionString: this.databaseUrl,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 8000,
      });

      await this.pool.query('SELECT 1');
      await this.pool.query(SCHEMA_SQL);

      this.status = {
        engine: 'postgresql',
        connected: true,
        host: coords.host,
        port: coords.port,
        database: coords.database,
      };
    } catch (err) {
      this.status = {
        engine: 'postgresql',
        connected: false,
        host: coords.host,
        port: coords.port,
        database: coords.database,
        error: String(err),
      };
      if (this.pool) {
        await this.pool.end().catch(() => {});
        this.pool = null;
      }
      throw err;
    }

    return this.status;
  }

  async close(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
      this.status = { ...this.status, connected: false };
    }
  }

  async upsertTopics(topics: TopicDefinition[]): Promise<void> {
    if (!this.pool) return;
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      for (const t of topics) {
        await client.query(
          `
          INSERT INTO predictor_topics (
            topic_id, title, short_title, category, emoji, description,
            primary_prediction, resolution_criteria, horizon, cron_utc,
            schedule_label_utc, drive_prompt_url, drive_folder_id,
            domain_hint, sub_predictions, active, updated_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6,
            $7, $8::jsonb, $9, $10,
            $11, $12, $13,
            $14, $15::jsonb, $16, NOW()
          )
          ON CONFLICT (topic_id) DO UPDATE SET
            title = EXCLUDED.title,
            short_title = EXCLUDED.short_title,
            category = EXCLUDED.category,
            emoji = EXCLUDED.emoji,
            description = EXCLUDED.description,
            primary_prediction = EXCLUDED.primary_prediction,
            resolution_criteria = EXCLUDED.resolution_criteria,
            horizon = EXCLUDED.horizon,
            cron_utc = EXCLUDED.cron_utc,
            schedule_label_utc = EXCLUDED.schedule_label_utc,
            drive_prompt_url = EXCLUDED.drive_prompt_url,
            drive_folder_id = COALESCE(EXCLUDED.drive_folder_id, predictor_topics.drive_folder_id),
            domain_hint = EXCLUDED.domain_hint,
            sub_predictions = EXCLUDED.sub_predictions,
            active = EXCLUDED.active,
            updated_at = NOW()
          `,
          [
            t.topicId,
            t.title,
            t.shortTitle,
            t.category,
            t.emoji,
            t.description,
            t.primaryPrediction,
            JSON.stringify(t.resolutionCriteria),
            t.horizon,
            t.cronUtc,
            t.scheduleLabelUtc,
            t.drivePromptUrl,
            t.driveFolderId || null,
            t.domainHint,
            JSON.stringify(t.subPredictions),
            t.active,
          ]
        );
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async upsertDailyUpdates(updates: DailyUpdateRecord[]): Promise<void> {
    if (!this.pool || updates.length === 0) return;
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      for (const u of updates) {
        await client.query(
          `
          INSERT INTO predictor_daily_updates (
            id, topic_id, report_date, topic_title, prediction_status,
            sub_predictions_status, progress_score, previous_progress_score,
            delta, direction, confidence_score, confidence_raw,
            quiet_day, is_baseline, summary_bullets, impact_analysis,
            domain_metrics, markdown_body, source_file_name, source_path,
            source_origin, source_mime_type, source_drive_file_id,
            source_drive_file_url, source_modified_time, needs_review,
            validation_warnings, parsed_at, updated_at
          ) VALUES (
            $1, $2, $3, $4, $5,
            $6::jsonb, $7, $8,
            $9, $10, $11, $12,
            $13, $14, $15::jsonb, $16,
            $17::jsonb, $18, $19, $20,
            $21, $22, $23,
            $24, $25, $26,
            $27::jsonb, $28::timestamptz, NOW()
          )
          ON CONFLICT (id) DO UPDATE SET
            topic_title = EXCLUDED.topic_title,
            prediction_status = EXCLUDED.prediction_status,
            sub_predictions_status = EXCLUDED.sub_predictions_status,
            progress_score = EXCLUDED.progress_score,
            previous_progress_score = EXCLUDED.previous_progress_score,
            delta = EXCLUDED.delta,
            direction = EXCLUDED.direction,
            confidence_score = EXCLUDED.confidence_score,
            confidence_raw = EXCLUDED.confidence_raw,
            quiet_day = EXCLUDED.quiet_day,
            is_baseline = EXCLUDED.is_baseline,
            summary_bullets = EXCLUDED.summary_bullets,
            impact_analysis = EXCLUDED.impact_analysis,
            domain_metrics = EXCLUDED.domain_metrics,
            markdown_body = EXCLUDED.markdown_body,
            source_file_name = EXCLUDED.source_file_name,
            source_path = EXCLUDED.source_path,
            source_origin = EXCLUDED.source_origin,
            source_mime_type = EXCLUDED.source_mime_type,
            source_drive_file_id = COALESCE(EXCLUDED.source_drive_file_id, predictor_daily_updates.source_drive_file_id),
            source_drive_file_url = COALESCE(EXCLUDED.source_drive_file_url, predictor_daily_updates.source_drive_file_url),
            source_modified_time = EXCLUDED.source_modified_time,
            needs_review = EXCLUDED.needs_review,
            validation_warnings = EXCLUDED.validation_warnings,
            parsed_at = EXCLUDED.parsed_at,
            updated_at = NOW()
          `,
          [
            u.id,
            u.topicId,
            u.date,
            u.topicTitle,
            u.predictionStatus,
            JSON.stringify(u.subPredictionsStatus),
            u.progressScore,
            u.previousProgressScore,
            u.delta,
            u.direction,
            u.confidenceScore,
            u.confidenceRaw === null ? null : String(u.confidenceRaw),
            u.quietDay,
            u.isBaseline,
            JSON.stringify(u.summaryBullets),
            u.impactAnalysis,
            JSON.stringify(u.domainMetrics),
            u.markdownBody,
            u.sourceFileName,
            u.sourcePath,
            u.sourceOrigin,
            u.sourceMimeType,
            u.sourceDriveFileId || null,
            u.sourceDriveFileUrl || null,
            u.sourceModifiedTime || null,
            u.needsReview,
            JSON.stringify(u.validationWarnings),
            u.parsedAt,
          ]
        );

        await client.query('DELETE FROM predictor_signals WHERE update_id = $1', [u.id]);
        for (let idx = 0; idx < u.signals.length; idx += 1) {
          const sig = u.signals[idx];
          await client.query(
            `
            INSERT INTO predictor_signals (
              id, update_id, topic_id, report_date, signal_key, title, summary,
              tier, severity, impact, unverified_claim, domain, entity,
              signal_date, sources, position
            ) VALUES (
              $1, $2, $3, $4, $5, $6, $7,
              $8, $9, $10, $11, $12, $13,
              $14, $15::jsonb, $16
            )
            `,
            [
              `${u.id}::sig::${idx}::${sig.id}`,
              u.id,
              u.topicId,
              u.date,
              sig.id,
              sig.title,
              sig.summary || null,
              sig.tier,
              sig.severity,
              sig.impact,
              sig.unverifiedClaim,
              sig.domain || null,
              sig.entity || null,
              sig.date || null,
              JSON.stringify(sig.sources),
              idx,
            ]
          );
        }

        await client.query('DELETE FROM predictor_watchpoints WHERE update_id = $1', [u.id]);
        for (let idx = 0; idx < u.watchpoints.length; idx += 1) {
          const wp = u.watchpoints[idx];
          await client.query(
            `
            INSERT INTO predictor_watchpoints (
              id, update_id, topic_id, report_date, wp_key, event,
              target_date, category, status, position
            ) VALUES (
              $1, $2, $3, $4, $5, $6,
              $7, $8, $9, $10
            )
            `,
            [
              `${u.id}::wp::${idx}::${wp.id}`,
              u.id,
              u.topicId,
              u.date,
              wp.id,
              wp.event,
              wp.targetDate || null,
              wp.category || null,
              wp.status,
              idx,
            ]
          );
        }
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async upsertDriveFiles(files: Record<string, CachedDriveFileMeta>): Promise<void> {
    if (!this.pool) return;
    const list = Object.values(files);
    if (list.length === 0) return;

    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      for (const f of list) {
        await client.query(
          `
          INSERT INTO predictor_drive_files (
            file_id, topic_id, name, mime_type, modified_time,
            local_relative_path, drive_web_url, synced_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::timestamptz)
          ON CONFLICT (file_id) DO UPDATE SET
            topic_id = EXCLUDED.topic_id,
            name = EXCLUDED.name,
            mime_type = EXCLUDED.mime_type,
            modified_time = EXCLUDED.modified_time,
            local_relative_path = EXCLUDED.local_relative_path,
            drive_web_url = EXCLUDED.drive_web_url,
            synced_at = EXCLUDED.synced_at
          `,
          [
            f.fileId,
            f.topicId,
            f.name,
            f.mimeType,
            f.modifiedTime,
            f.localRelativePath,
            f.driveWebUrl,
            f.syncedAt,
          ]
        );
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async recordSyncRun(run: SyncRunRecord): Promise<void> {
    if (!this.pool) return;
    await this.pool.query(
      `
      INSERT INTO predictor_sync_runs (
        id, started_at, finished_at, mode, trigger_source, status,
        scanned_files, updated_files, skipped_unchanged, quarantined_files,
        message, errors
      ) VALUES (
        $1, $2::timestamptz, $3::timestamptz, $4, $5, $6,
        $7, $8, $9, $10,
        $11, $12::jsonb
      )
      ON CONFLICT (id) DO UPDATE SET
        finished_at = EXCLUDED.finished_at,
        status = EXCLUDED.status,
        scanned_files = EXCLUDED.scanned_files,
        updated_files = EXCLUDED.updated_files,
        skipped_unchanged = EXCLUDED.skipped_unchanged,
        quarantined_files = EXCLUDED.quarantined_files,
        message = EXCLUDED.message,
        errors = EXCLUDED.errors
      `,
      [
        run.id,
        run.startedAt,
        run.finishedAt,
        run.mode,
        run.trigger,
        run.status,
        run.scannedFiles,
        run.updatedFiles,
        run.skippedUnchanged,
        run.quarantinedFiles,
        run.message,
        JSON.stringify(run.errors),
      ]
    );
  }

  async loadAllTopics(): Promise<TopicDefinition[]> {
    if (!this.pool) return [];
    const { rows } = await this.pool.query(
      'SELECT * FROM predictor_topics ORDER BY topic_id ASC'
    );
    return rows.map((r) => ({
      topicId: r.topic_id,
      title: r.title,
      shortTitle: r.short_title,
      category: r.category,
      emoji: r.emoji,
      description: r.description,
      primaryPrediction: r.primary_prediction,
      resolutionCriteria: r.resolution_criteria || { met: '', notMet: '' },
      horizon: r.horizon,
      cronUtc: r.cron_utc,
      scheduleLabelUtc: r.schedule_label_utc,
      drivePromptUrl: r.drive_prompt_url,
      driveFolderId: r.drive_folder_id || undefined,
      domainHint: r.domain_hint,
      subPredictions: Array.isArray(r.sub_predictions) ? r.sub_predictions : [],
      active: Boolean(r.active),
    }));
  }

  async loadAllDailyUpdates(): Promise<DailyUpdateRecord[]> {
    if (!this.pool) return [];
    const [updatesRes, signalsRes, watchpointsRes] = await Promise.all([
      this.pool.query(
        'SELECT * FROM predictor_daily_updates ORDER BY report_date DESC, progress_score DESC'
      ),
      this.pool.query(
        'SELECT * FROM predictor_signals ORDER BY update_id ASC, position ASC'
      ),
      this.pool.query(
        'SELECT * FROM predictor_watchpoints ORDER BY update_id ASC, position ASC'
      ),
    ]);

    const signalsByUpdate = new Map<string, PredictionSignal[]>();
    for (const s of signalsRes.rows) {
      const list = signalsByUpdate.get(s.update_id) || [];
      list.push({
        id: s.signal_key,
        title: s.title,
        summary: s.summary || undefined,
        tier: s.tier,
        severity: s.severity,
        impact: s.impact,
        unverifiedClaim: Boolean(s.unverified_claim),
        domain: s.domain || undefined,
        entity: s.entity || undefined,
        date: s.signal_date || undefined,
        sources: Array.isArray(s.sources) ? s.sources : [],
      });
      signalsByUpdate.set(s.update_id, list);
    }

    const wpByUpdate = new Map<string, PredictionWatchpoint[]>();
    for (const w of watchpointsRes.rows) {
      const list = wpByUpdate.get(w.update_id) || [];
      list.push({
        id: w.wp_key,
        event: w.event,
        targetDate: w.target_date || undefined,
        category: w.category || undefined,
        status: w.status,
      });
      wpByUpdate.set(w.update_id, list);
    }

    return updatesRes.rows.map((u) => {
      const rawConf = u.confidence_raw;
      const numericConf = rawConf !== null && rawConf !== '' && Number.isFinite(Number(rawConf));
      return {
        id: u.id,
        topicId: u.topic_id,
        topicTitle: u.topic_title,
        date: u.report_date,
        predictionStatus: u.prediction_status,
        subPredictionsStatus: Array.isArray(u.sub_predictions_status)
          ? u.sub_predictions_status
          : [],
        progressScore: Number(u.progress_score),
        previousProgressScore:
          u.previous_progress_score === null ? null : Number(u.previous_progress_score),
        delta: Number(u.delta),
        direction: u.direction,
        confidenceScore: Number(u.confidence_score),
        confidenceRaw: rawConf === null ? null : numericConf ? Number(rawConf) : rawConf,
        quietDay: Boolean(u.quiet_day),
        isBaseline: Boolean(u.is_baseline),
        summaryBullets: Array.isArray(u.summary_bullets) ? u.summary_bullets : [],
        impactAnalysis: u.impact_analysis || '',
        signals: signalsByUpdate.get(u.id) || [],
        watchpoints: wpByUpdate.get(u.id) || [],
        domainMetrics:
          u.domain_metrics && typeof u.domain_metrics === 'object' ? u.domain_metrics : {},
        markdownBody: u.markdown_body || '',
        sourceFileName: u.source_file_name,
        sourcePath: u.source_path,
        sourceOrigin: u.source_origin,
        sourceMimeType: u.source_mime_type,
        sourceDriveFileId: u.source_drive_file_id || undefined,
        sourceDriveFileUrl: u.source_drive_file_url || undefined,
        sourceModifiedTime: u.source_modified_time || undefined,
        needsReview: Boolean(u.needs_review),
        validationWarnings: Array.isArray(u.validation_warnings) ? u.validation_warnings : [],
        parsedAt:
          u.parsed_at instanceof Date ? u.parsed_at.toISOString() : String(u.parsed_at),
      };
    });
  }

  async loadRecentSyncRuns(limit = 30): Promise<SyncRunRecord[]> {
    if (!this.pool) return [];
    const { rows } = await this.pool.query(
      'SELECT * FROM predictor_sync_runs ORDER BY finished_at DESC LIMIT $1',
      [limit]
    );
    return rows.map((r) => ({
      id: r.id,
      startedAt:
        r.started_at instanceof Date ? r.started_at.toISOString() : String(r.started_at),
      finishedAt:
        r.finished_at instanceof Date ? r.finished_at.toISOString() : String(r.finished_at),
      mode: r.mode,
      trigger: r.trigger_source,
      status: r.status,
      scannedFiles: Number(r.scanned_files),
      updatedFiles: Number(r.updated_files),
      skippedUnchanged: Number(r.skipped_unchanged),
      quarantinedFiles: Number(r.quarantined_files),
      message: r.message || '',
      errors: Array.isArray(r.errors) ? r.errors : [],
    }));
  }

  async getRowCounts(): Promise<{
    topics: number;
    dailyUpdates: number;
    signals: number;
    watchpoints: number;
    syncRuns: number;
  } | null> {
    if (!this.pool) return null;
    const { rows } = await this.pool.query(`
      SELECT
        (SELECT COUNT(*)::int FROM predictor_topics) AS topics,
        (SELECT COUNT(*)::int FROM predictor_daily_updates) AS daily_updates,
        (SELECT COUNT(*)::int FROM predictor_signals) AS signals,
        (SELECT COUNT(*)::int FROM predictor_watchpoints) AS watchpoints,
        (SELECT COUNT(*)::int FROM predictor_sync_runs) AS sync_runs
    `);
    const row = rows[0];
    return {
      topics: Number(row.topics || 0),
      dailyUpdates: Number(row.daily_updates || 0),
      signals: Number(row.signals || 0),
      watchpoints: Number(row.watchpoints || 0),
      syncRuns: Number(row.sync_runs || 0),
    };
  }
}
