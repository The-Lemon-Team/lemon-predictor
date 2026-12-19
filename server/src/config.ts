import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const PROJECT_ROOT = path.resolve(__dirname, '..', '..');

dotenv.config({ path: path.join(PROJECT_ROOT, '.env') });

export type SourceBusMode = 'hybrid' | 'local' | 'gdrive-remote';
export type GDriveRemoteDriver = 'auto' | 'cli' | 'api';

export interface PredictorConfig {
  port: number;
  host: string;
  databaseUrl: string | null;
  sourceMode: SourceBusMode;
  localAnalyticsDir: string;
  stateFilePath: string;
  gdriveRootFolderId: string;
  gdriveAnalyticsFolderId: string;
  gdriveRemoteDriver: GDriveRemoteDriver;
  gdriveAccessToken: string | null;
  syncIntervalMinutes: number;
  gdriveRequestDelayMs: number;
}

function parseSourceMode(value: string | undefined): SourceBusMode {
  if (value === 'local' || value === 'gdrive-remote' || value === 'hybrid') {
    return value;
  }
  return 'hybrid';
}

function parseRemoteDriver(value: string | undefined): GDriveRemoteDriver {
  if (value === 'cli' || value === 'api' || value === 'auto') {
    return value;
  }
  return 'auto';
}

export function loadConfig(): PredictorConfig {
  const localDirRaw = process.env.PREDICTOR_LOCAL_DIR || './data/analytics';
  const stateFileRaw = process.env.PREDICTOR_STATE_FILE || './data/sync-state.json';

  return {
    port: Number(process.env.PORT || 3080),
    host: process.env.HOST || '0.0.0.0',
    databaseUrl: process.env.DATABASE_URL?.trim() || null,
    sourceMode: parseSourceMode(process.env.PREDICTOR_SOURCE_MODE),
    localAnalyticsDir: path.isAbsolute(localDirRaw)
      ? localDirRaw
      : path.resolve(PROJECT_ROOT, localDirRaw),
    stateFilePath: path.isAbsolute(stateFileRaw)
      ? stateFileRaw
      : path.resolve(PROJECT_ROOT, stateFileRaw),
    gdriveRootFolderId:
      process.env.GDRIVE_ROOT_FOLDER_ID || '1aQhQ4qE3XsI9NX0iDpI9NbLlZMfUaQ6z',
    gdriveAnalyticsFolderId:
      process.env.GDRIVE_ANALYTICS_FOLDER_ID || '1IUSxGf2bnAHFRPPkG7Xh8Ai7pD1oPFZU',
    gdriveRemoteDriver: parseRemoteDriver(process.env.GDRIVE_REMOTE_DRIVER),
    gdriveAccessToken: process.env.GDRIVE_ACCESS_TOKEN?.trim() || null,
    syncIntervalMinutes: Math.max(0, Number(process.env.PREDICTOR_SYNC_INTERVAL_MINUTES || 0)),
    gdriveRequestDelayMs: Math.max(
      0,
      Number(process.env.PREDICTOR_GDRIVE_REQUEST_DELAY_MS || 900)
    ),
  };
}
