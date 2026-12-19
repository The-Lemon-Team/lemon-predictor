import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CloudDownload,
  Database,
  ExternalLink,
  FolderOpen,
  HardDrive,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { SyncStatusResponse } from '../types';

export interface SyncBusPanelProps {
  status: SyncStatusResponse | null;
  isSyncing: boolean;
  onSyncRemote: () => void;
  onRescanLocal: () => void;
}

export const SyncBusPanel: React.FC<SyncBusPanelProps> = ({
  status,
  isSyncing,
  onSyncRemote,
  onRescanLocal,
}) => {
  if (!status) {
    return (
      <div className="p-8 rounded-2xl bg-white/80 dark:bg-[#18222d]/80 text-center text-xs text-slate-400">
        Загрузка статуса гибридной шины...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Bus Config & Actions */}
      <section className="rounded-2xl bg-white/95 dark:bg-[#18222d]/95 border border-slate-200/80 dark:border-white/[0.08] p-4 sm:p-5 space-y-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              Гибридная шина данных (Google Drive ↔ Локальный кэш)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Поддержка экспорта Google Docs (`application/vnd.google-apps.document`) и raw `text/markdown`, кэш по `modifiedTime` и `fs.watch` на локальную папку.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              disabled={isSyncing}
              onClick={onRescanLocal}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>Сканировать папку</span>
            </button>

            <button
              type="button"
              disabled={isSyncing}
              onClick={onSyncRemote}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#2481cc] hover:bg-[#1e6cb0] text-white shadow-xs cursor-pointer disabled:opacity-50"
            >
              {isSyncing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CloudDownload className="w-3.5 h-3.5" />
              )}
              <span>Синхронизировать с Google Drive сейчас</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          <div className="rounded-xl p-3 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.07]">
            <div className="text-[10px] font-mono uppercase text-slate-400 inline-flex items-center gap-1">
              <Database className="w-3 h-3" />
              PostgreSQL
            </div>
            <div className="font-mono font-bold text-slate-800 dark:text-slate-100 mt-1">
              {status.database?.connected
                ? `${status.database.host}:${status.database.port}`
                : status.database?.engine || 'memory'}
            </div>
            {status.database?.counts && (
              <div className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                {status.database.database} · {status.database.counts.dailyUpdates} срезов ·{' '}
                {status.database.counts.signals} сигн.
              </div>
            )}
          </div>

          <div className="rounded-xl p-3 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.07]">
            <div className="text-[10px] font-mono uppercase text-slate-400 inline-flex items-center gap-1">
              <HardDrive className="w-3 h-3" />
              Режим и драйвер
            </div>
            <div className="font-mono font-bold text-slate-800 dark:text-slate-100 mt-1">
              {status.bus.mode} · driver: {status.bus.remoteDriver}
            </div>
          </div>

          <div className="rounded-xl p-3 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.07]">
            <div className="text-[10px] font-mono uppercase text-slate-400 inline-flex items-center gap-1">
              <FolderOpen className="w-3 h-3" />
              Локальная папка / кэш
            </div>
            <div className="font-mono text-[11px] text-slate-700 dark:text-slate-200 mt-1 break-all">
              {status.bus.localAnalyticsDir}
            </div>
          </div>

          <div className="rounded-xl p-3 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.07]">
            <div className="text-[10px] font-mono uppercase text-slate-400">
              Google Drive Analytics Folder
            </div>
            <a
              href={`https://drive.google.com/drive/folders/${status.bus.gdriveAnalyticsFolderId}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[11px] text-[#2481cc] dark:text-sky-400 hover:underline mt-1"
            >
              <span>{status.bus.gdriveAnalyticsFolderId}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </section>

      {/* Quarantine (needs_review) */}
      <section className="rounded-2xl bg-white/95 dark:bg-[#18222d]/95 border border-slate-200/80 dark:border-white/[0.08] p-4 space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
          <span>Карантин валидации (needs_review: {status.quarantine.length})</span>
        </h3>
        {status.quarantine.length === 0 ? (
          <div className="text-xs text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Все отчёты прошли нормализацию схемы без ошибок.</span>
          </div>
        ) : (
          <div className="space-y-2">
            {status.quarantine.map((q) => (
              <div
                key={q.id}
                className="rounded-xl p-3 bg-amber-500/10 border border-amber-500/25 text-xs space-y-1"
              >
                <div className="font-mono font-bold text-amber-800 dark:text-amber-200">
                  {q.topicId} / {q.fileName}
                </div>
                <ul className="list-disc pl-4 text-amber-800/90 dark:text-amber-200/90">
                  {q.reasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Sync Runs History */}
      <section className="rounded-2xl bg-white/95 dark:bg-[#18222d]/95 border border-slate-200/80 dark:border-white/[0.08] p-4 space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Журнал синхронизаций ({status.syncRuns.length})
        </h3>
        <div className="space-y-2">
          {status.syncRuns.slice(0, 10).map((run) => (
            <div
              key={run.id}
              className="rounded-xl p-3 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.07] text-xs space-y-1"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 font-mono">
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      run.status === 'SUCCESS'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : run.status === 'PARTIAL'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {run.status}
                  </span>
                  <span className="text-slate-500">{run.trigger}</span>
                  <span className="text-slate-400">({run.mode})</span>
                </div>
                <span className="font-mono text-[11px] text-slate-400">
                  {new Date(run.finishedAt).toLocaleString('ru-RU')}
                </span>
              </div>
              <p className="text-slate-700 dark:text-slate-200">{run.message}</p>
              {run.errors.length > 0 && (
                <ul className="list-disc pl-4 text-[11px] text-rose-600 dark:text-rose-300">
                  {run.errors.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
