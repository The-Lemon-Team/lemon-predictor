import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileText,
  Flame,
  Minus,
  Radio,
  ShieldAlert,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { DailyUpdateRecord, TopicOverview } from '../types';
import { DomainMetricsCard } from './DomainMetricsCard';
import { TopicTrajectoryStrip } from './TopicTrajectoryStrip';

export interface PredictionVerticalViewProps {
  topic: TopicOverview;
  updates: DailyUpdateRecord[];
  onBackToAll: () => void;
  onOpenRawModal: (update: DailyUpdateRecord) => void;
  onSwitchToDiary?: () => void;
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

export const PredictionVerticalView: React.FC<PredictionVerticalViewProps> = ({
  topic,
  updates,
  onBackToAll,
  onOpenRawModal,
  onSwitchToDiary,
  isLoading,
}) => {
  const [showSignalsOnSpine, setShowSignalsOnSpine] = useState(true);
  const [showWatchpointsOnSpine, setShowWatchpointsOnSpine] = useState(true);
  const [newestFirst, setNewestFirst] = useState(true);

  const sortedUpdates = useMemo(() => {
    return [...updates].sort((a, b) =>
      newestFirst ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)
    );
  }, [updates, newestFirst]);

  const latestUpdate = updates[0] || topic.latestUpdate || null;
  const upcomingWatchpoints = latestUpdate?.watchpoints || [];

  if (isLoading && updates.length === 0) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-2">
        <Radio className="w-5 h-5 animate-pulse text-violet-500" />
        <span className="text-xs font-mono">Загрузка вертикальной оси прогноза...</span>
      </div>
    );
  }

  let runningRowIdx = 0;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Top Prediction Passport & Trajectory Strip */}
      <TopicTrajectoryStrip topic={topic} onClearTopic={onBackToAll} />

      {/* Prediction Vertical Timeline Controls */}
      <div className="rounded-2xl bg-white/90 dark:bg-[#18222d]/90 backdrop-blur-md border border-slate-200/80 dark:border-white/[0.08] px-3.5 py-2.5 flex items-center justify-between gap-2.5 flex-wrap shadow-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onBackToAll}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Ко всем прогнозам</span>
          </button>

          <button
            type="button"
            onClick={() => setShowWatchpointsOnSpine((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
              showWatchpointsOnSpine
                ? 'bg-sky-600 text-white border-transparent'
                : 'bg-slate-100/80 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200/70 dark:border-white/10'
            }`}
          >
            <CalendarClock className="w-3 h-3" />
            <span>Watchpoints ({upcomingWatchpoints.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSignalsOnSpine((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
              showSignalsOnSpine
                ? 'bg-violet-600 text-white border-transparent'
                : 'bg-slate-100/80 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200/70 dark:border-white/10'
            }`}
          >
            <Flame className="w-3 h-3" />
            <span>Сигналы на оси</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {onSwitchToDiary && (
            <button
              type="button"
              onClick={onSwitchToDiary}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-semibold border border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
            >
              <BookOpen className="w-3 h-3" />
              <span>Дневник (Diary)</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setNewestFirst((v) => !v)}
            className="px-2.5 py-1 rounded-xl text-[11px] font-medium border border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
          >
            {newestFirst ? '↓ Новые сверху' : '↑ От старта к сегодня'}
          </button>
        </div>
      </div>

      {/* Latest Domain Metrics Banner */}
      {latestUpdate && Object.keys(latestUpdate.domainMetrics || {}).length > 0 && (
        <DomainMetricsCard metrics={latestUpdate.domainMetrics} />
      )}

      {/* Vertical Dotted Spine for THIS Prediction */}
      <div className="predictor-feed">
        <span className="predictor-feed__spine" aria-hidden="true" />

        {/* 1. Future Horizon & Watchpoints Zone (ahead on the dashed line) */}
        {showWatchpointsOnSpine && upcomingWatchpoints.length > 0 && (
          <section className="relative">
            <div className="predictor-feed__day-pill-wrap">
              <div className="predictor-feed__day-pill !border-sky-400/45">
                <CalendarClock className="w-3.5 h-3.5 text-sky-500" />
                <span>Впереди · Контрольные точки (Watchpoints)</span>
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-sky-500/12 text-sky-700 dark:text-sky-300">
                  Горизонт {topic.horizon}
                </span>
              </div>
            </div>

            {upcomingWatchpoints.map((wp) => {
              const isLeft = runningRowIdx % 2 === 0;
              runningRowIdx += 1;

              return (
                <div
                  key={wp.id}
                  className={`predictor-feed__row ${
                    isLeft ? 'predictor-feed__row--left' : 'predictor-feed__row--right'
                  }`}
                >
                  <div className="predictor-feed__center">
                    <span className="predictor-feed__node predictor-feed__node--future" />
                    <span className="predictor-feed__node-badge !text-sky-700 dark:!text-sky-300 !border-sky-400/35">
                      {wp.targetDate || 'UPCOMING'}
                    </span>
                  </div>

                  <div className="predictor-feed__card-slot rounded-2xl bg-sky-50/75 dark:bg-sky-950/25 border border-dashed border-sky-300/80 dark:border-sky-500/30 p-3.5 shadow-xs space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-sky-700 dark:text-sky-300">
                      <span className="inline-flex items-center gap-1 font-bold uppercase">
                        <Target className="w-3 h-3" />
                        Watchpoint
                      </span>
                      <span>{wp.category || wp.status}</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      {wp.event}
                    </p>
                  </div>

                  <div className="predictor-feed__opposite text-[11px] font-mono text-sky-600/70 dark:text-sky-400/70">
                    {wp.targetDate ? `Цель: ${wp.targetDate}` : 'Ожидаемое событие'}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* 2. Daily Updates & Verified Signals along the Dashed Spine */}
        {sortedUpdates.length === 0 ? (
          <div className="relative z-10 mx-auto max-w-lg my-8 p-8 rounded-2xl border border-dashed border-slate-300 dark:border-white/15 bg-white/90 dark:bg-[#18222d]/90 text-center space-y-2">
            <Sparkles className="w-6 h-6 mx-auto text-violet-400" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Топик ожидает первого ежедневного прогона
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Расписание в Google Drive: <span className="font-mono">{topic.scheduleLabelUtc}</span>. Как только агент положит первый отчёт в <span className="font-mono">/Predictions/Analytics/{topic.topicId}/</span>, точки появятся на этой оси автоматически.
            </p>
          </div>
        ) : (
          sortedUpdates.map((update) => {
            const updateLeft = runningRowIdx % 2 === 0;
            runningRowIdx += 1;

            const nodeCls =
              update.predictionStatus === 'MET'
                ? 'predictor-feed__node--met'
                : update.direction === 'UP' && update.delta > 0
                  ? 'predictor-feed__node--up'
                  : update.direction === 'DOWN' && update.delta < 0
                    ? 'predictor-feed__node--down'
                    : 'predictor-feed__node--flat';

            return (
              <section key={update.id} className="relative">
                {/* Sticky Date Pill */}
                <div className="predictor-feed__day-pill-wrap">
                  <div className="predictor-feed__day-pill">
                    <span className="w-2 h-2 rounded-full bg-violet-500" />
                    <span>{formatDateRu(update.date)}</span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-violet-500/12 text-violet-700 dark:text-violet-300">
                      {update.progressScore}/100
                    </span>
                    <span
                      className={`font-mono text-[10px] font-bold ${
                        update.delta > 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : update.delta < 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-400'
                      }`}
                    >
                      {update.quietDay
                        ? 'тихий день'
                        : update.delta > 0
                          ? `+${update.delta}`
                          : update.delta}
                    </span>
                  </div>
                </div>

                {/* Main Daily Snapshot Node */}
                <div
                  className={`predictor-feed__row ${
                    updateLeft ? 'predictor-feed__row--left' : 'predictor-feed__row--right'
                  }`}
                >
                  <div className="predictor-feed__center">
                    <span className={`predictor-feed__node ${nodeCls}`} />
                    <span className="predictor-feed__node-badge">
                      {update.progressScore}/100
                    </span>
                    <span
                      className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                        update.quietDay
                          ? 'bg-slate-100 dark:bg-white/[0.06] text-slate-500 border-slate-200 dark:border-white/10'
                          : update.delta > 0
                            ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                            : update.delta < 0
                              ? 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/30'
                              : 'bg-slate-100 dark:bg-white/[0.06] text-slate-500 border-slate-200 dark:border-white/10'
                      }`}
                    >
                      {update.delta > 0 ? (
                        <ArrowUpRight className="w-2.5 h-2.5" />
                      ) : update.delta < 0 ? (
                        <ArrowDownRight className="w-2.5 h-2.5" />
                      ) : (
                        <Minus className="w-2.5 h-2.5" />
                      )}
                      {update.delta > 0 ? `+${update.delta}` : update.delta}
                    </span>
                  </div>

                  <article
                    onClick={() => onOpenRawModal(update)}
                    className="predictor-feed__card-slot group rounded-2xl bg-white/95 dark:bg-[#17212b]/95 border border-violet-300/70 dark:border-violet-500/30 hover:border-violet-500/80 p-4 shadow-sm hover:shadow-md transition-all cursor-pointer space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          Дневная сводка · {update.date}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                            update.predictionStatus === 'MET'
                              ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35'
                              : update.predictionStatus === 'PARTIALLY_MET'
                                ? 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/30'
                                : 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-400/25'
                          }`}
                        >
                          {update.predictionStatus === 'MET' && (
                            <Trophy className="w-2.5 h-2.5" />
                          )}
                          {update.predictionStatus}
                        </span>
                        {update.isBaseline && (
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-indigo-500/10 text-indigo-700 dark:text-indigo-300">
                            baseline
                          </span>
                        )}
                      </div>

                      <span className="font-mono text-[11px] text-slate-400">
                        conf {Math.round(update.confidenceScore * 100)}%
                      </span>
                    </div>

                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 to-[#2481cc]"
                        style={{ width: `${update.progressScore}%` }}
                      />
                    </div>

                    {update.summaryBullets.length > 0 && (
                      <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        {update.summaryBullets.map((b, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-violet-500 mt-1.5 shrink-0" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {update.impactAnalysis && (
                      <div className="rounded-xl px-3 py-2 bg-violet-500/6 dark:bg-violet-500/10 border border-violet-500/15 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        {update.impactAnalysis}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-white/[0.06] text-[11px]">
                      <span className="font-mono text-slate-400 inline-flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        {update.sourceFileName}
                      </span>
                      <div className="flex items-center gap-2.5">
                        {update.sourceDriveFileUrl && (
                          <a
                            href={update.sourceDriveFileUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-0.5 text-[#2481cc] dark:text-sky-400 hover:underline"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Drive</span>
                          </a>
                        )}
                        <span className="text-violet-600 dark:text-violet-300 font-semibold group-hover:underline">
                          Сырой .md →
                        </span>
                      </div>
                    </div>
                  </article>

                  <div className="predictor-feed__opposite text-[11px] text-slate-400 space-y-1">
                    <div className="font-mono font-semibold text-slate-500 dark:text-slate-400">
                      Срез дня · {update.date}
                    </div>
                    <div className="font-mono text-[10px]">
                      Сигналов: {update.signals.length}
                    </div>
                  </div>
                </div>

                {/* Verified Signals directly on the Prediction's Dashed Spine */}
                {showSignalsOnSpine &&
                  update.signals.map((sig) => {
                    const sigLeft = runningRowIdx % 2 === 0;
                    runningRowIdx += 1;
                    const isCrit = sig.severity === 'CRITICAL';

                    return (
                      <div
                        key={`${update.id}-${sig.id}`}
                        className={`predictor-feed__row ${
                          sigLeft ? 'predictor-feed__row--left' : 'predictor-feed__row--right'
                        }`}
                      >
                        <div className="predictor-feed__center">
                          <span
                            className={`predictor-feed__node ${
                              isCrit
                                ? 'predictor-feed__node--signal-crit'
                                : 'predictor-feed__node--signal'
                            }`}
                          />
                          <span
                            className={`predictor-feed__node-badge ${
                              isCrit
                                ? '!text-rose-600 dark:!text-rose-300 !border-rose-400/40'
                                : ''
                            }`}
                          >
                            {isCrit ? 'CRIT' : sig.tier}
                          </span>
                        </div>

                        <div
                          className={`predictor-feed__card-slot rounded-2xl bg-white/90 dark:bg-[#17212b]/90 border p-3.5 shadow-xs space-y-1.5 ${
                            isCrit
                              ? 'border-rose-300/80 dark:border-rose-500/35'
                              : 'border-slate-200/80 dark:border-white/[0.08]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-snug">
                              {sig.title}
                            </h4>
                            <div className="flex items-center gap-1 shrink-0">
                              <span
                                className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                                  sig.tier === 'TIER_1'
                                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {sig.tier}
                              </span>
                              <span
                                className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                                  sig.impact === 'POSITIVE'
                                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                    : sig.impact === 'NEGATIVE'
                                      ? 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                                      : 'bg-slate-100 dark:bg-white/5 text-slate-500'
                                }`}
                              >
                                {sig.impact}
                              </span>
                              {sig.unverifiedClaim && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">
                                  <ShieldAlert className="w-2.5 h-2.5" />
                                  unverified
                                </span>
                              )}
                            </div>
                          </div>

                          {sig.summary && (
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                              {sig.summary}
                            </p>
                          )}

                          {sig.sources.length > 0 && (
                            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                              {sig.sources.map((src) => (
                                <a
                                  key={src.url}
                                  href={src.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#2481cc]/10 text-[#2481cc] dark:text-sky-300 hover:underline"
                                >
                                  <ExternalLink className="w-2.5 h-2.5" />
                                  <span>{src.label}</span>
                                </a>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="predictor-feed__opposite text-[10px] font-mono text-slate-400">
                          <div>{sig.date || update.date}</div>
                          {sig.entity && <div className="text-slate-500">{sig.entity}</div>}
                          {sig.domain && <div>{sig.domain}</div>}
                        </div>
                      </div>
                    );
                  })}
              </section>
            );
          })
        )}

        {/* 3. Resolution Criteria Anchor at the Base of the Spine */}
        <section className="relative pt-2">
          <div className="predictor-feed__day-pill-wrap">
            <div className="predictor-feed__day-pill">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>Критерии резолюции прогноза (Resolution Criteria)</span>
            </div>
          </div>

          <div className="relative z-10 max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3 px-2">
            <div className="rounded-2xl p-3.5 bg-white/95 dark:bg-[#17212b]/95 border border-emerald-400/35 shadow-xs space-y-1">
              <div className="text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-300">
                MET · Условие исполнения
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {topic.resolutionCriteria.met}
              </p>
            </div>
            <div className="rounded-2xl p-3.5 bg-white/95 dark:bg-[#17212b]/95 border border-rose-400/35 shadow-xs space-y-1">
              <div className="text-[10px] font-mono font-bold text-rose-700 dark:text-rose-300">
                NOT_MET · Условие неисполнения / отката
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {topic.resolutionCriteria.notMet}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
