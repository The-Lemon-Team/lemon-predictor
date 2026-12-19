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

export interface TopicDefinition {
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
  id: string; // `${topicId}::${date}`
  topicId: string;
  topicTitle: string;
  date: string; // YYYY-MM-DD
  predictionStatus: PredictionStatus;
  subPredictionsStatus: SubPredictionDef[];
  progressScore: number; // 0..100
  previousProgressScore: number | null;
  delta: number;
  direction: ProgressDirection;
  confidenceScore: number; // normalized 0..1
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

export interface TopicOverview extends TopicDefinition {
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

export interface CachedDriveFileMeta {
  fileId: string;
  topicId: string;
  name: string;
  mimeType: string;
  modifiedTime: string;
  localRelativePath: string;
  driveWebUrl: string;
  syncedAt: string;
}

export interface PersistedSyncState {
  schemaVersion: number;
  lastSyncAt: string | null;
  driveFiles: Record<string, CachedDriveFileMeta>;
  syncRuns: SyncRunRecord[];
}

export interface RawReportArtifact {
  topicId: string;
  fileName: string;
  content: string;
  sourcePath: string;
  sourceOrigin: 'local' | 'gdrive-cache';
  sourceMimeType: string;
  sourceDriveFileId?: string;
  sourceDriveFileUrl?: string;
  sourceModifiedTime?: string;
}
