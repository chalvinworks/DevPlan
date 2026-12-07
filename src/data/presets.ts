import type { ProjectDiscovery } from '@/types/project';

export interface ProjectPreset {
  id: string;
  label: string;
  badge: string;
  summary: string;
  discovery: ProjectDiscovery;
}

export const PROJECT_PRESETS: readonly ProjectPreset[] = [
  {
    id: 'web-app-saas',
    label: 'Web App SaaS',
    badge: 'Web App',
    summary: 'Aplikasi SaaS multi-pengguna untuk manajemen invoice, klien, dan laporan kas UMKM.',
    discovery: {
      name: 'KasirKu SaaS — Manajemen Invoice & Pelanggan UMKM',
      description:
        'Aplikasi web SaaS bagi pelaku UMKM dan freelancer untuk membuat invoice profesional, memantau status pembayaran pelanggan, serta melihat laporan arus kas bulanan secara real-time.',
      objectives: [
        'Mempercepat pembuatan dan pengiriman invoice pelanggan dalam hitungan detik',
        'Menyediakan ringkasan piutang jatuh tempo dan arus kas bulanan secara otomatis',
        'Memisahkan akses pemilik usaha dan staf admin secara aman',
      ],
      problemStatement:
        'Pelaku UMKM masih mencatat tagihan menggunakan spreadsheet manual sehingga sering terjadi keterlambatan penagihan, salah hitung nominal, dan tidak adanya riwayat pembayaran yang rapi.',
      targetUsers: ['Pemilik UMKM', 'Freelancer & Agensi Kecil', 'Staf Keuangan'],
      platform: 'web_app',
      complexity: 'menengah',
      experience: 'menengah',
    },
  },
  {
    id: 'sistem-informasi-crud',
    label: 'Sistem Informasi CRUD',
    badge: 'Web CRUD',
    summary: 'Sistem informasi internal untuk pendataan inventaris, peminjaman barang, dan laporan.',
    discovery: {
      name: 'SIM-Aset — Sistem Informasi Inventaris & Peminjaman',
      description:
        'Sistem informasi berbasis web untuk mendata stok perangkat kantor atau laboratorium, mencatat transaksi peminjaman dan pengembalian, serta mengekspor laporan kondisi aset berkala.',
      objectives: [
        'Menyediakan basis data aset terpusat dengan pencarian dan filter kategori cepat',
        'Mencatat riwayat peminjaman, penanggung jawab, dan tanggal pengembalian',
        'Menghasilkan rekap laporan inventaris siap cetak untuk audit bulanan',
      ],
      problemStatement:
        'Pencatatan peminjaman perangkat masih memakai buku log kertas sehingga barang kerap hilang jejak, status ketersediaan tidak akurat, dan rekap bulanan memakan waktu lama.',
      targetUsers: ['Admin Inventaris', 'Kepala Operasional', 'Staf Peminjam'],
      platform: 'web_app',
      complexity: 'sederhana',
      experience: 'pemula',
    },
  },
  {
    id: 'mobile-app-android',
    label: 'Mobile App Android',
    badge: 'Mobile App',
    summary: 'Aplikasi mobile offline-first untuk pencatatan keuangan pribadi dan anggaran bulanan.',
    discovery: {
      name: 'CatatUang — Pelacak Keuangan Harian Offline-First',
      description:
        'Aplikasi mobile Android untuk mencatat pengeluaran dan pemasukan harian secara cepat bahkan tanpa koneksi internet, dilengkapi kategori anggaran bulanan dan pengingat transaksi rutin.',
      objectives: [
        'Memungkinkan pencatatan transaksi harian di bawah 10 detik meski sedang offline',
        'Menampilkan grafik alokasi anggaran per kategori secara ringkas di layar ponsel',
        'Menyediakan sinkronisasi atau backup berkala agar data aman saat ganti perangkat',
      ],
      problemStatement:
        'Pengguna kesulitan mengontrol pengeluaran harian karena aplikasi pencatat keuangan lain terlalu rumit, penuh iklan, atau tidak dapat dipakai saat sinyal internet tidak stabil.',
      targetUsers: ['Mahasiswa', 'Pekerja Muda', 'Pengelola Keuangan Rumah Tangga'],
      platform: 'mobile_app',
      complexity: 'menengah',
      experience: 'menengah',
    },
  },
  {
    id: 'rest-api-service',
    label: 'REST API Service',
    badge: 'REST API',
    summary: 'Layanan backend REST API terstruktur dengan autentikasi token, webhook, dan pelacakan.',
    discovery: {
      name: 'LogiTrack API — Layanan REST API Pelacakan Pengiriman',
      description:
        'Layanan backend REST API modular untuk mengelola pesanan pengiriman paket, pembaruan status kurir berbasis token JWT, webhook notifikasi ke sistem mitra, serta rate limiting terukur.',
      objectives: [
        'Menyediakan endpoint REST terstandarisasi dengan dokumentasi OpenAPI yang jelas',
        'Menjamin keamanan akses antar layanan melalui JWT, API Key, dan validasi payload ketat',
        'Mencatat log histori perubahan status pengiriman untuk kebutuhan audit dan webhook',
      ],
      problemStatement:
        'Sistem e-commerce dan gudang mitra belum memiliki layanan API terpadu untuk melacak status paket secara konsisten sehingga integrasi data pengiriman sering gagal dan sulit dipantau.',
      targetUsers: ['Tim Backend Mitra', 'Integrasi Aplikasi Kurir', 'Sistem E-Commerce'],
      platform: 'rest_api',
      complexity: 'kompleks',
      experience: 'mahir',
    },
  },
];
