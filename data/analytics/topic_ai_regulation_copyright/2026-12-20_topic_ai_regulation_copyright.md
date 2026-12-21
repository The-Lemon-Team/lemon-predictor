---

date: 2026-12-20 topic\_id: topic\_ai\_regulation\_copyright prediction\_status: PARTIALLY\_MET progress\_score: 64 delta: 0 direction: FLAT confidence: 0.85 quiet\_day: true jurisdiction\_focus:

- US  
- EU  
- UK

---

# Регулирование и авторское право в ИИ — Ежедневный аудит (2026-12-20)

| Показатель | Значение |
| :---- | :---- |
| **Дата отчёта** | 2026-12-20 (окно мониторинга: 2026-12-19 — 2026-12-20) |
| **ID направления** | `topic_ai_regulation_copyright` |
| **Статус Prediction** | `PARTIALLY_MET` |
| **Индекс прогресса** | **64 / 100** (дельта: `0`, направление: `FLAT`; предыдущий индекс: `64`) |
| **Уверенность оценки** | `0.85` |
| **Тихий день (`quiet_day`)** | `true` |

## Главное за 24 часа

- **Тихий день (`quiet_day: true`):** за выходные 19–20 декабря федеральные суды США (S.D.N.Y., N.D. Cal., апелляционные инстанции), EU AI Office, USCO и UK IPO не публиковали новых решений по существу, кодексов практики или крупных лицензионных мировых соглашений.  
- **Дедупликация:** публикации в дайджестах от 19–20 декабря пересказывают иск *Newsweek v. OpenAI* (17–18.12), дедлайны по *NYT v. OpenAI* и *Sony Music v. Udio* (18.12), которые уже учтены в отчёте за 2026-12-19.

## Верифицированные сигналы (окно 24 часа)

- *Не зафиксировано.*

## Дедупликация и отфильтрованный шум

- Исключены дубли отчёта 2026-12-19: *Newsweek v. OpenAI*, *NYT v. OpenAI* RAG reply brief, *Sony Music v. Udio* discovery deadline.  
- Исключены смежные темы вне авторского права: материал NPR от 19.12 о заявлениях бывших сотрудников OpenAI/Anthropic по безопасности ИИ и заявление FTC/DOJ по reverse-acquihire (17.12).

## Watchpoints

- **S.D.N.Y. (`NYT v. OpenAI`):** ожидается решение судьи Сидни Стайна по summary judgment (fair use и RAG).  
- **S.D.N.Y. (`Sony Music v. Udio` и `Newsweek v. OpenAI`):** анализ раскрытых логов промптов Udio и первичные ходатайства по иску Newsweek.  
- **EU AI Act:** следующие ключевые вехи правоприменения — 2 августа 2027 и 2 декабря 2027 года.

## Machine-Readable Payload

```json
{
  "schema_version": "1.0",
  "date": "2026-12-20",
  "topic_id": "topic_ai_regulation_copyright",
  "prediction_status": "PARTIALLY_MET",
  "progress_score": 64,
  "previous_progress_score": 64,
  "delta": 0,
  "direction": "FLAT",
  "confidence": 0.85,
  "quiet_day": true,
  "is_baseline": false,
  "summary_bullets": [
    "Тихий день: новых судебных решений, кодексов EU AI Office, заключений USCO/UK IPO или крупных лицензионных сделок за 19–20 декабря не зафиксировано.",
    "Дайджесты выходного дня повторяют события 17–18 декабря (Newsweek v. OpenAI, дедлайны NYT и Sony/Udio), уже учтённые в предыдущем отчёте."
  ],
  "impact_analysis": "В отсутствие новых процессуальных или регуляторных решений индекс остаётся на уровне 64 (FLAT).",
  "signals": [],
  "watchpoints": [
    { "target_date": null, "event": "Summary judgment ruling in NYT v. OpenAI (S.D.N.Y.)", "category": "litigation" },
    { "target_date": null, "event": "Early motions in Newsweek v. OpenAI and prompt-log review in Sony Music v. Udio", "category": "litigation" },
    { "target_date": "2027-08-02", "event": "Next major EU AI Act enforcement milestone", "category": "regulation" }
  ],
  "domain_metrics": {
    "jurisdiction_focus": ["US", "EU", "UK"]
  }
}
```

