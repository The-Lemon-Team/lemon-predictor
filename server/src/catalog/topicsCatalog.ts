import { TopicCategoryId, TopicCategoryMeta, TopicDefinition } from '../types.js';

export const TOPIC_CATEGORIES: Record<TopicCategoryId, TopicCategoryMeta> = {
  'ai-agents': {
    id: 'ai-agents',
    label: 'ИИ и агенты',
    emoji: '🤖',
    colorClass:
      'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25',
  },
  'dev-infra': {
    id: 'dev-infra',
    label: 'Разработка и инфраструктура',
    emoji: '🧱',
    colorClass:
      'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25',
  },
  'hardware-compute': {
    id: 'hardware-compute',
    label: 'Железо и вычисления',
    emoji: '⚡',
    colorClass:
      'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25',
  },
  'hard-rnd': {
    id: 'hard-rnd',
    label: 'Hard R&D',
    emoji: '🧬',
    colorClass:
      'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  },
  'policy-geo': {
    id: 'policy-geo',
    label: 'Регулирование и мир',
    emoji: '⚖️',
    colorClass:
      'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25',
  },
};

export const TOPICS_CATALOG: TopicDefinition[] = [
  {
    topicId: 'topic_open_weight_vs_closed',
    title: 'Open-weight против закрытых ИИ-моделей',
    shortTitle: 'Open-weight vs Closed',
    category: 'ai-agents',
    emoji: '🔓',
    description:
      'Сокращение разрыва между открытыми весами и закрытыми frontier-моделями по независимым бенчмаркам и стоимости инференса.',
    primaryPrediction:
      'Открытые веса (open-weight) сокращают отставание от топовых закрытых моделей до <90 дней по независимым кодинг- и reasoning-лидербордам.',
    resolutionCriteria: {
      met: 'Независимая open-weight модель стабильно в пределах 2% от закрытого лидера на SWE/reasoning с отставанием <90 дней.',
      notMet: 'Разрыв frontier_gap_days превышает 6 месяцев или закрытые модели удерживают недосягаемое преимущество в рассуждениях.',
    },
    horizon: '2026–2027',
    cronUtc: '30 7 * * *',
    scheduleLabelUtc: '07:30 UTC',
    drivePromptUrl:
      'https://docs.google.com/document/d/1Z3sWHulz20Rf4HqQ2l8q9gb_15bIRhfvF5_25f3Zx4o/edit',
    domainHint: 'frontier_gap_days, top_closed_model, top_open_weight_model',
    subPredictions: [
      {
        id: 'ow_sub_1',
        title: 'Локальный кодинг-агент (<=32B) на одном GPU сопоставим с frontier прошлого поколения',
        status: 'PARTIALLY_MET',
      },
      {
        id: 'ow_sub_2',
        title: 'Стабильный паритет open-weight на независимых лидербордах без data contamination',
        status: 'NOT_MET',
      },
    ],
    active: true,
  },
  {
    topicId: 'topic_autonomous_swe',
    title: 'Автономная разработка ПО',
    shortTitle: 'Autonomous SWE',
    category: 'ai-agents',
    emoji: '🧠',
    description:
      'Способность автономных агентных систем решать реальные многофайловые инженерные задачи, PR-ревью и CI-починку с проверяемыми логами.',
    primaryPrediction:
      'Автономные SWE-агенты достигают >=80% на независимых незагрязнённых бенчмарках реальной разработки и массово закрывают production PR без ручного вмешательства.',
    resolutionCriteria: {
      met: 'Подтверждённый независимый результат >=80% с открытыми логами траекторий и верифицируемым production-внедрением.',
      notMet: 'Потолок надёжности <75% на свежих репозиториях (SWE-rebench / Terminal-Bench) или критическая деградация без человека в контуре.',
    },
    horizon: '2026–2027',
    cronUtc: '0 8 * * *',
    scheduleLabelUtc: '08:00 UTC',
    drivePromptUrl:
      'https://docs.google.com/document/d/1QPPDMo4y2aPApoX4PWvzREYjVYkXuH9Wzo6xF74334c/edit',
    driveFolderId: '1CdqWD3vJ7qsw_ieUpWp_nPEG01qeImXn',
    domainHint: 'SWE-rebench, Terminal-Bench, агентные CLI/SDK',
    subPredictions: [
      {
        id: 'swe_sub_1',
        title: 'Открытые агентные модели на 1 GPU берут >70% на DeepSWE',
        status: 'PARTIALLY_MET',
      },
      {
        id: 'swe_sub_2',
        title: 'Независимый лидерборд SWE-rebench пробивает 75% с открытыми траекториями',
        status: 'NOT_MET',
      },
    ],
    active: true,
  },
  {
    topicId: 'topic_fault_tolerant_quantum',
    title: 'Квантовые вычисления с коррекцией ошибок',
    shortTitle: 'Fault-Tolerant Quantum',
    category: 'hard-rnd',
    emoji: '⚛️',
    description:
      'Прогресс к отказоустойчивым логическим кубитам ниже порога коррекции ошибок (below-threshold QEC) в сверхпроводниках, ионах и нейтральных атомах.',
    primaryPrediction:
      'Демонстрация стабильного логического регистра (>=100 логических кубитов) с подавлением ошибок при масштабировании кода и повторяемыми логическими вентилями.',
    resolutionCriteria: {
      met: 'Рецензируемая публикация/верификация логического регистра с экспоненциальным падением logical_error_rate и универсальным набором вентилей.',
      notMet: 'Логическая ошибка не опускается ниже 10^-6 или масштабирование физического массива упирается в декодер/кросстолк.',
    },
    horizon: '2026–2029',
    cronUtc: '30 8 * * *',
    scheduleLabelUtc: '08:30 UTC',
    drivePromptUrl:
      'https://docs.google.com/document/d/1hX2M0U3160GkIskGrltlm9r4dJtLLr1h9XrI2yeC_q4/edit',
    domainHint: 'modality, logical_error_rate_reported',
    subPredictions: [
      {
        id: 'qec_sub_1',
        title: 'Повторяемые циклы below-threshold коррекции на d>=7',
        status: 'PARTIALLY_MET',
      },
      {
        id: 'qec_sub_2',
        title: 'Демонстрация логической ошибки <10^-6 на реальном железе',
        status: 'NOT_MET',
      },
    ],
    active: true,
  },
  {
    topicId: 'topic_memory_safe_systems',
    title: 'Безопасные языки в системном ПО',
    shortTitle: 'Memory-Safe Systems',
    category: 'dev-infra',
    emoji: '🦀',
    description:
      'Внедрение Rust и memory-safe подходов в ядро Linux, Android, Windows, браузеры и критические инфраструктурные компоненты.',
    primaryPrediction:
      'Memory-safe языки (преимущественно Rust) становятся стандартом по умолчанию для новых драйверов и подсистем в Linux Kernel, Android и облачной инфраструктуре.',
    resolutionCriteria: {
      met: 'Production-драйверы и базовые подсистемы (DRM, Net, FS, Binder) поддерживаются как first-class без статуса experimental в Linux и ОС.',
      notMet: 'Отказ мейнтейнеров от поддержки Rust в ядре или стагнация доли безопасного кода в новых релизах.',
    },
    horizon: '2026–2028',
    cronUtc: '0 9 * * *',
    scheduleLabelUtc: '09:00 UTC',
    drivePromptUrl:
      'https://docs.google.com/document/d/1kRQJlAeklwx8CA7t6zn2mMM3t7ggSKCXxzTd_pyHwWc/edit',
    driveFolderId: '1nWP43ULNNfK838qqcMyDbkej_ju4w4nh',
    domainHint: 'subsystems_affected, Linux Kernel / Android / Chromium patches',
    subPredictions: [
      {
        id: 'ms_sub_1',
        title: 'Rust-абстракции для Linux DRM/GPU и сетевых драйверов в mainline',
        status: 'PARTIALLY_MET',
      },
      {
        id: 'ms_sub_2',
        title: 'Снятие статуса experimental для Rust-подсистемы в LTS ядре',
        status: 'PARTIALLY_MET',
      },
    ],
    active: true,
  },
  {
    topicId: 'topic_post_quantum_crypto',
    title: 'Постквантовая криптография (PQC)',
    shortTitle: 'Post-Quantum Crypto',
    category: 'dev-infra',
    emoji: '🔐',
    description:
      'Миграция глобального TLS-трафика, браузеров, PKI-сертификатов и облачных KMS на стандарты NIST PQC (ML-KEM, ML-DSA).',
    primaryPrediction:
      'Более 50% мирового HTTPS/TLS-трафика защищено гибридным постквантовым обменом ключей (ML-KEM) по умолчанию в Chrome, Safari и Firefox.',
    resolutionCriteria: {
      met: 'Телеметрия Cloudflare Radar >=50% PQC TLS + включение по умолчанию во всех трёх основных движках браузеров.',
      notMet: 'Задержка внедрения ML-KEM в браузерах/CDN или массовый откат из-за несовместимости middlebox.',
    },
    horizon: '2026–2028',
    cronUtc: '0 10 * * *',
    scheduleLabelUtc: '10:00 UTC',
    drivePromptUrl:
      'https://docs.google.com/document/d/1-_Dd0QI2EssRelxttvBMKk1o31H7teW-V0MSDvR294g/edit',
    driveFolderId: '1qgexqsUX3-PrMBkjWzWQ-A3L4qt5_vBN',
    domainHint: 'pqc_traffic_share_pct (порог 50%), WebPKI ML-DSA, Cloud KMS',
    subPredictions: [
      {
        id: 'pqc_sub_1',
        title: 'Primary: >50% глобального TLS-трафика на гибридном ML-KEM по умолчанию',
        status: 'MET',
        note: 'Достигнуто 73,0% по данным Cloudflare Radar (2026-12-19)',
      },
      {
        id: 'pqc_sub_2',
        title: 'Сертификаты WebPKI и подписи ML-DSA в доверенных корневых CA',
        status: 'PARTIALLY_MET',
      },
      {
        id: 'pqc_sub_3',
        title: 'Полная FIPS-сертификация ML-KEM / ML-DSA в AWS, GCP и Azure KMS',
        status: 'PARTIALLY_MET',
      },
    ],
    active: true,
  },
  {
    topicId: 'topic_wasm_cloud_runtimes',
    title: 'Эволюция сред исполнения (Wasm и альтернативы контейнерам)',
    shortTitle: 'Wasm Cloud Runtimes',
    category: 'dev-infra',
    emoji: '🕸️',
    description:
      'Становление WebAssembly (WASI 0.2/0.3, Component Model) как production-альтернативы контейнерам в облаках и edge-рантаймах.',
    primaryPrediction:
      'WASI Component Model получает GA-поддержку как полноценный compute-рантайм минимум у 2 из 3 гиперскейлеров (AWS / GCP / Azure) и в Kubernetes.',
    resolutionCriteria: {
      met: 'GA-запуск нативных Wasm-ворклоадов минимум в двух из AWS/GCP/Azure + зрелый стандарт WASI 0.3 async.',
      notMet: 'Wasm остаётся нишевым плагинным/edge-слоем без нативного compute-уровня у гиперскейлеров.',
    },
    horizon: '2026–2028',
    cronUtc: '0 11 * * *',
    scheduleLabelUtc: '11:00 UTC',
    drivePromptUrl:
      'https://docs.google.com/document/d/1QHXvWKpSQHnE0aVgSI4mhPhCS_iFlxyh_noqP1I4NMI/edit',
    driveFolderId: '1-PsMAaXcxrchmbUrHDWzd3EPsP8YmhWa',
    domainHint: 'cloud_readiness_matrix (aws, gcp, azure), wasi_status',
    subPredictions: [
      {
        id: 'wasm_sub_1',
        title: 'Стабилизация WASI 0.3 с нативной асинхронностью (streams/futures)',
        status: 'PARTIALLY_MET',
      },
      {
        id: 'wasm_sub_2',
        title: 'GA-поддержка Wasm-контейнеров в Kubernetes / облачных гиперскейлерах',
        status: 'NOT_MET',
      },
    ],
    active: true,
  },
  {
    topicId: 'topic_cuda_alternatives',
    title: 'Разрушение монополии CUDA',
    shortTitle: 'CUDA Alternatives',
    category: 'hardware-compute',
    emoji: '🔥',
    description:
      'Конкуренция против программного рва NVIDIA CUDA: ROCm, Triton/Helion, TPU/Trainium, кастомные ASIC и автоматическая генерация GPU-ядер.',
    primaryPrediction:
      'Не-CUDA стек (ROCm / TPU / ASIC + переносимые компиляторы ядер) достигает >=25% коммерческого AI-инференса и паритета ключевых фреймворков без ручного портирования.',
    resolutionCriteria: {
      met: 'Независимые бенчмарки (MLPerf) и отчёты облаков подтверждают >=25% долю не-CUDA инференса и out-of-the-box паритет vLLM/PyTorch.',
      notMet: 'NVIDIA удерживает >85% AI compute-выручки, а переносимые компиляторы уступают >30% на новых архитектурах.',
    },
    horizon: '2026–2028',
    cronUtc: '0 13 * * *',
    scheduleLabelUtc: '13:00 UTC',
    drivePromptUrl:
      'https://docs.google.com/document/d/1aqcfPD9e93Hxptde6lHrOOfC_meFUSRAPbarlEpLOOE/edit',
    driveFolderId: '1C7-RY5ebQ081MEcMwkYKqMw57oZaGxXZ',
    domainHint: 'stack_layer (kernels_and_compilers, inference_runtimes, custom_asic)',
    subPredictions: [
      {
        id: 'cuda_sub_1',
        title: 'Автогенерация и переносимость ядер (Triton / AI kernel-gen) до >90% roofline',
        status: 'PARTIALLY_MET',
      },
      {
        id: 'cuda_sub_2',
        title: 'Паритет production-инференса vLLM/SGLang на AMD MI и кастомных ASIC',
        status: 'PARTIALLY_MET',
      },
    ],
    active: true,
  },
  {
    topicId: 'topic_reusable_heavy_space',
    title: 'Многоразовый тяжёлый космос и орбитальная экономика',
    shortTitle: 'Reusable Heavy Space',
    category: 'hard-rnd',
    emoji: '🚀',
    description:
      'Полная многоразовость сверхтяжёлых носителей (Starship, New Glenn, Neutron), снижение стоимости кг на LEO и орбитальная дозаправка.',
    primaryPrediction:
      'Полностью многоразовая тяжёлая ракета выполняет регулярные коммерческие пуски с возвратом обеих ступеней и орбитальной дозаправкой.',
    resolutionCriteria: {
      met: 'Подтверждённый повторный полёт обеих ступеней (booster + ship) и успешная демонстрация перекачки криогенного топлива на орбите.',
      notMet: 'Вторая ступень остаётся одноразовой или темп пусков не превышает единичные тесты в год.',
    },
    horizon: '2026–2028',
    cronUtc: '0 14 * * *',
    scheduleLabelUtc: '14:00 UTC',
    drivePromptUrl:
      'https://docs.google.com/document/d/13WCwj7vHyj4-8CzWW5dvUVXC-XzA9BZmWIdoQAQlRZQ/edit',
    domainHint: 'upcoming_launch_window, programs_status',
    subPredictions: [
      {
        id: 'space_sub_1',
        title: 'Регулярная ловля/посадка ускорителя и повторное использование верхней ступени',
        status: 'PARTIALLY_MET',
      },
      {
        id: 'space_sub_2',
        title: 'Орбитальная криогенная дозаправка ship-to-ship',
        status: 'NOT_MET',
      },
    ],
    active: true,
  },
  {
    topicId: 'topic_ai_drug_discovery',
    title: 'AI в разработке лекарств',
    shortTitle: 'AI Drug Discovery',
    category: 'hard-rnd',
    emoji: '🧪',
    description:
      'Клинические испытания фаз II/III и одобрения FDA/EMA для молекул, спроектированных с ключевым участием генеративного ИИ.',
    primaryPrediction:
      'Первый препарат, полностью спроектированный ИИ-платформой, проходит Phase III и получает одобрение регулятора (FDA/EMA) с доказанным сокращением цикла R&D.',
    resolutionCriteria: {
      met: 'Официальное одобрение NDA/BLA (FDA) или EMA для AI-designed молекулы с верифицированным реестром ClinicalTrials.gov (NCT ID).',
      notMet: 'Массовые провалы AI-кандидатов в Phase II/III без единого одобрения к концу горизонта.',
    },
    horizon: '2026–2029',
    cronUtc: '0 15 * * *',
    scheduleLabelUtc: '15:00 UTC',
    drivePromptUrl:
      'https://docs.google.com/document/d/1nOqTo6Ciqqx_HclMunVmhQLA9UDyfg2BFJcumUj_Qfg/edit',
    domainHint: 'leading_candidates (фазы, NCT ID)',
    subPredictions: [
      {
        id: 'drug_sub_1',
        title: 'Успешное завершение Phase II с достижением primary endpoint у >=3 AI-молекул',
        status: 'PARTIALLY_MET',
      },
      {
        id: 'drug_sub_2',
        title: 'Подача NDA / первое одобрение FDA для AI-designed терапии',
        status: 'NOT_MET',
      },
    ],
    active: true,
  },
  {
    topicId: 'topic_ai_datacenter_energy_smr',
    title: 'Энергетика для дата-центров (SMR и новая генерация)',
    shortTitle: 'AI Datacenter Energy & SMR',
    category: 'hardware-compute',
    emoji: '☢️',
    description:
      'Ввод малых модульных реакторов (SMR), перезапуск АЭС и гигаваттные PPA-контракты под энергопотребление AI-дата-центров.',
    primaryPrediction:
      'Первый коммерческий SMR в США/ЕС получает разрешение на строительство и ввод, а суммарные атомные PPA для AI-ЦОД превышают 5 ГВт.',
    resolutionCriteria: {
      met: 'Подтверждённая лицензия NRC/регулятора на строительство SMR + физический старт стройки и действующие атомные поставки на AI-ЦОД.',
      notMet: 'Отмена ключевых SMR-контрактов из-за CAPEX или регуляторная заморозка проектов.',
    },
    horizon: '2026–2030',
    cronUtc: '0 16 * * *',
    scheduleLabelUtc: '16:00 UTC',
    drivePromptUrl:
      'https://docs.google.com/document/d/15iFqmmmfQI_AI1Y5_AZr_BdOMDoQixqDfjlVFc9qcb0/edit',
    driveFolderId: '1flbdGestBAafCTLI2Q887bL52HmP-Mq1',
    domainHint: 'leading_projects, regulatory_stage',
    subPredictions: [
      {
        id: 'smr_sub_1',
        title: 'Разрешения на строительство (Construction Permits) для SMR нового поколения',
        status: 'PARTIALLY_MET',
      },
      {
        id: 'smr_sub_2',
        title: 'Коммерческий запуск первого SMR с поставкой энергии в дата-центр',
        status: 'NOT_MET',
      },
    ],
    active: true,
  },
  {
    topicId: 'topic_ai_regulation_copyright',
    title: 'Регулирование и авторское право в ИИ',
    shortTitle: 'AI Regulation & Copyright',
    category: 'policy-geo',
    emoji: '⚖️',
    description:
      'Судебные прецеденты по Fair Use / обучению моделей, имплементация EU AI Act и лицензионные стандарты для ИИ-провайдеров.',
    primaryPrediction:
      'Формируется устойчивый юридический стандарт (США/ЕС/Великобритания), закрепляющий обязательное лицензирование или чёткие границы Fair Use для обучения ИИ.',
    resolutionCriteria: {
      met: 'Апелляционный прецедент в США / вступившие в силу нормы EU AI Act с реальным правоприменением и стандартными лицензионными пулами.',
      notMet: 'Правовая фрагментация без финальных решений и массовые отсрочки правоприменения.',
    },
    horizon: '2026–2028',
    cronUtc: '0 17 * * *',
    scheduleLabelUtc: '17:00 UTC',
    drivePromptUrl:
      'https://docs.google.com/document/d/1gN_RHxB4g34Xa1YzG9TpmiPowvxjvFmJmRXkECKRa4A/edit',
    driveFolderId: '1uy8R48UBf1ze0Zclf8KBU2S-4nYhPv5B',
    domainHint: 'jurisdiction_focus (US, EU, UK)',
    subPredictions: [
      {
        id: 'reg_sub_1',
        title: 'Первые финальные прецеденты по Fair Use в федеральных судах США',
        status: 'PARTIALLY_MET',
      },
      {
        id: 'reg_sub_2',
        title: 'Полноценное правоприменение правил прозрачности датасетов в EU AI Act',
        status: 'PARTIALLY_MET',
      },
    ],
    active: true,
  },
];

export const TOPICS_BY_ID = new Map<string, TopicDefinition>(
  TOPICS_CATALOG.map((topic) => [topic.topicId, topic])
);

export function getOrSynthesizeTopic(topicId: string, fallbackTitle?: string): TopicDefinition {
  const existing = TOPICS_BY_ID.get(topicId);
  if (existing) return existing;

  const cleanLabel =
    fallbackTitle ||
    topicId
      .replace(/^topic_/, '')
      .split('_')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');

  return {
    topicId,
    title: cleanLabel,
    shortTitle: cleanLabel,
    category: 'policy-geo',
    emoji: '🧭',
    description: 'Динамически обнаруженный топик из шины Google Drive / локальной папки.',
    primaryPrediction: 'Прогноз загружен автоматически из директории аналитики.',
    resolutionCriteria: {
      met: 'См. критерии в тексте отчёта.',
      notMet: 'См. критерии в тексте отчёта.',
    },
    horizon: '2026–2028',
    cronUtc: '0 12 * * *',
    scheduleLabelUtc: '12:00 UTC',
    drivePromptUrl: 'https://drive.google.com/drive/folders/1aQhQ4qE3XsI9NX0iDpI9NbLlZMfUaQ6z',
    domainHint: 'Автоматическое извлечение domain_metrics',
    subPredictions: [],
    active: true,
  };
}
