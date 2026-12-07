import type {
  DevPlanProject,
  ProjectFeature,
  RoadmapPhase,
  RoadmapTask,
  RoadmapTaskAcceptanceCriterion,
} from '@/types/project';

export interface CircularDependencyResult {
  hasCycle: boolean;
  cyclePath: string[];
  errorMessage: string | null;
}

export function flattenAllRoadmapTasks(phases: readonly RoadmapPhase[]): RoadmapTask[] {
  return phases.flatMap((phase) => phase.tasks);
}

export function generateNextPhaseId(phases: readonly RoadmapPhase[]): string {
  const maxNumber = phases.reduce((highest, phase) => {
    const match = /^PHASE_(\d+)$/.exec(phase.id);
    if (!match) {
      return highest;
    }

    const parsed = Number(match[1]);
    return parsed > highest ? parsed : highest;
  }, 0);

  return `PHASE_${String(maxNumber + 1).padStart(2, '0')}`;
}

export function generateNextTaskId(phases: readonly RoadmapPhase[]): string {
  const allTasks = flattenAllRoadmapTasks(phases);
  const maxNumber = allTasks.reduce((highest, task) => {
    const match = /^TASK_(\d+)$/.exec(task.id);
    if (!match) {
      return highest;
    }

    const parsed = Number(match[1]);
    return parsed > highest ? parsed : highest;
  }, 0);

  return `TASK_${String(maxNumber + 1).padStart(2, '0')}`;
}

function buildDependencyGraph(phases: readonly RoadmapPhase[]): Map<string, string[]> {
  const graph = new Map<string, string[]>();
  const allTasks = flattenAllRoadmapTasks(phases);

  for (const task of allTasks) {
    graph.set(task.id, [...task.dependencies]);
  }

  return graph;
}

export function detectCircularDependencies(
  phases: readonly RoadmapPhase[]
): CircularDependencyResult {
  const graph = buildDependencyGraph(phases);
  const visitState = new Map<string, 'visiting' | 'visited'>();
  const activeStack: string[] = [];

  const runDfs = (taskId: string): string[] | null => {
    visitState.set(taskId, 'visiting');
    activeStack.push(taskId);

    const dependencies = graph.get(taskId) ?? [];
    for (const dependencyId of dependencies) {
      if (!graph.has(dependencyId)) {
        continue;
      }

      if (visitState.get(dependencyId) === 'visiting') {
        const cycleStartIndex = activeStack.indexOf(dependencyId);
        return [...activeStack.slice(cycleStartIndex), dependencyId];
      }

      if (!visitState.has(dependencyId)) {
        const foundCycle = runDfs(dependencyId);
        if (foundCycle) {
          return foundCycle;
        }
      }
    }

    activeStack.pop();
    visitState.set(taskId, 'visited');
    return null;
  };

  for (const taskId of graph.keys()) {
    if (!visitState.has(taskId)) {
      const cyclePath = runDfs(taskId);
      if (cyclePath) {
        return {
          hasCycle: true,
          cyclePath,
          errorMessage: `Ketergantungan melingkar (circular dependency) terdeteksi: ${cyclePath.join(' → ')}. Hapus salah satu dependensi agar urutan task valid.`,
        };
      }
    }
  }

  return {
    hasCycle: false,
    cyclePath: [],
    errorMessage: null,
  };
}

export function hasCircularDependency(phases: readonly RoadmapPhase[]): boolean {
  return detectCircularDependencies(phases).hasCycle;
}

function buildAcceptanceCriteriaFromFeature(
  feature: ProjectFeature
): RoadmapTaskAcceptanceCriterion[] {
  const sourceCriteria =
    feature.acceptanceCriteria.length > 0
      ? feature.acceptanceCriteria
      : [
          `Fitur ${feature.name} berjalan sesuai alur Input → Proses → Output tanpa error`,
          'Validasi input dan tampilan responsif terverifikasi',
        ];

  return sourceCriteria.map((text, index) => ({
    id: `AC-${String(index + 1).padStart(2, '0')}`,
    text,
    checked: false,
  }));
}

function findPrimaryDbSummary(project: DevPlanProject): string {
  const engine =
    project.techStack.selections.find((item) => item.category === 'Database Engine')?.chosen ??
    'Database Utama';
  const provider =
    project.techStack.selections.find((item) => item.category === 'Database Provider')?.chosen ??
    'Provider Pilihan';

  return `${engine} (${provider})`;
}

export function generateDevelopmentRoadmap(project: DevPlanProject): RoadmapPhase[] {
  const coreFeatures = project.features.items.filter((item) => item.category === 'core');
  const additionalFeatures = project.features.items.filter(
    (item) => item.category === 'additional'
  );
  const dbSummary = findPrimaryDbSummary(project);

  let taskCounter = 0;
  const nextTaskId = (): string => {
    taskCounter += 1;
    return `TASK_${String(taskCounter).padStart(2, '0')}`;
  };

  const task01Id = nextTaskId();
  const task02Id = nextTaskId();

  const phase01: RoadmapPhase = {
    id: 'PHASE_01',
    title: 'Fondasi Proyek, Skema Data & Arsitektur Dasar',
    objective: `Menyiapkan repositori, konfigurasi TypeScript strict, lapisan penyimpanan ${dbSummary}, dan kerangka navigasi utama.`,
    prerequisites: [
      'Dokumen PRD Step 07 dan Arsitektur Step 06 telah ditinjau',
      'Development Environment sesuai Step 04 telah terpasang di perangkat lokal',
    ],
    definitionOfDone: [
      'Proyek berhasil dijalankan lokal dan lulus typecheck / build 0 error',
      'Skema penyimpanan dan kontrak tipe data utama aktif',
    ],
    tasks: [
      {
        id: task01Id,
        title: 'Inisialisasi Proyek, Clean Code & Design System',
        description: `Menginisialisasi struktur folder sesuai Step 06, mengaktifkan linting/strict mode, dan menyiapkan token desain ${project.uiux.designSystem.style || 'aplikasi'}.`,
        relatedFeatureIds: [],
        dependencies: [],
        expectedOutput: 'Repositori dasar dengan struktur folder rapi, token desain, dan build 0 error.',
        acceptanceCriteria: [
          { id: 'AC-01', text: 'Aplikasi berjalan lokal tanpa error kompilasi', checked: false },
          { id: 'AC-02', text: 'Struktur folder mengikuti rancangan Step 06', checked: false },
        ],
        status: 'NOT_STARTED',
        aiExecutionNotes: '',
      },
      {
        id: task02Id,
        title: `Implementasi Skema Data & Lapisan ${dbSummary}`,
        description:
          'Membangun kontrak tipe data, skema validasi input, dan lapisan repository terisolasi berdasarkan ERD Step 06.',
        relatedFeatureIds: [],
        dependencies: [task01Id],
        expectedOutput: 'Kontrak tipe data strict, validator skema, dan fungsi CRUD repository siap pakai.',
        acceptanceCriteria: [
          { id: 'AC-01', text: 'Operasi baca/tulis data berjalan stabil tanpa error', checked: false },
          { id: 'AC-02', text: 'Input rusak/tidak valid ditolak aman oleh validator skema', checked: false },
        ],
        status: 'NOT_STARTED',
        aiExecutionNotes: '',
      },
    ],
  };

  let previousTaskId = task02Id;
  const coreFeatureTasks: RoadmapTask[] =
    coreFeatures.length > 0
      ? coreFeatures.map((feature) => {
          const currentId = nextTaskId();
          const task: RoadmapTask = {
            id: currentId,
            title: `Implementasi ${feature.id}: ${feature.name || 'Fitur Inti'}`,
            description:
              feature.description.trim() ||
              `Membangun fitur inti ${feature.name} lengkap dengan validasi dan integrasi data.`,
            relatedFeatureIds: [feature.id],
            dependencies: [previousTaskId],
            expectedOutput:
              feature.output.trim() ||
              `Modul ${feature.name} berfungsi penuh dan terhubung ke lapisan data.`,
            acceptanceCriteria: buildAcceptanceCriteriaFromFeature(feature),
            status: 'NOT_STARTED',
            aiExecutionNotes: '',
          };
          previousTaskId = currentId;
          return task;
        })
      : [
          (() => {
            const fallbackId = nextTaskId();
            const task: RoadmapTask = {
              id: fallbackId,
              title: 'Implementasi Fitur Inti MVP',
              description: 'Membangun alur utama aplikasi sesuai deskripsi proyek pada Step 01.',
              relatedFeatureIds: [],
              dependencies: [previousTaskId],
              expectedOutput: 'Alur utama MVP berjalan end-to-end dengan validasi input.',
              acceptanceCriteria: [
                { id: 'AC-01', text: 'Alur inti MVP lulus pengujian fungsional dasar', checked: false },
              ],
              status: 'NOT_STARTED',
              aiExecutionNotes: '',
            };
            previousTaskId = fallbackId;
            return task;
          })(),
        ];

  const phase02: RoadmapPhase = {
    id: 'PHASE_02',
    title: 'Implementasi Fitur Inti (Core MVP)',
    objective: 'Menyelesaikan 100% fitur berkategori Core dari Step 03 secara bertahap dan teruji.',
    prerequisites: ['PHASE_01 selesai dan lulus verifikasi build'],
    definitionOfDone: [
      'Seluruh fitur Core dapat digunakan end-to-end oleh pengguna target',
      'Seluruh Acceptance Criteria fitur Core tercentang',
    ],
    tasks: coreFeatureTasks,
  };

  const phases: RoadmapPhase[] = [phase01, phase02];

  if (additionalFeatures.length > 0) {
    const additionalTasks: RoadmapTask[] = additionalFeatures.map((feature) => {
      const currentId = nextTaskId();
      const task: RoadmapTask = {
        id: currentId,
        title: `Fitur Tambahan ${feature.id}: ${feature.name || 'Peningkatan'}`,
        description:
          feature.description.trim() ||
          `Menambahkan fitur pendukung ${feature.name} untuk melengkapi pengalaman pengguna.`,
        relatedFeatureIds: [feature.id],
        dependencies: [previousTaskId],
        expectedOutput:
          feature.output.trim() || `Fitur tambahan ${feature.name} aktif tanpa mengganggu fitur Core.`,
        acceptanceCriteria: buildAcceptanceCriteriaFromFeature(feature),
        status: 'NOT_STARTED',
        aiExecutionNotes: '',
      };
      previousTaskId = currentId;
      return task;
    });

    phases.push({
      id: 'PHASE_03',
      title: 'Fitur Pendukung & Pengayaan Pengalaman',
      objective: 'Mengimplementasikan fitur tambahan non-blocker untuk menyempurnakan produk.',
      prerequisites: ['PHASE_02 Core MVP selesai dan terverifikasi'],
      definitionOfDone: ['Seluruh fitur tambahan terintegrasi rapi tanpa regresi'],
      tasks: additionalTasks,
    });
  }

  const qaPhaseId = `PHASE_${String(phases.length + 1).padStart(2, '0')}`;
  const qaTaskId = nextTaskId();

  phases.push({
    id: qaPhaseId,
    title: 'Pengujian Akhir, Keamanan & Kesiapan Rilis',
    objective:
      'Memverifikasi seluruh skenario uji, keamanan client/server, responsivitas mobile, dan konfigurasi deployment.',
    prerequisites: [`Seluruh task fase sebelumnya (${previousTaskId}) berstatus COMPLETED`],
    definitionOfDone: [
      'Build produksi lulus 0 error dan seluruh checklist keamanan/rilis tercentang',
      'Aplikasi siap dipublikasikan ke lingkungan hosting target',
    ],
    tasks: [
      {
        id: qaTaskId,
        title: 'QA End-to-End, Audit Keamanan & Konfigurasi Deployment',
        description:
          'Menjalankan seluruh test case, memeriksa responsivitas 360px/1280px, sanitasi input, dan menyiapkan konfigurasi deploy.',
        relatedFeatureIds: coreFeatures.map((item) => item.id),
        dependencies: [previousTaskId],
        expectedOutput: 'Aplikasi lulus QA penuh dan siap rilis produksi tanpa error.',
        acceptanceCriteria: [
          { id: 'AC-01', text: 'Seluruh skenario test case kritis berstatus lulus', checked: false },
          { id: 'AC-02', text: 'Production build berjalan bersih tanpa error console', checked: false },
        ],
        status: 'NOT_STARTED',
        aiExecutionNotes: '',
      },
    ],
  });

  return phases;
}

export function validateRoadmapForApproval(phases: readonly RoadmapPhase[]): string | null {
  if (phases.length < 1) {
    return 'Roadmap harus memiliki minimal 1 Fase sebelum Step 08 dapat disetujui.';
  }

  const allTasks = flattenAllRoadmapTasks(phases);
  if (allTasks.length < 1) {
    return 'Roadmap harus memiliki minimal 1 Task sebelum Step 08 dapat disetujui.';
  }

  const cycleCheck = detectCircularDependencies(phases);
  if (cycleCheck.hasCycle && cycleCheck.errorMessage) {
    return cycleCheck.errorMessage;
  }

  for (const task of allTasks) {
    if (!task.title.trim()) {
      return `Task ${task.id} belum memiliki judul.`;
    }
    if (!task.expectedOutput.trim()) {
      return `Task ${task.id} ("${task.title}") wajib memiliki Expected Output sebelum disetujui.`;
    }
    const hasValidAc = task.acceptanceCriteria.some((criterion) => criterion.text.trim().length > 0);
    if (!hasValidAc) {
      return `Task ${task.id} ("${task.title}") wajib memiliki minimal 1 Acceptance Criteria.`;
    }
  }

  return null;
}
