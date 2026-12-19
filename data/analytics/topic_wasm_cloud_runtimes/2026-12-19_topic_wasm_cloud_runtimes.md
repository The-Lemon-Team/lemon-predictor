---

## date: 2026-12-19 topic\_id: topic\_wasm\_cloud\_runtimes prediction\_status: PARTIALLY\_MET progress\_score: 46 delta: 0 direction: FLAT confidence: 0.80 quiet\_day: true

# Ежедневная аналитика Predictions: Эволюция сред исполнения (Wasm и альтернативы контейнерам)

**Дата:** 2026-12-19 (окно мониторинга: 2026-12-18 — 2026-12-19)  
**Статус прогноза:** `PARTIALLY_MET`  
**Индекс прогресса:** `46 / 100` (`delta: 0`, `direction: FLAT` — базовый замер; предыдущая сводка в папке отсутствовала)  
**Уровень уверенности:** `0.80`  
**Тип дня:** Тихий день (`quiet_day: true` — без критических сигналов за 24 часа)

---

## Резюме дня

За последние 24 часа критических событий (GA-запусков в гиперскейлерах, вех WASI 1.0 или нативного включения Wasm в релиз Kubernetes/containerd) не зафиксировано. Главные события окна носят исследовательский и поддерживающий характер: завершилась конференция ACM Middleware 2026 и воркшоп Bytecode Alliance **WACE 2026** (с докладом по I/O-расширяемым Wasm-контейнерам *Peridot*), вышел препринт с бенчмарком Envoy Proxy-Wasm фильтра для планирования трафика в Kubernetes, а патч-релиз **Wasmtime 51.0.2** (от 17 декабря) разошёлся по пакетным зеркалам.

В целом к концу 2026 года картина остаётся противоречивой: стандартизация сделала крупный шаг вперёд (**WASI 0.3** с нативным async в Component Model ратифицирован в июне 2026 и включён по умолчанию в Wasmtime 46+), но массовой замены контейнеров в гиперскейл-облаках не происходит — напротив, Azure ранее закрыла AKS WASI node pools, а Docker перевёл Wasm workloads в статус deprecated.

---

## Матрица готовности облаков и стандартов (на 2026-12-19)

| Платформа / Стандарт | Текущий статус | Детали и ограничения |
| :---- | :---- | :---- |
| **AWS** | Нет нативного GA-компьюта | Управляемого WASI-рантайма в Lambda/EKS нет. Основная ставка — MicroVM Firecracker и Nitro (в ноябре 2026 представлены Nitro Sandboxes для контейнеров). Wasm на EKS возможен только через сторонние shims (SpinKube, wasmCloud). |
| **Google Cloud (GCP)** | Нишевый GA (плагины) | Нет нативного WASI-компьюта в Cloud Run или GKE. В GA работает **Service Extensions** (Proxy-Wasm плагины для Cloud Load Balancing и Cloud CDN). Для нагрузок на GKE требуются сторонние операторы. |
| **Microsoft Azure** | Откат (Preview закрыт) | **AKS WASI node pools** официально закрыты (retired) в мае 2025 года. Microsoft рекомендует разворачивать сторонний **SpinKube** через Azure Marketplace. |
| **WASI & Component Model** | **WASI 0.3.x стабилен** (1.0 нет) | WASI 0.3.0 с нативным async (`async func`, `stream<T>`, `future<T>`) ратифицирован 11.06.2026; 0.3.1 вышел 11.08.2026; 0.3.2/0.3.3 идут по двухмесячному релизному циклу (0.3.4 запланирован на 09.02.2027). Даты релиза WASI 1.0 нет. |
| **Kubernetes / containerd / Docker** | Смешанный (shim-подход) | Работа через `containerd`/`runwasi` и `RuntimeClass` (SpinKube — CNCF Sandbox, wasmCloud — CNCF Incubating). Docker Desktop перевёл Wasm workloads в статус **deprecated**. |

---

## Сигналы за последние 24 часа (2026-12-18 — 2026-12-19)

### Критические сигналы

*Не зафиксировано.*

### Умеренные сигналы

1. **Завершение WACE 2026 (Bytecode Alliance Research Workshop) и ACM Middleware 2026** *(18 декабря 2026\)*  
     
   - **Суть:** В Таррагоне завершился воркшоп по WebAssembly для облаков и edge (WACE 2026\) и основная программа ACM Middleware 2026\. В секции *Containers and Serverless Computing* (18 декабря) представлена система *Peridot: An I/O-Extensible Execution Environment for WebAssembly Containers*, а в программе WACE — исследования по наблюдаемости и снижению холодного старта Wasm-компонентов (*WasmLens*, *Witchcraft*, *DEx*).  
   - **Значение:** Показывает продолжающуюся академическую и инженерную работу вокруг I/O-расширяемости и observability для серверного Wasm, но без немедленного продакшен-сдвига.  
   - **Источники:** [Bytecode Alliance WACE 2026](https://bytecodealliance.org/wace2026) \| [ACM Middleware 2026 Program](https://middleware-conf.github.io/2026/program/full-program/)

   

2. **Бенчмарк Rust Envoy Proxy-Wasm фильтра для планирования трафика в Kubernetes** *(18 декабря 2026\)*  
     
   - **Суть:** Опубликован препринт с результатами запуска Rust WebAssembly-фильтра в Envoy (Proxy-Wasm) на 3-узловом кластере Kubernetes (2 000 симулированных пользователей): P99-задержка снизилась с 1 890 мс до 214,2 мс при оверхеде фильтра 0,12 мс на запрос.  
   - **Значение:** Подтверждает устойчивую практическую нишу серверного Wasm как безопасного и быстрого слоя расширений (proxy/ingress-плагины), в отличие от замены общих контейнеров.  
   - **Источник:** [Preprints.org (2026-12-18)](https://www.preprints.org/frontend/manuscript/571873941e8692f5ee87a21433d1df89/download_pub)

   

3. **Дистрибуция патч-релиза Wasmtime 51.0.2** *(17–19 декабря 2026\)*  
     
   - **Суть:** Патч-релиз `wasmtime v51.0.2` (после крупного security-обновления `51.0.1` от 4 декабря, закрывшего 20 уязвимостей, и пре-релиза `52.0.0-rc.1`) синхронизирован в пакетных зеркалах (SourceForge — 18 декабря, MSYS2 — 19 декабря).  
   - **Значение:** Рутинное сопровождение референсного рантайма Bytecode Alliance; ожидается финальный релиз ветки 52.0.0.  
   - **Источники:** [Wasmtime Releases (GitHub)](https://github.com/bytecodealliance/wasmtime/releases) \| [SourceForge Mirror v51.0.2](https://sourceforge.net/projects/wasmtime.mirror/files/v51.0.2/)

### Базовый контекст (вне 24-часового окна, учтён в индексе)

- **WasmEdge 0.18.2** вышел 16 декабря 2026 (исправление загрузчика AOT-секций). ([GitHub Releases](https://github.com/WasmEdge/WasmEdge/releases))  
- **wasmCloud 2.12** вышел в ноябре 2026 с поддержкой плагинов секретов. ([wasmCloud Blog](https://wasmcloud.com/blog/wasmcloud-2-12-release/))  
- **Fermyon / Akamai:** после поглощения Fermyon компанией Akamai (декабрь 2025\) инвестиции в Spin/SpinKube смещаются в сторону edge-функций; заявляемый холодный старт Spin — \~0,5 мс против 100–500 мс у AWS Lambda. ([Qovery Analysis](https://www.qovery.com/blog/webassembly-replace-containers-kubernetes-2026-verdict))

---

## Watchpoints (на что смотреть дальше)

1. **Финальный релиз Wasmtime 52.0.0** (после `52.0.0-rc.1` от 5 декабря) — проверка стабильности Component Model Async и безопасности Cranelift.  
2. **Релизный поезд WASI 0.3.x и дорожная карта WASI 1.0** — фактическая публикация тегов 0.3.3 / подготовка к 0.3.4 (9 февраля 2027\) и прогресс по нативной поддержке `GOOS=wasip3` в Go и других языковых тулчейнах.  
3. **CNCF & Kubernetes SIG-Node** — динамика перехода SpinKube из Sandbox в Incubating, новые релизы `containerd/runwasi` и возможное движение к нативной поддержке Wasm-ворклоадов в upstream Kubernetes.  
4. **Позиция гиперскейлеров (AWS / GCP / Azure)** — любые анонсы управляемого WASI-рантайма в Cloud Run, Lambda или EKS, либо дальнейшее сворачивание экспериментальных Wasm-интеграций.

---

## Machine-Readable Payload

```json
{
  "date": "2026-12-19",
  "topic_id": "topic_wasm_cloud_runtimes",
  "topic_name": "Эволюция сред исполнения (Wasm и альтернативы контейнерам)",
  "prediction_status": "PARTIALLY_MET",
  "progress_score": 46,
  "previous_progress_score": null,
  "delta": 0,
  "direction": "FLAT",
  "confidence": 0.8,
  "quiet_day": true,
  "baseline_run": true,
  "cloud_readiness_matrix": {
    "aws": {
      "status": "NO_NATIVE_GA_COMPUTE",
      "summary": "No native managed WASI compute in Lambda/EKS; focus remains on Firecracker/Nitro (Nitro Sandboxes launched Nov 2026). Wasm via BYO/SpinKube/wasmCloud on EKS."
    },
    "gcp": {
      "status": "NICHE_GA_PLUGINS_ONLY",
      "summary": "GA Proxy-Wasm plugins via Service Extensions (Cloud LB/CDN); no native WASI compute runtime in Cloud Run or GKE."
    },
    "azure": {
      "status": "RETIRED_PREVIEW",
      "summary": "AKS WASI node pools retired in May 2025; Microsoft directs users to SpinKube via Azure Marketplace."
    }
  },
  "wasi_status": {
    "latest_milestone": "WASI 0.3.0 (ratified 2026-06-11, native Component Model async)",
    "point_releases": "0.3.1 shipped 2026-08-11; 0.3.2/0.3.3 on 2-month release train; 0.3.4 planned 2027-02-09",
    "wasi_1_0_status": "NOT_SCHEDULED"
  },
  "signals_24h": [
    {
      "severity": "MODERATE",
      "date": "2026-12-18",
      "title": "WACE 2026 (Bytecode Alliance) & ACM Middleware 2026 conclude with server-side Wasm container research",
      "summary": "Peridot I/O-extensible Wasm container environment presented at Middleware Session 9; WACE 2026 covered WasmLens, Witchcraft, DEx, and edge cold-start scheduling.",
      "urls": [
        "https://bytecodealliance.org/wace2026",
        "https://middleware-conf.github.io/2026/program/full-program/"
      ]
    },
    {
      "severity": "MODERATE",
      "date": "2026-12-18",
      "title": "Kubernetes Envoy Proxy-Wasm filter benchmark preprint published",
      "summary": "Rust Envoy Wasm filter reduced P99 latency from 1,890 ms to 214.2 ms on a 3-node K8s testbed with 0.12 ms per-request overhead.",
      "urls": [
        "https://www.preprints.org/frontend/manuscript/571873941e8692f5ee87a21433d1df89/download_pub"
      ]
    },
    {
      "severity": "MODERATE",
      "date": "2026-12-18",
      "title": "Wasmtime 51.0.2 patch release package distribution",
      "summary": "Maintenance release v51.0.2 (tagged Dec 17) propagated to package mirrors (SourceForge Dec 18, MSYS2 Dec 19); 52.0.0-rc.1 remains in pre-release.",
      "urls": [
        "https://github.com/bytecodealliance/wasmtime/releases",
        "https://sourceforge.net/projects/wasmtime.mirror/files/v51.0.2/"
      ]
    }
  ],
  "watchpoints": [
    "Wasmtime 52.0.0 GA release",
    "WASI 0.3.x train (0.3.3/0.3.4) and WASI 1.0 timeline",
    "Native GOOS=wasip3 Go toolchain support",
    "SpinKube CNCF maturity and upstream Kubernetes/containerd Wasm support",
    "Any AWS/GCP/Azure managed WASI compute announcements"
  ]
}
```

