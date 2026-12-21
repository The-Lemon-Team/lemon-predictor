---

## date: 2026-12-21 topic\_id: topic\_fault\_tolerant\_quantum prediction\_status: PARTIALLY\_MET progress\_score: 59 delta: 0 direction: FLAT confidence: 0.75 quiet\_day: true modality: "silicon\_spin\_qubits" logical\_error\_rate\_reported: "99.9995% logical fidelity (Quantinuum Helios baseline Oct 2026)"

# Квантовые вычисления с коррекцией ошибок — Ежедневный аудит (2026-12-21)

## Карточка обновления

- **Дата:** 2026-12-21 (окно мониторинга: 2026-12-20 — 2026-12-21)  
- **Топик:** Квантовые вычисления с коррекцией ошибок (`topic_fault_tolerant_quantum`)  
- **Статус Prediction:** `PARTIALLY_MET`  
- **Индекс прогресса:** `59 / 100` (предыдущий: `59`, дельта: `0`, направление: `FLAT`, уверенность: `0.75`)  
- **Тихий день (`quiet_day`):** `true`  
- **Доменные метрики:** модальность дня — `silicon_spin_qubits` (физический уровень); базовая логическая точность — `99.9995% logical fidelity (Quantinuum Helios baseline Oct 2026)`.  
- **Главное за 24 часа:** Значимых экспериментальных публикаций на логических кубитах с активной коррекцией ошибок, свежих препринтов `arXiv:quant-ph` по QEC/qLDPC/декодерам или классических контр-симуляций за последние сутки не зафиксировано — применён протокол тихого дня (`FLAT`, `delta: 0`). Из фонового инженерного и экосистемного контекста отмечены публикация архитектуры 28-нм FD-SOI CMOS и крио-дизайн-кита от **Quobly и STMicroelectronics** на IEEE IEDM 2026 (физический уровень спиновых кубитов, без слоя QEC) и грантовые программы **Google Quantum AI / Google.org** (REPLIQA и 16 академических грантов по ранним отказоустойчивым алгоритмам).

## Верифицированный контекст за 24 часа (без сдвига индекса FTQC)

### 1\. Quobly и STMicroelectronics раскрыли архитектуру 28nm FD-SOI CMOS и крио-дизайн-кит для 300-мм кремниевых спиновых кубитов (Контекст — физический уровень)

- **Дата:** 2026-12-20  
- **Суть:** В приглашённом докладе на **IEEE IEDM 2026** (Session 17-2, совместно с CEA-Leti и CROMA) инженеры Quobly и STMicroelectronics описали со-интеграцию коммерческой логики 28nm FD-SOI и кремниевых спиновых кубитов на 300-мм пластинах очищенного кремния-28 (`QSOI®`, фабрика в Кроле). Показаны три адаптации техпроцесса (тройной подзатворный оксид, двойной шаг поликремния, специальный контакт обменного гейта), выравнивание пороговых напряжений при криогенных и комнатных температурах (`VT4K ≈ VT300K`), \+50% к производительности кольцевых генераторов при низких температурах и одноэлектронные осцилляции Раби от встроенной RF-антенны.  
- **Почему не сдвигает индекс:** По правилам контроля качества прогресс на уровне физических кубитов и фабричной КМОП-интеграции без демонстрации логических кубитов и активной коррекции ошибок не повышает `progress_score` по FTQC.  
- **Источник:** [Quantum Computing Report](https://quantumcomputingreport.com/quobly-and-stmicroelectronics-detail-28nm-fd-soi-cmos-architecture-and-cryogenic-design-kit-for-300mm-silicon-spin-qubits/)

### 2\. Google Quantum AI и Google.org расширили грантовую поддержку ранних отказоустойчивых алгоритмов и программы REPLIQA (Контекст — экосистема)

- **Дата:** 2026-12-20  
- **Суть:** Google Quantum AI и Google.org выбрали 7 исследовательских проектов (включая группы Harvard и MIT по наноразмерной ЯМР-визуализации и моделированию металлоферментов) с дополнительным финансированием \$1 млн на стипендии в рамках **REPLIQA**, а также присудили гранты 16 академическим проектам по ранним отказоустойчивым алгоритмам (early fault-tolerant algorithms) и безопасности QPU.  
- **Почему не сдвигает индекс:** Грантовое финансирование подтверждает фокус отрасли на прикладных задачах эпохи раннего FTQC, но не является экспериментальным результатом на логических кубитах.  
- **Источник:** [Quantum Computing Report](https://quantumcomputingreport.com/google-quantum-ai-and-google-org-select-seven-projects-and-add-1m-for-fellowships-under-repliqa/)

## Проверка критериев исполнения (Resolution Criteria)

- **Основной прогноз (рецензируемая публикация в Nature/Science/PRX/PRL с прикладной задачей на логических кубитах с активной QEC, не опровергнутой за 60 дней):** `NOT_MET` (без изменений).  
- **Под-прогноз 1 (\>100 логических кубитов с частотой ошибок \< 10⁻⁶, уровень megaquop):** `PARTIALLY_MET` (база декабря 2026: Quantinuum Helios — 99,9995% логической точности; QuEra — до 96 верифицированных логических кубитов qLDPC; новых прорывов за 24 часа нет).  
- **Под-прогноз 2 (отказоустойчивые неклиффордовы операции / T-gate на логических кубитах с ошибкой ниже физических гейтов):** `PARTIALLY_MET` (без обновлений за 24 часа).  
- **Общий статус:** `PARTIALLY_MET`.

## Дедупликация и отфильтрованный шум

- **Ретроспектива Medium («Quantum Sundays \| Quantum computing in 2026» от 20.12.2026):** обзорный итог года без новых экспериментальных данных.  
- **QVerBench / QVerLink (20.12.2026):** утилиты миграции кода Qiskit между версиями SDK — не относятся к аппаратной или алгоритмической коррекции ошибок.  
- **Предыдущий сигнал от 2026-12-20:** работа TU Delft / PAN по шаттлингу спиновых кубитов (`arXiv:2612.28659`) уже учтена в предыдущем отчёте.

## Watchpoints

- **Начало недели (21–23 декабря 2026):** свежий пул препринтов `arXiv:quant-ph` после выходных и предпраздничные выпуски Nature / Science / PRX Quantum.  
- **2027:** аппаратные вехи IBM Cockatoo (связанные коррекционные модули), Quantinuum Sol, поставки IonQ Superion 256 и промежуточные аудиты Stage C программы DARPA Quantum Benchmarking Initiative.  
- **Кремниевые спиновые кубиты:** переход платформы Quobly / STMicroelectronics от демонстрации физических двухкубитных гейтов к первым экспериментам по коррекции ошибок и экспериментальная проверка протокола шаттлинга `arXiv:2612.28659`.

## Machine-Readable Payload

```json
{
  "schema_version": "1.0",
  "date": "2026-12-21",
  "topic_id": "topic_fault_tolerant_quantum",
  "prediction_status": "PARTIALLY_MET",
  "progress_score": 59,
  "previous_progress_score": 59,
  "delta": 0,
  "direction": "FLAT",
  "confidence": 0.75,
  "quiet_day": true,
  "modality": "silicon_spin_qubits",
  "logical_error_rate_reported": "99.9995% logical fidelity (Quantinuum Helios baseline Oct 2026)",
  "summary_bullets": [
    "Тихий день для FTQC: за последние 24 часа не зафиксировано новых экспериментальных прорывов на логических кубитах, публикаций в Nature/Science/PRL или классических контр-симуляций; индекс сохранён на уровне 59/100 (FLAT).",
    "Quobly и STMicroelectronics на IEEE IEDM 2026 раскрыли архитектуру 28nm FD-SOI CMOS и крио-дизайн-кит для 300-мм кремниевых спиновых кубитов — важный производственный шаг, но на уровне физических кубитов без слоя QEC.",
    "Google Quantum AI и Google.org отобрали 7 проектов и добавили $1 млн на стипендии в программе REPLIQA, а также поддержали 16 академических проектов по ранним отказоустойчивым алгоритмам."
  ],
  "impact_analysis": "За 24 часа не появилось верифицированных экспериментальных результатов по логическим кубитам или декодированию синдромов в реальном времени; сработало правило протокола тихого дня (delta = 0, direction = FLAT).",
  "signals": [
    {
      "title": "Quobly and STMicroelectronics detail 28nm FD-SOI CMOS architecture and cryogenic design kit for 300mm silicon spin qubits (IEDM 2026)",
      "tier": "TIER_2",
      "severity": "MINOR",
      "impact": "NEUTRAL",
      "unverified_claim": false,
      "sources": [
        {
          "label": "Quantum Computing Report",
          "url": "https://quantumcomputingreport.com/quobly-and-stmicroelectronics-detail-28nm-fd-soi-cmos-architecture-and-cryogenic-design-kit-for-300mm-silicon-spin-qubits/"
        }
      ]
    },
    {
      "title": "Google Quantum AI and Google.org select seven REPLIQA projects (+$1M fellowships) and award 16 early fault-tolerant algorithm grants",
      "tier": "TIER_2",
      "severity": "MINOR",
      "impact": "NEUTRAL",
      "unverified_claim": false,
      "sources": [
        {
          "label": "Quantum Computing Report",
          "url": "https://quantumcomputingreport.com/google-quantum-ai-and-google-org-select-seven-projects-and-add-1m-for-fellowships-under-repliqa/"
        }
      ]
    }
  ],
  "watchpoints": [
    {
      "target_date": "2026-12-23",
      "event": "Предпраздничный пул препринтов arXiv quant-ph и выпуски Nature / Science / PRX Quantum",
      "category": "research"
    },
    {
      "target_date": "2027-06-30",
      "event": "Аппаратные вехи IBM Cockatoo, Quantinuum Sol и поставки IonQ Superion 256",
      "category": "hardware"
    },
    {
      "target_date": null,
      "event": "Аудиты Stage C программы DARPA Quantum Benchmarking Initiative",
      "category": "benchmark"
    }
  ],
  "domain_metrics": {
    "modality": "silicon_spin_qubits",
    "logical_error_rate_reported": "99.9995% logical fidelity (Quantinuum Helios baseline Oct 2026)"
  }
}
```

