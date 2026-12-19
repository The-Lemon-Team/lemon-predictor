import { getOrSynthesizeTopic } from '../catalog/topicsCatalog.js';
import {
  DailyUpdateRecord,
  PredictionSignal,
  PredictionStatus,
  PredictionWatchpoint,
  ProgressDirection,
  RawReportArtifact,
  SignalImpact,
  SignalSeverity,
  SignalSourceLink,
  SignalTier,
  SubPredictionDef,
} from '../types.js';

const CORE_PAYLOAD_KEYS = new Set([
  'schema_version',
  'date',
  'window_hours',
  'topic_id',
  'topic_name',
  'prediction_status',
  'primary_prediction_status',
  'sub_predictions_status',
  'sub_predictions',
  'progress_score',
  'previous_progress_score',
  'baseline_calibrated_score',
  'delta',
  'direction',
  'confidence',
  'quiet_day',
  'is_baseline',
  'is_baseline_run',
  'baseline_initialized',
  'baseline_run',
  'summary_bullets',
  'impact_analysis',
  'signals',
  'signals_24h',
  'critical_signals',
  'watchpoints',
  'domain_metrics',
  'excluded_noise',
  'gdrive_write_status',
  'gdrive_target_path',
]);

function stripMarkdownEscapes(text: string): string {
  return text
    .replace(/\\([_*[\]()~`>#+\-=|{}.!$])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeStatus(value: unknown): PredictionStatus {
  const raw = String(value || '')
    .toUpperCase()
    .replace(/\\_/g, '_')
    .trim();
  if (raw === 'MET') return 'MET';
  if (raw === 'PARTIALLY_MET' || raw === 'PARTIAL') return 'PARTIALLY_MET';
  return 'NOT_MET';
}

function normalizeDirection(value: unknown, delta: number): ProgressDirection {
  const raw = String(value || '')
    .toUpperCase()
    .trim();
  if (raw === 'UP' || raw === 'POSITIVE') return 'UP';
  if (raw === 'DOWN' || raw === 'NEGATIVE') return 'DOWN';
  if (raw === 'FLAT' || raw === 'NEUTRAL') return 'FLAT';
  if (delta > 0) return 'UP';
  if (delta < 0) return 'DOWN';
  return 'FLAT';
}

function normalizeDelta(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.round(value);
  }
  if (typeof value === 'string') {
    const cleaned = value.replace(/\\\+/g, '+').replace(/[^\d+-]/g, '');
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed)) return Math.round(parsed);
  }
  return 0;
}

function normalizeConfidence(value: unknown): { score: number; raw: string | number | null } {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const score = value > 1 ? Math.min(1, value / 100) : Math.max(0, value);
    return { score: Number(score.toFixed(2)), raw: value };
  }
  if (typeof value === 'string') {
    const upper = value.trim().toUpperCase();
    if (upper === 'LOW') return { score: 0.35, raw: value };
    if (upper === 'MEDIUM' || upper === 'MODERATE') return { score: 0.65, raw: value };
    if (upper === 'HIGH') return { score: 0.9, raw: value };
    const asNum = Number(value.replace('%', '').trim());
    if (Number.isFinite(asNum)) {
      const score = asNum > 1 ? Math.min(1, asNum / 100) : Math.max(0, asNum);
      return { score: Number(score.toFixed(2)), raw: value };
    }
    return { score: 0.6, raw: value };
  }
  return { score: 0.65, raw: null };
}

function normalizeTier(value: unknown): SignalTier {
  const upper = String(value || '').toUpperCase();
  if (upper.includes('2') || upper.includes('SECONDARY')) return 'TIER_2';
  return 'TIER_1';
}

function normalizeSeverity(value: unknown): SignalSeverity {
  const upper = String(value || '').toUpperCase();
  if (upper.includes('CRIT') || upper.includes('HIGH')) return 'CRITICAL';
  if (upper.includes('LOW') || upper.includes('MINOR')) return 'LOW';
  return 'MODERATE';
}

function normalizeImpact(value: unknown): SignalImpact {
  const upper = String(value || '').toUpperCase();
  if (upper === 'UP' || upper === 'POSITIVE' || upper === 'PRO' || upper === 'BULLISH') {
    return 'POSITIVE';
  }
  if (upper === 'DOWN' || upper === 'NEGATIVE' || upper === 'ANTI' || upper === 'BEARISH') {
    return 'NEGATIVE';
  }
  return 'NEUTRAL';
}

function extractSources(item: Record<string, unknown>): SignalSourceLink[] {
  const links: SignalSourceLink[] = [];

  const pushUrl = (urlVal: unknown, labelVal?: unknown) => {
    const url = String(urlVal || '').trim();
    if (!url || !/^https?:\/\//i.test(url)) return;
    let label = String(labelVal || '').trim();
    if (!label) {
      try {
        label = new URL(url).hostname.replace(/^www\./, '');
      } catch {
        label = 'Источник';
      }
    }
    if (!links.some((l) => l.url === url)) {
      links.push({ label, url });
    }
  };

  if (Array.isArray(item.sources)) {
    for (const s of item.sources) {
      if (typeof s === 'string') {
        pushUrl(s);
      } else if (s && typeof s === 'object') {
        const obj = s as Record<string, unknown>;
        pushUrl(obj.url || obj.href || obj.link, obj.label || obj.title || obj.name);
      }
    }
  }

  if (Array.isArray(item.urls)) {
    for (const u of item.urls) pushUrl(u);
  }

  if (typeof item.source_url === 'string') pushUrl(item.source_url, item.source_name);
  if (typeof item.url === 'string') pushUrl(item.url, item.source);

  return links;
}

function normalizeSignals(payload: Record<string, unknown>): PredictionSignal[] {
  const rawList =
    (Array.isArray(payload.signals) && payload.signals) ||
    (Array.isArray(payload.signals_24h) && payload.signals_24h) ||
    (Array.isArray(payload.critical_signals) && payload.critical_signals) ||
    [];

  return rawList.map((rawItem, idx) => {
    if (typeof rawItem === 'string') {
      return {
        id: `sig-${idx + 1}`,
        title: stripMarkdownEscapes(rawItem),
        tier: 'TIER_1',
        severity: 'MODERATE',
        impact: 'NEUTRAL',
        unverifiedClaim: false,
        sources: [],
      };
    }

    const obj = (rawItem && typeof rawItem === 'object'
      ? rawItem
      : {}) as Record<string, unknown>;

    const verificationStatus = String(obj.verification_status || '').toUpperCase();
    const unverifiedClaim =
      obj.unverified_claim === true ||
      verificationStatus.includes('UNCONFIRMED') ||
      verificationStatus.includes('UNVERIFIED');

    const title = stripMarkdownEscapes(
      String(obj.title || obj.headline || obj.event || obj.summary || `Сигнал #${idx + 1}`)
    );

    const summaryRaw = obj.summary || obj.description || obj.impact_note || obj.details;
    const summary =
      summaryRaw && String(summaryRaw) !== String(obj.title || '')
        ? stripMarkdownEscapes(String(summaryRaw))
        : undefined;

    return {
      id: String(obj.id || `sig-${idx + 1}`),
      title,
      summary,
      tier: normalizeTier(obj.tier || obj.source_tier),
      severity: normalizeSeverity(obj.severity),
      impact: normalizeImpact(obj.impact || obj.impact_direction || obj.direction),
      unverifiedClaim,
      domain: obj.domain ? String(obj.domain) : obj.category ? String(obj.category) : undefined,
      entity: obj.entity ? String(obj.entity) : undefined,
      date: obj.date ? String(obj.date) : undefined,
      sources: extractSources(obj),
    };
  });
}

function normalizeWatchpoints(payload: Record<string, unknown>): PredictionWatchpoint[] {
  const rawList = Array.isArray(payload.watchpoints) ? payload.watchpoints : [];
  return rawList
    .map((item, idx): PredictionWatchpoint | null => {
      if (typeof item === 'string') {
        const clean = stripMarkdownEscapes(item);
        if (!clean) return null;
        const dateMatch = clean.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
        return {
          id: `wp-${idx + 1}`,
          event: clean,
          targetDate: dateMatch ? dateMatch[1] : undefined,
          status: 'UPCOMING',
        };
      }

      if (item && typeof item === 'object') {
        const obj = item as Record<string, unknown>;
        const event = stripMarkdownEscapes(
          String(obj.event || obj.title || obj.description || '')
        );
        if (!event) return null;
        const rawStatus = String(obj.status || 'UPCOMING').toUpperCase();
        const status: PredictionWatchpoint['status'] =
          rawStatus === 'RESOLVED' || rawStatus === 'PASSED' ? rawStatus : 'UPCOMING';
        return {
          id: String(obj.id || `wp-${idx + 1}`),
          event,
          targetDate: obj.target_date ? String(obj.target_date) : undefined,
          category: obj.category ? String(obj.category) : undefined,
          status,
        };
      }
      return null;
    })
    .filter((wp): wp is PredictionWatchpoint => wp !== null);
}

function extractJsonPayload(markdown: string): {
  payload: Record<string, unknown> | null;
  error: string | null;
} {
  // Prefer fenced JSON block after Machine-Readable Payload header
  const mrIndex = markdown.search(/##\s+Machine-Readable\s+Payload/i);
  const searchArea = mrIndex >= 0 ? markdown.slice(mrIndex) : markdown;

  const fencedMatches = [...searchArea.matchAll(/```(?:json)?\s*\r?\n([\s\S]*?)\r?\n```/gi)];
  const candidates =
    fencedMatches.length > 0
      ? fencedMatches.map((m) => m[1].trim()).reverse()
      : [...markdown.matchAll(/```(?:json)?\s*\r?\n([\s\S]*?)\r?\n```/gi)]
          .map((m) => m[1].trim())
          .reverse();

  for (const candidate of candidates) {
    if (!candidate.startsWith('{')) continue;
    try {
      const parsed = JSON.parse(candidate);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return { payload: parsed as Record<string, unknown>, error: null };
      }
    } catch {
      // Try unescaping Google Docs markdown escapes inside JSON if any
      try {
        const cleaned = candidate.replace(/\\([_*[\]])/g, '$1');
        const parsed = JSON.parse(cleaned);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return { payload: parsed as Record<string, unknown>, error: null };
        }
      } catch (innerErr) {
        return { payload: null, error: `Ошибка JSON-парсинга payload: ${String(innerErr)}` };
      }
    }
  }

  return { payload: null, error: 'Не найден валидный JSON-блок Machine-Readable Payload' };
}

function extractLooseFrontmatter(markdown: string): Record<string, string> {
  const result: Record<string, string> = {};
  const head = markdown.slice(0, 1400).replace(/\\_/g, '_');

  const keyRegex =
    /\b(date|topic_id|prediction_status|progress_score|delta|direction|confidence|quiet_day)\s*:\s*("([^"]+)"|'([^']+)'|([^\s,\n]+))/gi;

  for (const match of head.matchAll(keyRegex)) {
    const key = match[1].toLowerCase();
    const val = (match[3] || match[4] || match[5] || '').trim();
    if (val && !(key in result)) {
      result[key] = val;
    }
  }
  return result;
}

function extractMarkdownSection(markdown: string, headingPatterns: RegExp[]): string {
  const lines = markdown.split(/\r?\n/);
  let capture = false;
  let capturedLevel = 2;
  const collected: string[] = [];

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const title = stripMarkdownEscapes(headingMatch[2]);
      if (capture && level <= capturedLevel) {
        break;
      }
      if (!capture && headingPatterns.some((re) => re.test(title))) {
        capture = true;
        capturedLevel = level;
        continue;
      }
    }
    if (capture) {
      collected.push(line);
    }
  }

  return collected.join('\n').trim();
}

function extractBulletsFromMarkdown(markdown: string): string[] {
  const section = extractMarkdownSection(markdown, [
    /главное за 24 часа/i,
    /краткая сводка/i,
    /ключевые (факты|события|сигналы)/i,
    /executive summary/i,
    /сводка дня/i,
  ]);

  if (!section) return [];

  const bullets: string[] = [];
  for (const line of section.split(/\r?\n/)) {
    const m = line.match(/^\s*(?:[-*•]|\d+\.)\s+(.+)$/);
    if (!m) continue;
    const cleaned = stripMarkdownEscapes(
      m[1]
        .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '$1')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
    );
    if (cleaned.length >= 12) {
      bullets.push(cleaned.length > 260 ? `${cleaned.slice(0, 257)}...` : cleaned);
    }
    if (bullets.length >= 4) break;
  }

  return bullets;
}

function extractImpactFromMarkdown(markdown: string): string {
  const section = extractMarkdownSection(markdown, [
    /почему это (сдвигает|тормозит|влияет)/i,
    /влияние на прогноз/i,
    /обоснование (оценки|дельты|индекса)/i,
    /аналитический вывод/i,
    /impact analysis/i,
  ]);

  if (!section) return '';

  const text = stripMarkdownEscapes(
    section
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/^[-*•]\s+/gm, '')
  );

  return text.length > 420 ? `${text.slice(0, 417)}...` : text;
}

function extractDomainMetrics(payload: Record<string, unknown>): Record<string, unknown> {
  const metrics: Record<string, unknown> = {};

  if (
    payload.domain_metrics &&
    typeof payload.domain_metrics === 'object' &&
    !Array.isArray(payload.domain_metrics)
  ) {
    Object.assign(metrics, payload.domain_metrics as Record<string, unknown>);
  }

  for (const [key, value] of Object.entries(payload)) {
    if (CORE_PAYLOAD_KEYS.has(key)) continue;
    if (value === undefined || value === null) continue;
    metrics[key] = value;
  }

  return metrics;
}

function normalizeSubPredictions(
  payload: Record<string, unknown>,
  fallbackSubs: SubPredictionDef[]
): SubPredictionDef[] {
  const raw =
    (Array.isArray(payload.sub_predictions_status) && payload.sub_predictions_status) ||
    (Array.isArray(payload.sub_predictions) && payload.sub_predictions) ||
    null;

  if (!raw || raw.length === 0) {
    return fallbackSubs;
  }

  return raw.map((item, idx) => {
    if (typeof item === 'string') {
      return {
        id: `sub-${idx + 1}`,
        title: stripMarkdownEscapes(item),
        status: 'PARTIALLY_MET',
      };
    }
    const obj = (item && typeof item === 'object'
      ? item
      : {}) as Record<string, unknown>;
    return {
      id: String(obj.id || `sub-${idx + 1}`),
      title: stripMarkdownEscapes(String(obj.title || obj.name || `Под-прогноз #${idx + 1}`)),
      status: normalizeStatus(obj.status),
      note: obj.note ? stripMarkdownEscapes(String(obj.note)) : undefined,
    };
  });
}

function inferDateFromFileName(fileName: string): string | null {
  const m = fileName.match(/^(\d{4}-\d{2}-\d{2})_/);
  return m ? m[1] : null;
}

export function parseReportArtifact(artifact: RawReportArtifact): DailyUpdateRecord {
  const warnings: string[] = [];
  const { payload, error: jsonError } = extractJsonPayload(artifact.content);
  const fm = extractLooseFrontmatter(artifact.content);

  let needsReview = false;
  if (!payload) {
    needsReview = true;
    warnings.push(jsonError || 'Отсутствует JSON Machine-Readable Payload (режим карантина).');
  }

  const data: Record<string, unknown> = payload || {};

  const topicId = String(data.topic_id || fm.topic_id || artifact.topicId || 'unknown_topic').trim();
  const topicMeta = getOrSynthesizeTopic(
    topicId,
    typeof data.topic_name === 'string' ? data.topic_name : undefined
  );

  const date =
    (typeof data.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.date.trim())
      ? data.date.trim()
      : null) ||
    (fm.date && /^\d{4}-\d{2}-\d{2}$/.test(fm.date) ? fm.date : null) ||
    inferDateFromFileName(artifact.fileName) ||
    new Date().toISOString().slice(0, 10);

  if (!data.date && !fm.date && !inferDateFromFileName(artifact.fileName)) {
    needsReview = true;
    warnings.push('Не удалось определить дату отчёта — использована текущая дата.');
  }

  const rawScore = data.progress_score ?? (fm.progress_score ? Number(fm.progress_score) : null);
  let progressScore = 0;
  if (typeof rawScore === 'number' && Number.isFinite(rawScore)) {
    progressScore = Math.max(0, Math.min(100, Math.round(rawScore)));
  } else if (typeof rawScore === 'string' && Number.isFinite(Number(rawScore))) {
    progressScore = Math.max(0, Math.min(100, Math.round(Number(rawScore))));
  } else {
    needsReview = true;
    warnings.push('Отсутствует или некорректен progress_score.');
  }

  const previousProgressScore =
    typeof data.previous_progress_score === 'number' &&
    Number.isFinite(data.previous_progress_score)
      ? Math.round(data.previous_progress_score)
      : typeof data.baseline_calibrated_score === 'number' &&
          Number.isFinite(data.baseline_calibrated_score)
        ? Math.round(data.baseline_calibrated_score)
        : null;

  const delta = normalizeDelta(data.delta ?? fm.delta ?? 0);
  const direction = normalizeDirection(data.direction ?? fm.direction, delta);
  const predictionStatus = normalizeStatus(
    data.prediction_status ?? data.primary_prediction_status ?? fm.prediction_status
  );
  const confidence = normalizeConfidence(data.confidence ?? fm.confidence);

  const signals = normalizeSignals(data);
  const watchpoints = normalizeWatchpoints(data);

  const isBaseline = Boolean(
    data.is_baseline ||
      data.is_baseline_run ||
      data.baseline_initialized ||
      data.baseline_run ||
      previousProgressScore === null
  );

  const quietDay =
    typeof data.quiet_day === 'boolean'
      ? data.quiet_day
      : fm.quiet_day === 'true'
        ? true
        : fm.quiet_day === 'false'
          ? false
          : delta === 0 &&
            direction === 'FLAT' &&
            !signals.some((s) => s.severity === 'CRITICAL');

  const payloadBullets = Array.isArray(data.summary_bullets)
    ? data.summary_bullets
        .map((b) => stripMarkdownEscapes(String(b)))
        .filter((b) => b.length > 0)
    : [];

  const mdBullets = payloadBullets.length > 0 ? payloadBullets : extractBulletsFromMarkdown(artifact.content);
  const summaryBullets =
    mdBullets.length > 0
      ? mdBullets
      : signals.slice(0, 3).map((s) => s.title);

  const impactAnalysis =
    (typeof data.impact_analysis === 'string' && stripMarkdownEscapes(data.impact_analysis)) ||
    extractImpactFromMarkdown(artifact.content) ||
    (quietDay
      ? 'За последние 24 часа значимых верифицированных сдвигов не зафиксировано (протокол тихого дня).'
      : `Индекс прогресса ${progressScore}/100 (${delta >= 0 ? `+${delta}` : delta}, ${direction}).`);

  const domainMetrics = extractDomainMetrics(data);
  const subPredictionsStatus = normalizeSubPredictions(data, topicMeta.subPredictions);

  return {
    id: `${topicId}::${date}`,
    topicId,
    topicTitle: topicMeta.title,
    date,
    predictionStatus,
    subPredictionsStatus,
    progressScore,
    previousProgressScore,
    delta,
    direction,
    confidenceScore: confidence.score,
    confidenceRaw: confidence.raw,
    quietDay,
    isBaseline,
    summaryBullets,
    impactAnalysis,
    signals,
    watchpoints,
    domainMetrics,
    markdownBody: artifact.content,
    sourceFileName: artifact.fileName,
    sourcePath: artifact.sourcePath,
    sourceOrigin: artifact.sourceOrigin,
    sourceMimeType: artifact.sourceMimeType,
    sourceDriveFileId: artifact.sourceDriveFileId,
    sourceDriveFileUrl: artifact.sourceDriveFileUrl,
    sourceModifiedTime: artifact.sourceModifiedTime,
    needsReview,
    validationWarnings: warnings,
    parsedAt: new Date().toISOString(),
  };
}
