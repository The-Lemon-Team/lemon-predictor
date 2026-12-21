---

## date: 2026-12-21 topic\_id: topic\_post\_quantum\_crypto prediction\_status: MET progress\_score: 92 delta: 0 direction: FLAT confidence: 0.85 pqc\_traffic\_share\_pct: 73.0 quiet\_day: true

# Постквантовая криптография (PQC) — Ежедневный аудит (2026-12-21)

## Карточка обновления

- **Дата:** 2026-12-21 (окно мониторинга: 2026-12-20 — 2026-12-21)  
- **Топик:** Постквантовая криптография (PQC) (`topic_post_quantum_crypto`)  
- **Статус Prediction:** `MET` (Primary: KEM/TLS) / `PARTIALLY_MET` (Sub-predictions: WebPKI DSA, Cloud KMS)  
- **Индекс прогресса:** `92 / 100` (предыдущий: `92`, дельта: `0`, направление: `FLAT`, уверенность: `0.85`)  
- **Доля PQC TLS-трафика (`pqc_traffic_share_pct`):** `73.0%` (Cloudflare Radar, последний подтверждённый публичный срез от 16.12.2026)  
- **Тихий день (`quiet_day`):** `true`  
- **Главное за 24 часа:** Существенных технических изменений в доле PQC TLS-трафика, стандартах NIST/IETF, балотах CA/Browser Forum, релизах браузеров/OpenSSL/BoringSSL/облачных KMS или подтверждённых криптоаналитических атак на ML-KEM/ML-DSA/SLH-DSA за последние 24 часа не зафиксировано — применён протокол тихого дня (`FLAT`, `delta: 0`). Из корпоративного контекста отмечен релиз **NTT Group** (21 декабря) с рекомендациями по криптоагильности в эпоху ИИ и поддержкой альтернативных семейств PQC (QR-UOV, SQIsign, NTRU).

## Верифицированный контекст за 24 часа (без сдвига индекса)

### 1\. NTT Group опубликовала рекомендации по криптографии в эпоху ИИ и решения для криптоагильной PQC-миграции (Контекст — корпоративная инфраструктура)

- **Дата:** 2026-12-21  
- **Суть:** NTT, NTT DATA Japan и NTT DOCOMO BUSINESS представили рекомендации для корпоративных и государственных криптосистем на фоне развития ИИ-криптоанализа: смещение приоритета дизайна с эффективности на запас стойкости и обязательное внедрение криптоагильности с возможностью переключения между математически разнородными схемами (мультивариантной **QR-UOV**, изогенной **SQIsign** и решётчатой **NTRU**) без разрыва транспортных соединений.  
- **Влияние на прогноз:** Подтверждает тренд на хеджирование рисков за счёт криптоагильности после декабрьских заявлений о рисках ИИ-криптоанализа, но не меняет статус WebPKI, облачных KMS или долю TLS-трафика (`delta: 0`).  
- **Источник:** [NTT Official Press Release](https://www.ntt.com/en/about-us/press-releases/news/article/2026/1221.html)

## Проверка критериев исполнения (Resolution Criteria)

- **Основной прогноз (Primary Prediction — \>50% TLS-трафика по Cloudflare Radar минимум 7 дней подряд \+ PQC по умолчанию в стабильных Chrome, Safari и Firefox):** `MET` (подтверждено: `73.0%` HTTPS-соединений Cloudflare защищены постквантовым обменом ключами X25519MLKEM768; включено по умолчанию в стабильных ветках Chrome, Safari и Firefox, откатов нет).  
- **Под-прогноз 1 (постквантовые подписи ML-DSA / SLH-DSA в публичном WebPKI / CA/Browser Forum):** `PARTIALLY_MET` (в публичных TLS-сертификатах продакшн-выдача пока не запущена; экосистема готовит Merkle Tree Certificates на 2027 год).  
- **Под-прогноз 2 (полная поддержка FIPS 203/204/205 в OpenSSL, BoringSSL и облачных KMS):** `PARTIALLY_MET` (без изменений за 24 часа: OpenSSL 3.5+ и Google Cloud KMS поддерживают все три стандарта, в AWS KMS и Azure Key Vault остаются пробелы по полному покрытию GA).

## Дедупликация и отфильтрованный шум

- **Гостевая колонка на [The Quantum Insider](https://thequantuminsider.com/2026/12/21/ai-change-testing-post-quantum-cryptography/) (21 декабря):** аналитическая публицистика о тестировании PQC с помощью ИИ без новых криптоаналитических атак.  
- **Пресс-релиз Newsfile / AI Standards (21 декабря):** маркетинговое заявление без верифицированных технических данных по внедрению FIPS 204/205.  
- **Вторичный обзор переноса дедлайна Microsoft на конец 2027 года (VPNRice, 19–20 декабря):** исходный анонс Microsoft от 18 декабря уже учтён в отчёте за `2026-12-19`.  
- **Событие отчёта за `2026-12-20`:** активация ML-DSA-65 в основной сети Canton Network (19 декабря) исключена как дубликат.

## Watchpoints

- **Конец января 2027:** публикация детальной технической дорожной карты гибридной PQC-миграции от Microsoft (цель перенесена на конец 2027 года) и черновики BIP по постквантовым подписям для Bitcoin.  
- **Q1 2027:** старт выдачи постквантовых Merkle Tree Certificates (MTC) у Cloudflare и расширение тестов Let's Encrypt / DigiCert.  
- **Ожидается:** публикация обновлённого ускоренного графика вывода классических алгоритмов от NIST и расширение GA-поддержки FIPS 203/204/205 в AWS KMS и Azure Key Vault.

## Machine-Readable Payload

```json
{
  "schema_version": "1.0",
  "date": "2026-12-21",
  "topic_id": "topic_post_quantum_crypto",
  "prediction_status": "MET",
  "sub_predictions_status": [
    {
      "id": "sub_webpki_dsa",
      "title": "Постквантовые подписи ML-DSA/SLH-DSA в публичном WebPKI",
      "status": "PARTIALLY_MET"
    },
    {
      "id": "sub_cloud_kms",
      "title": "Полная поддержка FIPS 203/204/205 в OpenSSL, BoringSSL и облачных KMS",
      "status": "PARTIALLY_MET"
    }
  ],
  "progress_score": 92,
  "previous_progress_score": 92,
  "delta": 0,
  "direction": "FLAT",
  "confidence": 0.85,
  "quiet_day": true,
  "summary_bullets": [
    "Тихий день для PQC: значимых изменений доли PQC TLS-трафика (73,0% по Cloudflare Radar), стандартов NIST/IETF, WebPKI или облачных KMS за 24 часа не зафиксировано; индекс сохранён на уровне 92/100 (FLAT).",
    "NTT Group опубликовала 21 декабря рекомендации по криптоагильности в эпоху ИИ и решения для PQC-миграции с переключением между схемами QR-UOV, SQIsign и NTRU без разрыва соединений.",
    "Подтверждённых криптоаналитических атак на NIST FIPS 203/204/205 (ML-KEM, ML-DSA, SLH-DSA) и откатов в браузерах не выявлено."
  ],
  "impact_analysis": "Основной прогноз по PQC TLS остаётся выполненным (MET, 73,0% трафика Cloudflare). За последние сутки не появилось новых релизов WebPKI, KMS или стандартов NIST/IETF; применён протокол тихого дня (delta = 0, direction = FLAT).",
  "signals": [
    {
      "title": "NTT Group publishes AI-era cryptography recommendations and crypto-agile PQC migration solutions (QR-UOV, SQIsign, NTRU)",
      "tier": "TIER_2",
      "severity": "MINOR",
      "impact": "NEUTRAL",
      "unverified_claim": false,
      "sources": [
        {
          "label": "NTT Official Press Release",
          "url": "https://www.ntt.com/en/about-us/press-releases/news/article/2026/1221.html"
        }
      ]
    }
  ],
  "watchpoints": [
    {
      "target_date": "2027-01-31",
      "event": "Обновлённая техническая дорожная карта PQC от Microsoft и предложения по PQC-подписям для Bitcoin",
      "category": "roadmap"
    },
    {
      "target_date": "2027-03-31",
      "event": "Готовность Cloudflare к выпуску постквантовых сертификатов MTC в Q1 2027",
      "category": "webpki"
    }
  ],
  "domain_metrics": {
    "pqc_traffic_share_pct": 73.0
  }
}
```

