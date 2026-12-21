import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { predictorApi } from './api/predictorApi';
import { DailyBriefingView } from './components/DailyBriefingView';
import { PredictionDetailModal } from './components/PredictionDetailModal';
import { PredictionDiaryView } from './components/PredictionDiaryView';
import { PredictionVerticalView } from './components/PredictionVerticalView';
import { PredictorHeader, PredictorViewTab } from './components/PredictorHeader';
import { SyncBusPanel } from './components/SyncBusPanel';
import { TopicsCatalogGrid } from './components/TopicsCatalogGrid';
import { VerticalPredictionFeed } from './components/VerticalPredictionFeed';
import { CoreCubesBackground, CoreLiveUpdatesBanner } from './core';
import {
  BriefingResponse,
  DailyUpdateRecord,
  OverviewResponse,
  PredictionStatus,
  SyncStatusResponse,
  TopicOverview,
} from './types';

export const App: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('lemon-predictor-theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // ignore
    }
    return false;
  });

  const [activeTab, setActiveTab] = useState<PredictorViewTab>('timeline');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(() => {
    try {
      return new URLSearchParams(window.location.search).get('topic') || '';
    } catch {
      return '';
    }
  });
  const [statusFilter, setStatusFilter] = useState<PredictionStatus | 'ALL'>('ALL');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [onlyMoving, setOnlyMoving] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [feedItems, setFeedItems] = useState<DailyUpdateRecord[]>([]);
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [briefing, setBriefing] = useState<BriefingResponse | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatusResponse | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [sseConnected, setSseConnected] = useState<boolean>(false);
  const [pendingLiveCount, setPendingLiveCount] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedUpdate, setSelectedUpdate] = useState<DailyUpdateRecord | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('lemon-predictor-theme', isDarkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDarkMode]);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [ov, feed, br, sync] = await Promise.all([
        predictorApi.getOverview(),
        predictorApi.getFeed({
          topicId: selectedTopicId || undefined,
          category: selectedCategory,
          status: statusFilter,
          date: selectedDate || undefined,
          onlyMoving,
          search: searchQuery,
        }),
        predictorApi.getBriefing(selectedDate || undefined),
        predictorApi.getSyncStatus(),
      ]);
      setOverview(ov);
      setFeedItems(feed.items);
      setAvailableDates(feed.availableDates);
      setBriefing(br);
      setSyncStatus(sync);
    } catch (err) {
      setErrorMsg(`Не удалось загрузить данные Predictor API: ${String(err)}`);
    } finally {
      setIsLoading(false);
    }
  }, [selectedTopicId, selectedCategory, statusFilter, selectedDate, onlyMoving, searchQuery]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  // SSE Live Subscription
  useEffect(() => {
    const es = new EventSource('/api/stream');
    es.addEventListener('connected', () => setSseConnected(true));
    es.addEventListener('sync_completed', (ev) => {
      try {
        const data = JSON.parse((ev as MessageEvent).data) as { addedCount?: number };
        setPendingLiveCount((prev) => prev + Math.max(1, data.addedCount || 0));
      } catch {
        setPendingLiveCount((prev) => prev + 1);
      }
    });
    es.onerror = () => setSseConnected(false);

    return () => {
      es.close();
    };
  }, []);

  const handleTriggerSync = async (remote: boolean) => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      const res = await predictorApi.triggerSync(remote);
      setSyncStatus(res.status);
      setPendingLiveCount(0);
      await loadAll();
    } catch (err) {
      setErrorMsg(`Ошибка синхронизации: ${String(err)}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const topicsById = useMemo(() => {
    const map = new Map<string, TopicOverview>();
    for (const t of overview?.topics || []) {
      map.set(t.topicId, t);
    }
    return map;
  }, [overview]);

  const activeTopic = selectedTopicId ? topicsById.get(selectedTopicId) || null : null;

  const handleSelectTopicFromCatalog = (topicId: string) => {
    setSelectedTopicId(topicId);
    setActiveTab('timeline');
  };

  const handleBriefingDate = async (date: string) => {
    try {
      const br = await predictorApi.getBriefing(date);
      setBriefing(br);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen relative">
      {/* Reused Lemon-Feed Pixel Cubes Background */}
      <CoreCubesBackground variant="watchers" />

      <div className="relative z-10 max-w-6xl mx-auto px-3 sm:px-5 py-4 sm:py-6 space-y-4">
        <PredictorHeader
          activeTab={activeTab}
          onTabChange={setActiveTab}
          isDarkMode={isDarkMode}
          toggleTheme={() => setIsDarkMode((v) => !v)}
          sseConnected={sseConnected}
          bus={overview?.bus || null}
          lastSyncAt={overview?.lastSyncAt || null}
          isSyncing={isSyncing}
          onTriggerSync={handleTriggerSync}
          categories={overview?.categories || []}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          topics={overview?.topics || []}
          selectedTopicId={selectedTopicId}
          onTopicChange={setSelectedTopicId}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          onlyMoving={onlyMoving}
          onToggleOnlyMoving={() => setOnlyMoving((v) => !v)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          quarantineCount={overview?.stats.quarantineCount || 0}
          totalUpdates={overview?.stats.totalUpdates || 0}
        />

        <CoreLiveUpdatesBanner
          count={pendingLiveCount}
          label={`Шина обновила прогнозы (+${pendingLiveCount})`}
          onApply={() => {
            setPendingLiveCount(0);
            void loadAll();
          }}
          onDismiss={() => setPendingLiveCount(0)}
        />

        {errorMsg && (
          <div className="rounded-2xl p-3.5 bg-rose-500/10 border border-rose-500/25 text-xs text-rose-700 dark:text-rose-200 flex items-center justify-between gap-3">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => void loadAll()}
              className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer shrink-0"
            >
              Повторить
            </button>
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="space-y-4">
            {activeTopic ? (
              <PredictionVerticalView
                topic={activeTopic}
                updates={feedItems}
                onBackToAll={() => setSelectedTopicId('')}
                onOpenRawModal={setSelectedUpdate}
                onSwitchToDiary={() => setActiveTab('diary')}
                isLoading={isLoading}
              />
            ) : (
              <VerticalPredictionFeed
                items={feedItems}
                topicsById={topicsById}
                availableDates={availableDates}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                selectedTopicId={selectedTopicId}
                onSelectTopic={setSelectedTopicId}
                onOpenDetail={setSelectedUpdate}
                isLoading={isLoading}
              />
            )}
          </div>
        )}

        {activeTab === 'diary' && (
          <PredictionDiaryView
            items={feedItems}
            topicsById={topicsById}
            activeTopic={activeTopic}
            availableDates={availableDates}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onSelectTopic={setSelectedTopicId}
            onOpenDetail={setSelectedUpdate}
            onSwitchToVertical={() => setActiveTab('timeline')}
            isLoading={isLoading}
          />
        )}

        {activeTab === 'catalog' && (
          <TopicsCatalogGrid
            categories={overview?.categories || []}
            topics={overview?.topics || []}
            selectedCategory={selectedCategory}
            onlyMoving={onlyMoving}
            searchQuery={searchQuery}
            onSelectTopic={handleSelectTopicFromCatalog}
          />
        )}

        {activeTab === 'briefing' && (
          <DailyBriefingView
            briefing={briefing}
            topicsById={topicsById}
            onSelectDate={handleBriefingDate}
            onOpenDetail={setSelectedUpdate}
          />
        )}

        {activeTab === 'sync' && (
          <SyncBusPanel
            status={syncStatus}
            isSyncing={isSyncing}
            onSyncRemote={() => void handleTriggerSync(true)}
            onRescanLocal={() => void handleTriggerSync(false)}
          />
        )}
      </div>

      <PredictionDetailModal
        update={selectedUpdate}
        topic={selectedUpdate ? topicsById.get(selectedUpdate.topicId) : undefined}
        onClose={() => setSelectedUpdate(null)}
        onFocusTopic={(topicId) => {
          setSelectedTopicId(topicId);
          setActiveTab('timeline');
        }}
      />
    </div>
  );
};
