import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { PredictorConfig } from '../config.js';
import { CachedDriveFileMeta, PersistedSyncState } from '../types.js';

const execFileAsync = promisify(execFile);

const GOOGLE_DOC_MIME = 'application/vnd.google-apps.document';
const GOOGLE_FOLDER_MIME = 'application/vnd.google-apps.folder';

interface DriveFileEntry {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface RemoteSyncOutcome {
  driverUsed: 'cli' | 'api' | 'unavailable';
  scannedFiles: number;
  updatedFiles: number;
  skippedUnchanged: number;
  errors: string[];
  updatedDriveFiles: Record<string, CachedDriveFileMeta>;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRateLimitError(err: unknown): boolean {
  const msg = String(err || '').toLowerCase();
  return (
    msg.includes('rate_limit_exceeded') ||
    msg.includes('ratelimitexceeded') ||
    msg.includes('quota exceeded') ||
    msg.includes('429')
  );
}

export class GDriveRemoteAdapter {
  constructor(private readonly config: PredictorConfig) {}

  async detectAvailableDriver(): Promise<'cli' | 'api' | 'unavailable'> {
    if (this.config.gdriveRemoteDriver === 'api') {
      return this.config.gdriveAccessToken ? 'api' : 'unavailable';
    }

    if (this.config.gdriveRemoteDriver === 'cli' || this.config.gdriveRemoteDriver === 'auto') {
      try {
        await execFileAsync('gdrive', ['--version'], { timeout: 5000 });
        return 'cli';
      } catch {
        if (this.config.gdriveRemoteDriver === 'auto' && this.config.gdriveAccessToken) {
          return 'api';
        }
        return 'unavailable';
      }
    }

    return 'unavailable';
  }

  async syncToLocalCache(state: PersistedSyncState): Promise<RemoteSyncOutcome> {
    const driver = await this.detectAvailableDriver();
    const updatedDriveFiles: Record<string, CachedDriveFileMeta> = { ...state.driveFiles };

    if (driver === 'unavailable') {
      return {
        driverUsed: 'unavailable',
        scannedFiles: 0,
        updatedFiles: 0,
        skippedUnchanged: 0,
        errors: [
          'Удалённый драйвер Google Drive недоступен (не найден CLI `gdrive` и не задан `GDRIVE_ACCESS_TOKEN`). Работаем из локального кэша.',
        ],
        updatedDriveFiles,
      };
    }

    const errors: string[] = [];
    let scannedFiles = 0;
    let updatedFiles = 0;
    let skippedUnchanged = 0;

    let topicFolders: DriveFileEntry[] = [];
    try {
      const items = await this.listFolder(driver, this.config.gdriveAnalyticsFolderId);
      topicFolders = items.filter((item) => item.mimeType === GOOGLE_FOLDER_MIME);
    } catch (err) {
      return {
        driverUsed: driver,
        scannedFiles: 0,
        updatedFiles: 0,
        skippedUnchanged: 0,
        errors: [`Не удалось прочитать папку Analytics в Google Drive: ${String(err)}`],
        updatedDriveFiles,
      };
    }

    for (const folder of topicFolders) {
      const topicId = folder.name;
      let files: DriveFileEntry[] = [];
      try {
        await sleep(Math.min(this.config.gdriveRequestDelayMs, 400));
        files = await this.listFolder(driver, folder.id);
      } catch (err) {
        errors.push(`Ошибка чтения папки ${topicId} (${folder.id}): ${String(err)}`);
        continue;
      }

      const reportFiles = files.filter(
        (f) =>
          f.mimeType !== GOOGLE_FOLDER_MIME &&
          (f.name.toLowerCase().endsWith('.md') || f.mimeType === GOOGLE_DOC_MIME)
      );

      for (const file of reportFiles) {
        scannedFiles += 1;
        const normalizedFileName = file.name.toLowerCase().endsWith('.md')
          ? file.name
          : `${file.name}.md`;
        const relPath = path.posix.join(topicId, normalizedFileName);
        const targetDir = path.join(this.config.localAnalyticsDir, topicId);
        const targetPath = path.join(targetDir, normalizedFileName);

        const prev = updatedDriveFiles[file.id];
        const existsLocally = await fs
          .access(targetPath)
          .then(() => true)
          .catch(() => false);

        if (
          prev &&
          existsLocally &&
          file.modifiedTime &&
          prev.modifiedTime === file.modifiedTime
        ) {
          skippedUnchanged += 1;
          continue;
        }

        try {
          await fs.mkdir(targetDir, { recursive: true });
          await this.fetchFileWithBackoff(driver, file, targetPath);

          const driveWebUrl =
            file.webViewLink ||
            (file.mimeType === GOOGLE_DOC_MIME
              ? `https://docs.google.com/document/d/${file.id}/edit`
              : `https://drive.google.com/file/d/${file.id}/view`);

          updatedDriveFiles[file.id] = {
            fileId: file.id,
            topicId,
            name: normalizedFileName,
            mimeType: file.mimeType,
            modifiedTime: file.modifiedTime || new Date().toISOString(),
            localRelativePath: relPath,
            driveWebUrl,
            syncedAt: new Date().toISOString(),
          };
          updatedFiles += 1;
        } catch (err) {
          errors.push(`Не удалось выгрузить ${topicId}/${file.name}: ${String(err)}`);
        }

        if (this.config.gdriveRequestDelayMs > 0) {
          await sleep(this.config.gdriveRequestDelayMs);
        }
      }
    }

    return {
      driverUsed: driver,
      scannedFiles,
      updatedFiles,
      skippedUnchanged,
      errors,
      updatedDriveFiles,
    };
  }

  private async listFolder(
    driver: 'cli' | 'api',
    folderId: string
  ): Promise<DriveFileEntry[]> {
    if (driver === 'cli') {
      const { stdout } = await execFileAsync(
        'gdrive',
        ['readonly', 'ls', folderId, '--max', '200', '--json'],
        { timeout: 25000, maxBuffer: 5 * 1024 * 1024 }
      );
      const parsed = JSON.parse(stdout);
      const rawList: Array<Record<string, unknown>> = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed.files)
          ? parsed.files
          : [];
      return rawList
        .map((row) => ({
          id: String(row.id || ''),
          name: String(row.name || ''),
          mimeType: String(row.mimeType || row.mime_type || ''),
          modifiedTime: row.modifiedTime
            ? String(row.modifiedTime)
            : row.modified_time
              ? String(row.modified_time)
              : undefined,
          webViewLink: row.webViewLink
            ? String(row.webViewLink)
            : row.web_view_link
              ? String(row.web_view_link)
              : undefined,
        }))
        .filter((f) => f.id && f.name);
    }

    const token = this.config.gdriveAccessToken;
    if (!token) throw new Error('GDRIVE_ACCESS_TOKEN is not set');

    const query = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
    const fields = encodeURIComponent(
      'files(id,name,mimeType,modifiedTime,webViewLink)'
    );
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=${query}&fields=${fields}&pageSize=200`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Drive API list ${res.status}: ${body.slice(0, 300)}`);
    }
    const data = (await res.json()) as { files?: DriveFileEntry[] };
    return data.files || [];
  }

  private async fetchFileWithBackoff(
    driver: 'cli' | 'api',
    file: DriveFileEntry,
    targetPath: string
  ): Promise<void> {
    const maxAttempts = 3;
    let attempt = 0;

    while (attempt < maxAttempts) {
      attempt += 1;
      try {
        await this.fetchFileOnce(driver, file, targetPath);
        return;
      } catch (err) {
        if (attempt < maxAttempts && isRateLimitError(err)) {
          await sleep(2500 * attempt);
          continue;
        }
        throw err;
      }
    }
  }

  private async fetchFileOnce(
    driver: 'cli' | 'api',
    file: DriveFileEntry,
    targetPath: string
  ): Promise<void> {
    const isGoogleDoc = file.mimeType === GOOGLE_DOC_MIME;

    if (driver === 'cli') {
      if (isGoogleDoc) {
        await execFileAsync(
          'gdrive',
          ['readonly', 'export', file.id, targetPath, '--format', 'md'],
          { timeout: 30000 }
        );
      } else {
        await execFileAsync(
          'gdrive',
          ['readonly', 'download', file.id, '--out', targetPath],
          { timeout: 30000 }
        );
      }
      return;
    }

    const token = this.config.gdriveAccessToken;
    if (!token) throw new Error('GDRIVE_ACCESS_TOKEN is not set');

    const url = isGoogleDoc
      ? `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}/export?mimeType=text/markdown`
      : `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}?alt=media`;

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Drive API fetch ${res.status}: ${body.slice(0, 300)}`);
    }
    const text = await res.text();
    await fs.writeFile(targetPath, text, 'utf-8');
  }
}
