import React, { useMemo } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Clock,
  ExternalLink,
  Minus,
  Trophy,
} from 'lucide-react';
import { TopicCategoryMeta, TopicOverview } from '../types';
import { InternalQuestOverlaySlot } from './InternalQuestOverlaySlot';

export interface TopicsCatalogGridProps {
  categories: TopicCategoryMeta[];
  topics: TopicOverview[];
  selectedCategory: string;
  onlyMoving: boolean;
  searchQuery: string;
  onSelectTopic: (topicId: string) => void;
}

export const TopicsCatalogGrid: React.FC<TopicsCatalogGridProps> = ({
  categories,
  topics,
  selectedCategory,
  onlyMoving,
  searchQuery,
  onSelectTopic,
}) => {
  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return topics.filter((topic) => {
      if (selectedCategory && selectedCategory !== 'all' && topic.category !== selectedCategory) {
        return false;
      }
      if (onlyMoving) {
        const latest = topic.latestUpdate;
        if (!latest || latest.quietDay || latest.delta === 0) return false;
      }
      if (q) {
        const hay = `${topic.title} ${topic.shortTitle} ${topic.topicId} ${topic.description} ${topic.primaryPrediction}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [topics, selectedCategory, onlyMoving, searchQuery]);

  const grouped = useMemo(() => {
    const catList =
      selectedCategory && selectedCategory !== 'all'
        ? categories.filter((c) => c.id === selectedCategory)
        : categories;

    return catList
      .map((cat) => ({
        category: cat,
        topics: filteredTopics.filter((t) => t.category === cat.id),
      }))
      .filter((g) => g.topics.length > 0);
  }, [categories, filteredTopics, selectedCategory]);

  if (grouped.length === 0) {
    return (
      <div className="p-10 rounded-2xl border border-dashed border-slate-300 dark:border-white/15 bg-white/75 dark:bg-[#18222d]/70 text-center text-xs text-slate-500 dark:text-slate-400">
        По текущему фильтру топиков не найдено.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {grouped.map(({ category, topics: catTopics }) => (
        <section key={category.id} className="space-y-2.5">
          <div className="flex items-center gap-2 px-1">
            <span className="text-base">{category.emoji}</span>
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              {category.label}
            </h2>
            <span className="text-[11px] font-mono text-slate-400">
              {catTopics.length}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {catTopics.map((topic) => {
              const latest = topic.latestUpdate;
              return (
                <article
                  key={topic.topicId}
                  onClick={() => onSelectTopic(topic.topicId)}
                  className="group rounded-2xl bg-white/95 dark:bg-[#17212b]/95 border border-slate-200/80 dark:border-white/[0.08] hover:border-violet-400/70 dark:hover:border-violet-400/45 p-4 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-lg shrink-0">{topic.emoji}</span>
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors line-clamp-2">
                          {topic.title}
                        </h3>
                      </div>

                      {latest ? (
                        <div className="text-right shrink-0">
                          <div className="text-base font-extrabold font-mono text-slate-900 dark:text-white leading-none">
                            {latest.progressScore}
                            <span className="text-[10px] font-normal text-slate-400">
                              /100
                            </span>
                          </div>
                          <div
                            className={`inline-flex items-center gap-0.5 mt-1 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                              latest.quietDay
                                ? 'bg-slate-100 dark:bg-white/5 text-slate-500'
                                : latest.delta > 0
                                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                  : latest.delta < 0
                                    ? 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                                    : 'bg-slate-100 dark:bg-white/5 text-slate-500'
                            }`}
                          >
                            {latest.delta > 0 ? (
                              <ArrowUpRight className="w-2.5 h-2.5" />
                            ) : latest.delta < 0 ? (
                              <ArrowDownRight className="w-2.5 h-2.5" />
                            ) : (
                              <Minus className="w-2.5 h-2.5" />
                            )}
                            {latest.quietDay
                              ? 'Тихий день'
                              : latest.delta > 0
                                ? `+${latest.delta}`
                                : latest.delta}
                          </div>
                        </div>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 border border-slate-200/70 dark:border-white/10 shrink-0">
                          Ожидает прогон
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {topic.primaryPrediction}
                    </p>

                    <InternalQuestOverlaySlot
                      system="predictor"
                      entityId={topic.topicId}
                      className="pt-0.5"
                    />

                    {latest && (
                      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            latest.predictionStatus === 'MET'
                              ? 'bg-gradient-to-r from-amber-500 to-emerald-500'
                              : 'bg-gradient-to-r from-violet-500 to-[#2481cc]'
                          }`}
                          style={{ width: `${latest.progressScore}%` }}
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.06] text-[10px] font-mono text-slate-400">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {latest ? (
                        <span
                          className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md font-bold ${
                            latest.predictionStatus === 'MET'
                              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                              : latest.predictionStatus === 'PARTIALLY_MET'
                                ? 'bg-sky-500/12 text-sky-700 dark:text-sky-300'
                                : 'bg-slate-500/10 text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {latest.predictionStatus === 'MET' && (
                            <Trophy className="w-2.5 h-2.5" />
                          )}
                          {latest.predictionStatus}
                        </span>
                      ) : null}
                      <span className="inline-flex items-center gap-0.5">
                        <Clock className="w-2.5 h-2.5" />
                        {topic.scheduleLabelUtc}
                      </span>
                    </div>

                    <a
                      href={topic.drivePromptUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-0.5 text-[#2481cc] dark:text-sky-400 hover:underline"
                    >
                      <ExternalLink className="w-2.5 h-2.5" />
                      <span>Промпт</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
};
