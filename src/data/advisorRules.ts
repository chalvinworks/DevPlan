import type { TechStackSelection } from '@/types/project';

export type AdvisorProfileId =
  | 'web_saas_relational'
  | 'web_offline_local'
  | 'web_si_mysql'
  | 'mobile_offline_sync'
  | 'rest_api_service'
  | 'custom_general';

export const CORE_DATABASE_CATEGORIES = [
  'Database Engine',
  'Database Provider',
  'Development Environment',
] as const;

export const FREE_TIER_COST_LABEL = 'Rp 0 (Open-Source / Free Tier)';

export interface AdvisorProfileCatalog {
  id: AdvisorProfileId;
  title: string;
  summary: string;
  selections: readonly TechStackSelection[];
}

export const ADVISOR_PROFILE_CATALOG: Record<AdvisorProfileId, AdvisorProfileCatalog> = {
  web_saas_relational: {
    id: 'web_saas_relational',
    title: 'Web App Relasional & Multi-Pengguna',
    summary: 'Optimal untuk Web App SaaS dengan autentikasi, relasi tabel, dan sinkronisasi cloud gratis.',
    selections: [
      {
        category: 'Database Engine',
        chosen: 'PostgreSQL',
        reason:
          'Mesin SQL relasional yang sangat kuat untuk integritas transaksi, relasi antar entitas, dan tipe data JSONB.',
        pros: [
          'ACID compliant dan sangat andal untuk data transaksional',
          'Mendukung Row Level Security (RLS) untuk keamanan multi-pengguna',
          'Ekosistem ORM modern (Prisma/Drizzle) sangat matang',
        ],
        cons: [
          'Memerlukan migrasi skema terstruktur saat struktur tabel berubah',
          'Kurang cocok jika aplikasi harus berjalan 100% tanpa internet',
        ],
        alternatives: ['MySQL / MariaDB', 'SQLite (Turso)', 'IndexedDB'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Database Provider',
        chosen: 'Supabase (Free Tier 500MB)',
        reason:
          'Menyediakan PostgreSQL terkelola plus autentikasi dan REST/Realtime API gratis tanpa kartu kredit.',
        pros: [
          'Database PostgreSQL + Auth terintegrasi dalam satu dasbor',
          'Kuota gratis 500MB cukup besar untuk tahap MVP dan pengguna awal',
          'Setup cepat dengan SDK TypeScript resmi',
        ],
        cons: [
          'Proyek free tier dapat terjeda otomatis bila tidak aktif selama 7 hari',
          'Batas koneksi bersamaan terbatas pada paket gratis',
        ],
        alternatives: ['Neon Free (Serverless Postgres)', 'Localhost (Docker)', 'Aiven Free'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Development Environment',
        chosen: 'Node.js LTS + VS Code',
        reason:
          'Lingkungan kerja seragam berbasis TypeScript dari frontend hingga tooling migrasi basis data.',
        pros: [
          'Satu bahasa (TypeScript) mengurangi beban perpindahan konteks',
          'Hot Module Replacement (HMR) sangat cepat saat pengembangan lokal',
          'Berjalan ringan di Windows, macOS, maupun Linux',
        ],
        cons: [
          'Folder node_modules memakan ruang disk lebih besar',
          'Perlu menjaga konsistensi versi Node.js antar perangkat',
        ],
        alternatives: ['Bun + VS Code', 'Node.js + Docker Compose', 'Laragon'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Frontend Framework',
        chosen: 'Vite + React + TypeScript Strict',
        reason:
          'Ringan, cepat dibuild, dan fleksibel untuk membangun antarmuka dashboard SaaS modern.',
        pros: [
          'Waktu build dan reload pengembangan sangat cepat',
          'Ekosistem komponen UI (shadcn/ui, Tailwind) sangat lengkap',
        ],
        cons: [
          'SEO publik memerlukan pendekatan tambahan dibanding SSR penuh',
          'Perlu mengatur routing dan struktur folder sendiri secara disiplin',
        ],
        alternatives: ['Next.js (App Router)', 'Nuxt 3 (Vue)', 'SvelteKit'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Backend & Autentikasi',
        chosen: 'Supabase Auth + Edge Functions (atau Node.js Hono)',
        reason:
          'Memangkas waktu pembuatan login/register manual sehingga fokus langsung pada logika bisnis inti.',
        pros: [
          'Autentikasi email/password dan OAuth siap pakai gratis',
          'Validasi akses data terjaga langsung di level basis data (RLS)',
        ],
        cons: [
          'Ketergantungan parsial pada pola SDK penyedia jika tidak diabstraksi',
          'Logika kompleks tetap disarankan dipisah ke lapisan service khusus',
        ],
        alternatives: ['Node.js (Express/Fastify) + JWT', 'Laravel Sanctum', 'Firebase Auth'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Hosting & Deployment',
        chosen: 'Vercel (Free Tier)',
        reason:
          'Deployment otomatis dari Git dengan HTTPS gratis, CDN global, dan pratinjau tiap perubahan.',
        pros: [
          'Integrasi Git langsung dengan zero-config untuk proyek Vite/React',
          'Bandwidth dan performa edge sangat cepat untuk aplikasi web',
        ],
        cons: [
          'Paket gratis ditujukan untuk proyek non-komersial/personal',
          'Tidak mendukung proses background jangka panjang tanpa layanan tambahan',
        ],
        alternatives: ['Cloudflare Pages (Free)', 'Netlify (Free)', 'GitHub Pages'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
    ],
  },

  web_offline_local: {
    id: 'web_offline_local',
    title: 'Web App Offline-First / Single-User (Nol Server)',
    summary: 'Optimal untuk aplikasi web lokal tanpa login dengan biaya operasional Rp 0 selamanya.',
    selections: [
      {
        category: 'Database Engine',
        chosen: 'IndexedDB (via Dexie.js)',
        reason:
          'Basis data bawaan browser berkapasitas besar yang bekerja instan secara offline tanpa server.',
        pros: [
          'Biaya Rp 0 selamanya tanpa batas masa aktif atau tidur server',
          'Latensi baca/tulis sangat rendah karena berjalan lokal di perangkat',
          'Privasi data 100% berada di perangkat pengguna',
        ],
        cons: [
          'Data tidak otomatis tersinkron antar perangkat berbeda tanpa ekspor JSON',
          'Data dapat terhapus jika pengguna membersihkan seluruh penyimpanan situs browser',
        ],
        alternatives: ['SQLite WASM (OPFS)', 'PostgreSQL (Supabase)', 'LocalStorage (data kecil)'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Database Provider',
        chosen: 'Local Browser (Nol Server)',
        reason:
          'Tidak memerlukan akun cloud, konfigurasi API key, ataupun pemeliharaan server basis data.',
        pros: [
          'Nol konfigurasi infrastruktur dan langsung berjalan offline',
          'Tidak terdampak downtime jaringan atau limit kuota bulanan',
        ],
        cons: [
          'Membutuhkan fitur Backup/Restore file JSON agar pengguna dapat memindahkan data',
          'Tidak mendukung kolaborasi real-time multi-pengguna secara langsung',
        ],
        alternatives: ['Supabase Free', 'Turso Free', 'Localhost'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Development Environment',
        chosen: 'Node.js LTS + VS Code',
        reason:
          'Lingkungan pengembangan frontend modern yang ringan dan mudah dijalankan langsung di laptop.',
        pros: [
          'Setup awal hanya butuh beberapa menit tanpa instalasi server database',
          'Mendukung TypeScript Strict dan Vite dev server instan',
        ],
        cons: [
          'Pengujian lintas browser tetap diperlukan untuk perilaku IndexedDB',
          'Membutuhkan koneksi internet saat pertama kali menginstal paket npm',
        ],
        alternatives: ['Bun + VS Code', 'pnpm + VS Code', 'Docker Dev Container'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Frontend Framework',
        chosen: 'Vite + React + TypeScript Strict',
        reason:
          'Arsitektur SPA murni yang sangat cocok untuk aplikasi produktivitas client-first dan PWA.',
        pros: [
          'Bundel statis dapat di-host di mana saja secara gratis',
          'State management Zustand + Dexie bekerja sangat mulus',
        ],
        cons: [
          'Seluruh logika berat berjalan di perangkat pengguna',
          'Perlu memperhatikan ukuran bundel agar tetap ringan di ponsel',
        ],
        alternatives: ['Svelte + Vite', 'Vue 3 + Vite', 'SolidJS'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Hosting & Deployment',
        chosen: 'Vercel atau Cloudflare Pages (Free Tier)',
        reason:
          'Menyajikan aset statis SPA dengan CDN cepat dan sertifikat SSL otomatis tanpa biaya.',
        pros: [
          'Bandwidth statis sangat longgar bahkan untuk trafik tinggi',
          'Deployment otomatis setiap kali push ke repositori Git',
        ],
        cons: [
          'Perlu konfigurasi rewrite SPA agar refresh rute dalam tidak menghasilkan 404',
          'Tidak menyediakan penyimpanan data terpusat tanpa layanan tambahan',
        ],
        alternatives: ['Netlify (Free)', 'GitHub Pages', 'Surge.sh'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
    ],
  },

  web_si_mysql: {
    id: 'web_si_mysql',
    title: 'Sistem Informasi CRUD (Standar Kampus / Internal)',
    summary: 'Cocok untuk sistem informasi CRUD internal, akademik, atau proyek berbasis PHP/MySQL.',
    selections: [
      {
        category: 'Database Engine',
        chosen: 'MySQL / MariaDB',
        reason:
          'Standar paling luas untuk sistem informasi CRUD, mudah dikelola via phpMyAdmin/HeidiSQL, dan dokumentasinya melimpah.',
        pros: [
          'Sangat familiar bagi tim internal, kampus, dan hosting konvensional',
          'Performa baca data tabel relasional dan laporan sangat stabil',
          'Kompatibel langsung dengan Laravel, PHP, maupun Node.js',
        ],
        cons: [
          'Fitur JSONB dan keamanan tingkat baris tidak sekaya PostgreSQL',
          'Manajemen migrasi manual berisiko jika tidak memakai tool migration',
        ],
        alternatives: ['PostgreSQL', 'SQLite', 'IndexedDB'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Database Provider',
        chosen: 'Localhost / Aiven Free Tier',
        reason:
          'Pengembangan berjalan 100% gratis di localhost dan dapat dinaikkan ke cloud MySQL gratis saat demo online.',
        pros: [
          'Pengujian lokal cepat tanpa ketergantungan koneksi internet',
          'Mudah dipindahkan ke cPanel/VPS kantor atau Aiven Free saat publikasi',
        ],
        cons: [
          'Database localhost tidak dapat diakses publik sebelum di-deploy ke server',
          'Kuota penyimpanan cloud MySQL gratis umumnya lebih kecil dibanding PostgreSQL',
        ],
        alternatives: ['Supabase Free (PostgreSQL)', 'Railway Trial', 'Hosting Kampus/Internal'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Development Environment',
        chosen: 'Laragon (atau XAMPP) + VS Code',
        reason:
          'Bundel web server + MySQL/MariaDB + PHP siap pakai dalam 1 klik dengan performa ringan di Windows.',
        pros: [
          'Instalasi cepat tanpa perlu konfigurasi manual service database',
          'Tersedia HeidiSQL/phpMyAdmin bawaan untuk inspeksi tabel instan',
        ],
        cons: [
          'Konfigurasi versi PHP/MySQL lokal harus disamakan dengan server produksi',
          'Utamanya ditujukan untuk Windows (pengguna macOS/Linux memakai Herd/Docker)',
        ],
        alternatives: ['XAMPP', 'Laravel Herd', 'Docker Compose'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Framework Aplikasi',
        chosen: 'Laravel (Blade/Livewire) atau Vite + React',
        reason:
          'Mempercepat pembangunan sistem CRUD, autentikasi admin, dan cetak laporan PDF secara terstruktur.',
        pros: [
          'Eloquent ORM dan migration menjaga struktur tabel tetap konsisten',
          'Fitur validasi form dan proteksi CSRF sudah aktif secara bawaan',
        ],
        cons: [
          'Membutuhkan runtime server PHP di hosting produksi',
          'Kurva belajar konsep MVC bagi pemula absolut',
        ],
        alternatives: ['Vite + React + Supabase', 'Next.js + Prisma', 'CodeIgniter 4'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Hosting & Deployment',
        chosen: 'Server Internal / Render / Railway (Free Tier)',
        reason:
          'Fleksibel untuk dipasang di jaringan lokal organisasi maupun server cloud gratis untuk demo.',
        pros: [
          'Mendukung deployment aplikasi berbasis server dan basis data relasional',
          'Biaya awal Rp 0 untuk lingkungan staging dan evaluasi',
        ],
        cons: [
          'Instance free tier cloud bisa mengalami cold start saat lama tidak diakses',
          'Perlu konfigurasi environment variable secara hati-hati',
        ],
        alternatives: ['Vercel (jika stack JS)', 'VPS Lokal Organisasi', 'Fly.io Free'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
    ],
  },

  mobile_offline_sync: {
    id: 'mobile_offline_sync',
    title: 'Mobile App Android (Offline-First & Sinkronisasi)',
    summary: 'Dirancang agar cepat dipakai di ponsel tanpa sinyal dengan opsi sinkronisasi cloud gratis.',
    selections: [
      {
        category: 'Database Engine',
        chosen: 'SQLite (Lokal) + PostgreSQL / Firestore (Opsional Sync)',
        reason:
          'SQLite tertanam langsung di perangkat Android sehingga pencatatan berjalan instan tanpa internet.',
        pros: [
          'Respons tulis dan baca dalam hitungan milidetik meski offline total',
          'Mendukung query relasional, indeks, dan agregasi laporan harian',
          'Mudah diekspor atau disinkronkan ke cloud bila dibutuhkan kemudian',
        ],
        cons: [
          'Logika sinkronisasi konflik multi-perangkat perlu dirancang hati-hati jika memakai cloud',
          'Perubahan skema tabel di perangkat lama membutuhkan skrip migrasi versi',
        ],
        alternatives: ['Realm / WatermelonDB', 'Firestore Offline Persistence', 'Hive / Drift'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Database Provider',
        chosen: 'Lokal Perangkat / Firebase Spark (Free Tier)',
        reason:
          'Penyimpanan inti berjalan gratis di memori perangkat, dengan opsi backup/sync gratis via Firebase Spark.',
        pros: [
          'Nol biaya server untuk operasi harian pengguna',
          'Firebase Spark menyediakan kuota gratis Auth & sinkronisasi untuk ribuan pengguna awal',
        ],
        cons: [
          'Data lokal hilang bila aplikasi dicopot tanpa fitur backup/cloud sync',
          'Batas baca/tulis harian Firebase Spark perlu dipantau bila pengguna tumbuh pesat',
        ],
        alternatives: ['Supabase Mobile SDK (Free)', 'Google Drive AppData Backup', 'Local Only'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Development Environment',
        chosen: 'Node.js + Expo (atau Android Studio)',
        reason:
          'Memungkinkan uji coba langsung di HP Android lewat Expo Go atau build APK native dengan Android Studio.',
        pros: [
          'Hot reload langsung ke perangkat Android fisik tanpa kabel rumit (Expo)',
          'Ekosistem library SQLite dan navigasi mobile sangat matang',
        ],
        cons: [
          'Emulator Android Studio membutuhkan RAM minimal 8–16 GB agar nyaman',
          'Build produksi native membutuhkan konfigurasi SDK Android/EAS',
        ],
        alternatives: ['Android Studio (Kotlin + Jetpack Compose)', 'Flutter + VS Code'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Mobile Framework',
        chosen: 'React Native (Expo) + TypeScript',
        reason:
          'Memakai TypeScript yang familier dengan akses API native SQLite, notifikasi lokal, dan share file.',
        pros: [
          'Satu basis kode siap untuk Android dan iOS di masa depan',
          'Dukungan expo-sqlite dan expo-file-system sangat praktis',
        ],
        cons: [
          'Ukuran APK awal sedikit lebih besar dibanding Kotlin native murni',
          'Beberapa modul hardware khusus memerlukan Expo Prebuild / custom dev client',
        ],
        alternatives: ['Kotlin + Jetpack Compose', 'Flutter (Dart)', 'PWA (Vite + React)'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Distribusi & Rilis',
        chosen: 'Expo EAS Build (Free) / Distribusi APK GitHub Releases',
        reason:
          'Memungkinkan distribusi uji coba APK gratis ke perangkat Android sebelum publikasi ke Play Store.',
        pros: [
          'Tidak memerlukan biaya pendaftaran Play Console saat masih tahap MVP pribadi',
          'Build cloud EAS mengurangi beban kompilasi di laptop lokal',
        ],
        cons: [
          'Antrean build gratis EAS memiliki batas kuota bulanan',
          'Instalasi APK langsung memerlukan izin sumber tidak dikenal di Android',
        ],
        alternatives: ['Build APK Lokal (Gradle)', 'Google Play Internal Testing'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
    ],
  },

  rest_api_service: {
    id: 'rest_api_service',
    title: 'REST API Service (Skema Ketat & Integrasi Mitra)',
    summary: 'Backend headless berperforma tinggi dengan validasi ketat, dokumentasi OpenAPI, dan PostgreSQL.',
    selections: [
      {
        category: 'Database Engine',
        chosen: 'PostgreSQL',
        reason:
          'Tangguh untuk transaksi konkuren, indeks komposit, audit log, dan dukungan kolom JSONB untuk payload fleksibel.',
        pros: [
          'Integritas relasional dan constraint sangat kuat untuk layanan API',
          'Performa query analitik dan JSONB sangat unggul di kelas open-source',
        ],
        cons: [
          'Membutuhkan connection pooling pada lingkungan serverless',
          'Tuning indeks tetap dibutuhkan saat tabel audit log membesar',
        ],
        alternatives: ['SQLite (Turso)', 'MySQL / MariaDB', 'MongoDB'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Database Provider',
        chosen: 'Neon Free atau Supabase Free',
        reason:
          'Serverless PostgreSQL dengan kuota gratis, SSL bawaan, serta fitur database branching (Neon) untuk pengujian.',
        pros: [
          'Koneksi aman TLS aktif secara default tanpa konfigurasi manual',
          'Branching basis data memudahkan uji migrasi sebelum masuk produksi',
        ],
        cons: [
          'Cold start singkat (beberapa ratus ms) setelah database idle di paket gratis',
          'Batas jam komputasi aktif bulanan perlu dipantau pada trafik konstan',
        ],
        alternatives: ['Supabase Free', 'Turso Free (libSQL)', 'MongoDB Atlas Free'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Development Environment',
        chosen: 'Node.js / Python + VS Code (+ Docker Opsional)',
        reason:
          'Mudah menjalankan server API lokal, pengujian endpoint otomatis, dan isolasi PostgreSQL lokal bila perlu.',
        pros: [
          'Ringan dijalankan langsung di terminal tanpa overhead berat',
          'Docker opsional menjamin lingkungan lokal identik dengan produksi',
        ],
        cons: [
          'Docker Desktop membutuhkan sumber daya RAM tambahan di Windows',
          'Memerlukan disiplin pengelolaan berkas .env agar rahasia tidak bocor ke Git',
        ],
        alternatives: ['Node.js + Neon Dev Branch (tanpa Docker)', 'Python venv + VS Code'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Backend Framework & Validasi',
        chosen: 'Node.js (Hono / Fastify) + TypeScript + Zod + OpenAPI',
        reason:
          'Performa tinggi, validasi payload otomatis lewat Zod, dan mampu menghasilkan spesifikasi OpenAPI yang sinkron.',
        pros: [
          'Overhead rendah dengan throughput request tinggi',
          'Validasi skema input/output mencegah bug kontrak API sejak awal',
        ],
        cons: [
          'Ekosistem plugin lebih ramping dibanding Express lama (namun lebih modern)',
          'Perlu menerapkan rate limiting dan structured logging secara eksplisit',
        ],
        alternatives: ['Python FastAPI + Pydantic', 'NestJS', 'Go (Fiber / Gin)'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Hosting & Deployment',
        chosen: 'Render / Fly.io / Cloudflare Workers (Free Tier)',
        reason:
          'Mendukung deployment layanan REST API gratis dengan HTTPS otomatis dan log permintaan terpusat.',
        pros: [
          'Biaya Rp 0 untuk tahap MVP dan pengujian integrasi mitra',
          'Deployment langsung dari repositori Git atau Dockerfile',
        ],
        cons: [
          'Layanan gratis Render mengalami sleep setelah tidak ada trafik selama 15 menit',
          'Cloudflare Workers memiliki batas waktu CPU per request untuk komputasi berat',
        ],
        alternatives: ['Cloudflare Workers (Hono)', 'Railway Trial', 'Koyeb Free'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
    ],
  },

  custom_general: {
    id: 'custom_general',
    title: 'Proyek Custom / Eksploratif (Ringkas & Portabel)',
    summary: 'Fondasi fleksibel tanpa setup berat yang mudah dimigrasikan seiring pertumbuhan proyek.',
    selections: [
      {
        category: 'Database Engine',
        chosen: 'SQLite',
        reason:
          'Basis data SQL file-tunggal tanpa daemon server — nol konfigurasi awal dan sangat mudah dipindahkan.',
        pros: [
          'Cukup satu berkas .db sehingga backup dan pemindahan data sangat praktis',
          'Mendukung SQL standar penuh dan migrasi mudah ke PostgreSQL nanti',
        ],
        cons: [
          'Tidak dirancang untuk penulisan konkuren sangat tinggi dari banyak server sekaligus',
          'Perlu mode WAL aktif untuk akses baca/tulis bersamaan yang optimal',
        ],
        alternatives: ['PostgreSQL', 'IndexedDB', 'JSON File Store'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Database Provider',
        chosen: 'Lokal (File-Based)',
        reason:
          'Berjalan langsung di sistem berkas lokal tanpa akun cloud ataupun ketergantungan jaringan.',
        pros: [
          'Rp 0 selamanya dan dapat berjalan 100% offline',
          'Cocok untuk CLI, aplikasi desktop, skrip otomasi, maupun prototipe awal',
        ],
        cons: [
          'Tidak dapat diakses dari perangkat lain tanpa sinkronisasi tambahan',
          'Tanggung jawab pencadangan berkas ada di sisi pengguna/mesin lokal',
        ],
        alternatives: ['Turso Free (Edge SQLite)', 'Supabase Free', 'Local Browser (IndexedDB)'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Development Environment',
        chosen: 'Local Development (VS Code + Terminal)',
        reason:
          'Minimalis dan adaptif untuk beragam jenis proyek custom (CLI, desktop, otomasi, atau hybrid).',
        pros: [
          'Fleksibel mendukung Node.js, Python, Rust, maupun Go dalam satu editor',
          'Tidak mengikat proyek pada ekosistem framework yang terlalu kaku',
        ],
        cons: [
          'Struktur proyek dan pipeline build perlu ditetapkan sendiri sejak awal',
          'Pengujian lintas sistem operasi harus diperhatikan bila menyasar pengguna luas',
        ],
        alternatives: ['Node.js + VS Code', 'Python venv + VS Code', 'Docker Dev Container'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
      {
        category: 'Runtime & Bahasa Utama',
        chosen: 'TypeScript (Node.js) atau Python 3',
        reason:
          'Keduanya memiliki ekosistem pustaka luas, cepat untuk iterasi, dan ramah bagi pengembangan solo.',
        pros: [
          'Dokumentasi melimpah dan dukungan tooling validasi sangat kuat',
          'Mudah dihubungkan ke antarmuka web, CLI, maupun layanan eksternal',
        ],
        cons: [
          'Distribusi binary tunggal memerlukan bundler/packager tambahan',
          'Performa komputasi mentah di bawah bahasa terkompilasi seperti Go/Rust',
        ],
        alternatives: ['Go (Binary Tunggal)', 'Rust', 'Tauri (Desktop)'],
        estimatedCost: FREE_TIER_COST_LABEL,
      },
    ],
  },
};
