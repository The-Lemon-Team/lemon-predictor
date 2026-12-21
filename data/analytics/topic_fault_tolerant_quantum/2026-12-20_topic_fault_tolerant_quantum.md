---

## date: 2026-12-20 topic\_id: topic\_fault\_tolerant\_quantum prediction\_status: PARTIALLY\_MET progress\_score: 59 delta: 1 direction: UP confidence: 0.72 quiet\_day: false is\_baseline: true modality: "silicon\_spin\_qubits" logical\_error\_rate\_reported: "99.9995% logical fidelity (Quantinuum Helios baseline Oct 2026)"

# Квантовые вычисления с коррекцией ошибок — Ежедневный аудит (2026-12-20)

| Показатель | Значение |
| :---- | :---- |
| **Дата отчёта** | 2026-12-20 (базовый срез; окно мониторинга: 2026-12-19 — 2026-12-20) |
| **ID направления** | `topic_fault_tolerant_quantum` |
| **Статус Prediction** | `PARTIALLY_MET` |
| **Индекс прогресса** | **59 / 100** (база `58`, дельта: `+1`, направление: `UP`, `is_baseline: true`) |
| **Уверенность оценки** | `0.72` |
| **Тихий день (`quiet_day`)** | `false` |

## Базовый срез (декабрь 2026\) и главное за 24 часа

- **Текущая база (декабрь 2026):** отрасль перешла к мультиплатформенной инженерии логических кубитов — Quantinuum Helios продемонстрировала 99,9995% логической точности (10-кратное снижение ошибок, октябрь 2026\) ([Quantinuum](https://www.quantinuum.com/press-releases/quantinuum-breaks-error-correction-world-record-by-10x-validating-its-leading-path-to-fault-tolerant-quantum-computing-by-2029)), QuEra показала до 96 верифицированных логических кубитов на кодах qLDPC, а IBM подтвердила соответствие декодера Relay-BP требованиям Starling (ноябрь 2026\) ([IBM Quantum](https://www.ibm.com/quantum/blog/path-to-ibm-quantum-starling)).  
- **Сигнал за 24 часа — 10-кратное подавление ошибок двухкубитных гейтов за счёт шаттлинга спиновых кубитов (19.12.2026):** теоретическое исследование TU Delft и Института физики Польской академии наук (`arXiv:2612.28659`) показало, что субмикрометровое перемещение (shuttling) спиновых кубитов снижает дисперсию фазовых ошибок двухкубитных обменных гейтов в 10 раз (и до 100–1000x на больших дистанциях) за счёт подавления локального `1/f` зарядового шума. Экспериментальной проверки на железе пока нет.

## Верифицированные сигналы (окно 24 часа)

1. **TU Delft / PAN (`arXiv:2612.28659`): теоретическое 10x подавление ошибок двухкубитных гейтов при шаттлинге спиновых кубитов** — Умеренный (`MODERATE`, `POSITIVE`) \| 2026-12-19 \| [Quantum Zeitgeist](https://quantumzeitgeist.com/tu-delft-mobile-spin-qubits-tenfold/)

## Дедупликация и отфильтрованный шум

- Исключены обзорные дайджесты выходного дня (The Qubit Report, ретроспектива на Medium) и стенд Quantum Machines на базе физических (не логических) 27 кубитов IBM Falcon.

## Watchpoints

- **2027:** запуск процессоров **IBM Cockatoo** (два связанных коррекционных модуля), **Quantinuum Sol** и поставки **IonQ Superion 256**.  
- **2027:** результаты этапа Stage C программы DARPA Quantum Benchmarking Initiative и новые публикации Google Quantum AI / Atom Computing.  
- **Ожидается:** экспериментальная проверка протокола шаттлинга спиновых кубитов (`arXiv:2612.28659`) на кремниевом чипе.

## Machine-Readable Payload

```json
{
  "schema_version": "1.0",
  "date": "2026-12-20",
  "topic_id": "topic_fault_tolerant_quantum",
  "prediction_status": "PARTIALLY_MET",
  "progress_score": 59,
  "previous_progress_score": 58,
  "delta": 1,
  "direction": "UP",
  "confidence": 0.72,
  "quiet_day": false,
  "is_baseline": true,
  "summary_bullets": [
    "Базовый срез декабря 2026: Quantinuum Helios (99,9995% логической точности), QuEra (до 96 логических кубитов qLDPC) и декодер IBM Relay-BP перевели QEC в фазу масштабирования.",
    "19 декабря опубликована работа TU Delft и PAN (arXiv:2612.28659), предсказывающая 10-кратное снижение ошибок двухкубитных гейтов спиновых кубитов через шаттлинг."
  ],
  "impact_analysis": "Теоретический прорыв в подавлении зарядового шума для кремниевых спиновых кубитов даёт умеренный позитивный импульс (+1 к базе 58), однако до аппаратной верификации статус остаётся PARTIALLY_MET.",
  "signals": [
    {
      "title": "Mobile spin-qubit shuttling predicts 10x two-qubit gate error suppression (arXiv:2612.28659)",
      "tier": "TIER_1",
      "severity": "MODERATE",
      "impact": "POSITIVE",
      "unverified_claim": false,
      "sources": [
        { "label": "Quantum Zeitgeist", "url": "https://quantumzeitgeist.com/tu-delft-mobile-spin-qubits-tenfold/" }
      ]
    }
  ],
  "watchpoints": [
    { "target_date": "2027-06-30", "event": "IBM Cockatoo, Quantinuum Sol, and IonQ Superion 256 hardware milestones", "category": "hardware" },
    { "target_date": null, "event": "DARPA Quantum Benchmarking Initiative Stage C evaluation updates", "category": "benchmark" }
  ],
  "domain_metrics": {
    "modality": "silicon_spin_qubits",
    "logical_error_rate_reported": "99.9995% logical fidelity (Quantinuum Helios baseline Oct 2026)"
  }
}
```

