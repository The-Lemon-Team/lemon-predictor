---

## date: 2026-12-20 topic\_id: topic\_reusable\_heavy\_space prediction\_status: PARTIALLY\_MET progress\_score: 65 delta: \-1 direction: DOWN confidence: 0.85 quiet\_day: false is\_baseline: true upcoming\_launch\_window: "2026-12-21T21:00:00Z (Starship Flight 16 retry)"

# Многоразовый тяжёлый космос и орбитальная экономика — Ежедневный аудит (2026-12-20)

| Показатель | Значение |
| :---- | :---- |
| **Дата отчёта** | 2026-12-20 (базовый срез; окно мониторинга: 2026-12-19 — 2026-12-20) |
| **ID направления** | `topic_reusable_heavy_space` |
| **Статус Prediction** | `PARTIALLY_MET` |
| **Индекс прогресса** | **65 / 100** (база `66`, дельта: `-1`, направление: `DOWN`, `is_baseline: true`) |
| **Ближайшее окно запуска** | `2026-12-21 16:00 EST / 21:00 UTC` (повторная попытка Starship Flight 16\) |
| **Уверенность оценки** | `0.85` |
| **Тихий день (`quiet_day`)** | `false` |

## Базовый срез (декабрь 2026\) и главное за 24 часа

- **Текущая база (декабрь 2026):** SpaceX выполнила три успешных захвата ускорителя Super Heavy и один захват верхней ступени Ship (Flight 15, 13.11.2026) и получила лицензию FAA 18 декабря на попытку первого двойного захвата в Flight 16\. Возврат к полётам Blue Origin New Glenn (после аварии NG-4 в мае 2026\) намечен на январь 2027, дебют Rocket Lab Neutron — на 2027 год; в Китае в 2026 году прошли посадки первых ступеней Long March-10B (июль) и Zhuque-3 (август).  
- **Критический сигнал (20.12.2026) — перенос запуска Starship Flight 16:** SpaceX отменила пуск примерно за 20 минут до старта на Starbase (Техас) из\-за утечки топлива в наземной системе заправки. Повторная попытка двойного захвата (Super Heavy \+ Ship) и вывода 24 спутников Starlink V3 назначена на понедельник, **21 декабря 2026 года** (резервное окно — 22 декабря, затем пауза до 4 января 2027).  
- **Умеренный сигнал (19.12.2026) — успешный VTVL-тест китайской Galactic Energy (PALLAS-1):** сообщено об успешном вертикальном взлёте и посадке испытательной ступени на космодроме Цзюцюань (испытание прошло 18 декабря) с 50-тонным керосин-кислородным двигателем.

## Верифицированные сигналы (окно 24 часа)

1. **SpaceX отменила пуск Starship Flight 16 (попытка двойного захвата) из\-за наземной утечки топлива** — Критический (`CRITICAL`, `NEGATIVE`) \| 2026-12-20 \| [Space.com](https://www.space.com/space-exploration/launches-spacecraft/spacex-aborts-starship-flight-16-launch-due-to-pad-fuel-leak-video) \| [PBS NewsHour](https://www.pbs.org/newshour/science/fuel-leak-halts-launch-countdown-for-spacexs-super-sized-starship)  
2. **Китайская Galactic Energy успешно провела VTVL-испытание демонстратора PALLAS-1** — Умеренный (`MODERATE`, `POSITIVE`) \| 2026-12-19 \| [Aviation Week](https://aviationweek.com/space/launch-vehicles-propulsion/chinas-galactic-energy-demos-progress-pallas-1-reusability) \| [People's Daily](https://en.people.cn/n3/2026/1219/c90000-20531073.html)

## Дедупликация и отфильтрованный шум

- Исключены миссии лёгкого класса (Rocket Lab Electron/HASTE от 16/18.12) и устаревшие заглушки календарей с датой 19 декабря для New Glenn (актуальная цель — январь 2027).

## Watchpoints

- **2026-12-21 (21:00 UTC):** повторная попытка запуска **Starship Flight 16** и первого двойного захвата (резерв — 22.12).  
- **Январь 2027:** возвращение к полётам **Blue Origin New Glenn** с аппаратом Raven.  
- **Q1 2027:** завершение испытаний баков первой ступени **Rocket Lab Neutron** и объявление даты дебютного пуска.

## Machine-Readable Payload

```json
{
  "schema_version": "1.0",
  "date": "2026-12-20",
  "topic_id": "topic_reusable_heavy_space",
  "prediction_status": "PARTIALLY_MET",
  "progress_score": 65,
  "previous_progress_score": 66,
  "delta": -1,
  "direction": "DOWN",
  "confidence": 0.85,
  "quiet_day": false,
  "is_baseline": true,
  "summary_bullets": [
    "SpaceX отменила пуск Starship Flight 16 за 20 минут до старта 20 декабря из-за наземной утечки топлива; повторная попытка назначена на 21 декабря.",
    "Китайская Galactic Energy отчиталась об успешном VTVL-испытании демонстратора многоразовой первой ступени PALLAS-1."
  ],
  "impact_analysis": "Техническая отмена старта Starship Flight 16 в критическом окне двойного захвата даёт временный откат индекса (-1, DOWN от базы 66 до 65) до результатов повторной попытки 21 декабря.",
  "signals": [
    {
      "title": "SpaceX scrubs Starship Flight 16 dual-catch launch due to ground-side propellant leak",
      "tier": "TIER_1",
      "severity": "CRITICAL",
      "impact": "NEGATIVE",
      "unverified_claim": false,
      "sources": [
        { "label": "Space.com", "url": "https://www.space.com/space-exploration/launches-spacecraft/spacex-aborts-starship-flight-16-launch-due-to-pad-fuel-leak-video" },
        { "label": "PBS NewsHour", "url": "https://www.pbs.org/newshour/science/fuel-leak-halts-launch-countdown-for-spacexs-super-sized-starship" }
      ]
    },
    {
      "title": "China's Galactic Energy completes PALLAS-1 reusable test rocket VTVL",
      "tier": "TIER_2",
      "severity": "MODERATE",
      "impact": "POSITIVE",
      "unverified_claim": false,
      "sources": [
        { "label": "Aviation Week", "url": "https://aviationweek.com/space/launch-vehicles-propulsion/chinas-galactic-energy-demos-progress-pallas-1-reusability" }
      ]
    }
  ],
  "watchpoints": [
    { "target_date": "2026-12-21", "event": "Starship Flight 16 dual-catch launch retry (backup Dec 22)", "category": "launch" },
    { "target_date": "2027-01-31", "event": "Blue Origin New Glenn return-to-flight with Raven spacecraft", "category": "launch" },
    { "target_date": "2027-03-31", "event": "Rocket Lab Neutron Q1 2027 first-stage tank testing completion", "category": "testing" }
  ],
  "domain_metrics": {
    "upcoming_launch_window": "2026-12-21T21:00:00Z",
    "programs_status": {
      "starship": "flight_16_retry_2026_12_21",
      "new_glenn": "rtf_target_jan_2027",
      "neutron": "tank_testing_q1_2027"
    }
  }
}
```

