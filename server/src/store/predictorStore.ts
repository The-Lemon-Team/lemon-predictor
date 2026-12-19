import { EventEmitter } from 'node:events';
import {
  TOPIC_CATEGORIES,
  TOPICS_CATALOG,
  getOrSynthesizeTopic,
} from '../catalog/topicsCatalog.js';
import { HybridPredictionBus } from '../bus/sourceAdapter.js';
import { DatabaseStatusInfo, PostgresRepository } from '../db/postgresRepository.js';
import { parseReportArtifact } from '../parser/reportParser.js';
import {
  DailyUpdateRecord,
  PredictionStatus,
  QuarantineItem,
  SyncRunRecord,
  TopicCategoryId,
  TopicDefinition,
  TopicOverview,
} from '../types.js';

export interface FeedQuery {
  topicId?: string;
  category?: TopicCategoryId | string;
  status?: PredictionStatus | 'ALL' | string;
  date?: string;
  onlyMoving?: boolean;
  search?: string;
}

export class PredictorStore extends EventEmitter {
  private updatesById = new Map<string, DailyUpdateRecord>();
  private quarantine: QuarantineItem[] = [];
  private discoveredTopics = new Map<string, TopicDefinition>();
  private syncRunsCache: SyncRunRecord[] = [];

  constructor(
    private readonly bus: HybridPredictionBus,
    private readonly db?: PostgresRepository
  ) {
    super();
    for (const topic of TOPICS_CATALOG) {
      this.discoveredTopics.set(topic.topicId, topic);
    }
  }

  async init(): Promise<SyncRunRecord> {
    await this.bus.init();

    if (this.db) {
      await this.db.init();
      await this.db.upsertTopics(TOPICS_CATALOG);
      await this.hydrateFromDatabase();
    }

    const run = await this.reload({ trigger: 'startup', includeRemote: false });
    return run;
  }

  async close(): Promise<void> {
    if (this.db) {
      await this.db.close();
    }
  }

  private async hydrateFromDatabase(): Promise<void> {
    if (!this.db?.isConnected()) return;

    const [topics, updates, runs] = await Promise.all([
      this.db.loadAllTopics(),
      this.db.loadAllDailyUpdates(),
      this.db.loadRecentSyncRuns(30),
    ]);

    for (const topic of topics) {
      this.discoveredTopics.set(topic.topicId, topic);
    }

    this.updatesById.clear();
    const nextQuarantine: QuarantineItem[] = [];
    for (const u of updates) {
      this.updatesById.set(u.id, u);
      if (u.needsReview) {
        nextQuarantine.push({
          id: u.id,
          topicId: u.topicId,
          fileName: u.sourceFileName,
          sourcePath: u.sourcePath,
          sourceDriveFileId: u.sourceDriveFileId,
          sourceDriveFileUrl: u.sourceDriveFileUrl,
          reasons: u.validationWarnings,
          detectedAt: u.parsedAt,
        });
      }
    }
    this.quarantine = nextQuarantine;
    this.syncRunsCache = runs;
  }

  async reload(options: {
    trigger: SyncRunRecord['trigger'];
    includeRemote?: boolean;
  }): Promise<SyncRunRecord> {
    const prevIds = new Set(this.updatesById.keys());
    const result = await this.bus.sync({
      trigger: options.trigger,
      includeRemote: options.includeRemote,
    });

    const parsedUpdates: DailyUpdateRecord[] = [];
    const nextTopics = new Map<string, TopicDefinition>(this.discoveredTopics);
    for (const catalogTopic of TOPICS_CATALOG) {
      if (!nextTopics.has(catalogTopic.topicId)) {
        nextTopics.set(catalogTopic.topicId, catalogTopic);
      }
    }

    for (const artifact of result.artifacts) {
      const parsed = parseReportArtifact(artifact);
      parsedUpdates.push(parsed);

      if (!nextTopics.has(parsed.topicId)) {
        nextTopics.set(parsed.topicId, getOrSynthesizeTopic(parsed.topicId, parsed.topicTitle));
      }
    }

    // Merge into store (preserving historical records already persisted in PostgreSQL)
    const nextUpdates = new Map<string, DailyUpdateRecord>(this.updatesById);
    for (const parsed of parsedUpdates) {
      nextUpdates.set(parsed.id, parsed);
    }

    const nextQuarantine: QuarantineItem[] = [];
    for (const item of nextUpdates.values()) {
      if (item.needsReview) {
        nextQuarantine.push({
          id: item.id,
          topicId: item.topicId,
          fileName: item.sourceFileName,
          sourcePath: item.sourcePath,
          sourceDriveFileId: item.sourceDriveFileId,
          sourceDriveFileUrl: item.sourceDriveFileUrl,
          reasons: item.validationWarnings,
          detectedAt: item.parsedAt,
        });
      }
    }

    if (nextQuarantine.length > 0) {
      await this.bus.recordQuarantineCount(result.syncRun.id, nextQuarantine.length);
      result.syncRun.quarantinedFiles = nextQuarantine.length;
    }

    if (this.db?.isConnected()) {
      await this.db.upsertTopics(Array.from(nextTopics.values()));
      await this.db.upsertDailyUpdates(parsedUpdates);
      await this.db.upsertDriveFiles(result.state.driveFiles);
      await this.db.recordSyncRun(result.syncRun);
      await this.hydrateFromDatabase();
    } else {
      this.updatesById = nextUpdates;
      this.quarantine = nextQuarantine;
      this.discoveredTopics = nextTopics;
      this.syncRunsCache = result.state.syncRuns;
    }

    let addedCount = 0;
    for (const id of this.updatesById.keys()) {
      if (!prevIds.has(id)) addedCount += 1;
    }

    this.emit('sync', {
      syncRun: result.syncRun,
      totalUpdates: this.updatesById.size,
      addedCount,
      quarantinedCount: this.quarantine.length,
    });

    return result.syncRun;
  }

  getAllUpdates(): DailyUpdateRecord[] {
    return Array.from(this.updatesById.values()).sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      const absDeltaDiff = Math.abs(b.delta) - Math.abs(a.delta);
      if (absDeltaDiff !== 0) return absDeltaDiff;
      return b.progressScore - a.progressScore;
    });
  }

  getUpdateById(id: string): DailyUpdateRecord | null {
    return this.updatesById.get(id) || null;
  }

  getAvailableDates(): string[] {
    const dates = new Set<string>();
    for (const u of this.updatesById.values()) {
      dates.add(u.date);
    }
    return Array.from(dates).sort((a, b) => b.localeCompare(a));
  }

  getTopicsOverview(): TopicOverview[] {
    const allUpdates = this.getAllUpdates();
    const byTopic = new Map<string, DailyUpdateRecord[]>();

    for (const update of allUpdates) {
      const list = byTopic.get(update.topicId) || [];
      list.push(update);
      byTopic.set(update.topicId, list);
    }

    return Array.from(this.discoveredTopics.values()).map((topic) => {
      const topicUpdates = (byTopic.get(topic.topicId) || []).sort((a, b) =>
        a.date.localeCompare(b.date)
      );
      const latest = topicUpdates.length > 0 ? topicUpdates[topicUpdates.length - 1] : null;
      return {
        ...topic,
        latestUpdate: latest,
        updatesCount: topicUpdates.length,
        sparkline: topicUpdates.slice(-30).map((u) => ({
          date: u.date,
          score: u.progressScore,
          delta: u.delta,
          direction: u.direction,
          quietDay: u.quietDay,
          status: u.predictionStatus,
        })),
        hasData: topicUpdates.length > 0,
        needsReviewCount: topicUpdates.filter((u) => u.needsReview).length,
      };
    });
  }

  getTopicDetail(topicId: string) {
    const overview = this.getTopicsOverview().find((t) => t.topicId === topicId);
    if (!overview) return null;
    const updates = this.getAllUpdates()
      .filter((u) => u.topicId === topicId)
      .sort((a, b) => b.date.localeCompare(a.date));

    return {
      topic: overview,
      updates,
      trajectory: [...updates].reverse().map((u) => ({
        date: u.date,
        score: u.progressScore,
        delta: u.delta,
        direction: u.direction,
        quietDay: u.quietDay,
        status: u.predictionStatus,
        criticalSignalsCount: u.signals.filter((s) => s.severity === 'CRITICAL').length,
      })),
    };
  }

  queryFeed(query: FeedQuery): DailyUpdateRecord[] {
    const searchLower = (query.search || '').trim().toLowerCase();

    return this.getAllUpdates().filter((item) => {
      if (query.topicId && item.topicId !== query.topicId) return false;

      if (query.category && query.category !== 'all') {
        const topic = this.discoveredTopics.get(item.topicId);
        if (!topic || topic.category !== query.category) return false;
      }

      if (query.status && query.status !== 'ALL') {
        if (item.predictionStatus !== query.status) return false;
      }

      if (query.date && item.date !== query.date) return false;

      if (query.onlyMoving && (item.quietDay || item.delta === 0)) {
        return false;
      }

      if (searchLower) {
        const haystack = [
          item.topicId,
          item.topicTitle,
          item.impactAnalysis,
          ...item.summaryBullets,
          ...item.signals.map((s) => `${s.title} ${s.summary || ''}`),
          ...item.watchpoints.map((w) => w.event),
        ]
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(searchLower)) return false;
      }

      return true;
    });
  }

  getDailyBriefing(requestedDate?: string) {
    const dates = this.getAvailableDates();
    const date = requestedDate && dates.includes(requestedDate) ? requestedDate : dates[0] || null;
    const items = date ? this.getAllUpdates().filter((u) => u.date === date) : [];

    const moving = items
      .filter(
        (u) => !u.quietDay && (u.delta !== 0 || u.signals.some((s) => s.severity === 'CRITICAL'))
      )
      .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta) || b.progressScore - a.progressScore);

    const movingIds = new Set(moving.map((m) => m.id));
    const quiet = items.filter((u) => !movingIds.has(u.id));

    return {
      date,
      availableDates: dates,
      totalCount: items.length,
      moving,
      quiet,
    };
  }

  async getDatabaseTelemetry(): Promise<
    DatabaseStatusInfo & {
      counts: {
        topics: number;
        dailyUpdates: number;
        signals: number;
        watchpoints: number;
        syncRuns: number;
      } | null;
    }
  > {
    if (!this.db) {
      return {
        engine: 'memory-fallback',
        connected: false,
        host: null,
        port: null,
        database: null,
        counts: null,
      };
    }

    const counts = this.db.isConnected() ? await this.db.getRowCounts() : null;
    return {
      ...this.db.getStatus(),
      counts,
    };
  }

  async getOverviewPayload() {
    const topics = this.getTopicsOverview();
    const dates = this.getAvailableDates();
    const [bus, database] = await Promise.all([
      this.bus.getBusCapabilities(),
      this.getDatabaseTelemetry(),
    ]);
    const state = this.bus.getState();
    const runs = this.syncRunsCache.length > 0 ? this.syncRunsCache : state.syncRuns;

    const activeTopicsCount = topics.filter((t) => t.hasData).length;
    const metCount = topics.filter((t) => t.latestUpdate?.predictionStatus === 'MET').length;
    const movingLatestCount = topics.filter(
      (t) => t.latestUpdate && !t.latestUpdate.quietDay && t.latestUpdate.delta !== 0
    ).length;

    return {
      categories: Object.values(TOPIC_CATEGORIES),
      topics,
      availableDates: dates,
      stats: {
        totalTopics: topics.length,
        activeTopics: activeTopicsCount,
        awaitingTopics: topics.length - activeTopicsCount,
        totalUpdates: this.updatesById.size,
        metCount,
        movingLatestCount,
        quarantineCount: this.quarantine.length,
      },
      bus,
      database,
      lastSyncAt: runs[0]?.finishedAt || state.lastSyncAt,
      lastSyncRun: runs[0] || null,
      isSyncing: this.bus.getIsSyncing(),
    };
  }

  async getSyncStatusPayload() {
    const [bus, database] = await Promise.all([
      this.bus.getBusCapabilities(),
      this.getDatabaseTelemetry(),
    ]);
    const state = this.bus.getState();
    const runs = this.syncRunsCache.length > 0 ? this.syncRunsCache : state.syncRuns;
    return {
      bus,
      database,
      isSyncing: this.bus.getIsSyncing(),
      lastSyncAt: runs[0]?.finishedAt || state.lastSyncAt,
      syncRuns: runs,
      quarantine: this.quarantine,
      cachedFiles: Object.values(state.driveFiles),
    };
  }
}
