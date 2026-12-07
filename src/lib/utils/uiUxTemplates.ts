import type { DevPlanProject, SitemapItem, WireframeNote } from '@/types/project';

function sanitizeMermaidLabel(rawText: string): string {
  return rawText.replace(/["[\](){}]/g, '').trim().slice(0, 42) || 'Langkah';
}

export function buildDefaultUserFlowMermaid(project: DevPlanProject): string {
  const firstFeature = sanitizeMermaidLabel(project.features.items[0]?.name ?? 'Aksi Utama');
  const secondFeature = sanitizeMermaidLabel(project.features.items[1]?.name ?? 'Kelola Data');

  if (project.discovery.platform === 'mobile_app') {
    return [
      'flowchart TD',
      '  A["Buka Aplikasi Mobile"] --> B["Beranda Ringkasan"]',
      `  B --> C["${firstFeature}"]`,
      '  C --> D{"Validasi Input?"}',
      '  D -- "Valid" --> E["Simpan ke SQLite Lokal"]',
      '  D -- "Tidak Valid" --> C',
      `  E --> F["${secondFeature}"]`,
      '  F --> G["Backup / Sinkronisasi"]',
    ].join('\n');
  }

  return [
    'flowchart TD',
    '  A["Landing / Masuk Aplikasi"] --> B["Dashboard Utama"]',
    `  B --> C["${firstFeature}"]`,
    '  C --> D{"Validasi Form?"}',
    '  D -- "Valid" --> E["Simpan Data & Perbarui UI"]',
    '  D -- "Error" --> C',
    `  E --> F["${secondFeature}"]`,
    '  F --> G["Export / Laporan"]',
  ].join('\n');
}

export function buildDefaultSitemap(project: DevPlanProject): SitemapItem[] {
  if (project.discovery.platform === 'mobile_app') {
    return [
      { path: '/home', title: 'Beranda Ringkasan', purpose: 'Menampilkan metrik harian & tombol aksi cepat' },
      { path: '/create', title: 'Tambah Catatan', purpose: 'Form input ringkas ramah ibu jari (offline-first)' },
      { path: '/history', title: 'Riwayat & Filter', purpose: 'Pencarian, filter kategori, dan edit data' },
      { path: '/settings', title: 'Pengaturan & Backup', purpose: 'Tema tampilan serta ekspor/impor data lokal' },
    ];
  }

  return [
    { path: '/', title: 'Landing Page', purpose: 'Pengenalan singkat nilai produk dan CTA utama' },
    { path: '/dashboard', title: 'Dashboard', purpose: 'Ringkasan metrik Bento dan daftar item utama' },
    { path: '/workspace', title: 'Halaman Detail / Editor', purpose: 'Pengelolaan entitas inti dan alur kerja utama' },
    { path: '/settings', title: 'Pengaturan', purpose: 'Preferensi tema, konfigurasi, dan backup data' },
  ];
}

export function buildDefaultWireframeNotes(project: DevPlanProject): WireframeNote[] {
  const firstFeatureName = project.features.items[0]?.name ?? 'Data Utama';

  return [
    {
      page: 'Dashboard Utama',
      layout: 'Sidebar kiri (desktop) / Floating Bottom Dock (mobile) + Bento Stats 3 kolom + Grid Kartu',
      components: ['Header Pencarian', 'Kartu Statistik Bento', 'Daftar Item Responsif', 'Empty State'],
    },
    {
      page: `Modul ${firstFeatureName}`,
      layout: 'Kartu terpusat max-w-4xl dengan header aksi sticky dan formulir bertahap',
      components: ['Formulir Tervalidasi', 'Indikator Auto-Save', 'Tombol Aksi Utama Pil'],
    },
  ];
}
