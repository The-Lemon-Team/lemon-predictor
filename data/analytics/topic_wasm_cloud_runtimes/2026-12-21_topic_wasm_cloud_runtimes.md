---

## date: 2026-12-21 topic\_id: topic\_wasm\_cloud\_runtimes prediction\_status: PARTIALLY\_MET progress\_score: 46 delta: 0 direction: FLAT confidence: 0.85 quiet\_day: true

# Эволюция сред исполнения (Wasm и альтернативы контейнерам) — Ежедневный аудит (2026-12-21)

## Карточка обновления

- **Дата:** 2026-12-21 (окно мониторинга: 2026-12-20 — 2026-12-21)  
- **Топик:** Эволюция сред исполнения (Wasm и альтернативы контейнерам) (`topic_wasm_cloud_runtimes`)  
- **Статус Prediction:** `PARTIALLY_MET`  
- **Индекс прогресса:** `46 / 100` (предыдущий: `46`, дельта: `0`, направление: `FLAT`, уверенность: `0.85`)  
- **Тихий день (`quiet_day`):** `true`  
- **Главное за 24 часа:** Новых GA-запусков WASI-рантаймов у гиперскейлеров (AWS, GCP, Azure), вех WASI 1.0 или нативных изменений в Kubernetes/containerd за последние 24 часа не зафиксировано — применён протокол тихого дня (`FLAT`, `delta: 0`). Плановый мажорный релиз **Wasmtime 52.0.0** (сдвинутый с воскресенья 20 декабря на рабочий понедельник) на момент среза (11:35 UTC) ещё не опубликован на GitHub Releases. Параллельно в базах CVE проиндексирована серия идентификаторов для Wasmtime (`CVE-2026-156166` – `CVE-2026-156178`, включая `CVE-2026-156167`), но все они относятся к уже закрытым ранее в декабре уязвимостям (исправлены в `51.0.1`/`51.0.2`, `50.0.4`/`50.0.5`, `48.0.11`/`48.0.12`).

## Матрица готовности облаков и стандартов (на 2026-12-21)

| Платформа / Стандарт | Статус | Детали |
| :---- | :---- | :---- |
| **AWS** | `no_native_ga_compute` | Нативного GA WASI-рантайма в Lambda/EKS нет; фокус на Firecracker/Nitro. Wasm в EKS доступен через сторонние shims (SpinKube, wasmCloud). |
| **Google Cloud (GCP)** | `proxy_wasm_plugins_ga` | Нативного WASI-компьюта в Cloud Run/GKE нет; в GA работают только Proxy-Wasm плагины в Service Extensions. |
| **Microsoft Azure** | `aks_wasi_retired` | AKS WASI node pools закрыты (retired); рекомендуется сторонний SpinKube через Azure Marketplace. |
| **WASI / Component Model** | `wasi_0_3_stable` | WASI 0.3.x (нативный async) стабилен; дата финализации WASI 1.0 не объявлена. |
| **Kubernetes / containerd** | `shim_via_runwasi` | Запуск через `containerd/runwasi` и `RuntimeClass` (SpinKube, wasmCloud); изменений за 24 часа нет. |

## Верифицированные сигналы (окно 24 часа)

- Значимых критических или умеренных продуктовых/стандартизационных сигналов не зафиксировано.

## Дедупликация и отфильтрованный шум

- **Индексация CVE для Wasmtime (`CVE-2026-156167` и смежные `CVE-2026-156166`–`CVE-2026-156178`, 19–20 декабря, [CVE.org](https://www.cve.org/CVERecord?id=CVE-2026-156167), [OX.Radar](https://www.ox.security/ox-radar/cve/CVE-2026-156167/)):** ретроактивная публикация CVE для ошибок Component Model и `table.grow`, которые уже устранены в релизах `Wasmtime 51.0.1`/`51.0.2`, `50.0.4` и `48.0.11` (ранее учтено в отчёте за `2026-12-19`). Новых незакрытых zero-day в Wasmtime нет.  
- **События вне окна / минорный контекст:** `fsharp-wasm` (компиляция F\# в WasmGC, 18 декабря — ранний комьюнити-проект вне 24-часового окна), `HostFall` PoC для QEMU (20 декабря — не относится к Wasm-рантаймам).

## Watchpoints

- **2026-12-21 / 2026-12-22:** публикация финального релиза **Wasmtime 52.0.0** ([GitHub Releases](https://github.com/bytecodealliance/wasmtime/releases)) и перевод ветки **Wasmtime 50.0.0** в статус EOL ([Release Process](https://docs.wasmtime.dev/stability-release.html)).  
- **2027-01-20:** EOL для ветки Wasmtime 51.0.0.  
- **2027-02-09:** плановый релиз WASI 0.3.4 и дальнейшее движение к дорожной карте WASI 1.0.

## Machine-Readable Payload

```json
{
  "schema_version": "1.0",
  "date": "2026-12-21",
  "topic_id": "topic_wasm_cloud_runtimes",
  "prediction_status": "PARTIALLY_MET",
  "progress_score": 46,
  "previous_progress_score": 46,
  "delta": 0,
  "direction": "FLAT",
  "confidence": 0.85,
  "quiet_day": true,
  "summary_bullets": [
    "Тихий день: новых GA-анонсов от AWS, GCP или Azure, вех WASI 1.0 и нативных релизов Kubernetes/containerd за 24 часа не зафиксировано; индекс сохранён на 46/100 (FLAT).",
    "Плановый релиз Wasmtime 52.0.0 (перенесённый с воскресенья 20 декабря) на момент среза 11:35 UTC ещё не опубликован на GitHub Releases.",
    "Проиндексированные 19–20 декабря CVE для Wasmtime (включая CVE-2026-156167) относятся к уже исправленным ранее в декабре версиям (51.0.1/51.0.2, 50.0.4, 48.0.11) и не меняют оценку."
  ],
  "impact_analysis": "Матрица готовности трёх гиперскейлеров и статус WASI/runwasi за 24 часа не изменились; применён протокол тихого дня (delta = 0, direction = FLAT).",
  "signals": [],
  "watchpoints": [
    {
      "target_date": "2026-12-21",
      "event": "Публикация Wasmtime 52.0.0 и переход Wasmtime 50.0.0 в EOL",
      "category": "runtime"
    },
    {
      "target_date": "2027-01-20",
      "event": "EOL для ветки Wasmtime 51.0.0",
      "category": "runtime"
    },
    {
      "target_date": "2027-02-09",
      "event": "Плановый релиз WASI 0.3.4 и обновления дорожной карты WASI 1.0",
      "category": "standard"
    }
  ],
  "domain_metrics": {
    "cloud_matrix": {
      "aws": "no_native_ga_compute",
      "gcp": "proxy_wasm_plugins_ga",
      "azure": "aks_wasi_retired"
    }
  }
}
```

