import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import { CachedDriveFileMeta, RawReportArtifact } from '../types.js';

export interface LocalScanResult {
  artifacts: RawReportArtifact[];
  errors: string[];
}

export class LocalFolderAdapter {
  constructor(private readonly analyticsDir: string) {}

  async ensureDirectory(): Promise<void> {
    await fs.mkdir(this.analyticsDir, { recursive: true });
  }

  async scan(
    driveMetaByRelPath: Map<string, CachedDriveFileMeta>
  ): Promise<LocalScanResult> {
    await this.ensureDirectory();
    const artifacts: RawReportArtifact[] = [];
    const errors: string[] = [];

    let entries: fsSync.Dirent[];
    try {
      entries = await fs.readdir(this.analyticsDir, { withFileTypes: true });
    } catch (err) {
      return {
        artifacts: [],
        errors: [`Cannot read local analytics dir ${this.analyticsDir}: ${String(err)}`],
      };
    }

    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;

      const entryPath = path.join(this.analyticsDir, entry.name);
      if (entry.isDirectory()) {
        const topicId = entry.name;
        let files: fsSync.Dirent[];
        try {
          files = await fs.readdir(entryPath, { withFileTypes: true });
        } catch (err) {
          errors.push(`Cannot read topic folder ${entryPath}: ${String(err)}`);
          continue;
        }

        for (const file of files) {
          if (!file.isFile() || !file.name.toLowerCase().endsWith('.md')) continue;
          const fullPath = path.join(entryPath, file.name);
          try {
            const [content, stat] = await Promise.all([
              fs.readFile(fullPath, 'utf-8'),
              fs.stat(fullPath),
            ]);
            const relPath = path.posix.join(topicId, file.name);
            const driveMeta = driveMetaByRelPath.get(relPath);
            artifacts.push({
              topicId,
              fileName: file.name,
              content,
              sourcePath: fullPath,
              sourceOrigin: driveMeta ? 'gdrive-cache' : 'local',
              sourceMimeType: driveMeta?.mimeType || 'text/markdown',
              sourceDriveFileId: driveMeta?.fileId,
              sourceDriveFileUrl: driveMeta?.driveWebUrl,
              sourceModifiedTime: driveMeta?.modifiedTime || stat.mtime.toISOString(),
            });
          } catch (err) {
            errors.push(`Failed reading ${fullPath}: ${String(err)}`);
          }
        }
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
        // Also tolerate flat YYYY-MM-DD_topic_xxx.md dropped into root analyticsDir
        try {
          const [content, stat] = await Promise.all([
            fs.readFile(entryPath, 'utf-8'),
            fs.stat(entryPath),
          ]);
          const topicMatch = entry.name.match(/^\d{4}-\d{2}-\d{2}_(.+)\.md$/i);
          const topicId = topicMatch ? topicMatch[1] : path.basename(entry.name, '.md');
          artifacts.push({
            topicId,
            fileName: entry.name,
            content,
            sourcePath: entryPath,
            sourceOrigin: 'local',
            sourceMimeType: 'text/markdown',
            sourceModifiedTime: stat.mtime.toISOString(),
          });
        } catch (err) {
          errors.push(`Failed reading ${entryPath}: ${String(err)}`);
        }
      }
    }

    return { artifacts, errors };
  }

  watch(onChange: () => void): () => void {
    let timer: NodeJS.Timeout | null = null;
    const watchers: fsSync.FSWatcher[] = [];

    const trigger = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        onChange();
      }, 450);
    };

    try {
      if (fsSync.existsSync(this.analyticsDir)) {
        const rootWatcher = fsSync.watch(this.analyticsDir, { persistent: false }, trigger);
        watchers.push(rootWatcher);

        const subdirs = fsSync.readdirSync(this.analyticsDir, { withFileTypes: true });
        for (const dirent of subdirs) {
          if (dirent.isDirectory() && !dirent.name.startsWith('.')) {
            try {
              const subWatcher = fsSync.watch(
                path.join(this.analyticsDir, dirent.name),
                { persistent: false },
                trigger
              );
              watchers.push(subWatcher);
            } catch {
              // ignore watcher limits on individual folders
            }
          }
        }
      }
    } catch {
      // fs.watch is optional best-effort
    }

    return () => {
      if (timer) clearTimeout(timer);
      for (const w of watchers) {
        try {
          w.close();
        } catch {
          // ignore
        }
      }
    };
  }
}
