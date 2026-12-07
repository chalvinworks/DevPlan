import { recommendTechStack } from '@/engines/databaseAdvisor';
import type {
  ApiEndpointSpec,
  ComplexityLevel,
  DevPlanProject,
  ExperienceLevel,
  NonFunctionalRequirement,
  PlatformType,
  ProjectAnalysis,
  ProjectArchitectureSection,
  ProjectDiscovery,
  ProjectFeature,
  ProjectFeaturesSection,
  ProjectRisk,
  ProjectUiUxSection,
  StepStatus,
} from '@/types/project';

const PLATFORM_NAMES: Record<PlatformType, string> = {
  web_app: 'Web Application',
  mobile_app: 'Mobile Application',
  rest_api: 'REST API Service',
  custom: 'Sistem Custom',
};

const COMPLEXITY_DESCRIPTIONS: Record<ComplexityLevel, string> = {
  sederhana: 'skala MVP ringkas dengan alur inti langsung pakai',
  menengah: 'skala menengah dengan relasi data terstruktur dan otomasi proses utama',
  kompleks: 'skala kompleks dengan kebutuhan skalabilitas, integrasi, dan kontrol ketat',
};

const EXPERIENCE_ADVICE: Record<ExperienceLevel, string> = {
  pemula: 'Prioritaskan arsitektur monolitik sederhana dan tooling dengan dokumentasi ramah pemula.',
  menengah: 'Gunakan pemisahan lapisan yang bersih agar mudah dikembangkan secara bertahap.',
  mahir: 'Terapkan kontrak tipe ketat, observability, dan pengujian terotomatisasi sejak awal.',
};

interface SignalPatternRule {
  signal: string;
  keywords: readonly string[];
}

const SIGNAL_RULES: readonly SignalPatternRule[] = [
  { signal: 'auth', keywords: ['login', 'akun', 'jwt', 'akses', 'peran', 'role', 'staf', 'admin'] },
  { signal: 'offline_storage', keywords: ['offline', 'lokal', 'sinkron', 'tanpa internet'] },
  { signal: 'reporting', keywords: ['laporan', 'rekap', 'grafik', 'arus kas', 'audit', 'statistik'] },
  { signal: 'realtime', keywords: ['real-time', 'realtime', 'webhook', 'notifikasi', 'pelacakan'] },
  { signal: 'search_filter', keywords: ['cari', 'pencarian', 'filter', 'kategori', 'inventaris'] },
  { signal: 'export_file', keywords: ['ekspor', 'export', 'cetak', 'pdf', 'invoice', 'backup'] },
  { signal: 'crud_relational', keywords: ['transaksi', 'stok', 'peminjaman', 'pelanggan', 'pesanan'] },
];

export function detectDomainSignals(discovery: ProjectDiscovery): string[] {
  const combinedText = [
    discovery.name,
    discovery.description,
    discovery.problemStatement,
    ...discovery.objectives,
    ...discovery.targetUsers,
  ]
    .join(' ')
    .toLowerCase();

  const detectedSignals = new Set<string>([discovery.platform, `complexity_${discovery.complexity}`]);

  for (const rule of SIGNAL_RULES) {
    const hasMatch = rule.keywords.some((keyword) => combinedText.includes(keyword));
    if (hasMatch) {
      detectedSignals.add(rule.signal);
    }
  }

  return Array.from(detectedSignals);
}

export function buildIdeaEvaluationSummary(discovery: ProjectDiscovery): string {
  const platformLabel = PLATFORM_NAMES[discovery.platform];
  const complexityText = COMPLEXITY_DESCRIPTIONS[discovery.complexity];
  const experienceAdvice = EXPERIENCE_ADVICE[discovery.experience];
  const primaryAudience = discovery.targetUsers.join(', ') || 'pengguna target utama';

  return (
    `Proyek "${discovery.name}" merupakan ${platformLabel} ber-${complexityText} ` +
    `yang ditujukan untuk ${primaryAudience}. Fokus utama MVP adalah menyelesaikan masalah inti secara terukur ` +
    `melalui ${discovery.objectives.length} tujuan utama yang telah ditetapkan. ${experienceAdvice}`
  );
}

export function buildIdentifiedProblems(discovery: ProjectDiscovery): string[] {
  const problems: string[] = [discovery.problemStatement];

  if (discovery.complexity !== 'sederhana') {
    problems.push(
      'Risiko inkonsistensi data apabila alur input dan validasi tidak distandardisasi sejak awal.'
    );
  }

  if (discovery.platform === 'mobile_app') {
    problems.push(
      'Keterbatasan layar ponsel dan koneksi internet tidak stabil dapat menghambat kecepatan pencatatan pengguna.'
    );
  } else if (discovery.platform === 'rest_api') {
    problems.push(
      'Integrasi antar layanan rentan gagal tanpa kontrak skema respons dan penanganan error yang konsisten.'
    );
  } else {
    problems.push(
      'Proses manual saat ini menyulitkan pelacakan riwayat aktivitas dan penyusunan laporan cepat.'
    );
  }

  return problems;
}

export function buildProjectRisks(
  discovery: ProjectDiscovery,
  signals: readonly string[]
): ProjectRisk[] {
  const risks: ProjectRisk[] = [
    {
      id: 'RSK-01',
      risk: 'Scope creep (penambahan fitur di luar kebutuhan inti MVP yang memperlambat rilis).',
      mitigation: 'Kunci daftar fitur Core terlebih dahulu dan pindahkan fitur tambahan ke iterasi berikutnya.',
    },
    {
      id: 'RSK-02',
      risk: 'Struktur data berubah drastis di tengah implementasi sehingga memicu refactor berulang.',
      mitigation: 'Validasi skema data dan relasi entitas sebelum masuk fase penulisan kode.',
    },
  ];

  if (signals.includes('auth') || discovery.platform === 'rest_api') {
    risks.push({
      id: 'RSK-03',
      risk: 'Celah keamanan validasi input atau kontrol akses antar peran pengguna.',
      mitigation: 'Terapkan validasi skema ketat di seluruh input dan pisahkan hak akses per peran.',
    });
  } else if (discovery.platform === 'mobile_app') {
    risks.push({
      id: 'RSK-03',
      risk: 'Kehilangan data lokal apabila pengguna berganti perangkat atau menghapus cache aplikasi.',
      mitigation: 'Sediakan mekanisme ekspor/impor backup data dan penyimpanan lokal yang persisten.',
    });
  } else {
    risks.push({
      id: 'RSK-03',
      risk: 'Pengalaman pengguna kurang nyaman di layar kecil jika antarmuka terlalu padat.',
      mitigation: 'Rancang tata letak responsif sejak awal dan uji pada viewport 360px serta 1280px.',
    });
  }

  return risks;
}

export function buildScopeBoundaries(
  discovery: ProjectDiscovery
): Pick<ProjectAnalysis, 'inScope' | 'outOfScope'> {
  const inScope = [
    ...discovery.objectives.map((objective) => `Implementasi MVP: ${objective}`),
    'Validasi input pengguna dan penanganan error yang informatif',
    'Dokumentasi arsitektur, struktur data, dan panduan pengujian inti',
  ];

  const outOfScope = [
    'Integrasi pembayaran pihak ketiga berbayar pada rilis versi awal (MVP v1.0)',
    'Fitur analitik prediktif berbasis AI/ML tingkat lanjut sebelum data historis terkumpul',
    'Kustomisasi multi-bahasa penuh di luar Bahasa Indonesia pada tahap pertama',
  ];

  return { inScope, outOfScope };
}

export function generateInitialAnalysis(discovery: ProjectDiscovery): ProjectAnalysis {
  const signals = detectDomainSignals(discovery);
  const { inScope, outOfScope } = buildScopeBoundaries(discovery);

  const keyNeeds = [
    ...discovery.objectives,
    `Antarmuka atau kontrak layanan yang sesuai dengan karakter ${PLATFORM_NAMES[discovery.platform]}`,
  ];

  return {
    ideaEvaluation: buildIdeaEvaluationSummary(discovery),
    identifiedProblems: buildIdentifiedProblems(discovery),
    keyNeeds,
    risks: buildProjectRisks(discovery, signals),
    inScope,
    outOfScope,
  };
}

function createPlatformSpecificFeatures(
  discovery: ProjectDiscovery,
  signals: readonly string[]
): ProjectFeature[] {
  const primaryUser = discovery.targetUsers[0] ?? 'Pengguna';

  if (discovery.platform === 'rest_api') {
    return [
      {
        id: 'FT-01',
        name: 'Autentikasi & Otorisasi API (JWT / API Key)',
        category: 'core',
        description: 'Mengamankan seluruh endpoint utama dengan verifikasi token dan pembatasan akses.',
        userStory: `Sebagai ${primaryUser}, saya ingin mengakses endpoint menggunakan token aman agar data layanan terlindungi.`,
        input: 'Header Authorization (Bearer Token / API Key) dan kredensial klien',
        process: 'Validasi tanda tangan token, masa berlaku, dan cakupan izin akses',
        output: 'Konteks identitas klien terverifikasi atau respons 401/403 terstandar',
        acceptanceCriteria: [
          'Permintaan tanpa token valid ditolak dengan status HTTP 401',
          'Format respons error konsisten memakai struktur JSON standar',
        ],
        techSignals: ['auth', 'rest_api', 'security'],
      },
      {
        id: 'FT-02',
        name: 'Manajemen Resource Inti (CRUD Endpoint)',
        category: 'core',
        description: `Endpoint REST utama untuk membuat, membaca, memperbarui, dan menghapus data inti ${discovery.name}.`,
        userStory: `Sebagai ${primaryUser}, saya ingin mengelola data utama lewat endpoint REST yang tervalidasi agar integrasi berjalan stabil.`,
        input: 'Payload JSON tervalidasi, parameter query paginasi, dan ID resource',
        process: 'Validasi skema payload, eksekusi operasi basis data, dan format respons',
        output: 'Respons JSON berstatus 200/201 beserta metadata paginasi',
        acceptanceCriteria: [
          'Payload tidak valid menghasilkan status 400 dengan rincian field error',
          'Endpoint daftar mendukung paginasi dan filter dasar',
        ],
        techSignals: ['crud_relational', 'rest_api', 'validation'],
      },
      {
        id: 'FT-03',
        name: 'Riwayat Status & Audit Log Transaksi',
        category: 'core',
        description: 'Mencatat setiap perubahan status entitas beserta stempel waktu untuk pelacakan akurat.',
        userStory: `Sebagai ${primaryUser}, saya ingin melacak riwayat perubahan status agar proses audit dan debugging mudah dilakukan.`,
        input: 'ID entitas, status baru, dan metadata aktor perubahan',
        process: 'Validasi transisi status dan simpan catatan log secara kronologis',
        output: 'Daftar histori status terurut dari terbaru ke terlama',
        acceptanceCriteria: [
          'Setiap perubahan status otomatis tersimpan dengan timestamp ISO-8601',
          'Riwayat log tidak dapat dimodifikasi ulang oleh endpoint publik',
        ],
        techSignals: ['audit_log', 'realtime', 'rest_api'],
      },
      {
        id: 'FT-04',
        name: 'Dokumentasi OpenAPI & Health Check Endpoint',
        category: 'additional',
        description: 'Menyediakan endpoint /health dan spesifikasi OpenAPI untuk memudahkan integrasi mitra.',
        userStory: `Sebagai ${primaryUser}, saya ingin memeriksa status layanan dan kontrak API secara langsung agar integrasi cepat selesai.`,
        input: 'Permintaan GET ke /health dan /docs',
        process: 'Periksa konektivitas layanan/basis data dan sajikan skema OpenAPI',
        output: 'Status kesehatan layanan JSON dan dokumentasi endpoint interaktif',
        acceptanceCriteria: [
          'Endpoint /health mengembalikan status 200 saat layanan aktif',
          'Seluruh endpoint inti terdokumentasi beserta contoh payload',
        ],
        techSignals: ['openapi', 'monitoring'],
      },
    ];
  }

  if (discovery.platform === 'mobile_app') {
    return [
      {
        id: 'FT-01',
        name: 'Pencatatan Data Cepat (Offline-First)',
        category: 'core',
        description: `Formulir ringkas ramah ibu jari untuk mencatat aktivitas utama di ${discovery.name} meski tanpa internet.`,
        userStory: `Sebagai ${primaryUser}, saya ingin mencatat data dalam beberapa ketukan secara offline agar tidak terganggu sinyal.`,
        input: 'Nominal/judul catatan, kategori, tanggal, dan keterangan singkat',
        process: 'Validasi input di sisi perangkat dan simpan langsung ke basis data lokal mobile',
        output: 'Catatan tersimpan instan dan langsung muncul di daftar terbaru',
        acceptanceCriteria: [
          'Data tetap tersimpan utuh setelah aplikasi ditutup tanpa koneksi internet',
          'Form menolak input kosong dengan pesan validasi yang jelas',
        ],
        techSignals: ['offline_storage', 'mobile_app', 'crud_relational'],
      },
      {
        id: 'FT-02',
        name: 'Ringkasan Harian & Kategori Visual',
        category: 'core',
        description: 'Menampilkan ringkasan total, progres target, dan pengelompokan kategori pada layar beranda.',
        userStory: `Sebagai ${primaryUser}, saya ingin melihat ringkasan kondisi harian secara sekilas agar mudah mengambil keputusan.`,
        input: 'Periode waktu terpilih dan koleksi data lokal pengguna',
        process: 'Agregasi data per kategori dan hitung persentase capaian',
        output: 'Kartu metrik ringkas dan daftar kategori terurut',
        acceptanceCriteria: [
          'Angka ringkasan otomatis diperbarui saat ada catatan baru atau dihapus',
          'Tampilan terbaca rapi di layar ponsel 360px tanpa terpotong',
        ],
        techSignals: ['reporting', 'mobile_app'],
      },
      {
        id: 'FT-03',
        name: 'Pencarian, Filter & Kelola Riwayat',
        category: 'core',
        description: 'Memudahkan pengguna mencari catatan lama, menyaring kategori, mengubah, atau menghapus data.',
        userStory: `Sebagai ${primaryUser}, saya ingin menyaring dan memperbarui riwayat catatan dengan cepat agar data selalu akurat.`,
        input: 'Kata kunci pencarian, filter kategori, dan aksi ubah/hapus',
        process: 'Filter daftar secara lokal dan perbarui record penyimpanan perangkat',
        output: 'Daftar hasil terfilter serta konfirmasi perubahan data',
        acceptanceCriteria: [
          'Pencarian menampilkan hasil relevan secara instan',
          'Penghapusan data meminta konfirmasi terlebih dahulu',
        ],
        techSignals: ['search_filter', 'crud_relational'],
      },
      {
        id: 'FT-04',
        name: 'Backup & Pemulihan Data Lokal',
        category: 'additional',
        description: 'Ekspor dan impor cadangan data pengguna agar aman saat berpindah perangkat.',
        userStory: `Sebagai ${primaryUser}, saya ingin mencadangkan data lokal ke berkas portabel agar riwayat tidak hilang.`,
        input: 'Perintah ekspor atau berkas cadangan JSON',
        process: 'Serialisasi atau validasi skema berkas cadangan sebelum dipulihkan',
        output: 'Berkas cadangan terunduh atau data pulih tanpa duplikasi rusak',
        acceptanceCriteria: [
          'Berkas cadangan rusak ditolak dengan pesan error aman',
          'Data hasil pemulihan identik dengan data sebelum ekspor',
        ],
        techSignals: ['export_file', 'offline_storage'],
      },
    ];
  }

  const webFeatures: ProjectFeature[] = [
    {
      id: 'FT-01',
      name: 'Dashboard Ringkasan & Metrik Utama',
      category: 'core',
      description: `Halaman beranda ${discovery.name} yang menampilkan status terbaru, metrik penting, dan akses cepat aksi utama.`,
      userStory: `Sebagai ${primaryUser}, saya ingin melihat ringkasan status operasional di satu layar agar cepat memantau prioritas.`,
      input: 'Koleksi data operasional proyek dan filter periode',
      process: 'Hitung metrik agregat dan susun kartu ringkasan responsif',
      output: 'Statistik utama dan daftar aktivitas terbaru yang selalu sinkron',
      acceptanceCriteria: [
        'Metrik diperbarui otomatis setiap kali data inti bertambah atau berubah',
        'Tata letak tetap rapi di layar desktop 1280px maupun mobile 360px',
      ],
      techSignals: ['reporting', 'web_app'],
    },
    {
      id: 'FT-02',
      name: 'Manajemen Data Inti (CRUD & Validasi)',
      category: 'core',
      description: `Modul utama untuk membuat, melihat, memperbarui, dan menghapus entitas inti sesuai tujuan ${discovery.name}.`,
      userStory: `Sebagai ${primaryUser}, saya ingin mengelola data utama secara terstruktur agar pencatatan tidak lagi manual.`,
      input: 'Formulir entitas inti lengkap beserta atribut kategori dan status',
      process: 'Validasi skema input, simpan ke basis data, dan perbarui daftar tampilan',
      output: 'Record data tersimpan rapi dengan notifikasi status yang jelas',
      acceptanceCriteria: [
        'Input tidak valid ditahan oleh validasi inline sebelum disimpan',
        'Pengguna dapat membuat, mengedit, dan menghapus data dengan konfirmasi',
      ],
      techSignals: ['crud_relational', 'web_app', 'validation'],
    },
    {
      id: 'FT-03',
      name: 'Pencarian, Filter & Pelacakan Status',
      category: 'core',
      description: 'Menyediakan pencarian kata kunci cepat, filter status, dan penanda progres untuk menemukan data secara akurat.',
      userStory: `Sebagai ${primaryUser}, saya ingin menyaring data berdasarkan status atau kata kunci agar tidak membuang waktu mencari manual.`,
      input: 'Kata kunci pencarian dan pilihan filter status/kategori',
      process: 'Saring koleksi data secara reaktif dan tampilkan empty state bila kosong',
      output: 'Daftar hasil terfilter yang langsung dapat ditindaklanjuti',
      acceptanceCriteria: [
        'Hasil pencarian berubah secara responsif sesuai kata kunci',
        'Tersedia tombol reset filter saat hasil pencarian kosong',
      ],
      techSignals: ['search_filter', 'web_app'],
    },
  ];

  if (signals.includes('auth')) {
    webFeatures.push({
      id: 'FT-04',
      name: 'Kontrol Akses & Peran Pengguna',
      category: 'core',
      description: 'Memisahkan hak akses antara admin/pemilik dan anggota operasional agar perubahan data terkendali.',
      userStory: `Sebagai ${primaryUser}, saya ingin mengatur hak akses per peran agar data sensitif hanya dapat diubah pihak berwenang.`,
      input: 'Kredensial akun dan konfigurasi peran pengguna',
      process: 'Verifikasi sesi autentikasi dan periksa izin aksi sebelum eksekusi',
      output: 'Sesi aktif sesuai peran dengan batasan menu dan aksi yang tepat',
      acceptanceCriteria: [
        'Pengguna tanpa hak akses tidak dapat membuka atau mengubah halaman admin',
        'Sesi berakhir secara aman saat pengguna keluar (logout)',
      ],
      techSignals: ['auth', 'security'],
    });
  } else {
    webFeatures.push({
      id: 'FT-04',
      name: 'Ekspor Laporan & Backup Data',
      category: 'additional',
      description: 'Menyediakan fitur ekspor rekap data ke dokumen siap cetak atau berkas backup portabel.',
      userStory: `Sebagai ${primaryUser}, saya ingin mengunduh rekap laporan atau cadangan data agar mudah dibagikan dan diamankan.`,
      input: 'Pilihan rentang data dan format berkas ekspor',
      process: 'Susun format dokumen/JSON dari data tervalidasi dan picu unduhan berkas',
      output: 'Berkas laporan atau backup terunduh ke perangkat pengguna',
      acceptanceCriteria: [
        'Berkas ekspor memuat seluruh field penting secara akurat',
        'Proses ekspor berjalan lancar tanpa memuat ulang halaman',
      ],
      techSignals: ['export_file', 'reporting'],
    });
  }

  return webFeatures;
}

export function buildDefaultNonFunctionalRequirements(
  discovery: ProjectDiscovery
): NonFunctionalRequirement[] {
  const requirements: NonFunctionalRequirement[] = [
    {
      id: 'NFR-01',
      category: 'Performa',
      requirement: 'Waktu muat tampilan utama dan respons interaksi inti di bawah 1 detik pada perangkat standar.',
    },
    {
      id: 'NFR-02',
      category: 'Keamanan',
      requirement: 'Seluruh input pengguna wajib melalui validasi skema ketat dan sanitasi untuk mencegah XSS/injeksi.',
    },
    {
      id: 'NFR-03',
      category: 'Maintainability',
      requirement: 'Kode menerapkan TypeScript strict mode (0 any), pemisahan lapisan yang jelas, dan Clean Code.',
    },
  ];

  if (discovery.platform === 'rest_api') {
    requirements.push({
      id: 'NFR-04',
      category: 'Reliabilitas API',
      requirement: 'Seluruh endpoint mengembalikan format respons JSON konsisten beserta kode status HTTP semantik.',
    });
  } else {
    requirements.push({
      id: 'NFR-04',
      category: 'Responsivitas UI',
      requirement: 'Antarmuka tampil bersih tanpa horizontal overflow pada viewport mobile 360px hingga desktop 1280px+.',
    });
  }

  return requirements;
}

export function generateInitialFeatures(discovery: ProjectDiscovery): ProjectFeaturesSection {
  const signals = detectDomainSignals(discovery);

  return {
    items: createPlatformSpecificFeatures(discovery, signals),
    nonFunctionalRequirements: buildDefaultNonFunctionalRequirements(discovery),
  };
}

export function createInitialStepStatuses(): Record<number, StepStatus> {
  return {
    1: 'APPROVED',
    2: 'DRAFT',
    3: 'DRAFT',
    4: 'DRAFT',
    5: 'NOT_STARTED',
    6: 'NOT_STARTED',
    7: 'NOT_STARTED',
    8: 'NOT_STARTED',
    9: 'NOT_STARTED',
    10: 'NOT_STARTED',
    11: 'NOT_STARTED',
  };
}

export function createDefaultUiUxSection(platform: PlatformType): ProjectUiUxSection {
  return {
    isApplicable: platform !== 'rest_api',
    sitemap: [],
    userFlowMermaid: '',
    wireframeNotes: [],
    referenceStyleNotes: '',
    designSystem: {
      style: 'Minimalist Clean SaaS',
      typography: 'Poppins & JetBrains Mono',
      primaryColor: '#14141B',
      darkModeSupported: true,
    },
  };
}

export function createProjectFromDiscovery(
  discovery: ProjectDiscovery,
  projectId: string,
  createdAtIso: string
): DevPlanProject {
  const initialAnalysis = generateInitialAnalysis(discovery);
  const initialFeatures = generateInitialFeatures(discovery);

  const baseProject: DevPlanProject = {
    schemaVersion: '1.0.0',
    id: projectId,
    createdAt: createdAtIso,
    updatedAt: createdAtIso,
    currentStep: 2,
    stepStatuses: createInitialStepStatuses(),
    discovery,
    analysis: initialAnalysis,
    features: initialFeatures,
    techStack: {
      selections: [],
    },
    uiux: createDefaultUiUxSection(discovery.platform),
    architecture: {
      systemArchitectureMermaid: '',
      erdMermaid: '',
      apiEndpoints: [],
      folderStructure: '',
      systemInteractions: '',
    },
    prd: {
      compiledMarkdown: '',
      isCustomEdited: false,
      version: '1.0.0',
      lastCompiledAt: '',
    },
    roadmap: {
      phases: [],
    },
    quality: {
      testCases: [],
      securityChecklist: [],
      deploymentRequirements: [],
      bugNotes: '',
    },
  };

  return {
    ...baseProject,
    techStack: {
      selections: recommendTechStack(baseProject),
    },
  };
}

function findSelectedTechByCategory(
  project: DevPlanProject,
  categoryKeyword: string,
  fallbackValue: string
): string {
  const matched = project.techStack.selections.find((item) =>
    item.category.toLowerCase().includes(categoryKeyword.toLowerCase())
  );
  return matched?.chosen.trim() || fallbackValue;
}

function sanitizeMermaidNodeLabel(rawValue: string): string {
  return rawValue.replace(/["[\](){}]/g, '').trim().slice(0, 40) || 'Komponen';
}

export function isIndexedDbSelected(project: DevPlanProject): boolean {
  const dbEngine = findSelectedTechByCategory(project, 'database engine', '');
  return dbEngine.toLowerCase().includes('indexeddb');
}

export function generateDefaultSystemArchitectureMermaid(project: DevPlanProject): string {
  const dbEngine = sanitizeMermaidNodeLabel(
    findSelectedTechByCategory(project, 'database engine', 'PostgreSQL')
  );
  const dbProvider = sanitizeMermaidNodeLabel(
    findSelectedTechByCategory(project, 'database provider', 'Supabase Free')
  );

  if (isIndexedDbSelected(project)) {
    return [
      'flowchart LR',
      '  UI["Presentation Layer (React + Tailwind)"] --> Store["State Layer (Zustand + Auto-Save)"]',
      '  UI --> Engine["Pure Domain Engines (TypeScript)"]',
      '  Store --> Repo["Repository Layer (Zod Validation)"]',
      `  Repo --> DB[("${dbEngine} • ${dbProvider}")]`,
      '  Engine --> Export["Backup / Export (.json / ZIP)"]',
    ].join('\n');
  }

  if (project.discovery.platform === 'rest_api') {
    const backendStack = sanitizeMermaidNodeLabel(
      findSelectedTechByCategory(project, 'backend', 'Node.js API + Zod')
    );
    return [
      'flowchart LR',
      '  Client["Aplikasi Mitra / Klien API"] --> Gateway["Auth Middleware (JWT / API Key)"]',
      `  Gateway --> Service["${backendStack}"]`,
      '  Service --> Domain["Domain & Validation Layer"]',
      `  Domain --> DB[("${dbEngine} • ${dbProvider}")]`,
      '  Service --> Log["Audit Log & Health Check"]',
    ].join('\n');
  }

  if (project.discovery.platform === 'mobile_app') {
    const mobileFramework = sanitizeMermaidNodeLabel(
      findSelectedTechByCategory(project, 'mobile', 'React Native / Expo')
    );
    return [
      'flowchart TD',
      `  App["${mobileFramework}"] --> State["Local State & Form Validation"]`,
      '  State --> LocalRepo["Local Repository Layer"]',
      `  LocalRepo --> LocalDB[("${dbEngine}")]`,
      `  LocalRepo -. "Opsional Sync / Backup" .-> Cloud[("${dbProvider}")]`,
    ].join('\n');
  }

  const frontendStack = sanitizeMermaidNodeLabel(
    findSelectedTechByCategory(project, 'frontend', 'Vite + React + TS')
  );
  const backendStack = sanitizeMermaidNodeLabel(
    findSelectedTechByCategory(project, 'backend', 'Backend API / Auth')
  );

  return [
    'flowchart LR',
    `  Browser["${frontendStack}"] --> State["State & Form Layer"]`,
    `  State --> API["${backendStack}"]`,
    `  API --> DB[("${dbEngine} • ${dbProvider}")]`,
  ].join('\n');
}

export function generateDefaultErdMermaid(project: DevPlanProject): string {
  if (isIndexedDbSelected(project)) {
    return [
      'erDiagram',
      '  CLIENT_STORE_PROJECTS {',
      '    string id PK',
      '    string schemaVersion',
      '    string name',
      '    string platform',
      '    string updatedAt',
      '  }',
      '  CLIENT_STORE_RECORDS {',
      '    string id PK',
      '    string projectId FK',
      '    string category',
      '    string status',
      '    string payloadJson',
      '  }',
      '  CLIENT_STORE_SETTINGS {',
      '    string key PK',
      '    string theme',
      '    string defaultMode',
      '  }',
      '  CLIENT_STORE_PROJECTS ||--o{ CLIENT_STORE_RECORDS : stores',
    ].join('\n');
  }

  if (project.discovery.platform === 'mobile_app') {
    return [
      'erDiagram',
      '  CATEGORIES {',
      '    string id PK',
      '    string name',
      '    string type',
      '  }',
      '  TRANSACTIONS {',
      '    string id PK',
      '    string categoryId FK',
      '    number amount',
      '    string note',
      '    string createdAt',
      '  }',
      '  SYNC_BACKUPS {',
      '    string id PK',
      '    string exportedAt',
      '    string checksum',
      '  }',
      '  CATEGORIES ||--o{ TRANSACTIONS : classifies',
    ].join('\n');
  }

  return [
    'erDiagram',
    '  USERS {',
    '    uuid id PK',
    '    string email UK',
    '    string role',
    '    datetime createdAt',
    '  }',
    '  MAIN_RECORDS {',
    '    uuid id PK',
    '    uuid userId FK',
    '    string title',
    '    string status',
    '    datetime updatedAt',
    '  }',
    '  AUDIT_LOGS {',
    '    uuid id PK',
    '    uuid recordId FK',
    '    string action',
    '    datetime timestamp',
    '  }',
    '  USERS ||--o{ MAIN_RECORDS : owns',
    '  MAIN_RECORDS ||--o{ AUDIT_LOGS : tracks',
  ].join('\n');
}

export function generateDefaultApiEndpoints(project: DevPlanProject): ApiEndpointSpec[] {
  if (isIndexedDbSelected(project)) {
    return [
      {
        method: 'GET',
        path: 'local://projects',
        description: 'Membaca seluruh daftar proyek dari IndexedDB (tanpa server HTTP).',
      },
      {
        method: 'POST',
        path: 'local://projects',
        description: 'Menyimpan atau memperbarui record proyek tervalidasi Zod ke IndexedDB.',
      },
      {
        method: 'DELETE',
        path: 'local://projects/:id',
        description: 'Menghapus proyek lokal berdasarkan ID secara permanen.',
      },
    ];
  }

  const baseEndpoints: ApiEndpointSpec[] = [
    {
      method: 'GET',
      path: '/api/v1/health',
      description: 'Memeriksa status kesehatan layanan dan konektivitas basis data.',
    },
    {
      method: 'GET',
      path: '/api/v1/items',
      description: 'Mengambil daftar entitas inti dengan dukungan paginasi, pencarian, dan filter.',
    },
    {
      method: 'POST',
      path: '/api/v1/items',
      description: 'Membuat data entitas inti baru setelah melewati validasi skema ketat.',
    },
    {
      method: 'PATCH',
      path: '/api/v1/items/:id',
      description: 'Memperbarui atribut atau status entitas inti berdasarkan ID.',
    },
    {
      method: 'DELETE',
      path: '/api/v1/items/:id',
      description: 'Menghapus entitas inti dengan verifikasi otorisasi pemilik/admin.',
    },
  ];

  return baseEndpoints;
}

export function generateDefaultFolderStructure(project: DevPlanProject): string {
  if (project.discovery.platform === 'rest_api') {
    return [
      'src/',
      '├── index.ts                 # Entry point server & registrasi middleware',
      '├── config/                  # Validasi environment variables',
      '├── routes/                  # Definisi endpoint REST & OpenAPI',
      '├── controllers/             # Handler request/response tipis',
      '├── services/                # Pure business logic & aturan domain',
      '├── repositories/            # Akses query database terisolasi',
      '├── validators/              # Skema validasi payload (Zod / Pydantic)',
      '└── middlewares/             # Auth JWT, rate limiter, & error handler',
    ].join('\n');
  }

  if (project.discovery.platform === 'mobile_app') {
    return [
      'src/',
      '├── app/                     # Navigasi layar (Expo Router / Stack)',
      '├── components/              # Komponen UI mobile ramah sentuhan',
      '├── features/                # Modul fitur inti (pencatatan, ringkasan, riwayat)',
      '├── db/                      # Skema SQLite lokal & migrasi versi',
      '├── store/                   # State management aplikasi',
      '└── utils/                   # Formatter mata uang, tanggal, & backup JSON',
    ].join('\n');
  }

  return [
    'src/',
    '├── main.tsx                 # Entry point aplikasi',
    '├── App.tsx                  # Konfigurasi routing & ThemeProvider',
    '├── pages/                   # Halaman utama per rute',
    '├── components/',
    '│   ├── ui/                  # Komponen primitif UI',
    '│   ├── layout/              # Sidebar desktop, mobile dock, header',
    '│   └── features/            # Komponen modul bisnis',
    '├── engines/                 # Pure TypeScript domain logic (tanpa hooks)',
    '├── store/                   # State management & auto-save',
    '├── lib/',
    '│   ├── db/                  # Lapisan akses database / repository',
    '│   └── validators/          # Skema validasi Zod',
    '└── types/                   # Kontrak tipe TypeScript Strict (0 any)',
  ].join('\n');
}

export function generateDefaultSystemInteractions(project: DevPlanProject): string {
  const dbEngine = findSelectedTechByCategory(project, 'database engine', 'Database');
  const dbProvider = findSelectedTechByCategory(project, 'database provider', 'Provider');

  if (isIndexedDbSelected(project)) {
    return (
      `Seluruh interaksi berjalan 100% di sisi klien dengan arsitektur 4 lapisan tegas: ` +
      `komponen UI memperbarui state melalui Store, logika bisnis diproses oleh Pure Engines, ` +
      `dan setiap penulisan ke ${dbEngine} (${dbProvider}) divalidasi lewat Repository + Zod.`
    );
  }

  return (
    `Klien berkomunikasi melalui kontrak API tervalidasi menuju lapisan layanan domain, ` +
    `yang kemudian mengelola transaksi baca/tulis secara terisolasi pada ${dbEngine} (${dbProvider}). ` +
    `Setiap error dikembalikan dalam format terstandar Bahasa Indonesia.`
  );
}

export function generateDefaultArchitectureSection(
  project: DevPlanProject
): ProjectArchitectureSection {
  return {
    systemArchitectureMermaid: generateDefaultSystemArchitectureMermaid(project),
    erdMermaid: generateDefaultErdMermaid(project),
    apiEndpoints: generateDefaultApiEndpoints(project),
    folderStructure: generateDefaultFolderStructure(project),
    systemInteractions: generateDefaultSystemInteractions(project),
  };
}
