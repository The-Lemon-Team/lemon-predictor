---

## date: "2026-12-19" topic\_id: "topic\_post\_quantum\_crypto" prediction\_status: "MET" progress\_score: 92 delta: 2 direction: "UP" confidence: 0.88 pqc\_traffic\_share\_pct: 73.0 quiet\_day: false

# Аналитическая карточка: Постквантовая криптография (PQC) — 2026-12-19

| Параметр | Значение |
| :---- | :---- |
| **Дата среза** | 2026-12-19 (окно мониторинга: 2026-12-18 — 2026-12-19) |
| **Направление** | `topic_post_quantum_crypto` — Постквантовая криптография (PQC) |
| **Статус Prediction (Resolution Criteria)** | **Исполнено (`MET`)** по основному прогнозу (KEM/TLS); под-прогнозы (WebPKI DSA, Cloud KMS) — `PARTIALLY_MET` |
| **Индекс прогресса** | **92 / 100** (Дельта: **\+2**, направление: **UP**; базовый срез 90 \+ 2 за события 18–19 декабря) |
| **Текущая метрика трафика** | **73.0% PQC TLS** (Cloudflare Radar 2026 Year in Review, подтверждено 3 и 16 декабря 2026; суточный тик 18–19 декабря не раскрыт статически) |
| **Уровень уверенности** | `0.88` (высокая по статусу `MET` и событиям 18–19 декабря; неполный доступ к посуточным тикам JS-графика Radar и реестру OIRA) |

---

## Проверка критериев исполнения (Resolution Criteria) и дедупликация

- **Дедупликация:** В папке `/Predictions/Analytics/topic_post_quantum_crypto/` ранее не было отчётов, входные `PREVIOUS_SUMMARY` и `CURRENT_PROGRESS_SCORE` не переданы. Данный отчёт формирует базовый срез (baseline \= 90\) и фиксирует сдвиг **\+2 (до 92\)** за верифицированные события 18–19 декабря 2026 года.  
- **Основной прогноз (Primary Prediction) — `MET`:**  
  - **Доля PQC TLS-трафика \> 50% минимум 7 дней подряд:** Выполнено. По публичным данным Cloudflare Radar ([2026 Year in Review](https://blog.cloudflare.com/radar-2026-year-in-review/), 16.12.2026; [Project Quantum Leap](https://blog.cloudflare.com/project-quantum-leap/), 03.12.2026), доля защищённых постквантовым шифрованием пользовательских HTTPS-соединений выросла с \~59–60% в начале 2026 года до **73.0%** в декабре 2026 года (устойчиво выше 50% на протяжении всего года).  
  - **Включение PQC по умолчанию в стабильных ветках Chrome, Safari и Firefox:** Выполнено. Гибридный обмен ключами `X25519MLKEM768` (RFC 10024, август 2026\) активен по умолчанию во всех трёх браузерах: **Chrome** (стабильная ветка `159.0.8154.112/.113`, включено с Chrome 131+), **Safari** (стабильная ветка `27.3`, включено с Safari 26+ / Apple OS v26+) и **Firefox** (стабильная ветка `162.0.1`, включено с Firefox 132+). Массовых откатов из\-за middleboxes не зафиксировано.  
- **Статус под-прогнозов (Sub-predictions) — `PARTIALLY_MET`:**  
  1. *Постквантовые цифровые подписи (ML-DSA / SLH-DSA) в публичном WebPKI (CA/Browser Forum):* **Не выполнено.** Для публичных TLS-сертификатов CA/Browser Forum пока не разрешает ни чистые ML-DSA/SLH-DSA, ни Merkle Tree Certificates (PR по балоту `SC-106` закрыт 21.10.2026; при этом для S/MIME ML-DSA уже разрешён балотом `SMC013` с августа 2025 года). Тестирование MTC идёт в Chrome Canary и Early Access DigiCert (с 17.12.2026).  
  2. *Полная поддержка FIPS 203/204/205 в стабильных релизах OpenSSL, BoringSSL и облачных KMS:* **Частично выполнено.** OpenSSL (3.5.10 LTS, 4.0.4, 4.1.1) и Google Cloud KMS (GA с 29.07.2026) поддерживают все три стандарта (ML-KEM, ML-DSA, SLH-DSA); BoringSSL поддерживает ML-KEM и ML-DSA; AWS KMS имеет GA для ML-KEM (с 26.10.2026) и ML-DSA (с 13.06.2025), но не подтверждён GA для SLH-DSA; Azure Key Vault / Managed HSM не имеет GA-поддержки ML-KEM/ML-DSA/SLH-DSA.

---

## Главное за 24 часа (окно: 18–19 декабря 2026\)

### Критические сигналы

- **Не зафиксированы.** Значимого суточного скачка на Cloudflare Radar (+3%+), новых финальных стандартов NIST/IETF, откатов флагов в браузерах или подтверждённых криптоаналитических атак на ML-KEM, ML-DSA, SLH-DSA, FN-DSA или HQC за 18–19 декабря не выявлено.

### Умеренные сигналы

1. **\[Облака / Гиперскейлеры\] Microsoft ускорила переход на PQC на два года — с 2029 до конца 2027 года — и вступила в PQCA (18.12.2026).** CTO/Deputy CISO Марк Руссинович объявил о переносе целевого срока миграции критических продуктов и сервисов Microsoft на гибридную/постквантовую криптографию на конец 2027 года, сославшись на ускорение криптоаналитических исследований с помощью ИИ. Обновлённая техническая дорожная карта будет опубликована в конце января 2027 года; также Microsoft присоединилась к Linux Foundation Post-Quantum Cryptography Alliance (PQCA) ([Microsoft Security Blog](https://www.microsoft.com/en-us/security/blog/2026/12/18/accelerating-the-transition-to-stronger-cryptography/), [Microsoft News](https://news.microsoft.com/microsoft-responds/2026/12/18/microsoft-responds-to-ai-advances-with-an-accelerated-post-quantum-cryptography-timeline/)).  
2. **\[Регуляторы ЕС\] ANSSI (Франция) и BSI (Германия) выпустили обновлённые рекомендации 18 декабря 2026 года.**  
   - **ANSSI** подтвердила курс на ускоренную миграцию к PQC и в качестве промежуточной меры против рисков AI-криптоанализа эллиптических кривых рекомендовала повысить размер классических ключей до **≥384 бит ECC** и **≥3072 бит RSA**, подчеркнув, что PQC в сертификатах X.509 ещё не созрел для массового развёртывания, и рекомендовав гибридный обмен ключами по RFC 10024 / RFC 10042 / RFC 10073 ([ANSSI](https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/)).  
   - **BSI** обновила бюллетень о влиянии продвинутых ИИ-моделей на криптографию и примечания к **TR-02102**: при научной валидации и оптимизации новых атак на ECC стойкость 256- и 384-битных кривых может опуститься ниже целевого порога 120 бит (острой практической угрозы пока нет). BSI рекомендует ≥384-бит ECC как временный шаг без замедления перехода на PQC и напоминает о прекращении доверия к корневым сертификатам P-256 в Windows с **23 февраля 2027 года** ([BSI](https://www.bsi.bund.de/DE/Service-Navi/Presse/Alle-Meldungen-News/Meldungen/2026/KI-Modelle_Kryptografie_261215.html)).  
3. **\[Стандарты IETF\] Завершение WG Last Call по композитным ML-DSA/ML-KEM и новая ревизия SSH ML-KEM (18.12.2026).**  
   - 18 декабря завершился Working Group Last Call для `draft-ietf-tls-composite-mldsa-00` (при официальной поддержке публикации со стороны BSI, [IETF TLS Archive](https://mailarchive.ietf.org/arch/msg/tls/3fw5itbDKdyktl1H4ZGnVh-cZ1U/)) и Last Call для `draft-ietf-lamps-pq-composite-kem-24` (X.509 PKI).  
   - Опубликована новая ревизия `draft-harrison-sshm-mlkem-04` (*Module-Lattice Key Exchange in SSH*, [IETF Datatracker Recent](https://datatracker.ietf.org/doc/recent)).  
4. **\[Регуляторы США\] Контрольная дата EO 14412 § 6(c) (19.12.2026) и законопроект Quantum-GUARD Act (18.12.2026).**  
   - На 19 декабря 2026 года (180 дней с подписания EO 14412 22.06.2026) назначен дедлайн для публикации проекта правила FAR Council, обязывающего федеральных подрядчиков перейти на стандарты NIST PQC к 31.12.2030. Поскольку 19 декабря приходится на субботу (Federal Register не публикуется), проект правила по состоянию на утро 19.12 не вышел — требуется проверка выпуска Federal Register в понедельник 21 декабря.  
   - 18 декабря в Конгресс США внесён двухпартийный законопроект **Quantum-GUARD Act (H.R. 11485\)** об оценке квантовых киберрисков для энергосистемы США силами DOE, NERC и FERC ([Пресс-релиз](https://fedorchak.house.gov/media/press-releases/fedorchak-mullin-introduce-bipartisan-quantum-guard-act-defend-grid-against)).  
5. **\[Отраслевые риски\] FS-ISAC выпустил сводный бюллетень для финсектора (18.12.2026).** Документ консолидирует декабрьские требования регуляторов (NSA PP-26-4956, NIST, NCSC, BSI, ANSSI, BaFin) и выделяет критические даты отказа от P-256: Windows (23.02.2027) и Chrome/Edge (15.03.2027) ([FS-ISAC](https://www.fsisac.com/knowledge/pqc/preparing-the-enterprise-for-post-quantum-cryptography)).

### Отфильтрованный шум

- Исключены маркетинговые материалы вендоров без новых технических данных и спекулятивные публикации об ИИ-криптоанализе классического шифрования без рецензируемых работ.  
- Релизы ChromeOS `158.0.8127.138` и Chrome Dev `162.0.8222.0` от 18 декабря носят плановый характер и не меняют статус PQC-флагов; в OpenSSL, BoringSSL, Rustls и Go новых PQC-релизов за 18–19 декабря не выходило.

---

## Анализ влияния

1. **Строгое разделение KEM и цифровых подписей (DSA):** На уровне **обмена ключами (KEM)** индустрия фактически прошла точку невозврата — `X25519MLKEM768` стандартизирован в RFC 10024 (август 2026), включён по умолчанию в Chrome, Safari и Firefox, покрывает **73% человеческого HTTPS-трафика** через Cloudflare и поддерживается в OpenSSL 3.5 LTS / 4.x, BoringSSL, Go и Rustls. Главным узким местом остаётся **аутентификация в WebPKI (подписи)**: классические цепочки X.509 с ML-DSA слишком велики для TLS handshake, поэтому браузеры и УЦ (Chrome Root Program, Let's Encrypt, Cloudflare, DigiCert) делают ставку на **Merkle Tree Certificates** (`draft-ietf-plants-merkle-tree-certs-09`, \~736 байт доказательства против 2 420 байт одной подписи ML-DSA-44).  
2. **Новый драйвер ускорения — AI-криптоанализ ECC:** Декабрьская волна ускорений (Cloudflare 03.12, NIST 03.12, Microsoft 18.12, ANSSI и BSI 18.12) вызвана не только квантовыми рисками, но и закрытыми исследованиями применения ИИ к дискретному логарифмированию на эллиптических кривых. Это создало немедленный «мост» в виде сжатых сроков отказа от P-256 (февраль–март 2027\) и переноса корпоративных целей полной PQC-миграции с 2029 на **2027 год**.  
3. **Разрыв в облачных KMS:** При готовности Google Cloud KMS (полный набор FIPS 203/204/205 в GA) и частичной готовности AWS KMS (ML-KEM и ML-DSA в GA) отставание Azure Key Vault / Managed HSM остаётся сдерживающим фактором для корпоративной миграции — вступление Microsoft в PQCA и обещанная на конец января 2027 года дорожная карта должны закрыть этот пробел.

---

## Watchpoints (за чем следим далее)

- **21 декабря 2026:** Публикация в Federal Register проекта правила FAR Council по EO 14412 § 6(c) (перенос с субботы 19 декабря) и возможные отчёты NIST по § 6(b) (CMVP) и § 4(c).  
- **1 января 2027:** Вступление в силу требования **NSA CNSA 2.0** (CNSSP 15\) — все новые закупки для систем национальной безопасности США (NSS) должны поддерживать постквантовые алгоритмы.  
- **Конец января 2027:** Публикация обновлённой технической дорожной карты PQC от **Microsoft** (включая сроки поддержки ML-KEM/ML-DSA в Azure Key Vault / Managed HSM).  
- **Начало февраля 2027:** Планируемый запуск **Let's Encrypt** Merkle Tree Certificates (MTC) в GA и публикация обновлённых руководств UK NCSC (IPsec/PKI/TLS).  
- **23 февраля 2027 / 15 марта 2027:** Прекращение доверия к корневым сертификатам P-256 в **Microsoft Windows** (23.02) и к CA-ключам P-256 в **Chrome 164+ / Edge** (15.03).  
- **Q1 2027:** Готовность **Cloudflare** к выпуску веб\-сертификатов MTC; публикация **NIST** пересмотренного, более жёсткого графика отказа от классических алгоритмов (анонсированного 03.12.2026) и прогресс по FIPS 206 (FN-DSA) / HQC.

---

## Источники

- [Microsoft Security Blog — Accelerating the transition to stronger cryptography](https://www.microsoft.com/en-us/security/blog/2026/12/18/accelerating-the-transition-to-stronger-cryptography/) — 2026-12-18  
- [Microsoft News — Microsoft responds to AI advances with an accelerated PQC timeline](https://news.microsoft.com/microsoft-responds/2026/12/18/microsoft-responds-to-ai-advances-with-an-accelerated-post-quantum-cryptography-timeline/) — 2026-12-18  
- [ANSSI — Avis de l'ANSSI sur les courbes elliptiques et la transition post-quantique](https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/) — 2026-12-18  
- [BSI — Update: Auswirkungen fortschrittlicher KI-Modelle auf Kryptografie](https://www.bsi.bund.de/DE/Service-Navi/Presse/Alle-Meldungen-News/Meldungen/2026/KI-Modelle_Kryptografie_261215.html) — 2026-12-18  
- [FS-ISAC — Sector Risk Advisory: Preparing the Enterprise for PQC](https://www.fsisac.com/knowledge/pqc/preparing-the-enterprise-for-post-quantum-cryptography) — 2026-12-18  
- [Rep. Julie Fedorchak — Bipartisan Quantum-GUARD Act (H.R. 11485\)](https://fedorchak.house.gov/media/press-releases/fedorchak-mullin-introduce-bipartisan-quantum-guard-act-defend-grid-against) — 2026-12-18  
- [IETF Datatracker — Recent Internet-Drafts (draft-harrison-sshm-mlkem-04)](https://datatracker.ietf.org/doc/recent) — 2026-12-18  
- [IETF TLS Mail Archive — WGLC support for draft-ietf-tls-composite-mldsa-00](https://mailarchive.ietf.org/arch/msg/tls/3fw5itbDKdyktl1H4ZGnVh-cZ1U/) — 2026-12-16 (WGLC closed 2026-12-18)  
- [Cloudflare Blog — Radar 2026 Year in Review (73% PQC)](https://blog.cloudflare.com/radar-2026-year-in-review/) — 2026-12-16  
- [Cloudflare Blog — Project Quantum Leap (73% PQC, 2027 target)](https://blog.cloudflare.com/project-quantum-leap/) — 2026-12-03  
- [NIST — Statement on Implications of Recent Research on Cryptographic Security](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security) — 2026-12-03  
- [NIST CSRC — 2026 News & Updates](https://csrc.nist.gov/news/2026) — 2026-12-18  
- [CA/Browser Forum — All Ballots](https://cabforum.org/ballots/) — проверено 2026-12-19  
- [DigiCert — Early Access to Merkle Tree Certificates](https://www.digicert.com/news/digicert-opens-early-access-to-merkle-tree-certificates) — 2026-12-17  
- [Chrome Releases Blog](https://chromereleases.googleblog.com/2026/) — 2026-12-18  
- [Apple Safari Release Notes](https://developer.apple.com/documentation/safari-release-notes) — 2026-12-15  
- [Firefox Release Notes](https://www.firefox.com/firefox/notes/) — 2026-12-15  
- [OpenSSL Release & Advisory Timeline](https://openssl-library.org/news/timeline/) — 2026-12-01 (проверено 2026-12-19)  
- [Rustls Releases (v0.23.48)](https://github.com/rustls/rustls/releases) — 2026-12-14 (проверено 2026-12-19)  
- [AWS What's New — AWS KMS ML-KEM](https://aws.amazon.com/about-aws/whats-new/2026/10/kms-ml-kem-post-quantum/) — 2026-10-26  
- [Google Cloud KMS — Key Encapsulation Mechanisms](https://docs.cloud.google.com/kms/docs/key-encapsulation-mechanisms) — 2026-12-03

---

## Machine-Readable Payload

```json
{
  "date": "2026-12-19",
  "topic_id": "topic_post_quantum_crypto",
  "prediction_status": "MET",
  "progress_score": 92,
  "delta": 2,
  "direction": "UP",
  "confidence": 0.88,
  "pqc_traffic_share_pct": 73.0,
  "quiet_day": false,
  "summary_bullets": [
    "Основной прогноз (Resolution Criteria) исполнен (MET): доля PQC TLS-трафика на Cloudflare Radar составляет 73.0% (устойчиво выше 50% весь 2026 год), а гибридный X25519MLKEM768 включён по умолчанию в стабильных Chrome, Safari и Firefox.",
    "18 декабря Microsoft перенесла целевой срок миграции критических сервисов на PQC на два года вперёд (с 2029 на конец 2027) и вступила в Linux Foundation PQCA.",
    "18 декабря регуляторы ANSSI и BSI обновили рекомендации по ускорению PQC-миграции и временному переходу на ECC >=384 бит на фоне AI-криптоанализа; в IETF закрылись Last Call по композитным ML-DSA/ML-KEM; публикация правила FAR Council по EO 14412 (дедлайн 19.12, суббота) ожидается в ближайший рабочий день."
  ],
  "signals": [
    {
      "source": "Cloudflare Radar",
      "type": "telemetry",
      "severity": "BASELINE_VERIFIED",
      "value": "73.0% human HTTPS traffic protected by PQC (Dec 2026 Year in Review; >50% sustained)"
    },
    {
      "source": "Microsoft Security Blog",
      "type": "cloud_acceleration",
      "severity": "MODERATE",
      "value": "PQC transition deadline pulled forward from 2029 to end of 2027; joined Linux Foundation PQCA (2026-12-18)"
    },
    {
      "source": "ANSSI & BSI",
      "type": "regulatory_advisory",
      "severity": "MODERATE",
      "value": "Updated ECC/PQC advisories recommending >=384-bit ECC interim step and accelerated PQC migration; BSI updated TR-02102 guidance (2026-12-18)"
    },
    {
      "source": "IETF TLS / LAMPS / SSHM",
      "type": "standardization",
      "severity": "MODERATE",
      "value": "WG Last Call closed for draft-ietf-tls-composite-mldsa-00 and draft-ietf-lamps-pq-composite-kem-24; draft-harrison-sshm-mlkem-04 submitted (2026-12-18)"
    },
    {
      "source": "US EO 14412 / Congress",
      "type": "regulatory_deadline",
      "severity": "MODERATE",
      "value": "FAR Council 180-day deadline (2026-12-19, Saturday) passed with no Federal Register publication yet; bipartisan Quantum-GUARD Act H.R. 11485 introduced (2026-12-18)"
    }
  ],
  "watchpoints": [
    "2026-12-21: Проверка публикации проекта правила FAR Council по EO 14412 § 6(c) в Federal Register",
    "2027-01-01: Вступление в силу требования NSA CNSA 2.0 для новых закупок NSS",
    "Конец января 2027: Обновлённая дорожная карта PQC от Microsoft (включая Azure Key Vault)",
    "Начало февраля 2027: Планируемый GA-запуск Merkle Tree Certificates в Let's Encrypt",
    "2027-02-23 / 2027-03-15: Прекращение доверия к P-256 в Windows и Chrome 164+ / Edge",
    "Q1 2027: Выпуск MTC в Cloudflare и пересмотренный график NIST по выводу классических алгоритмов"
  ]
}
```

