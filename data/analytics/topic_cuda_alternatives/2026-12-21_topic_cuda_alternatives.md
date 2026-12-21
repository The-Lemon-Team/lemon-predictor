---

date: 2026-12-21 topic\_id: topic\_cuda\_alternatives prediction\_status: PARTIALLY\_MET progress\_score: 50 delta: 0 direction: FLAT confidence: 0.82 quiet\_day: false stack\_layer:

- inference\_runtimes  
- gpu\_and\_asic\_hardware  
- kernels\_and\_compilers

---

# Разрушение монополии CUDA — Ежедневный аудит (2026-12-21)

## Карточка обновления

- **Дата:** 2026-12-21 (окно мониторинга: 2026-12-20 — 2026-12-21)  
- **Топик:** Разрушение монополии CUDA (`topic_cuda_alternatives`)  
- **Статус критериев (Resolution Criteria):** `PARTIALLY_MET`  
- **Индекс прогресса:** `50 / 100` (предыдущий: `50`, дельта: `0`, направление: `FLAT`, уверенность: `0.82`)  
- **Тихий день (`quiet_day`):** `false` (насыщенный день с разнонаправленными критическими сигналами)  
- **Ключевые слои стека (`stack_layers`):** `inference_runtimes`, `gpu_and_asic_hardware`, `kernels_and_compilers`  
- **Главное за 24 часа:** В независимом бенчмарке **SemiAnalysis InferenceX** зафиксирована жёсткая разнонаправленная дуэль. С одной стороны, **AMD Instinct MI355X** на стандартном **vLLM** (с динамической балансировкой экспертов EPLB) показал **1.40x выше perf per TCO**, чем **NVIDIA B300**, на DeepSeek V4.1 Flash при интерактивности `150 tok/s/user` — второй день подряд AMD обходит B300 по экономике инференса. С другой стороны, **NVIDIA** нанесла мощный контрудар: в том же тесте стоечная система **GB300 NVL72** сохранила **2.06x преимущество по perf per TCO** над MI355X, а 20 декабря NVIDIA влила свои низкоуровневые оптимизации и `megakernel` прямо в `SGLang main`, разогнав GB300 NVL72 до **`1,370 tok/s/user`** (1.42x) и подняв пропускную способность на GPU в **2.6x** при `400 tok/s/user`. Дополнительно WIRED сообщил о создании в **Huawei** ИИ-модели для автоматического переписывания кода под чипы **Ascend 950 / CANN**. В итоге прогресс альтернатив и контрход NVIDIA взаимно компенсировали друг друга (`delta: 0`, `FLAT`).

## Верифицированные сигналы (окно 24 часа)

### Критические сигналы

#### 1\. SemiAnalysis InferenceX: AMD MI355X на vLLM (dynamic EPLB) обходит NVIDIA B300 в 1.40x по perf/TCO, но уступает стойке GB300 NVL72 (2026-12-21)

- **Слой стека:** `inference_runtimes`, `gpu_and_asic_hardware`  
- **Технические факты:** В прогоне `AgentX` от 21 декабря на модели **DeepSeek V4.1 Flash 552B** включение динамической балансировки экспертов (dynamic EPLB) и сопутствующих оптимизаций в **vLLM** вывело **AMD Instinct MI355X** на **1.40x более высокую производительность на единицу TCO** относительно **NVIDIA B300** при интерактивности `150 tok/s/user`. Однако стоечная система **NVIDIA GB300 NVL72** в той же точке интерактивности удерживает **2.06x превосходство по perf per TCO** над MI355X.  
- **Влияние:** Важное подтверждение конкурентоспособности AMD именно в стандартном открытом `vLLM` против одиночных/узловых B300, но разрыв на стоечном уровне NVLink (`GB300 NVL72`) пока остаётся двукратным.  
- **Источники:** [SemiAnalysis InferenceX](https://inferencex.semianalysis.com/news/2026-12-21-dsv41-flash-mi355x-vllm-dynamic-eplb), [Superpower Daily](https://superpowerdaily.com/posts/amd-delivers-1-40-b300-s-performance-per-ownership-cost-in-inferencex-deepseek-test)

#### 2\. Контрход NVIDIA в SemiAnalysis InferenceX: GB300 NVL72 достигает 1,370 tok/s/user в официальном SGLang main (2026-12-20)

- **Слой стека:** `inference_runtimes`, `kernels_and_compilers`, `gpu_and_asic_hardware`  
- **Технические факты:** NVIDIA представила прогон `AgentX` на официальной ночной сборке `SGLang main` (без проприетарного форка): на двух-узловой конфигурации **GB300 NVL72** (`TP8+EP2`) P90-скорость на пользователя выросла с `962` до **`1,370 tok/s/user` (1.42x)**, а P90 end-to-end latency снизилась с `5.0 с` до `3.3 с`. Оптимизации (`PDL triggers`, `fused attention metadata`, `CUDA graph capture`, `NVIDIA megakernel`) влиты в `SGLang main` и включены по умолчанию; throughput per GPU вырос в **2.6x** при `400 tok/s/user` и в **2.3x** при `600 tok/s/user` относительно 1 декабря.  
- **Влияние (`NEGATIVE` для разрушения монополии):** Демонстрирует, что NVIDIA активно защищает программный ров внутри открытых инференс-движков (SGLang), наращивая отрыв стоечных систем NVL72 по задержке и пропускной способности.  
- **Источник:** [SemiAnalysis InferenceX](https://inferencex.semianalysis.com/news/2026-12-20-dsv41-flash-gb300-sglang-nightly-min-latency)

### Умеренные сигналы

#### 3\. WIRED: Huawei разработала ИИ-модель для автоматического переписывания кода под чипы Ascend 950 и стек CANN (2026-12-21, `unverified_claim: true`)

- **Слой стека:** `kernels_and_compilers`, `gpu_and_asic_hardware`  
- **Технические факты:** По данным репортажа WIRED (со ссылкой на анонимный источник и визит в кампус Huawei с осмотром 3-стоечного **Atlas 950 SuperPoD**), Huawei создала внутреннюю ИИ-модель для автоматизации переписывания и оптимизации кода под свою альтернативу CUDA — платформу **CANN** и чипы **Ascend 950DS**. По оценкам Bernstein, доля Huawei на рынке ИИ-чипов Китая достигла 50% (против 40% в 2025 году), а DeepSeek подтвердила обучение своей новейшей модели на гибриде Ascend 950DT и NVIDIA.  
- **Оговорки:** Отраслевые оценки ставят одиночный Ascend 950DS примерно вдвое ниже H100, мощности SMIC ограничены, а масштаб реальной экономии от ИИ-портирования не подтверждён открытыми бенчмарками (`unverified_claim: true`).  
- **Источник:** [Superpower Daily / WIRED](https://superpowerdaily.com/posts/huawei-built-ai-to-help-rewrite-code-for-its-chips-wired-reports)

## Проверка критериев исполнения (Resolution Criteria)

- **Основной прогноз (независимый бенчмарк подтверждает паритет удобства PyTorch/vLLM и преимущество TCO в публичных облаках \+ \>25% доли новых AI-ускорителей):** `PARTIALLY_MET`. AMD MI355X уже два дня подряд обходит NVIDIA B300 по TCO в SemiAnalysis InferenceX (в том числе в стандартном `vLLM`), а совокупная доля не-NVIDIA поставок (включая кастомные TPU/Trainium) превышает 25%; однако против стоечного флагмана **GB300 NVL72** сохраняется 2.06x разрыв по TCO, а в массовых публичных облаках на открытом рынке GPU доминирует NVIDIA.  
- **Под-прогноз 1 (паритет в пределах 5% в vLLM на AMD MI против флагмана NVIDIA):** `PARTIALLY_MET` (выполнено против B300 на DeepSeek V4.1 Flash, не выполнено против GB300 NVL72).  
- **Под-прогноз 2 (трансляция/нативная компиляция ядер без ручного портирования CUDA):** `IN_PROGRESS` (быстрый рост AI-генерации ядер — OpenAI × Etched, Huawei CANN).

## Дедупликация и отфильтрованный шум

- **SemiAnalysis GLM-5.3 на MI355X TokenSpeed (20 декабря)** и **American Compute / Epoch AI (19 декабря):** уже учтены в отчёте за `2026-12-20`.  
- **OpenAI × Etched 97% roofline (перепечатки 20 декабря на 36Kr, The420, AI Weekly):** исходная публикация от 18 декабря уже учтена в отчёте за `2026-12-19`.  
- **Google TPU 8 (8t / 8i / 8tx / 8i Max) статус «Coming soon» (обзор от 20–21 декабря):** подтверждает отсутствие публичного GA и прайс-листа на TPU 8 по состоянию на 21 декабря, без новых релизов.  
- **Инвестиционные колонки (Nasdaq / Motley Fool по акциям NVIDIA, PESTLE SWOT по AMD):** отфильтрованы как рыночный шум без новых технических данных.

## Watchpoints

- **Конец декабря 2026 — Q1 2027:** появление публичного GA и независимых бенчмарков **Google TPU 8 (8t / 8i)** и стоечных систем **AMD Helios / Instinct MI450X (ROCm 10\)** против **NVIDIA GB300 / Vera Rubin NVL72**.  
- **2027:** публикация открытых прогонов **vLLM / SGLang** с динамическим EPLB на многоузловых конфигурациях AMD MI355X / MI450X для оценки сокращения 2.06x отрыва NVL72.  
- **2027:** независимая проверка ИИ-трансляторов ядер (OpenAI × Etched, Huawei CANN) на полных end-to-end моделях.

## Machine-Readable Payload

```json
{
  "schema_version": "1.0",
  "date": "2026-12-21",
  "topic_id": "topic_cuda_alternatives",
  "prediction_status": "PARTIALLY_MET",
  "progress_score": 50,
  "previous_progress_score": 50,
  "delta": 0,
  "direction": "FLAT",
  "confidence": 0.82,
  "quiet_day": false,
  "summary_bullets": [
    "SemiAnalysis InferenceX (21.12): AMD Instinct MI355X в vLLM с dynamic EPLB показал 1.40x выше perf per TCO, чем NVIDIA B300, на DeepSeek V4.1 Flash при 150 tok/s/user — однако стойка GB300 NVL72 сохраняет 2.06x преимущество над MI355X.",
    "Контрход NVIDIA в InferenceX (20.12): влитые в SGLang main оптимизации и NVIDIA megakernel разогнали GB300 NVL72 до 1,370 tok/s/user (1.42x) и подняли throughput/GPU в 2.6x при 400 tok/s/user.",
    "WIRED (21.12): Huawei создала ИИ-модель для автоматического переписывания и оптимизации кода под Ascend 950 и платформу CANN (unverified_claim: true)."
  ],
  "impact_analysis": "Успех AMD MI355X в стандартном vLLM против B300 (1.40x perf/TCO) и развитие AI-портирования кода под CANN уравновешиваются мощным контрходом NVIDIA в SGLang main и сохранением 2.06x отрыва стоечных систем GB300 NVL72; итоговый сдвиг нейтральный (delta = 0, FLAT).",
  "signals": [
    {
      "title": "SemiAnalysis InferenceX: AMD MI355X vLLM (dynamic EPLB) achieves 1.40x perf/TCO vs B300 on DeepSeek V4.1 Flash (GB300 NVL72 still leads 2.06x)",
      "tier": "TIER_1",
      "severity": "CRITICAL",
      "impact": "POSITIVE",
      "unverified_claim": false,
      "sources": [
        {
          "label": "SemiAnalysis InferenceX",
          "url": "https://inferencex.semianalysis.com/news/2026-12-21-dsv41-flash-mi355x-vllm-dynamic-eplb"
        },
        {
          "label": "Superpower Daily",
          "url": "https://superpowerdaily.com/posts/amd-delivers-1-40-b300-s-performance-per-ownership-cost-in-inferencex-deepseek-test"
        }
      ]
    },
    {
      "title": "SemiAnalysis InferenceX: NVIDIA GB300 NVL72 reaches 1,370 tok/s/user on official SGLang main with megakernel and CUDA graph optimizations",
      "tier": "TIER_1",
      "severity": "CRITICAL",
      "impact": "NEGATIVE",
      "unverified_claim": false,
      "sources": [
        {
          "label": "SemiAnalysis InferenceX",
          "url": "https://inferencex.semianalysis.com/news/2026-12-20-dsv41-flash-gb300-sglang-nightly-min-latency"
        }
      ]
    },
    {
      "title": "WIRED: Huawei built custom AI model to automate code rewriting for Ascend 950 / CANN",
      "tier": "TIER_2",
      "severity": "MODERATE",
      "impact": "POSITIVE",
      "unverified_claim": true,
      "sources": [
        {
          "label": "Superpower Daily / WIRED",
          "url": "https://superpowerdaily.com/posts/huawei-built-ai-to-help-rewrite-code-for-its-chips-wired-reports"
        }
      ]
    }
  ],
  "watchpoints": [
    {
      "target_date": "2027-03-31",
      "event": "Независимые бенчмарки AMD Helios / MI450X (ROCm 10) и публичный GA Google TPU 8 (8t/8i) против GB300/Vera Rubin NVL72",
      "category": "benchmark"
    },
    {
      "target_date": null,
      "event": "Многоузловые прогоны vLLM/SGLang с dynamic EPLB на AMD MI355X/MI450X",
      "category": "runtime"
    }
  ],
  "domain_metrics": {
    "stack_layers": [
      "inference_runtimes",
      "gpu_and_asic_hardware",
      "kernels_and_compilers"
    ]
  }
}
```

