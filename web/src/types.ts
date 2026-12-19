export type PredictionStatus = 'NOT_MET' | 'PARTIALLY_MET' | 'MET';
export type ProgressDirection = 'UP' | 'FLAT' | 'DOWN';
export type SignalTier = 'TIER_1' | 'TIER_2';
export type SignalSeverity = 'CRITICAL' | 'MODERATE' | 'LOW';
export type SignalImpact = 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
export type TopicCategoryId =
  | 'ai-agents'
  | 'dev-infra'
  | 'hardware-compute'
  | 'hard-rnd'
  | 'policy-geo';

export interface TopicCategoryMeta {
  id: TopicCategoryId;
  label: string;
  emoji: string;
  colorClass: string;
}

export interface SubPredictionDef {
  id: string;
  title: string;
  status: PredictionStatus;
  note?: string;
}

export interface SignalSourceLink {
  label: string;
  url: string;
}

export interface PredictionSignal {
  id: string;
  title: string;
  summary?: string;
  tier: SignalTier;
  severity: SignalSeverity;
  impact: SignalImpact;
  unverifiedClaim: boolean;
  domain?: string;
  entity?: string;
  date?: string;
  sources: SignalSourceLink[];
}

export interface PredictionWatchpoint {
  id: string;
  event: string;
  targetDate?: string;
  category?: string;
  status: 'UPCOMING' | 'PASSED' | 'RESOLVED';
}

export interface DailyUpdateRecord {
  id: string;
  topicId: string;
  topicTitle: string;
  date: string;
  predictionStatus: PredictionStatus;
  subPredictionsStatus: SubPredictionDef[];
  progressScore: number;
  previousProgressScore: number | null;
  delta: number;
  direction: ProgressDirection;
  confidenceScore: number;
  confidenceRaw: string | number | null;
  quietDay: boolean;
  isBaseline: boolean;
  summaryBullets: string[];
  impactAnalysis: string;
  signals: PredictionSignal[];
  watchpoints: PredictionWatchpoint[];
  domainMetrics: Record<string, unknown>;
  markdownBody: string;
  sourceFileName: string;
  sourcePath: string;
  sourceOrigin: 'local' | 'gdrive-cache';
  sourceMimeType: string;
  sourceDriveFileId?: string;
  sourceDriveFileUrl?: string;
  sourceModifiedTime?: string;
  needsReview: boolean;
  validationWarnings: string[];
  parsedAt: string;
}

export interface TopicOverview {
  topicId: string;
  title: string;
  shortTitle: string;
  category: TopicCategoryId;
  emoji: string;
  description: string;
  primaryPrediction: string;
  resolutionCriteria: {
    met: string;
    notMet: string;
  };
  horizon: string;
  cronUtc: string;
  scheduleLabelUtc: string;
  drivePromptUrl: string;
  driveFolderId?: string;
  domainHint: string;
  subPredictions: SubPredictionDef[];
  active: boolean;
  latestUpdate: DailyUpdateRecord | null;
  updatesCount: number;
  sparkline: Array<{
    date: string;
    score: number;
    delta: number;
    direction: ProgressDirection;
    quietDay: boolean;
    status: PredictionStatus;
  }>;
  hasData: boolean;
  needsReviewCount: number;
}

export interface BusCapabilities {
  mode: 'hybrid' | 'local' | 'gdrive-remote';
  localAnalyticsDir: string;
  gdriveRootFolderId: string;
  gdriveAnalyticsFolderId: string;
  remoteDriver: 'cli' | 'api' | 'unavailable';
  cachedDriveFilesCount: number;
  syncIntervalMinutes: number;
}

export interface DatabaseTelemetry {
  engine: 'postgresql' | 'memory-fallback';
  connected: boolean;
  host: string | null;
  port: number | null;
  database: string | null;
  error?: string;
  counts: {
    topics: number;
    dailyUpdates: number;
    signals: number;
    watchpoints: number;
    syncRuns: number;
  } | null;
}

export interface SyncRunRecord {
  id: string;
  startedAt: string;
  finishedAt: string;
  mode: 'local' | 'gdrive-remote' | 'hybrid';
  trigger: 'startup' | 'manual' | 'interval' | 'fs-watch';
  status: 'SUCCESS' | 'PARTIAL' | 'FAILED';
  scannedFiles: number;
  updatedFiles: number;
  skippedUnchanged: number;
  quarantinedFiles: number;
  message: string;
  errors: string[];
}

export interface QuarantineItem {
  id: string;
  topicId: string;
  fileName: string;
  sourcePath: string;
  sourceDriveFileId?: string;
  sourceDriveFileUrl?: string;
  reasons: string[];
  detectedAt: string;
}

export interface OverviewResponse {
  categories: TopicCategoryMeta[];
  topics: TopicOverview[];
  availableDates: string[];
  stats: {
    totalTopics: number;
    activeTopics: number;
    awaitingTopics: number;
    totalUpdates: number;
    metCount: number;
    movingLatestCount: number;
    quarantineCount: number;
  };
  bus: BusCapabilities;
  database?: DatabaseTelemetry;
  lastSyncAt: string | null;
  lastSyncRun: SyncRunRecord | null;
  isSyncing: boolean;
}

export interface FeedResponse {
  items: DailyUpdateRecord[];
  total: number;
  availableDates: string[];
}

export interface BriefingResponse {
  date: string | null;
  availableDates: string[];
  totalCount: number;
  moving: DailyUpdateRecord[];
  quiet: DailyUpdateRecord[];
}

export interface SyncStatusResponse {
  bus: BusCapabilities;
  database?: DatabaseTelemetry;
  isSyncing: boolean;
  lastSyncAt: string | null;
  syncRuns: SyncRunRecord[];
  quarantine: QuarantineItem[];
  cachedFiles: Array<{
    fileId: string;
    topicId: string;
    name: string;
    mimeType: string;
    modifiedTime: string;
    localRelativePath: string;
    driveWebUrl: string;
    syncedAt: string;
  }>;
}
