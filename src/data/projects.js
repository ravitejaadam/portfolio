export const PROJECTS = [
  {
    id: 'futurevital',
    title: 'FutureVital',
    subtitle: 'Real-Time ICU Early Warning & Explainable AI System',
    layout: 'wide',
    telemetry: {
      name: 'FutureVital',
      statusText: '1 Hz Stream · 4h Sliding Window · Active',
      tone: 'emerald',
      metric: '15–30m lead',
    },
    stack: ['React', 'Node.js', 'Express', 'WebSockets', 'PostgreSQL', 'XGBoost', 'TreeSHAP'],
    skillTags: [
      'React.js',
      'Node.js',
      'Express.js',
      'WebSockets',
      'PostgreSQL',
      'XGBoost',
      'TreeSHAP',
      'Explainable AI',
      'Machine Learning',
      'C++',
      'SQL',
      'JavaScript',
      'Git',
      'GitHub',
    ],
    architectureStrip: ['1 Hz Stream', '4h Window', 'O(log N) Drift', 'TreeSHAP'],
    summary:
      'Predicts hemodynamic shock 15–30 minutes before frank hypotension using continuous 1 Hz vital streams, native C++ TreeSHAP live feature attributions, and a stateful clinical alert engine.',
    problemStatement:
      'Conventional ICU bedside monitors trigger alarms only after blood pressure crosses critical thresholds, leaving clinicians minimal lead time. FutureVital models physiological drift across a rolling 4-hour window to surface calibrated early warnings with transparent, per-prediction explanations.',
    pipeline: [
      {
        stage: '01 / Ingestion',
        title: '1 Hz Telemetry Stream',
        detail: 'WebSocket ingestion of continuous multi-parameter vitals with bounded memory buffers.',
      },
      {
        stage: '02 / Windowing',
        title: '4h Sliding Window & O(log N) Drift',
        detail: 'Incremental feature extraction and logarithmic-time rolling baseline drift computation.',
      },
      {
        stage: '03 / Inference & XAI',
        title: 'XGBoost + Native C++ TreeSHAP',
        detail: 'Sub-second risk scoring paired with live TreeSHAP feature attributions for clinical interpretability.',
      },
      {
        stage: '04 / Alert Engine',
        title: 'Stateful Alert Persistence',
        detail: '5-second persistence filter, hysteresis resets, in-place PostgreSQL updates, and tiered 40% / 75% alerts.',
      },
    ],
    safeguards: [
      '5-second persistence window prevents transient sensor artifacts from firing false alarms.',
      'Hysteresis reset thresholds eliminate alert flapping near decision boundaries.',
      'Tiered clinical escalation at 40% (Watch) and 75% (Critical) risk scores.',
      'In-place SQL state updates in PostgreSQL keep alert history consistent without duplicate rows.',
    ],
    demoVideo: '/futurevital-demo.mp4',
    demoCaption:
      'Live Ethernet test: ICU machine simulator streaming 1 Hz telemetry from a peer system to FutureVital, computing shock risk and displaying it on the dashboard.',
    links: {
      github: 'https://github.com/ravitejaadam/FuturVital',
      demo: '',
    },
  },
  {
    id: 'vayu',
    title: 'Vayu',
    subtitle: 'Windows AI Personal Assistant',
    layout: 'medium',
    telemetry: {
      name: 'Vayu',
      statusText: 'LLM APIs + Ollama · Tool Guardrails',
      tone: 'cyan',
      metric: 'Hybrid LLM',
    },
    stack: ['Python', 'LLM APIs', 'Ollama', 'Windows Automation'],
    skillTags: ['Python', 'Local LLMs', 'Ollama', 'AI Agents', 'NLP', 'Git', 'GitHub', 'VS Code'],
    architectureStrip: ['NL Command', 'Tool Allowlist', 'Guardrails', 'LLM APIs + Ollama'],
    summary:
      'Interprets natural-language commands to execute multi-step Windows desktop workflows through controlled tool execution, combining LLM APIs with local Ollama models.',
    problemStatement:
      'Desktop assistants often risk unpredictable shell execution or rigid single-provider lock-in. Vayu pairs cloud LLM APIs and local Ollama inference while constraining agent actions to an explicit, auditable tool allowlist.',
    pipeline: [
      {
        stage: '01 / Intent',
        title: 'Natural-Language Parsing',
        detail: 'Translates user instructions into structured multi-step action plans via LLM APIs and local Ollama models.',
      },
      {
        stage: '02 / Policy',
        title: 'Tool Allowlist & Guardrails',
        detail: 'Validates every planned tool call against strict parameter schemas and safe-action boundaries.',
      },
      {
        stage: '03 / Execution',
        title: 'Controlled Windows Automation',
        detail: 'Dispatches scoped actions across local files, apps, system functions, browsers, and Windows GUI.',
      },
      {
        stage: '04 / Feedback',
        title: 'Deterministic Loop',
        detail: 'Returns structured execution state to the agent so multi-step workflows recover cleanly.',
      },
    ],
    safeguards: [
      'Hybrid inference routing supports both cloud LLM APIs and local Ollama models.',
      'Strict tool allowlist blocks arbitrary shell injection or destructive file operations.',
      'Structured parameter validation before invoking Windows GUI or filesystem handlers.',
    ],
    links: {
      github: 'https://github.com/ravitejaadam/vayu',
      demo: '',
    },
  },
  {
    id: 'vectrasql',
    title: 'VectraSQL',
    subtitle: 'Semantic SQL Query Optimizer & Caching Middleware',
    layout: 'medium',
    telemetry: {
      name: 'VectraSQL',
      statusText: '16.34 ms Cache Hit · 34/34 Tests Passing',
      tone: 'amber',
      metric: '50.92x Speedup',
    },
    stack: ['Python', 'FastAPI', 'sqlglot', 'Sentence-Transformers', 'ChromaDB', 'SQLite', 'MySQL'],
    skillTags: [
      'Python',
      'FastAPI',
      'Sentence-Transformers',
      'ChromaDB',
      'SQLite',
      'MySQL',
      'SQL',
      'NLP',
      'Git',
      'GitHub',
    ],
    architectureStrip: ['SQL', 'sqlglot AST', 'all-MiniLM-L6-v2', 'ChromaDB', 'LRU/TTL'],
    summary:
      'Detects repeated and structurally similar read queries via vector similarity search and sqlglot AST normalization—cutting 100k-row analytical JOIN latency from 831.98 ms to 16.34 ms (50.92x speedup).',
    problemStatement:
      'Analytical and transactional backends repeatedly execute structurally equivalent SQL queries with minor syntactic differences. Exact-string caches miss these hits, while naive semantic caches risk returning stale or mismatched predicate results.',
    benchmarks: {
      kpis: [
        { label: 'Avg Speedup (100k JOIN)', value: '50.92x', detail: '831.98 ms → 16.34 ms', tone: 'cyan' },
        { label: 'Throughput', value: '61.21 QPS', detail: 'p99: 930.50 → 39.09 ms', tone: 'emerald' },
        { label: 'Correctness Suite', value: '34 / 34', detail: 'Passing in 1.537s', tone: 'emerald' },
      ],
      tableTitle: 'Heavy Analytical Workload (100,000 Orders JOIN 10,000 Customers)',
      rows: [
        { path: 'Direct MySQL (aiomysql)', n: 50, avg: '831.98 ms', p50: '824.86 ms', p95: '900.08 ms', p99: '930.50 ms', qps: '1.20', highlight: false },
        { path: 'VectraSQL Cache Miss', n: 20, avg: '672.67 ms', p50: '673.42 ms', p95: '807.71 ms', p99: '847.90 ms', qps: '1.49', highlight: false },
        { path: 'VectraSQL Cache Hit', n: 50, avg: '16.34 ms', p50: '14.95 ms', p95: '25.99 ms', p99: '39.09 ms', qps: '61.21', highlight: true },
      ],
      l1Note:
        'L1 normalized_sql hash lookup in SQLite before all-MiniLM-L6-v2 inference reduced 200-row cache-hit latency from 40.96 ms (24.41 QPS) to 13.86 ms (72.16 QPS).',
      limitations: [
        'Slower for simple queries & small datasets: On a tiny 200-row table in RAM, direct MySQL averages 0.64 ms while VectraSQL takes 13.86 ms due to ~13 ms HTTP/FastAPI + SQLite proxy overhead.',
        'Best suited for heavy analytical workloads (multi-table JOINs, GROUP BY, aggregations over 100k+ rows) rather than trivial primary-key or small-table lookups.',
      ],
      verifications: [
        'Exact & reformatted queries hit cache (similarity = 1.0) with byte-identical results to MySQL.',
        'Reordered predicates (WHERE city = \'Delhi\' AND age > 25 vs age > 25 AND city = \'Delhi\') matched safely via vector search + AST guardrails.',
        'Guardrails rejected boundary shifts (age > 31 vs 30, o.amount > 51 vs 50) and missing projections (email), routing to live MySQL.',
        'INSERT, UPDATE, and DELETE automatically purged dependent entries across SQLite and ChromaDB.',
      ],
    },
    pipeline: [
      {
        stage: '01 / Parse',
        title: 'sqlglot AST Normalization',
        detail: 'Parses incoming SQL into an AST to canonicalize structure, aliases, and whitespace.',
      },
      {
        stage: '02 / Embed',
        title: 'all-MiniLM-L6-v2 Vectorization',
        detail: 'Encodes normalized query templates using Sentence-Transformers for semantic lookup.',
      },
      {
        stage: '03 / Lookup',
        title: 'ChromaDB + Predicate Guardrails',
        detail: 'Retrieves candidate matches and verifies literal predicates & table scopes before serving.',
      },
      {
        stage: '04 / Store',
        title: 'Hybrid SQLite Cache (LRU/TTL)',
        detail: 'Serves cached results with TTL expiration, LRU eviction, and table-level write invalidation.',
      },
    ],
    safeguards: [
      'Predicate guardrails prevent false-positive semantic hits when WHERE clauses or literals differ.',
      'Table-level cache invalidation purges affected entries on write/mutation operations.',
      'Hybrid SQLite store enforces bounded capacity via LRU eviction and TTL expiration.',
    ],
    links: {
      github: 'https://github.com/ravitejaadam/vectrasql',
      demo: '',
    },
  },
  {
    id: 'turmeric-cnn',
    title: 'TurmiScan AI',
    subtitle: 'Raw Turmeric Root Classification using CNN',
    layout: 'standard',
    telemetry: null,
    stack: ['Python', 'TensorFlow', 'CNN', 'MobileNet'],
    skillTags: [
      'Python',
      'TensorFlow',
      'CNN',
      'MobileNet',
      'Deep Learning',
      'Computer Vision',
      'Machine Learning',
      'Git',
    ],
    architectureStrip: ['Image', 'Preprocessing & Augmentation', 'MobileNet CNN', 'Quality Class'],
    summary:
      'Deep learning image classification model categorizing raw turmeric roots by visual quality parameters, engineered with targeted preprocessing, augmentation, and MobileNet transfer learning.',
    problemStatement:
      'Manual visual grading of raw turmeric roots is slow and inconsistent across batches. An automated vision pipeline enables fast, repeatable quality classification under varied lighting and surface conditions.',
    pipeline: [
      {
        stage: '01 / Input',
        title: 'Image Acquisition',
        detail: 'Standardizes raw turmeric root imagery into uniform tensor dimensions.',
      },
      {
        stage: '02 / Augment',
        title: 'Preprocessing & Augmentation',
        detail: 'Applies normalization, geometric transforms, and lighting augmentation to prevent overfitting.',
      },
      {
        stage: '03 / Model',
        title: 'MobileNet CNN Backbone',
        detail: 'Lightweight convolutional architecture tuned for accuracy and low-footprint inference.',
      },
      {
        stage: '04 / Output',
        title: 'Quality Classification',
        detail: 'Outputs calibrated class probabilities across raw turmeric quality grades.',
      },
    ],
    safeguards: [
      'Controlled data augmentation improves generalization across unseen root orientations and lighting.',
      'MobileNet backbone keeps parameter count and inference latency practical for edge deployment.',
    ],
    links: {
      github: 'https://github.com/ravitejaadam/turmeric-quality-cnn',
      demo: '',
    },
  },
];
