import type {
  DevPlanProject,
  ProjectQualitySection,
  RoadmapPhase,
  RoadmapTask,
} from '@/types/project';

export interface RoadmapTaskMetrics {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  reviewTasks: number;
  blockedTasks: number;
  completionPercentage: number;
}

export function isAllAcceptanceCriteriaChecked(task: RoadmapTask): boolean {
  if (task.acceptanceCriteria.length === 0) {
    return false;
  }

  return task.acceptanceCriteria.every((criterion) => criterion.checked);
}

export function countUncheckedAcceptanceCriteria(task: RoadmapTask): number {
  return task.acceptanceCriteria.filter((criterion) => !criterion.checked).length;
}

export function calculateRoadmapTaskMetrics(
  phases: readonly RoadmapPhase[]
): RoadmapTaskMetrics {
  const allTasks = phases.flatMap((phase) => phase.tasks);
  const totalTasks = allTasks.length;

  if (totalTasks === 0) {
    return {
      totalTasks: 0,
      completedTasks: 0,
      inProgressTasks: 0,
      reviewTasks: 0,
      blockedTasks: 0,
      completionPercentage: 0,
    };
  }

  const completedTasks = allTasks.filter((task) => task.status === 'COMPLETED').length;
  const inProgressTasks = allTasks.filter((task) => task.status === 'IN_PROGRESS').length;
  const reviewTasks = allTasks.filter((task) => task.status === 'REVIEW').length;
  const blockedTasks = allTasks.filter((task) => task.status === 'BLOCKED').length;

  return {
    totalTasks,
    completedTasks,
    inProgressTasks,
    reviewTasks,
    blockedTasks,
    completionPercentage: Math.round((completedTasks / totalTasks) * 100),
  };
}

export function buildDefaultQualitySection(project: DevPlanProject): ProjectQualitySection {
  const primaryFeatureName = project.features.items[0]?.name || 'Fitur Inti Utama';
  const isRestApi = project.discovery.platform === 'rest_api';

  return {
    testCases: [
      {
        id: 'TC-01',
        scenario: `Alur utama ${primaryFeatureName} berjalan end-to-end dan tersimpan permanen setelah reload.`,
        expected: 'Data tetap utuh tanpa error console dan status tampilan konsisten.',
        passed: false,
      },
      {
        id: 'TC-02',
        scenario: 'Pengujian input tidak valid / berkas JSON rusak atau tanpa schemaVersion.',
        expected: 'Aplikasi menolak input dengan pesan error Bahasa Indonesia tanpa crash.',
        passed: false,
      },
      {
        id: 'TC-03',
        scenario: 'Pengujian payload XSS (<script>alert(1)</script>) pada input teks/Markdown/diagram.',
        expected: 'Payload tersanitasi aman, skrip tidak pernah dieksekusi di browser.',
        passed: false,
      },
      {
        id: 'TC-04',
        scenario: isRestApi
          ? 'Permintaan tanpa kredensial/token valid ke endpoint terproteksi.'
          : 'Pengujian responsivitas tata letak pada viewport mobile 360px dan desktop 1280px.',
        expected: isRestApi
          ? 'Server mengembalikan status HTTP 401/403 terstandar tanpa kebocoran stack trace.'
          : 'Tidak ada horizontal overflow dan tombol aksi utama tidak tertutup navigasi.',
        passed: false,
      },
    ],
    securityChecklist: [
      {
        id: 'SEC-01',
        item: 'Seluruh input pengguna, impor JSON, dan payload API divalidasi dengan skema ketat (Zod/OpenAPI) untuk mencegah injeksi & mass assignment.',
        checked: false,
      },
      {
        id: 'SEC-02',
        item: 'Proteksi XSS aktif: 0 penggunaan dangerouslySetInnerHTML untuk input pengguna, Markdown memakai rehype-sanitize, dan Mermaid memakai securityLevel: strict.',
        checked: false,
      },
      {
        id: 'SEC-03',
        item: 'Tidak ada API key, password, private key, atau token rahasia yang hardcoded di kode sumber maupun riwayat Git.',
        checked: false,
      },
      {
        id: 'SEC-04',
        item: 'Hasil AI Eksternal (Paste-Back / Jalur B) melewati pratinjau Approval-Based sebelum diterapkan guna mencegah indirect prompt injection.',
        checked: false,
      },
      {
        id: 'SEC-05',
        item: 'Nama berkas ekspor/backup disanitasi (bebas karakter path traversal) dan berkas backup tervalidasi integritasnya saat dipulihkan.',
        checked: false,
      },
      {
        id: 'SEC-06',
        item: 'Audit dependensi pihak ketiga (npm audit) lulus tanpa kerentanan kritis atau tinggi sebelum rilis.',
        checked: false,
      },
    ],
    deploymentRequirements: [
      {
        id: 'DEP-01',
        item: 'Typecheck (tsc --noEmit) dan production build (npm run build) lulus dengan 0 error.',
        checked: false,
      },
      {
        id: 'DEP-02',
        item: isRestApi
          ? 'Environment variables produksi dan endpoint /health telah diverifikasi.'
          : 'Konfigurasi routing SPA (rewrite ke index.html) dan HTTPS aktif di platform hosting target.',
        checked: false,
      },
      {
        id: 'DEP-03',
        item: 'Seluruh teks UI, pesan validasi, dan dokumen output konsisten berbahasa Indonesia.',
        checked: false,
      },
      {
        id: 'DEP-04',
        item: 'Backup akhir proyek (.devplan.json) dan paket dokumentasi siap diunduh.',
        checked: false,
      },
    ],
    bugNotes: project.quality.bugNotes,
  };
}
