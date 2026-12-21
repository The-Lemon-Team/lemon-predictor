---

## date: 2026-12-20 topic\_id: topic\_post\_quantum\_crypto prediction\_status: MET progress\_score: 92 delta: 0 direction: FLAT confidence: 0.85 pqc\_traffic\_share\_pct: 73.0 quiet\_day: false

# Постквантовая криптография (PQC) — Ежедневный аудит (2026-12-20)

| Показатель | Значение |
| :---- | :---- |
| **Дата отчёта** | 2026-12-20 (окно мониторинга: 2026-12-19 — 2026-12-20) |
| **ID направления** | `topic_post_quantum_crypto` |
| **Статус Prediction** | `MET` (Primary: KEM/TLS) / `PARTIALLY_MET` (Sub: WebPKI DSA, Cloud KMS) |
| **Индекс прогресса** | **92 / 100** (дельта: `0`, направление: `FLAT`; предыдущий индекс: `92`) |
| **Доля PQC TLS-трафика** | `73.0%` (Cloudflare Radar, последний подтверждённый замер от 16.12.2026) |
| **Уверенность оценки** | `0.85` |
| **Тихий день (`quiet_day`)** | `false` |

## Главное за 24 часа

- **Canton Network активировала постквантовые подписи ML-DSA-65 в основной сети (19.12.2026):** после обновления валидаторов (Splice 0.10.6) и заморозки топологии 18 декабря сеть запустила поддержку стандарта NIST ML-DSA-65 параллельно с классическими эллиптическими ключами. Управление сетью одобрило 15,25 млн CC на реализацию полной PQC-дорожной карты к июлю 2027 года.  
- **WebPKI / Браузеры / Криптоанализ:** новых балотов CA/Browser Forum, обновлений OpenSSL/BoringSSL/KMS, откатов в браузерах или подтверждённых атак на ML-KEM/ML-DSA/SLH-DSA за 19–20 декабря не зафиксировано. Индекс остаётся на уровне **92 (`FLAT`)**.

## Верифицированные сигналы (окно 24 часа)

1. **Canton Network активировала ML-DSA-65 в mainnet** — Умеренный (`MODERATE`, `POSITIVE`) \| 2026-12-19 \| [TradingView / Binance News](https://www.tradingview.com/news/binance_news:b17c30d23094b:0-canton-network-activates-ml-dsa-65-post-quantum-signature-algorithm-on-mainnet/) \| [Bitcoin.com](https://news.bitcoin.com/blockchain/canton-network-adds-post-quantum-signatures-in-mainnet-upgrade/) \| [Coinpaper](https://coinpaper.com/40847/canton-network-allocates-15-25-million-cc-to-quantum-security)

## Дедупликация и отфильтрованный шум

- Исключены дубли из отчёта за 2026-12-19: ускорение миграции Microsoft до конца 2027 г. и вступление в PQCA (18.12), рекомендации ANSSI/BSI (18.12), апгрейд Bittensor ML-DSA (18.12).

## Watchpoints

- **Q1 2027:** готовность Cloudflare к выпуску постквантовых сертификатов MTC и публикация обновлённой дорожной карты PQC от Microsoft (конец января 2027).  
- **Январь 2027:** предложения разработчиков Bitcoin по PQC-безопасности.  
- **Ожидается:** публикация ускоренного графика вывода классических алгоритмов от NIST (после заявления от 03.12.2026).

## Machine-Readable Payload

```json
{
  "schema_version": "1.0",
  "date": "2026-12-20",
  "topic_id": "topic_post_quantum_crypto",
  "prediction_status": "MET",
  "sub_predictions_status": [
    { "id": "sub_webpki_dsa", "title": "Постквантовые подписи ML-DSA/SLH-DSA в публичном WebPKI", "status": "PARTIALLY_MET" },
    { "id": "sub_cloud_kms", "title": "Полная поддержка FIPS 203/204/205 в OpenSSL, BoringSSL и облачных KMS", "status": "PARTIALLY_MET" }
  ],
  "progress_score": 92,
  "previous_progress_score": 92,
  "delta": 0,
  "direction": "FLAT",
  "confidence": 0.85,
  "quiet_day": false,
  "is_baseline": false,
  "summary_bullets": [
    "Canton Network активировала постквантовые подписи NIST ML-DSA-65 в основной сети 19 декабря 2026 года.",
    "Новых изменений в WebPKI, облачных KMS, браузерах или публичной статистике Cloudflare Radar (73,0%) за выходные не зафиксировано."
  ],
  "impact_analysis": "Запуск ML-DSA-65 в Canton Network подтверждает практическое распространение постквантовых подписей в финансовой инфраструктуре, но не меняет статус WebPKI/KMS, поэтому индекс сохранён на 92 (FLAT).",
  "signals": [
    {
      "title": "Canton Network activates ML-DSA-65 post-quantum signatures on mainnet",
      "tier": "TIER_2",
      "severity": "MODERATE",
      "impact": "POSITIVE",
      "unverified_claim": false,
      "sources": [
        { "label": "TradingView / Binance News", "url": "https://www.tradingview.com/news/binance_news:b17c30d23094b:0-canton-network-activates-ml-dsa-65-post-quantum-signature-algorithm-on-mainnet/" },
        { "label": "Bitcoin.com", "url": "https://news.bitcoin.com/blockchain/canton-network-adds-post-quantum-signatures-in-mainnet-upgrade/" }
      ]
    }
  ],
  "watchpoints": [
    { "target_date": "2027-01-31", "event": "Microsoft updated PQC technical roadmap and Bitcoin PQC proposals", "category": "roadmap" },
    { "target_date": "2027-03-31", "event": "Cloudflare Q1 2027 post-quantum MTC issuance readiness", "category": "webpki" }
  ],
  "domain_metrics": {
    "pqc_traffic_share_pct": 73.0
  }
}
```

