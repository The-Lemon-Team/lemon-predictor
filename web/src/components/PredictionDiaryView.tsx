import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  GitCommitVertical,
  Minus,
  Radio,
  ShieldAlert,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { DailyUpdateRecord, TopicOverview } from '../types';
import { DomainMetricsCard } from './DomainMetricsCard';

export interface PredictionDiaryViewProps {
  items: DailyUpdateRecord[];
  topicsById: Map<string, TopicOverview>;
  activeTopic: TopicOverview | null;
  availableDates: string[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onSelectTopic: (topicId: string) => void;
  onOpenDetail: (item: DailyUpdateRecord) => void;
  onSwitchToVertical?: () => void;
  isLoading: boolean;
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

function dotColorStyle(item: DailyUpdateRecord): string {
  if (item.predictionStatus === 'MET') return '!border-amber-500 !bg-amber-100 dark:!bg-amber-900';
  if (item.direction === 'UP' && item.delta > 0) return '!border-emerald-500';
  if (item.direction === 'DOWN' && item.delta < 0) return '!border-rose-500';
  return '!border-slate-400';
}

export const PredictionDiaryView: React.FC<PredictionDiaryViewProps> = ({
  items,
  topicsById,
  activeTopic,
  availableDates,
  selectedDate,
  onSelectDate,
  onSelectTopic,
  onOpenDetail,
  onSwitchToVertical,
  isLoading,
}) => {
  const [newestFirst, setNewestFirst] = useState(true);
  const [showQuiet, setShowQuiet] = useState(true);
  const [expandedSignals, setExpandedSignals] = useState<Record<string, boolean>>({});

  const dayGroups = useMemo(() => {
    const map = new Map<string, DailyUpdateRecord[]>();
    for (const item of items) {
      if (!showQuiet && item.quietDay) continue;
      const list = map.get(item.date) || [];
      list.push(item);
      map.set(item.date, list);
    }

    const dates = Array.from(map.keys()).sort((a, b) =>
      newestFirst ? b.localeCompare(a) : a.localeCompare(b)
    );

    return dates.map((date) => ({
      date,
      label: formatDateRu(date),
      entries: map.get(date) || [],
    }));
  }, [items, newestFirst, showQuiet]);

  if (isLoading && items.length === 0) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-2">
        <Radio className="w-5 h-5 animate-pulse text-violet-500" />
        <span className="text-xs font-mono">Загрузка дневника прогнозов...</span>
      </div>
    );
  }

  return (
    <div className="predictor-diary space-y-4 animate-fade-in">
      {/* Compact Single-Topic Diary Banner when a specific Prediction is selected */}
      {activeTopic && (
        <section className="rounded-2xl bg-white/95 dark:bg-[#18222d]/95 border border-slate-200/80 dark:border-white/[0.08] p-4 shadow-xs space-y-2.5">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-lg">{activeTopic.emoji}</span>
                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  {activeTopic.title}
                </h2>
                <span className="text-[11px] font-mono text-slate-400">
                  {activeTopic.scheduleLabelUtc} · горизонт {activeTopic.horizon}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeTopic.primaryPrediction}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {onSwitchToVertical && (
                <button
                  type="button"
                  onClick={onSwitchToVertical}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-violet-300/60 dark:border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300 hover:bg-violet-500/15 cursor-pointer"
                >
                  <GitCommitVertical className="w-3.5 h-3.5" />
                  <span>Ось (Spine)</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onSelectTopic('')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/15 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Все записи</span>
              </button>
            </div>
          </div>

          {activeTopic.latestUpdate && (
            <DomainMetricsCard metrics={activeTopic.latestUpdate.domainMetrics} compact />
          )}
        </section>
      )}

      {/* Simple Diary Toolbar (inspired by lemon-boards timeline-diary__toolbar) */}
      <div className="rounded-2xl bg-white/90 dark:bg-[#18222d]/90 backdrop-blur-md border border-slate-200/80 dark:border-white/[0.08] px-3.5 py-2.5 flex items-center justify-between gap-2.5 flex-wrap shadow-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
            <BookOpen className="w-3.5 h-3.5 text-violet-500" />
            <span>Дневник:</span>
          </span>

          <button
            type="button"
            onClick={() => onSelectDate('')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
              !selectedDate
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent'
                : 'bg-slate-100/80 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200/70 dark:border-white/10'
            }`}
          >
            Все дни ({availableDates.length})
          </button>

          {availableDates.slice(0, 4).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onSelectDate(selectedDate === d ? '' : d)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-mono border cursor-pointer ${
                selectedDate === d
                  ? 'bg-violet-600 text-white border-transparent'
                  : 'bg-slate-100/80 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200/70 dark:border-white/10'
              }`}
            >
              {d}
            </button>
          ))}

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => onSelectDate(e.target.value)}
            aria-label="Выбрать день в дневнике"
            className="px-2 py-1 rounded-lg text-[11px] font-mono bg-slate-100/80 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 text-slate-700 dark:text-slate-200"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowQuiet((v) => !v)}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-medium border cursor-pointer ${
              !showQuiet
                ? 'bg-emerald-600 text-white border-transparent'
                : 'border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300'
            }`}
          >
            {showQuiet ? 'Тихие дни: вкл' : 'Только с движением'}
          </button>

          <button
            type="button"
            onClick={() => setNewestFirst((v) => !v)}
            className="px-2.5 py-1 rounded-xl text-[11px] font-medium border border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            {newestFirst ? '↓ Новые' : '↑ Старые'}
          </button>
        </div>
      </div>

      {/* Diary Days & Entries */}
      {dayGroups.length === 0 ? (
        <div className="p-10 rounded-2xl border border-dashed border-slate-300 dark:border-white/15 bg-white/80 dark:bg-[#18222d]/80 text-center space-y-2">
          <Sparkles className="w-6 h-6 mx-auto text-violet-400" />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Нет записей в дневнике по выбранным фильтрам.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {dayGroups.map((day) => (
            <section key={day.date} className="space-y-3">
              {/* Clean Day Header */}
              <div className="flex items-center gap-2 px-1">
                <Calendar className="w-4 h-4 text-violet-500 shrink-0" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {day.label}
                </h3>
                <span className="font-mono text-[11px] text-slate-400">{day.date}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                  {day.entries.length}
                </span>
              </div>

              {/* Single-Column Left-Rail Diary Entries */}
              <div className="predictor-diary__entries">
                {day.entries.map((entry) => {
                  const topicMeta = topicsById.get(entry.topicId);
                  const isSingleMode = Boolean(activeTopic);
                  const signalsOpen = isSingleMode || Boolean(expandedSignals[entry.id]);

                  return (
                    <article key={entry.id} className="predictor-diary__entry">
                      {/* Left Rail: Score/Delta + Dot */}
                      <div className="predictor-diary__rail">
                        <div className="predictor-diary__rail-label text-right leading-tight">
                          <div className="font-mono text-xs font-extrabold text-slate-800 dark:text-slate-100">
                            {entry.progressScore}
                          </div>
                          <div
                            className={`font-mono text-[10px] font-bold ${
                              entry.quietDay
                                ? 'text-slate-400'
                                : entry.delta > 0
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : entry.delta < 0
                                    ? 'text-rose-600 dark:text-rose-400'
                                    : 'text-slate-400'
                            }`}
                          >
                            {entry.delta > 0 ? `+${entry.delta}` : entry.delta}
                          </div>
                        </div>
                        <span
                          className={`predictor-diary__dot ${dotColorStyle(entry)}`}
                          aria-hidden="true"
                        />
                      </div>

                      {/* Right Body: Calm Readable Diary Card */}
                      <div className="rounded-2xl bg-white/95 dark:bg-[#17212b]/95 border border-slate-200/80 dark:border-white/[0.08] p-4 shadow-xs space-y-2.5">
                        {/* Title + Badges */}
                        <div className="flex items-start justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2 min-w-0 flex-wrap">
                            <span className="text-base leading-none">
                              {topicMeta?.emoji || '🧭'}
                            </span>
                            <button
                              type="button"
                              onClick={() => onSelectTopic(entry.topicId)}
                              className="text-sm font-bold text-slate-900 dark:text-white hover:text-violet-600 dark:hover:text-violet-300 text-left cursor-pointer"
                            >
                              {entry.topicTitle}
                            </button>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                                entry.predictionStatus === 'MET'
                                  ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35'
                                  : entry.predictionStatus === 'PARTIALLY_MET'
                                    ? 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/30'
                                    : 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-400/25'
                              }`}
                            >
                              {entry.predictionStatus === 'MET' && (
                                <Trophy className="w-2.5 h-2.5" />
                              )}
                              {entry.predictionStatus}
                            </span>
                            {entry.quietDay && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-100 dark:bg-white/[0.06] text-slate-500">
                                Тихий день
                              </span>
                            )}
                          </div>

                          <div className="inline-flex items-center gap-1.5 text-xs font-mono shrink-0">
                            <span className="font-bold text-slate-800 dark:text-slate-100">
                              {entry.progressScore}/100
                            </span>
                            <span
                              className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                                entry.delta > 0
                                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                  : entry.delta < 0
                                    ? 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                                    : 'bg-slate-100 dark:bg-white/5 text-slate-500'
                              }`}
                            >
                              {entry.delta > 0 ? (
                                <ArrowUpRight className="w-3 h-3" />
                              ) : entry.delta < 0 ? (
                                <ArrowDownRight className="w-3 h-3" />
                              ) : (
                                <Minus className="w-3 h-3" />
                              )}
                              {entry.delta > 0 ? `+${entry.delta}` : entry.delta}
                            </span>
                          </div>
                        </div>

                        {/* Clean Bullets */}
                        {entry.summaryBullets.length > 0 && (
                          <ul className="space-y-1.5 text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed">
                            {entry.summaryBullets.map((bullet, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-violet-500 font-bold leading-5">•</span>
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        {/* Short Impact Note */}
                        {entry.impactAnalysis && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 border-l-2 border-violet-400/50 pl-3 py-0.5 leading-relaxed">
                            {entry.impactAnalysis}
                          </p>
                        )}

                        {/* Inline Signals (auto-open in single Prediction diary, toggleable in all-list) */}
                        {signalsOpen && entry.signals.length > 0 && (
                          <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] space-y-1.5">
                            <div className="text-[10px] font-mono uppercase text-slate-400 font-semibold">
                              Верифицированные сигналы ({entry.signals.length})
                            </div>
                            {entry.signals.map((sig) => (
                              <div
                                key={sig.id}
                                className="rounded-xl px-3 py-2 bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06] space-y-1"
                              >
                                <div className="flex items-start justify-between gap-2 flex-wrap">
                                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                                    {sig.title}
                                  </span>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                                      {sig.tier}
                                    </span>
                                    {sig.severity === 'CRITICAL' && (
                                      <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300">
                                        CRIT
                                      </span>
                                    )}
                                    {sig.unverifiedClaim && (
                                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[10px] font-mono bg-amber-500/15 text-amber-700 dark:text-amber-300">
                                        <ShieldAlert className="w-2.5 h-2.5" />
                                        unverified
                                      </span>
                                    )}
                                  </div>
                                </div>
                                {sig.sources.length > 0 && (
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    {sig.sources.map((s) => (
                                      <a
                                        key={s.url}
                                        href={s.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-0.5 text-[10px] text-[#2481cc] dark:text-sky-400 hover:underline"
                                      >
                                        <ExternalLink className="w-2.5 h-2.5" />
                                        {s.label}
                                      </a>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Inline Watchpoints in single Prediction diary */}
                        {isSingleMode && entry.watchpoints.length > 0 && (
                          <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] space-y-1.5">
                            <div className="text-[10px] font-mono uppercase text-sky-600 dark:text-sky-400 font-semibold inline-flex items-center gap-1">
                              <CalendarClock className="w-3 h-3" />
                              Ближайшие Watchpoints ({entry.watchpoints.length})
                            </div>
                            <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                              {entry.watchpoints.map((wp) => (
                                <li key={wp.id} className="flex items-start gap-2">
                                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300 shrink-0">
                                    {wp.targetDate || 'WP'}
                                  </span>
                                  <span>{wp.event}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Card Footer */}
                        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-white/[0.06] text-[11px] text-slate-500 dark:text-slate-400">
                          <div className="flex items-center gap-2.5">
                            {!isSingleMode && entry.signals.length > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedSignals((prev) => ({
                                    ...prev,
                                    [entry.id]: !prev[entry.id],
                                  }))
                                }
                                className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-300 font-medium cursor-pointer"
                              >
                                <span>Сигналы ({entry.signals.length})</span>
                                {signalsOpen ? (
                                  <ChevronUp className="w-3 h-3" />
                                ) : (
                                  <ChevronDown className="w-3 h-3" />
                                )}
                              </button>
                            )}
                            <span className="font-mono text-[10px]">
                              conf {Math.round(entry.confidenceScore * 100)}%
                            </span>
                          </div>

                          <div className="flex items-center gap-2.5">
                            {entry.sourceDriveFileUrl && (
                              <a
                                href={entry.sourceDriveFileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-0.5 text-[#2481cc] dark:text-sky-400 hover:underline"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Drive</span>
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => onOpenDetail(entry)}
                              className="inline-flex items-center gap-1 text-violet-600 dark:text-violet-300 font-semibold hover:underline cursor-pointer"
                            >
                              <FileText className="w-3 h-3" />
                              <span>Полный отчёт</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
