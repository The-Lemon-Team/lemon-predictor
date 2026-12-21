---

## date: 2026-12-20 topic\_id: topic\_ai\_drug\_discovery prediction\_status: NOT\_MET progress\_score: 44 delta: 0 direction: FLAT confidence: 0.80 quiet\_day: true is\_baseline: true

# AI в разработке лекарств — Ежедневный аудит (2026-12-20)

| Показатель | Значение |
| :---- | :---- |
| **Дата отчёта** | 2026-12-20 (базовый срез; окно мониторинга: 2026-12-19 — 2026-12-20) |
| **ID направления** | `topic_ai_drug_discovery` |
| **Статус Prediction** | `NOT_MET` |
| **Индекс прогресса** | **44 / 100** (дельта: `0`, направление: `FLAT`, `is_baseline: true`) |
| **Уверенность оценки** | `0.80` |
| **Тихий день (`quiet_day`)** | `true` |

## Базовый срез (декабрь 2026\) и главное за 24 часа

- **Текущая база (декабрь 2026):** ни один регулятор (FDA/EMA) ещё не одобрил полностью спроектированный ИИ препарат. Два AI-native кандидата находятся в Фазе 3: **rentosertib** от Insilico Medicine (IPF, GENESIS-IPF-3, первый пациент получил дозу 9 сентября 2026\) и **GB-0895** от Generate:Biomedicines (тяжёлая астма, глобальная Фаза 3 SOLAIRIA-1/2) ([IntuitionLabs](https://intuitionlabs.ai/articles/ai-discovered-drugs-clinical-trials-2026)). Препарат **zasocitinib (TAK-279)** компании Takeda находится на приоритетном рассмотрении FDA (ожидаемое решение — Q1 2027), Relay Therapeutics представила промежуточные данные ReInspire по **zovegalisib** 14 декабря, а Isomorphic Labs остаётся на доклинической стадии.  
- **Тихий день (`quiet_day: true`):** за 19–20 декабря новых одобрений FDA/EMA, разрешений IND или клинических результатов Фаз I–III не публиковалось.

## Верифицированные сигналы (окно 24 часа)

- *Не зафиксировано.*

## Дедупликация и отфильтрованный шум

- Одобрение FDA IND для **Enveda ENV-096** (брошюра исследователя подготовлена с помощью Claude) опубликовано 18 декабря — вне строгого 24-часового окна, зафиксировано в контексте базы ([Business Wire](https://www.businesswire.com/news/home/20261218948059/en/FDA-Clears-Envedas-AI-Drafted-IND-for-ENV-096-Its-Fourth-Asset-to-Enter-Clinical-Trials)).  
- Исключены интервью/колонки (Fortune от 20.12 с сооснователем Insilico) и биржевые обзоры старых данных Recursion (19.12).

## Watchpoints

- **Q1 2027:** решение FDA Priority Review по **Takeda zasocitinib (TAK-279)** при бляшечном псориазе.  
- **Начало 2027:** старт Фазы 3 1L-исследования Relay Therapeutics и завершение набора в Фазу 3 ReDiscover-2 к середине 2027\.  
- **2027:** первый выход в клинику (IND) от **Isomorphic Labs** и промежуточные вехи Insilico rentosertib / Generate:Biomedicines GB-0895.

## Machine-Readable Payload

```json
{
  "schema_version": "1.0",
  "date": "2026-12-20",
  "topic_id": "topic_ai_drug_discovery",
  "prediction_status": "NOT_MET",
  "progress_score": 44,
  "previous_progress_score": null,
  "delta": 0,
  "direction": "FLAT",
  "confidence": 0.80,
  "quiet_day": true,
  "is_baseline": true,
  "summary_bullets": [
    "Базовый срез декабря 2026: одобренных FDA/EMA полностью AI-спроектированных препаратов пока нет; в Фазе 3 идут Insilico rentosertib и Generate:Biomedicines GB-0895.",
    "Тихий день: за 19–20 декабря новых регуляторных решений FDA/EMA, IND или клинических результатов не зафиксировано."
  ],
  "impact_analysis": "Первичный базовый срез фиксирует прогресс на уровне 44/100 (NOT_MET, FLAT) при наличии двух программ Фазы 3 и ожидаемом решении FDA по TAK-279 в Q1 2027.",
  "signals": [],
  "watchpoints": [
    { "target_date": "2027-03-31", "event": "FDA Priority Review decision for Takeda zasocitinib (TAK-279)", "category": "regulatory" },
    { "target_date": "2027-06-30", "event": "Relay Therapeutics Phase 3 initiation and ReDiscover-2 enrollment milestones", "category": "clinical" },
    { "target_date": null, "event": "First clinical trial / IND filing from Isomorphic Labs", "category": "clinical" }
  ],
  "domain_metrics": {
    "leading_candidates": [
      { "name": "rentosertib", "sponsor": "Insilico Medicine", "phase": "Phase 3", "indication": "IPF" },
      { "name": "GB-0895", "sponsor": "Generate:Biomedicines", "phase": "Phase 3", "indication": "Severe Asthma" },
      { "name": "zasocitinib (TAK-279)", "sponsor": "Takeda", "phase": "FDA Priority Review", "indication": "Plaque Psoriasis" }
    ]
  }
}
```

