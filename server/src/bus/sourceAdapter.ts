import fs from 'node:fs/promises';
import path from 'node:path';
import { PredictorConfig } from '../config.js';
import {
  CachedDriveFileMeta,
  PersistedSyncState,
  RawReportArtifact,
  SyncRunRecord,
} from '../types.js';
import { GDriveRemoteAdapter } from './gdriveRemoteAdapter.js';
import { LocalFolderAdapter } from './localFolderAdapter.js';

export interface BusSyncOptions {
  trigger: SyncRunRecord['trigger'];
  includeRemote?: boolean;
}

export interface BusSyncResult {
  artifacts: RawReportArtifact[];
  syncRun: SyncRunRecord;
  state: PersistedSyncState;
}

const DEFAULT_STATE: PersistedSyncState = {
  schemaVersion: 1,
  lastSyncAt: null,
  driveFiles: {},
  syncRuns: [],
};

export class HybridPredictionBus {
  readonly localAdapter: LocalFolderAdapter;
  readonly remoteAdapter: GDriveRemoteAdapter;
  private state: PersistedSyncState = { ...DEFAULT_STATE };
  private isSyncing = false;

  constructor(private readonly config: PredictorConfig) {
    this.localAdapter = new LocalFolderAdapter(config.localAnalyticsDir);
    this.remoteAdapter = new GDriveRemoteAdapter(config);
  }

  async init(): Promise<void> {
    await this.localAdapter.ensureDirectory();
    await this.loadState();
  }

  getState(): PersistedSyncState {
    return this.state;
  }

  getIsSyncing(): boolean {
    return this.isSyncing;
  }

  async getBusCapabilities(): Promise<{
    mode: PredictorConfig['sourceMode'];
    localAnalyticsDir: string;
    gdriveRootFolderId: string;
    gdriveAnalyticsFolderId: string;
    remoteDriver: 'cli' | 'api' | 'unavailable';
    cachedDriveFilesCount: number;
    syncIntervalMinutes: number;
  }> {
    const remoteDriver = await this.remoteAdapter.detectAvailableDriver();
    return {
      mode: this.config.sourceMode,
      localAnalyticsDir: this.config.localAnalyticsDir,
      gdriveRootFolderId: this.config.gdriveRootFolderId,
      gdriveAnalyticsFolderId: this.config.gdriveAnalyticsFolderId,
      remoteDriver,
      cachedDriveFilesCount: Object.keys(this.state.driveFiles).length,
      syncIntervalMinutes: this.config.syncIntervalMinutes,
    };
  }

  async sync(options: BusSyncOptions): Promise<BusSyncResult> {
    if (this.isSyncing) {
      const localOnly = await this.scanLocalArtifacts();
      const syntheticRun: SyncRunRecord = {
        id: `sync-${Date.now()}`,
        startedAt: new Date().toISOString(),
        finishedAt: new Date().toISOString(),
        mode: this.config.sourceMode,
        trigger: options.trigger,
        status: 'PARTIAL',
        scannedFiles: localOnly.artifacts.length,
        updatedFiles: 0,
        skippedUnchanged: localOnly.artifacts.length,
        quarantinedFiles: 0,
        message: 'Синхронизация уже выполняется — возвращён текущий локальный срез.',
        errors: [],
      };
      return { artifacts: localOnly.artifacts, syncRun: syntheticRun, state: this.state };
    }

    this.isSyncing = true;
    const startedAt = new Date().toISOString();
    const errors: string[] = [];
    let updatedFiles = 0;
    let skippedUnchanged = 0;
    let scannedRemote = 0;

    try {
      const shouldRunRemote =
        options.includeRemote === true ||
        (options.includeRemote !== false &&
          this.config.sourceMode === 'gdrive-remote');

      if (shouldRunRemote && this.config.sourceMode !== 'local') {
        const remoteRes = await this.remoteAdapter.syncToLocalCache(this.state);
        scannedRemote = remoteRes.scannedFiles;
        updatedFiles = remoteRes.updatedFiles;
        skippedUnchanged = remoteRes.skippedUnchanged;
        errors.push(...remoteRes.errors);
        this.state.driveFiles = remoteRes.updatedDriveFiles;
      } else {
        await this.loadState();
      }

      const localRes = await this.scanLocalArtifacts();
      errors.push(...localRes.errors);

      const finishedAt = new Date().toISOString();
      const status: SyncRunRecord['status'] =
        errors.length === 0
          ? 'SUCCESS'
          : localRes.artifacts.length > 0
            ? 'PARTIAL'
            : 'FAILED';

      const message = shouldRunRemote
        ? `Remote sync: обновлено ${updatedFiles}, без изменений ${skippedUnchanged}; локально доступно ${localRes.artifacts.length} отчётов.`
        : `Локальный скан (${this.config.sourceMode}): прочитано ${localRes.artifacts.length} отчётов.`;

      const syncRun: SyncRunRecord = {
        id: `sync-${Date.now()}`,
        startedAt,
        finishedAt,
        mode: shouldRunRemote ? this.config.sourceMode : 'local',
        trigger: options.trigger,
        status,
        scannedFiles: Math.max(scannedRemote, localRes.artifacts.length),
        updatedFiles,
        skippedUnchanged,
        quarantinedFiles: 0,
        message,
        errors,
      };

      this.state.lastSyncAt = finishedAt;
      this.state.syncRuns = [syncRun, ...this.state.syncRuns].slice(0, 30);
      await this.saveState();

      return {
        artifacts: localRes.artifacts,
        syncRun,
        state: this.state,
      };
    } finally {
      this.isSyncing = false;
    }
  }

  async recordQuarantineCount(runId: string, quarantinedFiles: number): Promise<void> {
    const target = this.state.syncRuns.find((r) => r.id === runId);
    if (target) {
      target.quarantinedFiles = quarantinedFiles;
      await this.saveState();
    }
  }

  watchLocal(onChange: () => void): () => void {
    return this.localAdapter.watch(onChange);
  }

  private async scanLocalArtifacts() {
    const byRelPath = new Map<string, CachedDriveFileMeta>();
    for (const meta of Object.values(this.state.driveFiles)) {
      byRelPath.set(meta.localRelativePath, meta);
    }
    return this.localAdapter.scan(byRelPath);
  }

  private async loadState(): Promise<void> {
    try {
      const raw = await fs.readFile(this.config.stateFilePath, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<PersistedSyncState>;
      this.state = {
        schemaVersion: 1,
        lastSyncAt: parsed.lastSyncAt ?? null,
        driveFiles: parsed.driveFiles ?? {},
        syncRuns: Array.isArray(parsed.syncRuns) ? parsed.syncRuns.slice(0, 30) : [],
      };
    } catch {
      this.state = {
        schemaVersion: 1,
        lastSyncAt: null,
        driveFiles: {},
        syncRuns: [],
      };
    }
  }

  private async saveState(): Promise<void> {
    await fs.mkdir(path.dirname(this.config.stateFilePath), { recursive: true });
    await fs.writeFile(
      this.config.stateFilePath,
      JSON.stringify(this.state, null, 2),
      'utf-8'
    );
  }
}
