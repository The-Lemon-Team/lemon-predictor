---

date: "2026-12-19" topic\_id: "topic\_ai\_regulation\_copyright" prediction\_status: "PARTIALLY\_MET" progress\_score: 64 delta: 2 direction: "UP" confidence: "medium" jurisdiction\_focus:

- "US"  
- "EU"  
- "UK"

---

# Аналитическая карточка: Регулирование и авторское право в ИИ (2026-12-19)

| Параметр | Значение |
| :---- | :---- |
| **Дата среза** | 2026-12-19 (окно мониторинга: 2026-12-18 — 2026-12-19) |
| **Направление** | `topic_ai_regulation_copyright` — Регулирование и авторское право в ИИ |
| **Статус исполнения (Resolution Criteria)** | `PARTIALLY_MET` |
| **Индекс прогресса** | **64 / 100** (`+2`, направление: **UP**) |
| **Уровень уверенности** | `medium` (первичный базовый срез; часть записей PACER за 18.12 ожидает публикации) |
| **Фокус юрисдикций** | США (S.D.N.Y., 2nd Cir., 9th Cir., USCO), ЕС (EU AI Office), Великобритания (UK IPO) |

## Резюме за 24 часа

За последние 24 часа критических судебных решений по существу или новых обязательных кодексов регуляторов не вышло, однако зафиксировано **умеренное продвижение к формированию прецедента (`+2`, UP)**:

1. **Новый коллективный иск издателей (`Newsweek v. OpenAI`, S.D.N.Y.)**: Newsweek подал предложенный коллективный иск (proposed class action) против OpenAI от лица газет, журналов, периодических и части академических издателей (обвинения в нарушении авторских прав при обучении на WebText / Common Crawl в обход paywalls и `robots.txt`, а также в удалении CMI по DMCA § 1202).  
2. **Завершение дедлайна по RAG/выводам в `NYT v. OpenAI & Microsoft` (MDL 25-md-03143)**: 18 декабря 2026 г. истёк срок подачи ответного брифа (reply brief) новостных истцов по ходатайству о summary judgment в части RAG и генерации выводов (Dkt. 2636). Основные перекрёстные ходатайства по fair use уже полностью укомплектованы и находятся на рассмотрении судьи Сидни Стайна.  
3. **Процессуальные и регуляторные вехи 18 декабря**: истёк срок раскрытия пользовательских промптов/логов Udio в иске *Sony Music v. Uncharted Labs (Udio)*; завершился судебный stay по делу о руководстве US Copyright Office после подписания закона H.R. 1520 (12 декабря), переведшего Register of Copyrights под прямое назначение президента США; закрылся приём первичных комментариев USCO по NOI о мошенничестве в музыкальном стриминге.

---

## Проверка критериев исполнения (Resolution Criteria) и дедупликация

- **Дедупликация**: в папке `/Predictions/Analytics/topic_ai_regulation_copyright/` ранее не было отчётов, поэтому данный выпуск формирует **базовый срез (baseline)** с оценкой `64/100` (базовый уровень `62` по накопленным прецедентам 2025–2026 гг. \+ `+2` за события 18–19 декабря).  
- **Почему `PARTIALLY_MET`, а не `MET`**:  
  - *Уже достигнуто*: сформированы первые прецеденты в США (*Thomson Reuters v. Ross* — подтверждено 3rd Cir. 29.09.2026, отсутствие fair use для конкурирующего продукта; *Bartz v. Anthropic* — разграничение fair use при обучении и незаконности пиратских копий с мировым соглашением на \$1,5 млрд, окончательно утверждённым 20.07.2026; *Kadrey v. Meta* — fair use при недоказанности рыночного ущерба; *Doe v. GitHub* — 9th Cir. 16.09.2026 подтвердил отклонение иска по DMCA § 1202(b) в части выводов; *Raw Story / AlterNet v. OpenAI* — 2nd Cir. 04.12.2026 восстановил иск по DMCA § 1202(b) на стадии standing). В ЕС действуют правила EU AI Act для GPAI (с августа 2025 г.) и штрафы (с августа 2026 г.), а 2 декабря 2026 г. вступили в силу нормы Digital Omnibus on AI (Reg. (EU) 2026/1744) и маркировки синтетического контента по ст. 50(2).  
  - *Ещё не закрыто*: отсутствует единый устойчивый апелляционный/верховный прецедент по fair use для генеративных LLM на новостном и музыкальном контенте — ключевое решение по summary judgment в *NYT v. OpenAI* не вынесено, *Sony v. Suno / Udio* продолжаются, *Kneschke v. LAION* ожидает решения BGH (Германия), а *Getty v. Stability AI* (Великобритания) находится в апелляции.

---

## Классификация сигналов (окно 24 часа: 2026-12-18 — 2026-12-19)

### Критические сигналы

- *Не зафиксированы в окне 24 часов.* Судебных решений по существу, постановлений по summary judgment, новых обязательных кодексов практики EU AI Office или официальных заключений US Copyright Office / UK IPO за 18–19 декабря 2026 г. не публиковалось.

### Умеренные сигналы

1. **\[US \| Судебный иск\] Newsweek подал коллективный иск против OpenAI (S.D.N.Y.)**  
     
   - **Суть**: Иск (proposed class action, юристы Cohen Milstein) подан в Федеральный окружной суд Южного округа Нью-Йорка (17 декабря, подтверждён и освещён 18 декабря 2026 г.). Newsweek стремится представить класс газет, журналов, периодических и части академических изданий, заявляя о нарушении авторских прав (обучение на WebText и Common Crawl в обход paywalls, ToS и `robots.txt`) и удалении CMI (DMCA § 1202). По состоянию на 18 декабря класс не сертифицирован.  
   - **Значение**: Расширяет фронт коллективных исков издателей в S.D.N.Y. на фоне уже ведущегося MDL 25-md-03143 и усиливает давление на формирование стандарта для медиа-контента.  
   - **Источники**: [TheDesk.net (18.12.2026)](https://thedesk.net/2026/12/newsweek-files-proposed-class-action-lawsuit-openai-chatgpt/), [The Washington Post (17.12.2026)](https://www.washingtonpost.com/business/2026/12/17/chatgpt-maker-openai-faces-new-class-action-lawsuit-filed-by-newsweek/), [Al Jazeera (17.12.2026)](https://www.aljazeera.com/economy/2026/12/17/newsweek-sues-openai-alleging-copyright-violations-in-training-its-models).

   

2. **\[US \| Процессуальная веха\] `NYT v. OpenAI & Microsoft` (MDL 25-md-03143) — дедлайн ответного брифа по RAG и выводам (18 декабря)**  
     
   - **Суть**: 18 декабря 2026 г. наступил установленный приказом судьи Сидни Стайна от 12 ноября 2026 г. крайний срок подачи reply brief новостных истцов по ходатайству о summary judgment в части RAG и выводов (Dkt. 2636 от 25 ноября; возражения OpenAI с запросом устных слушаний поданы 11 декабря). Публичная выгрузка текста из PACER на момент среза ещё не подтверждена.  
   - **Значение**: Завершение обмена брифами переводит весь блок вопросов summary judgment (как по обучению/fair use, так и по RAG/выводам) в стадию ожидания устных слушаний и решения суда.  
   - **Источник**: [AI Lawsuit Tracker — NYT v. OpenAI (проверено 18.12.2026)](https://ailawsuittracker.com/cases/new-york-times-v-openai/).

   

3. **\[US \| Процессуальная веха\] `Sony Music Entertainment v. Uncharted Labs (Udio)` — дедлайн раскрытия пользовательских промптов (18 декабря)**  
     
   - **Суть**: 18 декабря 2026 г. истёк процессуальный срок предоставления Udio данных о пользовательских запросах в рамках discovery по иску Sony Music (единственного мейджор-лейбла, продолжающего судиться с Udio и Suno после мировых и лицензионных сделок UMG и WMG).  
   - **Значение**: Продвигает музыкальный трек к этапу свидетельских показаний и экспертного discovery, сохраняя вероятность судебного прецедента по музыкальным ИИ-генераторам (в противовес мировым соглашениям).  
   - **Источник**: [PPC Land — Sony v. Udio discovery deadline](https://ppc.land/udio-has-until-december-18-to-show-sony-what-its-users-asked-for/).

   

4. **\[US \| Регуляторная веха\] US Copyright Office — окончание судебной паузы по реорганизации ведомства и закрытие NOI (18 декабря)**  
     
   - **Суть**: 18 декабря 2026 г. истёк срок приостановки судебного разбирательства вокруг статуса Register of Copyrights (установленный судом на время законодательного процесса после подписания 12 декабря закона H.R. 1520, отделившего USCO от Библиотеки Конгресса и передавшего назначение главы ведомства Президенту США). В тот же день закрылся приём первичных комментариев по Notice of Inquiry USCO о мошенничестве в музыкальном стриминге.  
   - **Значение**: Институциональная перестройка USCO создаёт условия для пересмотра или ускорения регуляторной позиции США по ИИ и авторскому праву под контролем исполнительной власти.  
   - **Источники**: [Latham & Watkins (15.12.2026)](https://www.lw.com/en/insights/congress-restructures-leadership-of-the-us-copyright-office), [U.S. Copyright Office — Music Streaming Fraud NOI](https://www.copyright.gov/policy/music-streaming-fraud/).

### Релевантный фон (вне 24-часового окна, зафиксирован для дедупликации)

- **Лицензионная сделка NYT \+ Google** (подписана \~15 декабря 2026 г., освещалась повторно 17–18 декабря): многолетнее лицензионное соглашение по использованию журналистики NYT для ИИ-продуктов и обучения моделей Google; укрепляет рыночный прецедент платного лицензирования при сохранении иска NYT к OpenAI ([Law Commentary](https://www.lawcommentary.com/articles/new-york-times-google-ai-licensing-deal-openai-copyright-lawsuit), [Insurance Journal](https://www.insurancejournal.com/news/east/2026/12/18/896166.htm)).  
- **EU AI Office / UK IPO**: за последние 24 часа новых обязательных документов по авторскому праву не публиковалось.

### Исключённый шум

- Комментарий EFF от 18 декабря 2026 г. с критикой закона о подчинении US Copyright Office президенту (оценочное мнение без новых процессуальных действий).  
- Юридический блог-разбор от 18 декабря 2026 г. решения 2nd Cir. по *Raw Story / AlterNet v. OpenAI* (само решение вынесено 4 декабря 2026 г. — пересказ старого судебного акта).

---

## Watchpoints (точки контроля на ближайшие дни и квартал)

1. **`NYT v. OpenAI & Microsoft` (S.D.N.Y., MDL 25-md-03143)**: проверка публикации reply brief от 18.12 в PACER, назначение даты устных слушаний (oral argument) и вынесение решения судьи Сидни Стайна по summary judgment (fair use \+ RAG/outputs).  
2. **`Newsweek v. OpenAI` (S.D.N.Y.)**: присвоение судьи, вероятное заявление о связанности (relatedness) с MDL 25-md-03143 и возможная приостановка до решения по summary judgment в MDL.  
3. **`Sony Music v. Udio` и `Sony Music v. Suno`**: проверка исполнения discovery-приказа Udio от 18.12 и движение к dispositive motions по *Suno* (назначены на апрель 2027 г.).  
4. **US Copyright Office**: процессуальные шаги по делу *Perlmutter* после истечения stay 18.12 и кадровые/регуляторные инициативы в рамках нового порядка президентского назначения Register of Copyrights.  
5. **Европа и Великобритания**: решение Федерального верховного суда Германии (BGH) по делу *Kneschke v. LAION* (слушания прошли 03.09.2026), апелляция по *Getty Images v. Stability AI* (Великобритания), а также правоприменительная практика EU AI Office по GPAI и ст. 50(2) AI Act.

---

## Machine-Readable Payload

```json
{
  "date": "2026-12-19",
  "topic_id": "topic_ai_regulation_copyright",
  "window_hours": 24,
  "is_baseline_run": true,
  "prediction_status": "PARTIALLY_MET",
  "previous_progress_score": null,
  "baseline_calibrated_score": 62,
  "progress_score": 64,
  "delta": 2,
  "direction": "UP",
  "confidence": "medium",
  "jurisdiction_focus": ["US", "EU", "UK"],
  "signals": [
    {
      "id": "sig_2026_12_19_01",
      "severity": "moderate",
      "jurisdiction": "US",
      "category": "litigation_new_filing",
      "title": "Newsweek files proposed class-action copyright lawsuit against OpenAI in S.D.N.Y.",
      "date_observed": "2026-12-18",
      "impact_direction": "UP",
      "sources": [
        "https://thedesk.net/2026/12/newsweek-files-proposed-class-action-lawsuit-openai-chatgpt/",
        "https://www.washingtonpost.com/business/2026/12/17/chatgpt-maker-openai-faces-new-class-action-lawsuit-filed-by-newsweek/",
        "https://www.aljazeera.com/economy/2026/12/17/newsweek-sues-openai-alleging-copyright-violations-in-training-its-models"
      ]
    },
    {
      "id": "sig_2026_12_19_02",
      "severity": "moderate",
      "jurisdiction": "US",
      "category": "litigation_procedural_milestone",
      "title": "NYT v. OpenAI & Microsoft (MDL 25-md-03143): Dec 18 reply brief deadline on RAG/output summary judgment motion (Dkt. 2636)",
      "date_observed": "2026-12-18",
      "impact_direction": "UP",
      "sources": [
        "https://ailawsuittracker.com/cases/new-york-times-v-openai/"
      ]
    },
    {
      "id": "sig_2026_12_19_03",
      "severity": "moderate",
      "jurisdiction": "US",
      "category": "litigation_discovery_deadline",
      "title": "Sony Music v. Uncharted Labs (Udio): Dec 18 deadline to produce user prompt logs in discovery",
      "date_observed": "2026-12-18",
      "impact_direction": "UP",
      "sources": [
        "https://ppc.land/udio-has-until-december-18-to-show-sony-what-its-users-asked-for/"
      ]
    },
    {
      "id": "sig_2026_12_19_04",
      "severity": "moderate",
      "jurisdiction": "US",
      "category": "regulatory_governance",
      "title": "US Copyright Office: Dec 18 expiration of court stay on leadership restructuring litigation following H.R. 1520 enactment, plus NOI comment deadline",
      "date_observed": "2026-12-18",
      "impact_direction": "FLAT",
      "sources": [
        "https://www.lw.com/en/insights/congress-restructures-leadership-of-the-us-copyright-office",
        "https://www.copyright.gov/policy/music-streaming-fraud/"
      ]
    }
  ],
  "watchpoints": [
    "NYT v. OpenAI (MDL 25-md-03143): PACER confirmation of Dec 18 RAG/output reply brief, oral argument scheduling, and Judge Stein summary judgment ruling",
    "Newsweek v. OpenAI (S.D.N.Y.): judge assignment and potential consolidation/stay under MDL 25-md-03143",
    "Sony Music v. Udio / Suno: compliance with Dec 18 prompt-log discovery and April 2027 Suno dispositive motions",
    "US Copyright Office: post-stay developments in Perlmutter litigation and presidential appointment process under H.R. 1520",
    "EU/UK: German BGH decision in Kneschke v. LAION, UK appeal in Getty Images v. Stability AI, and EU AI Office enforcement updates"
  ],
  "excluded_noise": [
    "EFF Dec 18 commentary on US Copyright Office governance law (no new legal action)",
    "Dec 18 legal blog recap of Dec 4 Second Circuit decision in Raw Story/AlterNet v. OpenAI (prior ruling)"
  ]
}
```

