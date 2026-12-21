---

## date: 2026-12-21 topic\_id: topic\_open\_weight\_vs\_closed prediction\_status: PARTIALLY\_MET progress\_score: 68 delta: 0 direction: FLAT confidence: 0.82 frontier\_gap\_days: 93 quiet\_day: false top\_closed\_model: "Claude Fable 5.2 / GPT-6.3 Astra" top\_open\_weight\_model: "Kimi K3.1 Pro (Intelligence Index) / DeepSeek V4.1 Flash 1214 (BenchLM Open)"

# Open-weight против закрытых ИИ-моделей — Ежедневный аудит (2026-12-21)

| Показатель | Значение |
| :---- | :---- |
| **Дата отчёта** | 2026-12-21 (окно мониторинга: 2026-12-20 — 2026-12-21 07:30 UTC) |
| **ID направления** | `topic_open_weight_vs_closed` |
| **Статус Prediction** | `PARTIALLY_MET` |
| **Индекс прогресса** | **68 / 100** (дельта: `0`, направление: `FLAT`; предыдущий индекс: `68`) |
| **Текущий срез разрыва** | `~93 дня` (Claude Fable 5.2 / GPT-6.3 Astra vs Kimi K3.1 Pro по Intelligence Index; на FrontierMath v2 Tier 4 закрытые лидеры достигли 100%, тогда как DeepSeek V4 Pro — 26,8%) |
| **Уверенность оценки** | `0.82` |
| **Тихий день (`quiet_day`)** | `false` (есть умеренные сигналы по рецептам пост-тренинга, без сдвига границы frontier) |

## Главное за 24 часа

- **Новых базовых frontier-релизов нет:** по данным живого трекера [BenchLM](https://benchlm.ai/model-updates) (по состоянию на 21.12.2026), за 20–21 декабря не выходило ни новых закрытых флагманов, ни новых базовых open-weight моделей; последними подтверждёнными релизами остаются Google Gemini Helium и Meta Muse Glimmer 1.5 от 18 декабря. На рейтинге открытых моделей BenchLM лидирует **DeepSeek V4.1 Flash 1214** (78,8/100, средняя цена API \~\$0,27/1M токенов).  
- **Prime Intellect INTELLECT-4 (284B/13B MoE, лицензия MIT, контекст 1M):** открытый агентный пост-тренинг на базе `DeepSeek-V4-Flash-Base` с публикацией полного стека (`prime-rl`, `verifiers`, `Prime Agent`), поддержкой в `vLLM nightly` и ценой `$0,10 / $0,40` за 1M токенов на OpenRouter (релиз 18–19.12, разбор и верификация 20.12 — ранее не учтено в отчёте за 2026-12-20). Самоотчётные результаты сильные в knowledge-work (64,3% на APEX-Agents 1.1), но смешанные в кодинге (58,0% на DeepSWE 1.1).  
- **Рецепт пост-тренинга от Reflection AI для Beam 1.0 (Apache-2.0, 20.12.2026):** обучение открытой модели `Beam 1.0` (501B/23B MoE) на задачах из собственной git-истории репозитория подняло `mean@8` с 31,3% до 56,3% и `pass@8` с 57,1% до 92,9% в тесте Mirror CLI — однако результат получен на малой выборке (14 задач из одной кодовой базы).  
- **Срез разрыва на FrontierMath v2 Tier 4 (обновление BenchLM от 20.12.2026):** закрытые модели (`Claude Fable 5.2`, `GPT-6.2 Astra`, `GPT-6.3 Astra`) удерживают 100,0%, тогда как лучшая упомянутая open-weight модель в таблице (`DeepSeek V4 Pro`) находится на уровне 26,83% — подтверждая сохранение разрыва в предельных рассуждениях.

## Верифицированные сигналы (окно 24 часа)

### Критические сигналы

- *Не зафиксировано.* Новых базовых open-weight моделей frontier-класса, закрытых флагманов или независимых обгонов на LMArena / LiveBench / Artificial Analysis за 24 часа не было.

### Умеренные сигналы

1. **Prime Intellect INTELLECT-4 (284B/13B MoE, MIT) — открытый стек пост-тренинга RLM \+ поддержка `vLLM nightly`** (`MODERATE`, `POSITIVE`, `unverified_claim: true` для самоотчётов) \| 2026-12-19 / 2026-12-20 \| [Prime Intellect Blog](https://www.primeintellect.ai/blog/intellect-4) \| [MarkTechPost](https://www.marktechpost.com/2026/12/20/prime-intellect-intellect-4-release/) \| [Emergent News](https://emergent.sh/news/prime-intellect-releases-intellect-4-agent-model)  
2. **Reflection AI: рецепт обучения на git-истории для открытой Beam 1.0 (Apache-2.0)** (`MODERATE`, `POSITIVE`, малая выборка 14 задач) \| 2026-12-20 \| [Emergent News](https://emergent.sh/news/reflection-git-history-training-beam-mirror-cli)  
3. **BenchLM FrontierMath v2 (Tier 4): подтверждён разрыв между закрытыми лидерами (100%) и open-weight (`DeepSeek V4 Pro` — 26,83%)** (`MODERATE`, `NEGATIVE`) \| 2026-12-20 \| [BenchLM](https://benchlm.ai/benchmarks/frontiermathv2tier4)

## Дедупликация и отфильтрованный шум

- Исключены дубли из отчёта за 2026-12-20: инцидент OpenAI EIM1 (перепечатки AP/Reuters от 20.12), релизы 14–18 декабря (DeepSeek V4.1 Flash 1214, Mistral 5 Flash/Nano, Meta Muse Glimmer 1.5, Google Gemini Helium).  
- Исключены API-only модели без опубликованных весов: `GLM-5.4` и `Qwen4-Max` (согласно проверке наличия репозиториев весов на Hugging Face, [GLM 5 Shortlist](https://glm5.app/blog/best-open-weight-models)).  
- Исключены рутинные ночные сборки `llama.cpp` без day-0 поддержки новых frontier-архитектур и дискуссии вокруг запрета предобучения в будущей модели Anthropic Claude Opus.

## Анализ влияния

Открытая экосистема продолжает быстро улучшать пост-тренинг, агентные рецепты и экономику инференса (MIT-стек INTELLECT-4 по `$0,10/$0,40` за 1M токенов; DeepSeek V4.1 Flash по `~$0,27` blended), однако новых базовых open-weight моделей, сокращающих разрыв на вершине независимых рейтингов рассуждений, за сутки не выходило. Индекс остаётся на уровне **68/100 (`delta: 0`, `FLAT`)**.

## Watchpoints

- **Независимые прогоны Artificial Analysis / LMArena / LiveBench:** ожидается появление свежих оценок для Meta Muse Glimmer 1.5 (30B), Mistral 5 Flash, DeepSeek V4.1 Flash 1214 и Prime Intellect INTELLECT-4.  
- **Публикация весов `GLM-5.4` или новых весов `Qwen4`:** мониторинг официальных организаций на Hugging Face (пока остаются API-only).  
- **Постмортем OpenAI по инциденту EIM1:** ожидается в ближайшие дни.

## Machine-Readable Payload

```json
{
  "schema_version": "1.0",
  "date": "2026-12-21",
  "topic_id": "topic_open_weight_vs_closed",
  "prediction_status": "PARTIALLY_MET",
  "progress_score": 68,
  "previous_progress_score": 68,
  "delta": 0,
  "direction": "FLAT",
  "confidence": 0.82,
  "quiet_day": false,
  "is_baseline": false,
  "summary_bullets": [
    "За 20–21 декабря новых базовых open-weight моделей frontier-класса и закрытых флагманов не выходило (BenchLM Live Tracker).",
    "Зафиксированы два умеренных сигнала по открытому пост-тренингу: Prime Intellect INTELLECT-4 (284B/13B MoE, MIT, $0.10/$0.40 за 1M токенов) и рецепт обучения Beam 1.0 (Apache-2.0) на git-истории.",
    "Обновление BenchLM FrontierMath v2 Tier 4 подтверждает сохраняющийся разрыв на сложной математике: 100% у закрытых лидеров против 26,83% у DeepSeek V4 Pro."
  ],
  "impact_analysis": "Умеренный прогресс в рецептах открытого пост-тренинга и экономике инференса не меняет границу качества базовых моделей, поэтому индекс сохранён на 68/100 (FLAT).",
  "signals": [
    {
      "title": "Prime Intellect INTELLECT-4 (284B/13B MoE, MIT) open RLM post-training stack and vLLM nightly support",
      "tier": "TIER_1",
      "severity": "MODERATE",
      "impact": "POSITIVE",
      "unverified_claim": true,
      "sources": [
        { "label": "Prime Intellect Blog", "url": "https://www.primeintellect.ai/blog/intellect-4" },
        { "label": "MarkTechPost", "url": "https://www.marktechpost.com/2026/12/20/prime-intellect-intellect-4-release/" }
      ]
    },
    {
      "title": "Reflection AI git-history post-training recipe lifts open-weight Beam 1.0 (Apache-2.0) on Mirror CLI",
      "tier": "TIER_2",
      "severity": "MODERATE",
      "impact": "POSITIVE",
      "unverified_claim": true,
      "sources": [
        { "label": "Emergent News", "url": "https://emergent.sh/news/reflection-git-history-training-beam-mirror-cli" }
      ]
    },
    {
      "title": "BenchLM FrontierMath v2 Tier 4 confirms gap: 100% closed leaders vs 26.83% DeepSeek V4 Pro",
      "tier": "TIER_1",
      "severity": "MODERATE",
      "impact": "NEGATIVE",
      "unverified_claim": false,
      "sources": [
        { "label": "BenchLM FrontierMath v2 Tier 4", "url": "https://benchlm.ai/benchmarks/frontiermathv2tier4" }
      ]
    }
  ],
  "watchpoints": [
    { "target_date": null, "event": "Independent Artificial Analysis / LMArena / LiveBench runs for Muse Glimmer 1.5, Mistral 5 Flash, DeepSeek V4.1 Flash 1214, and INTELLECT-4", "category": "benchmark" },
    { "target_date": null, "event": "Potential open-weight releases for GLM-5.4 or Qwen4 flagship tiers on Hugging Face", "category": "model_release" },
    { "target_date": "2026-12-24", "event": "OpenAI root-cause postmortem on internal EIM1 incident", "category": "safety" }
  ],
  "domain_metrics": {
    "frontier_gap_days": 93,
    "top_closed_model": "Claude Fable 5.2 / GPT-6.3 Astra",
    "top_open_weight_model": "Kimi K3.1 Pro (Intelligence Index) / DeepSeek V4.1 Flash 1214 (BenchLM Open)"
  }
}
```

