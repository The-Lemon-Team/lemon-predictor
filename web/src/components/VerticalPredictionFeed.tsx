import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Layers,
  Minus,
  Radio,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { DailyUpdateRecord, TopicOverview } from '../types';
import { DomainMetricsCard } from './DomainMetricsCard';

export interface VerticalPredictionFeedProps {
  items: DailyUpdateRecord[];
  topicsById: Map<string, TopicOverview>;
  availableDates: string[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  selectedTopicId: string;
  onSelectTopic: (topicId: string) => void;
  onOpenDetail: (item: DailyUpdateRecord) => void;
  isLoading: boolean;
}

interface DayGroup {
  date: string;
  label: string;
  movingItems: DailyUpdateRecord[];
  quietItems: DailyUpdateRecord[];
  allItems: DailyUpdateRecord[];
}

function formatDateRu(isoDate: string): string {
  try {
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
  } catch {
    return isoDate;
  }
}

function getNodeClass(item: DailyUpdateRecord): string {
  if (item.predictionStatus === 'MET') return 'predictor-feed__node--met';
  if (item.direction === 'UP' && item.delta > 0) return 'predictor-feed__node--up';
  if (item.direction === 'DOWN' && item.delta < 0) return 'predictor-feed__node--down';
  return 'predictor-feed__node--flat';
}

function getDeltaPill(item: DailyUpdateRecord) {
  if (item.quietDay) {
    return {
      text: 'Тихий день · 0',
      cls: 'bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400 border-slate-200/80 dark:border-white/10',
      icon: <Minus className="w-3 h-3" />,
    };
  }
  if (item.delta > 0) {
    return {
      text: `+${item.delta}`,
      cls: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
      icon: <ArrowUpRight className="w-3 h-3" />,
    };
  }
  if (item.delta < 0) {
    return {
      text: `${item.delta}`,
      cls: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/30',
      icon: <ArrowDownRight className="w-3 h-3" />,
    };
  }
  return {
    text: '0 · FLAT',
    cls: 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-white/10',
    icon: <Minus className="w-3 h-3" />,
  };
}

function getStatusBadge(status: DailyUpdateRecord['predictionStatus']) {
  if (status === 'MET') {
    return {
      label: 'MET · Исполнено',
      cls: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35',
    };
  }
  if (status === 'PARTIALLY_MET') {
    return {
      label: 'PARTIALLY_MET',
      cls: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/30',
    };
  }
  return {
    label: 'NOT_MET',
    cls: 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-400/25',
  };
}

export const VerticalPredictionFeed: React.FC<VerticalPredictionFeedProps> = ({
  items,
  topicsById,
  availableDates,
  selectedDate,
  onSelectDate,
  selectedTopicId,
  onSelectTopic,
  onOpenDetail,
  isLoading,
}) => {
  const [compact, setCompact] = useState(false);
  const [newestFirst, setNewestFirst] = useState(true);
  const [expandedQuietDays, setExpandedQuietDays] = useState<Record<string, boolean>>({});

  const dayGroups: DayGroup[] = useMemo(() => {
    const map = new Map<string, DailyUpdateRecord[]>();
    for (const item of items) {
      const list = map.get(item.date) || [];
      list.push(item);
      map.set(item.date, list);
    }

    const sortedDates = Array.from(map.keys()).sort((a, b) =>
      newestFirst ? b.localeCompare(a) : a.localeCompare(b)
    );

    return sortedDates.map((date) => {
      const all = map.get(date) || [];
      const movingItems = all.filter((u) => !u.quietDay);
      const quietItems = all.filter((u) => u.quietDay);
      return {
        date,
        label: formatDateRu(date),
        movingItems,
        quietItems,
        allItems: all,
      };
    });
  }, [items, newestFirst]);

  if (isLoading && items.length === 0) {
    return (
      <div className="py-24 flex flex-col items-center justify-center text-slate-400 gap-2">
        <Radio className="w-5 h-5 animate-pulse text-violet-500" />
        <span className="text-xs font-mono">Загрузка вертикальной ленты прогнозов...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Guide & Day Filter Bar (inspired by lemon-boards board-feed-guide + daybar) */}
      <div className="rounded-2xl bg-white/90 dark:bg-[#18222d]/90 backdrop-blur-md border border-slate-200/80 dark:border-white/[0.08] px-3.5 py-2.5 flex items-center justify-between gap-2.5 flex-wrap shadow-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
            <Calendar className="w-3.5 h-3.5 text-violet-500" />
            <span>Даты:</span>
          </span>
          <button
            type="button"
            onClick={() => onSelectDate('')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
              !selectedDate
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent'
                : 'bg-slate-100/80 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200/70 dark:border-white/10 hover:bg-slate-200/70 dark:hover:bg-white/10'
            }`}
          >
            Все дни ({availableDates.length})
          </button>

          {availableDates.slice(0, 5).map((date) => (
            <button
              key={date}
              type="button"
              onClick={() => onSelectDate(selectedDate === date ? '' : date)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-medium border transition-colors cursor-pointer ${
                selectedDate === date
                  ? 'bg-violet-600 text-white border-transparent'
                  : 'bg-slate-100/80 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200/70 dark:border-white/10 hover:bg-slate-200/70 dark:hover:bg-white/10'
              }`}
            >
              {date}
            </button>
          ))}

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => onSelectDate(e.target.value)}
            aria-label="Выбрать дату"
            className="px-2 py-1 rounded-lg text-[11px] font-mono bg-slate-100/80 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 text-slate-700 dark:text-slate-200"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setNewestFirst((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-medium border border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
          >
            {newestFirst ? '↓ Новые сверху' : '↑ Хронологически'}
          </button>
          <button
            type="button"
            onClick={() => setCompact((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-medium border transition-colors cursor-pointer ${
              compact
                ? 'bg-violet-600 text-white border-transparent'
                : 'border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
            }`}
          >
            {compact ? 'Компактно' : 'Подробно'}
          </button>
        </div>
      </div>

      {dayGroups.length === 0 ? (
        <div className="p-12 rounded-2xl border border-dashed border-slate-300/80 dark:border-white/15 bg-white/70 dark:bg-[#18222d]/60 text-center space-y-2">
          <Sparkles className="w-7 h-7 mx-auto text-violet-400" />
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Нет точек прогноза по текущим фильтрам
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Сбросьте фильтр даты или запустите синхронизацию с Google Drive в шапке.
          </p>
        </div>
      ) : (
        <div className="predictor-feed">
          {/* Central Vertical Dashed Spine (lemon-boards signature) */}
          <span className="predictor-feed__spine" aria-hidden="true" />

          {dayGroups.map((group) => {
            const shouldCollapseQuiet =
              !selectedTopicId &&
              group.movingItems.length > 0 &&
              group.quietItems.length > 0 &&
              !expandedQuietDays[group.date];

            const visibleItems = shouldCollapseQuiet ? group.movingItems : group.allItems;

            return (
              <section key={group.date} className="relative">
                {/* Sticky Date Pill on the Dashed Spine */}
                <div className="predictor-feed__day-pill-wrap">
                  <div className="predictor-feed__day-pill">
                    <span className="w-2 h-2 rounded-full bg-violet-500" />
                    <span>{group.label}</span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-violet-500/12 text-violet-700 dark:text-violet-300">
                      {group.date}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {group.allItems.length} свод.
                    </span>
                  </div>
                </div>

                {/* Timeline Nodes & Summary Cards */}
                {visibleItems.map((item, idx) => {
                  const isLeft = idx % 2 === 0;
                  const topicMeta = topicsById.get(item.topicId);
                  const deltaPill = getDeltaPill(item);
                  const statusBadge = getStatusBadge(item.predictionStatus);
                  const criticalCount = item.signals.filter(
                    (s) => s.severity === 'CRITICAL'
                  ).length;

                  return (
                    <div
                      key={item.id}
                      className={`predictor-feed__row ${
                        isLeft ? 'predictor-feed__row--left' : 'predictor-feed__row--right'
                      }`}
                    >
                      {/* Center Node on the Dashed Spine */}
                      <div className="predictor-feed__center">
                        <span
                          className={`predictor-feed__node ${getNodeClass(item)}`}
                          title={`${item.topicTitle}: ${item.progressScore}/100`}
                        />
                        <span className="predictor-feed__node-badge">
                          {item.progressScore}/100
                        </span>
                        <span
                          className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${deltaPill.cls}`}
                        >
                          {deltaPill.icon}
                          {item.delta > 0 ? `+${item.delta}` : item.delta}
                        </span>
                      </div>

                      {/* Summary Card attached to Node */}
                      <article
                        onClick={() => onSelectTopic(item.topicId)}
                        className="predictor-feed__card-slot group rounded-2xl bg-white/95 dark:bg-[#17212b]/95 border border-slate-200/85 dark:border-white/[0.09] hover:border-violet-400/70 dark:hover:border-violet-400/50 p-4 shadow-xs hover:shadow-md transition-all cursor-pointer space-y-2.5"
                      >
                        {/* Card Top Row */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-base leading-none">
                                {topicMeta?.emoji || '🧭'}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectTopic(
                                    selectedTopicId === item.topicId ? '' : item.topicId
                                  );
                                }}
                                className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white hover:text-violet-600 dark:hover:text-violet-300 text-left transition-colors cursor-pointer"
                                title="Показать траекторию только этого топика"
                              >
                                {item.topicTitle}
                              </button>
                            </div>
                            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${statusBadge.cls}`}
                              >
                                {item.predictionStatus === 'MET' && (
                                  <Trophy className="w-2.5 h-2.5" />
                                )}
                                {statusBadge.label}
                              </span>
                              {item.isBaseline && (
                                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
                                  baseline
                                </span>
                              )}
                              {item.needsReview && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                                  <AlertTriangle className="w-2.5 h-2.5" />
                                  needs_review
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <div className="text-lg font-extrabold font-mono leading-none text-slate-900 dark:text-white">
                              {item.progressScore}
                              <span className="text-[11px] font-normal text-slate-400">
                                /100
                              </span>
                            </div>
                            <div className="text-[10px] font-mono text-slate-400 mt-1">
                              conf {Math.round(item.confidenceScore * 100)}%
                            </div>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              item.predictionStatus === 'MET'
                                ? 'bg-gradient-to-r from-amber-500 to-emerald-500'
                                : item.direction === 'DOWN'
                                  ? 'bg-rose-500'
                                  : item.quietDay
                                    ? 'bg-slate-400'
                                    : 'bg-gradient-to-r from-violet-500 to-[#2481cc]'
                            }`}
                            style={{ width: `${item.progressScore}%` }}
                          />
                        </div>

                        {/* Summary Bullets on the Node */}
                        {!compact && item.summaryBullets.length > 0 && (
                          <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {item.summaryBullets.slice(0, 2).map((bullet, bIdx) => (
                              <li key={bIdx} className="flex items-start gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-violet-500/75 mt-1.5 shrink-0" />
                                <span className="line-clamp-2">{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        {compact && item.summaryBullets[0] && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                            {item.summaryBullets[0]}
                          </p>
                        )}

                        {/* Compact Domain Metrics Preview */}
                        {!compact && <DomainMetricsCard metrics={item.domainMetrics} compact />}

                        {/* Footer Signals & Drive Link */}
                        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-white/[0.06] text-[11px] text-slate-500 dark:text-slate-400">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono">
                              Сигналов: <strong className="text-slate-700 dark:text-slate-200">{item.signals.length}</strong>
                            </span>
                            {criticalCount > 0 && (
                              <span className="px-1.5 py-0.2 rounded-md text-[10px] font-mono font-bold bg-rose-500/12 text-rose-700 dark:text-rose-300">
                                {criticalCount} CRIT
                              </span>
                            )}
                            <span className="font-mono">
                              WP: {item.watchpoints.length}
                            </span>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenDetail(item);
                              }}
                              className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white font-medium cursor-pointer"
                            >
                              Отчёт .md
                            </button>
                            {item.sourceDriveFileUrl && (
                              <a
                                href={item.sourceDriveFileUrl}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-0.5 text-[#2481cc] dark:text-sky-400 hover:underline"
                                title="Открыть исходный файл в Google Drive"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Drive</span>
                              </a>
                            )}
                            <span className="text-violet-600 dark:text-violet-300 font-semibold group-hover:underline">
                              Открыть ось →
                            </span>
                          </div>
                        </div>
                      </article>

                      {/* Opposite-Side Timeline Anchor (like lemon-boards clock/meta side) */}
                      <div className="predictor-feed__opposite text-[11px] text-slate-400 dark:text-slate-500 space-y-1 max-w-[260px]">
                        <div className="font-mono font-semibold text-slate-500 dark:text-slate-400">
                          {item.date} · {topicMeta?.scheduleLabelUtc || 'UTC'}
                        </div>
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/75 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.07] text-[10px] font-mono">
                          <FileText className="w-2.5 h-2.5" />
                          <span>
                            {item.sourceMimeType === 'application/vnd.google-apps.document'
                              ? 'Google Doc'
                              : 'Markdown .md'}
                          </span>
                        </div>
                        {item.impactAnalysis && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-snug">
                            {item.impactAnalysis}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Collapsible Quiet Days Stack on the Spine (Anti-Hype Protocol + lemon-boards Stack) */}
                {group.quietItems.length > 0 && !selectedTopicId && group.movingItems.length > 0 && (
                  <div className="predictor-feed__row predictor-feed__row--left">
                    <div className="predictor-feed__center">
                      <span className="predictor-feed__node predictor-feed__node--flat" />
                      <span className="predictor-feed__node-badge">
                        {group.quietItems.length} тих.
                      </span>
                    </div>
                    <div className="predictor-feed__card-slot">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedQuietDays((prev) => ({
                            ...prev,
                            [group.date]: !prev[group.date],
                          }))
                        }
                        className="w-full rounded-2xl px-4 py-2.5 bg-white/80 dark:bg-[#17212b]/80 border border-dashed border-slate-300 dark:border-white/15 hover:border-violet-400/60 flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2 font-medium">
                          <Layers className="w-4 h-4 text-slate-400" />
                          <span>
                            Протокол «тихого дня» (delta = 0): {group.quietItems.length} топик(ов)
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-violet-600 dark:text-violet-300 font-semibold">
                          {expandedQuietDays[group.date] ? (
                            <>
                              Свернуть <ChevronUp className="w-3.5 h-3.5" />
                            </>
                          ) : (
                            <>
                              Развернуть <ChevronDown className="w-3.5 h-3.5" />
                            </>
                          )}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
