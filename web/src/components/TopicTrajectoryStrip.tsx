import React from 'react';
import { CheckCircle2, Clock, ExternalLink, Target, X } from 'lucide-react';
import { PredictionStatus, TopicOverview } from '../types';

export interface TopicTrajectoryStripProps {
  topic: TopicOverview;
  onClearTopic: () => void;
  onSelectDate?: (date: string) => void;
}

function statusPillClass(status: PredictionStatus): string {
  if (status === 'MET') {
    return 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35';
  }
  if (status === 'PARTIALLY_MET') {
    return 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/30';
  }
  return 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-400/25';
}

function statusLabel(status: PredictionStatus): string {
  if (status === 'MET') return 'Исполнено (MET)';
  if (status === 'PARTIALLY_MET') return 'Частично (PARTIALLY_MET)';
  return 'Не исполнено (NOT_MET)';
}

export const TopicTrajectoryStrip: React.FC<TopicTrajectoryStripProps> = ({
  topic,
  onClearTopic,
  onSelectDate,
}) => {
  const latest = topic.latestUpdate;
  const points = topic.sparkline;

  const width = 260;
  const height = 64;
  const padX = 14;
  const padY = 10;

  const coords = points.map((pt, idx) => {
    const x =
      points.length <= 1
        ? width / 2
        : padX + (idx / (points.length - 1)) * (width - padX * 2);
    const y = padY + ((100 - pt.score) / 100) * (height - padY * 2);
    return { ...pt, x, y };
  });

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(' ');

  return (
    <section className="rounded-2xl bg-white/95 dark:bg-[#18222d]/95 border border-violet-300/60 dark:border-violet-500/25 p-4 shadow-xs space-y-3.5 animate-fade-in">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-lg">{topic.emoji}</span>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {topic.title}
            </h2>
            {latest && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${statusPillClass(
                  latest.predictionStatus
                )}`}
              >
                {statusLabel(latest.predictionStatus)}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
              <Clock className="w-3 h-3" />
              {topic.scheduleLabelUtc} · горизонт {topic.horizon}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              Primary Prediction:{' '}
            </span>
            {topic.primaryPrediction}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <a
            href={topic.drivePromptUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-medium border border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            <span>Промпт в Drive</span>
          </a>
          <button
            type="button"
            onClick={onClearTopic}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/15 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Все топики</span>
          </button>
        </div>
      </div>

      {/* Trajectory chart + Primary score */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-5 rounded-xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.07] p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
            <span>Траектория индекса прогресса (0–100)</span>
            <span className="font-mono">{points.length} точк.</span>
          </div>
          {coords.length > 0 ? (
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-16 overflow-visible">
              <line
                x1={padX}
                y1={height / 2}
                x2={width - padX}
                y2={height / 2}
                stroke="currentColor"
                strokeDasharray="3 4"
                className="text-slate-300 dark:text-white/15"
              />
              {coords.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#7c3aed"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylinePoints}
                />
              )}
              {coords.map((pt) => (
                <g
                  key={pt.date}
                  className="cursor-pointer"
                  onClick={() => onSelectDate?.(pt.date)}
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={5}
                    fill={
                      pt.status === 'MET'
                        ? '#f59e0b'
                        : pt.direction === 'UP'
                          ? '#10b981'
                          : pt.direction === 'DOWN'
                            ? '#f43f5e'
                            : '#94a3b8'
                    }
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                  <title>{`${pt.date}: ${pt.score}/100 (${pt.delta >= 0 ? `+${pt.delta}` : pt.delta})`}</title>
                </g>
              ))}
            </svg>
          ) : (
            <div className="h-14 flex items-center justify-center text-xs text-slate-400">
              Ожидает первого ежедневного прогона
            </div>
          )}
        </div>

        {/* Sub-predictions status list */}
        <div className="md:col-span-7 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <Target className="w-3.5 h-3.5 text-violet-500" />
            <span>Под-прогнозы (Sub-predictions)</span>
          </div>
          <div className="space-y-1.5">
            {(latest?.subPredictionsStatus || topic.subPredictions).map((sub) => (
              <div
                key={sub.id}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.07]"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${
                      sub.status === 'MET'
                        ? 'text-amber-500'
                        : sub.status === 'PARTIALLY_MET'
                          ? 'text-sky-500'
                          : 'text-slate-400'
                    }`}
                  />
                  <span className="text-xs text-slate-700 dark:text-slate-200 truncate">
                    {sub.title}
                  </span>
                </div>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold border shrink-0 ${statusPillClass(
                    sub.status
                  )}`}
                >
                  {sub.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
