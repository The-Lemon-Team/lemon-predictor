import {
  BriefingResponse,
  FeedResponse,
  OverviewResponse,
  SyncRunRecord,
  SyncStatusResponse,
} from '../types';

export interface FeedFilterParams {
  topicId?: string;
  category?: string;
  status?: string;
  date?: string;
  onlyMoving?: boolean;
  search?: string;
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status}: ${text || res.statusText}`);
  }
  return (await res.json()) as T;
}

export const predictorApi = {
  getOverview(): Promise<OverviewResponse> {
    return fetchJson<OverviewResponse>('/api/overview');
  },

  getFeed(params: FeedFilterParams = {}): Promise<FeedResponse> {
    const query = new URLSearchParams();
    if (params.topicId) query.set('topicId', params.topicId);
    if (params.category && params.category !== 'all') query.set('category', params.category);
    if (params.status && params.status !== 'ALL') query.set('status', params.status);
    if (params.date) query.set('date', params.date);
    if (params.onlyMoving) query.set('onlyMoving', 'true');
    if (params.search?.trim()) query.set('search', params.search.trim());
    const qs = query.toString();
    return fetchJson<FeedResponse>(`/api/feed${qs ? `?${qs}` : ''}`);
  },

  getBriefing(date?: string): Promise<BriefingResponse> {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    return fetchJson<BriefingResponse>(`/api/briefing${qs}`);
  },

  getSyncStatus(): Promise<SyncStatusResponse> {
    return fetchJson<SyncStatusResponse>('/api/sync/status');
  },

  triggerSync(remote = true): Promise<{ syncRun: SyncRunRecord; status: SyncStatusResponse }> {
    return fetchJson('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ remote }),
    });
  },
};
