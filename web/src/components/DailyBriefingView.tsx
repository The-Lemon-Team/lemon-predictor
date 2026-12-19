import React, { useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  ChevronUp,
  Minus,
  Sparkles,
} from 'lucide-react';
import { BriefingResponse, DailyUpdateRecord, TopicOverview } from '../types';

export interface DailyBriefingViewProps {
  briefing: BriefingResponse | null;
  topicsById: Map<string, TopicOverview>;
  onSelectDate: (date: string) => void;
  onOpenDetail: (item: DailyUpdateRecord) => void;
}

export const DailyBriefingView: React.FC<DailyBriefingViewProps> = ({
  briefing,
  topicsById,
  onSelectDate,
  onOpenDetail,
}) => {
  const [showQuiet, setShowQuiet] = useState(false);

  if (!briefing || !briefing.date) {
    return (
      <div className="p-10 rounded-2xl border border-dashed border-slate-300 dark:border-white/15 bg-white/75 dark:bg-[#18222d]/70 text-center text-xs text-slate-500">
        Нет данных для ежедневного дайджеста.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white/95 dark:bg-[#18222d]/95 border border-slate-200/80 dark:border-white/[0.08] p-4 flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-500" />
            <span>Ежедневный дайджест · {briefing.date}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            С движением: {briefing.moving.length} · Тихих дней: {briefing.quiet.length}
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          {briefing.availableDates.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onSelectDate(d)}
              className={`px-2.5 py-1 rounded-full text-xs font-mono border cursor-pointer ${
                briefing.date === d
                  ? 'bg-violet-600 text-white border-transparent'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200/70 dark:border-white/10'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Moving topics first */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">
          Активные сдвиги и критические сигналы ({briefing.moving.length})
        </h3>
        {briefing.moving.map((item) => {
          const topic = topicsById.get(item.topicId);
          return (
            <article
              key={item.id}
              onClick={() => onOpenDetail(item)}
              className="rounded-2xl bg-white/95 dark:bg-[#17212b]/95 border border-slate-200/80 dark:border-white/[0.08] hover:border-violet-400/60 p-4 shadow-xs cursor-pointer space-y-2 transition-colors"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span>{topic?.emoji || '🧭'}</span>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {item.topicTitle}
                  </h4>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-violet-500/10 text-violet-700 dark:text-violet-300">
                    {item.predictionStatus}
                  </span>
                </div>

                <div className="flex items-center gap-2 font-mono text-xs font-bold">
                  <span>{item.progressScore}/100</span>
                  <span
                    className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full ${
                      item.delta > 0
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                        : item.delta < 0
                          ? 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                          : 'bg-slate-100 dark:bg-white/10 text-slate-500'
                    }`}
                  >
                    {item.delta > 0 ? (
                      <ArrowUpRight className="w-3 h-3" />
                    ) : item.delta < 0 ? (
                      <ArrowDownRight className="w-3 h-3" />
                    ) : (
                      <Minus className="w-3 h-3" />
                    )}
                    {item.delta > 0 ? `+${item.delta}` : item.delta}
                  </span>
                </div>
              </div>

              {item.summaryBullets.slice(0, 2).map((b, i) => (
                <p key={i} className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  • {b}
                </p>
              ))}
            </article>
          );
        })}
      </div>

      {/* Collapsible Quiet Days */}
      {briefing.quiet.length > 0 && (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setShowQuiet((v) => !v)}
            className="w-full rounded-2xl px-4 py-3 bg-white/80 dark:bg-[#17212b]/80 border border-dashed border-slate-300 dark:border-white/15 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <span>Тихие дни (FLAT / delta = 0): {briefing.quiet.length}</span>
            {showQuiet ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showQuiet && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {briefing.quiet.map((item) => {
                const topic = topicsById.get(item.topicId);
                return (
                  <article
                    key={item.id}
                    onClick={() => onOpenDetail(item)}
                    className="rounded-xl bg-white/85 dark:bg-[#17212b]/85 border border-slate-200/75 dark:border-white/[0.08] p-3.5 cursor-pointer hover:border-violet-400/50 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>
                        {topic?.emoji || '🧭'} {item.topicTitle}
                      </span>
                      <span className="font-mono text-slate-400">{item.progressScore}/100</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                      {item.impactAnalysis}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
