import React, { useMemo } from 'react';
import {
  Activity,
  BookOpen,
  CloudDownload,
  Compass,
  FolderSync,
  LayoutGrid,
  Loader2,
  Moon,
  Newspaper,
  Radio,
  Search,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import { CoreChipBar, CoreChipItem } from '../core';
import {
  BusCapabilities,
  PredictionStatus,
  TopicCategoryMeta,
  TopicOverview,
} from '../types';

export type PredictorViewTab = 'timeline' | 'diary' | 'catalog' | 'briefing' | 'sync';

export interface PredictorHeaderProps {
  activeTab: PredictorViewTab;
  onTabChange: (tab: PredictorViewTab) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  sseConnected: boolean;
  bus: BusCapabilities | null;
  lastSyncAt: string | null;
  isSyncing: boolean;
  onTriggerSync: (remote: boolean) => void;
  categories: TopicCategoryMeta[];
  selectedCategory: string;
  onCategoryChange: (categoryId: string) => void;
  topics: TopicOverview[];
  selectedTopicId: string;
  onTopicChange: (topicId: string) => void;
  statusFilter: PredictionStatus | 'ALL';
  onStatusFilterChange: (status: PredictionStatus | 'ALL') => void;
  onlyMoving: boolean;
  onToggleOnlyMoving: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  quarantineCount: number;
  totalUpdates: number;
}

const VIEW_TABS: Array<{
  id: PredictorViewTab;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: 'timeline', label: 'Вертикальная лента', icon: <TrendingUp className="w-3.5 h-3.5" /> },
  { id: 'diary', label: 'Дневник', icon: <BookOpen className="w-3.5 h-3.5" /> },
  { id: 'catalog', label: 'Каталог топиков', icon: <LayoutGrid className="w-3.5 h-3.5" /> },
  { id: 'briefing', label: 'Дайджест дня', icon: <Newspaper className="w-3.5 h-3.5" /> },
  { id: 'sync', label: 'Шина Drive', icon: <FolderSync className="w-3.5 h-3.5" /> },
];

const STATUS_TABS: Array<{ id: PredictionStatus | 'ALL'; label: string }> = [
  { id: 'ALL', label: 'Все статусы' },
  { id: 'MET', label: 'Исполнено (MET)' },
  { id: 'PARTIALLY_MET', label: 'Частично' },
  { id: 'NOT_MET', label: 'В процессе' },
];

export const PredictorHeader: React.FC<PredictorHeaderProps> = ({
  activeTab,
  onTabChange,
  isDarkMode,
  toggleTheme,
  sseConnected,
  bus,
  lastSyncAt,
  isSyncing,
  onTriggerSync,
  categories,
  selectedCategory,
  onCategoryChange,
  topics,
  selectedTopicId,
  onTopicChange,
  statusFilter,
  onStatusFilterChange,
  onlyMoving,
  onToggleOnlyMoving,
  searchQuery,
  onSearchChange,
  quarantineCount,
  totalUpdates,
}) => {
  const categoryChips: CoreChipItem[] = useMemo(
    () =>
      categories.map((cat) => ({
        id: cat.id,
        label: cat.label,
        icon: <span>{cat.emoji}</span>,
        count: topics.filter((t) => t.category === cat.id).length,
      })),
    [categories, topics]
  );

  const visibleTopics = useMemo(() => {
    if (!selectedCategory || selectedCategory === 'all') return topics;
    return topics.filter((t) => t.category === selectedCategory);
  }, [topics, selectedCategory]);

  const topicChips: CoreChipItem[] = useMemo(
    () =>
      visibleTopics.map((topic) => ({
        id: topic.topicId,
        label: topic.shortTitle,
        icon: <span>{topic.emoji}</span>,
        count: topic.latestUpdate ? topic.latestUpdate.progressScore : undefined,
        title: `${topic.title}${topic.latestUpdate ? ` · ${topic.latestUpdate.progressScore}/100` : ' · ожидает первого прогона'}`,
      })),
    [visibleTopics]
  );

  const formattedLastSync = useMemo(() => {
    if (!lastSyncAt) return 'не синхронизировано';
    try {
      return new Date(lastSyncAt).toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return lastSyncAt;
    }
  }, [lastSyncAt]);

  return (
    <header className="rounded-2xl bg-white/95 dark:bg-[#18222d]/95 backdrop-blur-md border border-slate-200/80 dark:border-white/[0.08] p-4 shadow-xs space-y-3.5">
      {/* Row 1: Brand + Live Bus Status + Actions */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-[#2481cc] text-white flex items-center justify-center shadow-sm shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight">
                Lemon Predictor
              </h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25">
                {bus?.mode === 'hybrid'
                  ? 'HYBRID BUS'
                  : bus?.mode === 'local'
                    ? 'LOCAL FOLDER'
                    : 'GDRIVE REMOTE'}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                  sseConnected
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
                    : 'bg-slate-100 dark:bg-white/5 text-slate-500 border-slate-200/70 dark:border-white/10'
                }`}
              >
                <Radio className={`w-2.5 h-2.5 ${sseConnected ? 'animate-pulse' : ''}`} />
                {sseConnected ? 'LIVE' : 'OFFLINE'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Верифицируемые прогнозы · {totalUpdates} срезов · синк {formattedLastSync}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            disabled={isSyncing}
            onClick={() => onTriggerSync(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#2481cc] hover:bg-[#1e6cb0] text-white transition-colors shadow-xs cursor-pointer disabled:opacity-55"
            title="Синхронизировать отчёты из Google Drive в локальный кэш"
          >
            {isSyncing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <CloudDownload className="w-3.5 h-3.5" />
            )}
            <span>Синк Drive</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title={isDarkMode ? 'Светлая тема' : 'Тёмная тема'}
            aria-label="Переключить тему"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Row 2: Main Navigation Tabs + Search */}
      <div className="flex items-center justify-between gap-2.5 flex-wrap">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-white/[0.05] border border-slate-200/60 dark:border-white/[0.08] flex-wrap">
          {VIEW_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#243242] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.id === 'sync' && quarantineCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-amber-500/20 text-amber-700 dark:text-amber-300">
                    {quarantineCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {(activeTab === 'timeline' || activeTab === 'diary' || activeTab === 'catalog') && (
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Поиск по топикам, сигналам, фактам..."
              className="w-full pl-8 pr-8 py-1.5 rounded-xl text-xs bg-slate-100/80 dark:bg-white/[0.06] border border-slate-200/70 dark:border-white/10 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                aria-label="Очистить поиск"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Row 3: Category & Topic CoreChipBars (reused from lemon-feed) */}
      {(activeTab === 'timeline' || activeTab === 'diary' || activeTab === 'catalog') && (
        <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-white/[0.06]">
          <CoreChipBar
            items={categoryChips}
            selectedId={selectedCategory}
            onSelect={(catId) => {
              onCategoryChange(catId);
              onTopicChange('');
            }}
            allChip={{
              id: 'all',
              label: 'Все категории',
              icon: <span>✨</span>,
              count: topics.length,
            }}
            endContent={
              <button
                type="button"
                onClick={onToggleOnlyMoving}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer border ${
                  onlyMoving
                    ? 'bg-emerald-600 text-white border-transparent'
                    : 'bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200/70 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10'
                }`}
                title="Скрыть тихие дни (delta = 0)"
              >
                <Activity className="w-3 h-3" />
                <span>Только с движением</span>
              </button>
            }
          />

          {(activeTab === 'timeline' || activeTab === 'diary') && (
            <>
              <CoreChipBar
                items={topicChips}
                selectedId={selectedTopicId}
                onSelect={onTopicChange}
                allChip={{
                  id: '',
                  label: 'Все топики',
                  icon: <span>🧭</span>,
                }}
                wrap={false}
              />

              <div className="flex items-center gap-1.5 flex-wrap">
                {STATUS_TABS.map((st) => {
                  const active = statusFilter === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onStatusFilterChange(st.id)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-violet-600 text-white border-transparent'
                          : 'bg-transparent text-slate-500 dark:text-slate-400 border-slate-200/80 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5'
                      }`}
                    >
                      {st.label}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </header>
  );
};
