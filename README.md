# Lemon Predictor (`lemon-predictor`)

Отдельное приложение экосистемы **LemonStack** для верифицируемого ежедневного трекинга долгосрочных прогнозов и трендов (задача `GEN-54`, продолжение `GEN-50`).

## Архитектура

- **База данных PostgreSQL (`server/src/db/postgresRepository.ts`, `docker-compose.yml`)**:
  - Развёрнута в Docker на `192.168.1.100:5449` (`lemon-predictor-postgres`, БД `lemon_predictor_db`, volume `lemon_predictor_pgdata`).
  - 6 реляционных таблиц: `predictor_topics`, `predictor_daily_updates`, `predictor_signals`, `predictor_watchpoints`, `predictor_drive_files`, `predictor_sync_runs`.
  - Автоматическая идемпотентная инициализация схемы при старте сервера.
- **Гибридная шина Google Drive (`server/src/bus/`)**:
  - `LocalFolderAdapter` — читает и отслеживает (`fs.watch`) локальную папку `data/analytics/{topic_id}/*.md`.
  - `GDriveRemoteAdapter` — подключается к папке `/Predictions/Analytics/` в Google Drive (поддержка `gdrive` CLI и прямого Drive REST API через `GDRIVE_ACCESS_TOKEN`), экспортирует Google Docs (`application/vnd.google-apps.document`) в `text/markdown`, скачивает чистый `.md`, пропускает неизменённые файлы по `modifiedTime` и бережно работает с rate-limit (`backoff` + пауза между запросами).
  - `HybridPredictionBus` — объединяет оба режима и хранит индекс кэша и историю синхронизаций в `data/sync-state.json`.
- **Отказоустойчивый парсер-нормализатор (`server/src/parser/reportParser.ts`)**:
  - Поддерживает оба формата отчётов (экспорт Google Docs с искажённым YAML frontmatter и чистый `.md`).
  - Извлекает каноническую структуру из `## Machine-Readable Payload`, нормализует `signals` / `signals_24h`, числовой и строковый `confidence`, `delta`, `is_baseline`, `quiet_day`, `watchpoints`, `domain_metrics`, а при неполном JSON извлекает тезисы из Markdown и отправляет файл в карантин `needs_review`, не ломая пайплайн.
- **Фронтенд (`web/`)**:
  - Перенесённые примитивы ядра и облицовка `lemon-feed` (`CoreCubesBackground`, `CoreChipBar`, `CoreLiveUpdatesBanner`, шапка в стиле `WatchersHeader`, портальное окно детализации).
  - **Вертикальный feed прогнозов (`VerticalPredictionFeed`)** в духе `board-feed-view` из `lemon-boards`: центральная пунктирная ось дат, sticky-плашки дат, цветные узлы вектора (`UP` / `FLAT` / `DOWN` / `MET`) со сводкой и прогресс-баром на каждой точке, сворачиваемая стопка «Тихих дней».
  - Адаптивные виджеты `domain_metrics` (PQC TLS 73% vs порог 50%, Wasm cloud matrix, CUDA stack layers, юрисдикции AI Regulation, стадии SMR), каталог всех 11 топиков, Daily Briefing и экран статуса шины / карантина.

## Запуск

- API: порт `3080` (`http://localhost:3080/api/health`)
- Web UI: порт `4280` (`http://localhost:4280`)

```bash
# Установка зависимостей
pnpm install
pnpm --dir server install
pnpm --dir web install

# Тесты парсера на реальных отчётах Drive
pnpm run test:server

# Запуск API + Web вместе
pnpm run dev
```
