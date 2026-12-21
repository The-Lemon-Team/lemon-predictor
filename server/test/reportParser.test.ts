import fs from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PROJECT_ROOT } from '../src/config.js';
import { parseReportArtifact } from '../src/parser/reportParser.js';

describe('reportParser on real Google Drive analytics reports', () => {
  const analyticsDir = path.join(PROJECT_ROOT, 'data', 'analytics');

  it('parses all real analytics reports without quarantine errors and validates 2026-12-19 baseline', async () => {
    const topicDirs = await fs.readdir(analyticsDir, { withFileTypes: true });
    const parsedReports = [];

    for (const dirent of topicDirs) {
      if (!dirent.isDirectory()) continue;
      const folder = path.join(analyticsDir, dirent.name);
      const files = await fs.readdir(folder);
      for (const file of files) {
        if (!file.endsWith('.md')) continue;
        const fullPath = path.join(folder, file);
        const content = await fs.readFile(fullPath, 'utf-8');
        const parsed = parseReportArtifact({
          topicId: dirent.name,
          fileName: file,
          content,
          sourcePath: fullPath,
          sourceOrigin: 'gdrive-cache',
          sourceMimeType:
            dirent.name === 'topic_memory_safe_systems' && file.startsWith('2026-12-19_')
              ? 'text/markdown'
              : 'application/vnd.google-apps.document',
        });
        parsedReports.push(parsed);
      }
    }

    expect(parsedReports.length).toBeGreaterThanOrEqual(7);

    for (const report of parsedReports) {
      expect(report.needsReview).toBe(false);
      expect(report.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(report.progressScore).toBeGreaterThan(0);
      expect(report.progressScore).toBeLessThanOrEqual(100);
      expect(report.confidenceScore).toBeGreaterThan(0);
      expect(report.confidenceScore).toBeLessThanOrEqual(1);
    }

    const baselineReports = parsedReports.filter((r) => r.date === '2026-12-19');
    expect(baselineReports.length).toBe(7);

    for (const report of baselineReports) {
      expect(report.signals.length).toBeGreaterThan(0);
      expect(report.watchpoints.length).toBeGreaterThan(0);
      expect(report.summaryBullets.length).toBeGreaterThan(0);
    }

    const pqc = baselineReports.find((r) => r.topicId === 'topic_post_quantum_crypto');
    expect(pqc?.predictionStatus).toBe('MET');
    expect(pqc?.progressScore).toBe(92);
    expect(pqc?.domainMetrics.pqc_traffic_share_pct).toBeTruthy();
    expect(pqc?.subPredictionsStatus.some((s) => s.status === 'PARTIALLY_MET')).toBe(true);

    const wasm = baselineReports.find((r) => r.topicId === 'topic_wasm_cloud_runtimes');
    expect(wasm?.quietDay).toBe(true);
    expect(wasm?.signals.length).toBeGreaterThan(0); // normalized from signals_24h
    expect(wasm?.domainMetrics.cloud_readiness_matrix).toBeTruthy();

    const smr = baselineReports.find((r) => r.topicId === 'topic_ai_datacenter_energy_smr');
    expect(smr?.confidenceScore).toBe(0.65); // normalized from "MEDIUM"
    expect(smr?.signals.length).toBeGreaterThan(0); // normalized from signals_24h

    const reg = baselineReports.find((r) => r.topicId === 'topic_ai_regulation_copyright');
    expect(reg?.confidenceScore).toBe(0.65); // normalized from "medium"
    expect(reg?.domainMetrics.jurisdiction_focus).toEqual(['US', 'EU', 'UK']);
  });

  it('quarantines malformed report cleanly without crashing and preserves markdown', () => {
    const broken = parseReportArtifact({
      topicId: 'topic_test_broken',
      fileName: '2026-12-20_topic_test_broken.md',
      content: '# Сырой отчёт без JSON\n\n## Главное за 24 часа\n- Событие А без схемы payload',
      sourcePath: '/tmp/broken.md',
      sourceOrigin: 'local',
      sourceMimeType: 'text/markdown',
    });

    expect(broken.needsReview).toBe(true);
    expect(broken.validationWarnings.length).toBeGreaterThan(0);
    expect(broken.date).toBe('2026-12-20');
    expect(broken.summaryBullets.length).toBe(1);
    expect(broken.markdownBody).toContain('Сырой отчёт без JSON');
  });
});
