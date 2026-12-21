import React from 'react';
import { Cloud, Cpu, Globe2, Layers, ShieldCheck, Sparkles } from 'lucide-react';

export interface DomainMetricsCardProps {
  metrics: Record<string, unknown>;
  compact?: boolean;
}

function formatMetricValue(val: unknown): string {
  if (val === null || val === undefined) return '—';
  if (typeof val === 'boolean') return val ? 'Да' : 'Нет';
  if (typeof val === 'number' || typeof val === 'string') return String(val);
  if (Array.isArray(val)) {
    return val.map((v) => formatMetricValue(v)).join(', ');
  }
  if (typeof val === 'object') {
    return Object.entries(val as Record<string, unknown>)
      .map(([k, v]) => `${k}: ${formatMetricValue(v)}`)
      .join(' · ');
  }
  return String(val);
}

export const DomainMetricsCard: React.FC<DomainMetricsCardProps> = ({
  metrics,
  compact = false,
}) => {
  const entries = Object.entries(metrics || {}).filter(
    ([, v]) => v !== null && v !== undefined && v !== ''
  );
  if (entries.length === 0) return null;

  const pqcShare =
    typeof metrics.pqc_traffic_share_pct === 'number'
      ? metrics.pqc_traffic_share_pct
      : null;

  const cloudMatrix =
    metrics.cloud_readiness_matrix &&
    typeof metrics.cloud_readiness_matrix === 'object' &&
    !Array.isArray(metrics.cloud_readiness_matrix)
      ? (metrics.cloud_readiness_matrix as Record<string, unknown>)
      : metrics.cloud_matrix &&
          typeof metrics.cloud_matrix === 'object' &&
          !Array.isArray(metrics.cloud_matrix)
        ? (metrics.cloud_matrix as Record<string, unknown>)
        : null;

  const stackLayers = Array.isArray(metrics.stack_layer)
    ? metrics.stack_layer.map(String)
    : Array.isArray(metrics.stack_layers)
      ? metrics.stack_layers.map(String)
      : null;

  const jurisdictions = Array.isArray(metrics.jurisdiction_focus)
    ? metrics.jurisdiction_focus.map(String)
    : null;

  const regulatoryStage =
    typeof metrics.regulatory_stage === 'string' ? metrics.regulatory_stage : null;

  if (compact) {
    if (pqcShare !== null) {
      return (
        <div className="rounded-xl bg-emerald-500/8 dark:bg-emerald-500/12 border border-emerald-500/20 px-2.5 py-1.5 space-y-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              PQC TLS трафик
            </span>
            <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
              {pqcShare}% / порог 50%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-emerald-500/15 overflow-hidden relative">
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{ width: `${Math.min(100, Math.max(0, pqcShare))}%` }}
            />
            <span
              className="absolute top-0 bottom-0 w-0.5 bg-slate-900/40 dark:bg-white/60"
              style={{ left: '50%' }}
              title="Порог 50%"
            />
          </div>
        </div>
      );
    }

    if (cloudMatrix) {
      return (
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            <Cloud className="w-3 h-3" />
            Облака:
          </span>
          {Object.entries(cloudMatrix).map(([cloud, status]) => (
            <span
              key={cloud}
              className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20"
            >
              {cloud.toUpperCase()}: {formatMetricValue(status)}
            </span>
          ))}
        </div>
      );
    }

    if (stackLayers) {
      return (
        <div className="flex items-center gap-1 flex-wrap">
          <Layers className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
          {stackLayers.slice(0, 4).map((layer) => (
            <span
              key={layer}
              className="px-1.5 py-0.5 rounded-md text-[10px] font-mono bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20"
            >
              {layer}
            </span>
          ))}
        </div>
      );
    }

    if (jurisdictions) {
      return (
        <div className="flex items-center gap-1.5 flex-wrap">
          <Globe2 className="w-3 h-3 text-rose-600 dark:text-rose-400 shrink-0" />
          {jurisdictions.map((j) => (
            <span
              key={j}
              className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20"
            >
              {j}
            </span>
          ))}
        </div>
      );
    }

    if (regulatoryStage) {
      return (
        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-mono bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
          <Cpu className="w-3 h-3" />
          <span>{regulatoryStage}</span>
        </div>
      );
    }

    const chipEntries = entries.filter(([k]) => k !== 'summary' && k !== 'previous_score');
    if (chipEntries.length === 0) return null;

    return (
      <div className="flex items-center gap-1.5 flex-wrap">
        {chipEntries.slice(0, 3).map(([key, val]) => {
          const text = formatMetricValue(val);
          const clipped = text.length > 42 ? `${text.slice(0, 41).trimEnd()}…` : text;
          return (
            <span
              key={key}
              title={`${key}: ${text}`}
              className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-white/10 max-w-full truncate"
            >
              {key}: {clipped}
            </span>
          );
        })}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.03] p-3.5 space-y-3">
      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
        <Sparkles className="w-3.5 h-3.5 text-violet-500" />
        <span>Доменные метрики</span>
      </div>

      {pqcShare !== null && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-300">
              Доля PQC TLS трафика (Cloudflare Radar)
            </span>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
              {pqcShare}% (порог Primary: 50%)
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden relative">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
              style={{ width: `${Math.min(100, Math.max(0, pqcShare))}%` }}
            />
            <span
              className="absolute top-0 bottom-0 w-0.5 bg-slate-900/60 dark:bg-white/80"
              style={{ left: '50%' }}
            />
          </div>
        </div>
      )}

      {cloudMatrix && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {Object.entries(cloudMatrix).map(([cloud, status]) => (
            <div
              key={cloud}
              className="rounded-xl p-2.5 bg-white dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10"
            >
              <div className="text-[10px] font-mono uppercase text-slate-400">
                {cloud}
              </div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 mt-0.5">
                {formatMetricValue(status)}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {entries
          .filter(
            ([k]) =>
              k !== 'pqc_traffic_share_pct' &&
              k !== 'cloud_readiness_matrix' &&
              k !== 'cloud_matrix'
          )
          .map(([key, val]) => (
            <div
              key={key}
              className="rounded-xl p-2.5 bg-white dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10"
            >
              <div className="text-[10px] font-mono text-slate-400">{key}</div>
              <div className="text-xs font-medium text-slate-800 dark:text-slate-100 mt-0.5 break-words">
                {formatMetricValue(val)}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};
