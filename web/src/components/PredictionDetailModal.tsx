import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileCode2,
  Flame,
  ShieldAlert,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import { DailyUpdateRecord, TopicOverview } from '../types';
import { InternalQuestOverlaySlot } from './InternalQuestOverlaySlot';
import { DomainMetricsCard } from './DomainMetricsCard';

export interface PredictionDetailModalProps {
  update: DailyUpdateRecord | null;
  topic?: TopicOverview;
  onClose: () => void;
  onFocusTopic?: (topicId: string) => void;
}

type ModalTab = 'summary' | 'criteria' | 'watchpoints' | 'raw';

export const PredictionDetailModal: React.FC<PredictionDetailModalProps> = ({
  update,
  topic,
  onClose,
  onFocusTopic,
}) => {
  const [activeTab, setActiveTab] = useState<ModalTab>('summary');

  useEffect(() => {
    setActiveTab('summary');
  }, [update?.id]);

  useEffect(() => {
    if (!update) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [update, onClose]);

  if (!update) return null;

  const criticalSignals = update.signals.filter((s) => s.severity === 'CRITICAL');
  const moderateSignals = update.signals.filter((s) => s.severity !== 'CRITICAL');

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full sm:max-w-3xl max-h-[92vh] bg-white dark:bg-[#17212b] rounded-t-3xl sm:rounded-2xl shadow-elevated border border-slate-200/80 dark:border-white/10 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header (lemon-feed CoreFeedDetailModal style) */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-white/[0.08] gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-violet-500/12 text-lg flex items-center justify-center shrink-0">
              {topic?.emoji || '🧭'}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                  {update.topicTitle}
                </h3>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                  {update.date}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 mt-0.5 flex-wrap">
                <span>Прогресс: {update.progressScore}/100</span>
                <span>·</span>
                <span>Дельта: {update.delta > 0 ? `+${update.delta}` : update.delta}</span>
                <span>·</span>
                <span>Confidence: {Math.round(update.confidenceScore * 100)}%</span>
              </div>
              <InternalQuestOverlaySlot
                system="predictor"
                entityId={update.topicId}
                dateKey={update.date}
                className="mt-1.5"
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {update.sourceDriveFileUrl && (
              <a
                href={update.sourceDriveFileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-[#2481cc]/10 text-[#2481cc] dark:text-sky-300 hover:bg-[#2481cc]/20 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Google Drive</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              aria-label="Закрыть"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="px-4 pt-2.5 pb-2 border-b border-slate-100 dark:border-white/[0.06] flex items-center gap-1.5 overflow-x-auto shrink-0">
          {(
            [
              { id: 'summary', label: `Сводка и сигналы (${update.signals.length})` },
              {
                id: 'criteria',
                label: `Под-прогнозы (${update.subPredictionsStatus.length})`,
              },
              {
                id: 'watchpoints',
                label: `Watchpoints (${update.watchpoints.length})`,
              },
              { id: 'raw', label: 'Сырой отчёт (.md)' },
            ] as Array<{ id: ModalTab; label: string }>
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                activeTab === t.id
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'bg-slate-100/80 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 touch-scroll">
          {update.needsReview && (
            <div className="rounded-xl p-3 bg-amber-500/12 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200 space-y-1">
              <div className="font-bold inline-flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Файл помечен needs_review (режим карантина)</span>
              </div>
              <ul className="list-disc pl-5 space-y-0.5">
                {update.validationWarnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === 'summary' && (
            <>
              {/* Score & Status Hero Strip */}
              <div className="rounded-2xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/75 dark:border-white/[0.08] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border ${
                      update.predictionStatus === 'MET'
                        ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35'
                        : update.predictionStatus === 'PARTIALLY_MET'
                          ? 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/30'
                          : 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-400/25'
                    }`}
                  >
                    {update.predictionStatus === 'MET' && <Trophy className="w-3.5 h-3.5" />}
                    {update.predictionStatus}
                  </span>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {update.quietDay ? 'Протокол «тихого дня» (Anti-Hype)' : `Вектор: ${update.direction}`}
                  </span>
                </div>

                {topic?.primaryPrediction && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {topic.primaryPrediction}
                  </p>
                )}

                <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-500 to-[#2481cc]"
                    style={{ width: `${update.progressScore}%` }}
                  />
                </div>
              </div>

              {/* Main 24h Bullets */}
              {update.summaryBullets.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Главное за 24 часа
                  </h4>
                  <ul className="space-y-2">
                    {update.summaryBullets.map((bullet, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                      >
                        <span className="w-2 h-2 rounded-full bg-violet-500 mt-1.5 shrink-0" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Impact Analysis */}
              {update.impactAnalysis && (
                <div className="rounded-2xl p-3.5 bg-violet-500/6 dark:bg-violet-500/10 border border-violet-500/20 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300 mb-1">
                    Влияние на траекторию прогноза
                  </div>
                  {update.impactAnalysis}
                </div>
              )}

              {/* Adaptive Domain Metrics */}
              <DomainMetricsCard metrics={update.domainMetrics} />

              {/* Signals List */}
              <div className="space-y-3">
                {criticalSignals.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-rose-500 inline-flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5" />
                      <span>Критические сигналы ({criticalSignals.length})</span>
                    </h4>
                    {criticalSignals.map((sig) => (
                      <SignalRow key={sig.id} signal={sig} />
                    ))}
                  </div>
                )}

                {moderateSignals.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Умеренные и фоновые сигналы ({moderateSignals.length})
                    </h4>
                    {moderateSignals.map((sig) => (
                      <SignalRow key={sig.id} signal={sig} />
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'criteria' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 inline-flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-violet-500" />
                  <span>Раздельные статусы Sub-predictions</span>
                </h4>
                {update.subPredictionsStatus.length === 0 ? (
                  <p className="text-xs text-slate-400">Под-прогнозы не заданы.</p>
                ) : (
                  <div className="space-y-2">
                    {update.subPredictionsStatus.map((sub) => (
                      <div
                        key={sub.id}
                        className="rounded-xl p-3 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/75 dark:border-white/[0.08] flex items-start justify-between gap-3"
                      >
                        <div className="space-y-0.5">
                          <div className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-violet-500 shrink-0" />
                            <span>{sub.title}</span>
                          </div>
                          {sub.note && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 pl-5">
                              {sub.note}
                            </p>
                          )}
                        </div>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-slate-200/70 dark:bg-white/10 text-slate-700 dark:text-slate-200 shrink-0">
                          {sub.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {topic && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl p-3.5 bg-emerald-500/8 border border-emerald-500/20 space-y-1">
                    <div className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-300">
                      CRITERIA: MET
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      {topic.resolutionCriteria.met}
                    </p>
                  </div>
                  <div className="rounded-xl p-3.5 bg-rose-500/8 border border-rose-500/20 space-y-1">
                    <div className="text-[11px] font-mono font-bold text-rose-700 dark:text-rose-300">
                      CRITERIA: NOT_MET
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      {topic.resolutionCriteria.notMet}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'watchpoints' && (
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 inline-flex items-center gap-1.5">
                <CalendarClock className="w-3.5 h-3.5 text-violet-500" />
                <span>Ближайшие контрольные точки (Watchpoints)</span>
              </h4>
              {update.watchpoints.length === 0 ? (
                <p className="text-xs text-slate-400">Контрольные точки не указаны.</p>
              ) : (
                <div className="space-y-2">
                  {update.watchpoints.map((wp) => (
                    <div
                      key={wp.id}
                      className="rounded-xl p-3 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/75 dark:border-white/[0.08] flex items-start justify-between gap-3"
                    >
                      <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        {wp.event}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {wp.targetDate && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-violet-500/12 text-violet-700 dark:text-violet-300">
                            {wp.targetDate}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                          {wp.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'raw' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400 flex-wrap">
                <span className="inline-flex items-center gap-1">
                  <FileCode2 className="w-3.5 h-3.5" />
                  {update.sourceFileName} ({update.sourceMimeType})
                </span>
                <span>origin: {update.sourceOrigin}</span>
              </div>
              <div className="predictor-prose text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {update.markdownBody}
                </ReactMarkdown>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-slate-100 dark:border-white/[0.08] flex items-center justify-between gap-2 shrink-0 bg-slate-50/70 dark:bg-white/[0.02]">
          {onFocusTopic ? (
            <button
              type="button"
              onClick={() => {
                onFocusTopic(update.topicId);
                onClose();
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-violet-600 hover:bg-violet-700 text-white transition-colors cursor-pointer"
            >
              Открыть траекторию топика →
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-200/80 dark:bg-white/10 hover:bg-slate-300/70 dark:hover:bg-white/15 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

const SignalRow: React.FC<{ signal: DailyUpdateRecord['signals'][number] }> = ({
  signal,
}) => {
  return (
    <div className="rounded-xl p-3 bg-white dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] space-y-1.5">
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
          {signal.title}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <span
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold ${
              signal.tier === 'TIER_1'
                ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-200/80 dark:bg-white/10 text-slate-600 dark:text-slate-300'
            }`}
          >
            {signal.tier}
          </span>
          <span
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold ${
              signal.impact === 'POSITIVE'
                ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                : signal.impact === 'NEGATIVE'
                  ? 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-500'
            }`}
          >
            {signal.impact}
          </span>
          {signal.unverifiedClaim && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">
              <ShieldAlert className="w-3 h-3" />
              unverified
            </span>
          )}
        </div>
      </div>

      {signal.summary && (
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {signal.summary}
        </p>
      )}

      {signal.sources.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
          {signal.sources.map((src) => (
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
  );
};
