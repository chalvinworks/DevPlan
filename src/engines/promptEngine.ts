import { flattenAllRoadmapTasks } from '@/engines/roadmapGenerator';
import { getPlatformDisplayLabel } from '@/lib/utils/projectMetrics';
import type { DevPlanProject, RoadmapPhase, RoadmapTask } from '@/types/project';
import type { StructuredPrompt } from '@/types/prompt';

export interface PromptCompletenessReport {
  score: number;
  total: 11;
  label: string;
  isComplete: boolean;
  missingSections: string[];
}

function formatTechnologyRequirements(project: DevPlanProject, compact: boolean): string {
  const { selections } = project.techStack;
  if (selections.length === 0) {
    return `Platform ${getPlatformDisplayLabel(project.discovery.platform)} (pilihan Tech Stack belum ditetapkan di Step 04).`;
  }

  if (compact) {
    return selections.map((item) => `${item.category}: ${item.chosen}`).join(' | ');
  }

  return selections
    .map((item) => `- **${item.category}:** ${item.chosen} (${item.estimatedCost}) — ${item.reason}`)
    .join('\n');
}

function summarizeDesignSystemContext(project: DevPlanProject): string {
  if (!project.uiux.isApplicable) {
    return 'UI/UX: Tidak Berlaku (N/A — proyek REST API / Headless).';
  }

  const { designSystem, referenceStyleNotes } = project.uiux;
  const baseSpec = `Gaya Visual: ${designSystem.style || 'Minimalist Clean'}, Tipografi: ${designSystem.typography || 'Poppins & JetBrains Mono'}, Primary CTA: ${designSystem.primaryColor || '#14141B'}, Dark Mode: ${designSystem.darkModeSupported ? 'Didukung' : 'Light Mode saja'}.`;

  if (referenceStyleNotes.trim()) {
    return `${baseSpec} Catatan Referensi UI (Jalur B): ${referenceStyleNotes.trim().slice(0, 320)}`;
  }

  return baseSpec;
}

function summarizeCompletedProgress(
  project: DevPlanProject,
  prerequisiteTaskIds?: readonly string[]
): string {
  const allTasks = flattenAllRoadmapTasks(project.roadmap.phases);
  const completedTasks = allTasks.filter((task) => task.status === 'COMPLETED');

  if (prerequisiteTaskIds && prerequisiteTaskIds.length > 0) {
    const completedPrereqs = completedTasks.filter((task) =>
      prerequisiteTaskIds.includes(task.id)
    );
    const pendingPrereqs = prerequisiteTaskIds.filter(
      (id) => !completedTasks.some((task) => task.id === id)
    );

    const lines: string[] = [];
    if (completedPrereqs.length > 0) {
      lines.push(
        ...completedPrereqs.map(
          (task) => `- ${task.id} (${task.title}) [COMPLETED]: ${task.expectedOutput}`
        )
      );
    }
    if (pendingPrereqs.length > 0) {
      lines.push(
        `- Prasyarat belum COMPLETED: ${pendingPrereqs.join(', ')} (pastikan diselesaikan sebelum task ini).`
      );
    }
    return lines.join('\n');
  }

  if (completedTasks.length === 0) {
    return 'Belum ada task yang berstatus COMPLETED pada Step 10. Eksekusi dimulai dari tahap awal sesuai roadmap.';
  }

  return completedTasks
    .map((task) => `- ${task.id} (${task.title}) [COMPLETED]: ${task.expectedOutput}`)
    .join('\n');
}

export function buildCleanCodeTechnicalConstraints(project: DevPlanProject): string[] {
  const constraints: string[] = [
    '3 Pilar Clean Code Wajib: (1) Self-Documenting Naming (penamaan variabel/fungsi jelas & deskriptif), (2) Single Responsibility (Satu Fungsi, Satu Tugas), (3) Intent-Only Comments (dilarang komentar yang mengulang kode).',
    'TypeScript Strict Mode: 0 penggunaan tipe `any`; validasi seluruh input eksternal/JSON menggunakan skema ketat.',
    'Keamanan Client/Server: Dilarang `dangerouslySetInnerHTML` untuk input pengguna; gunakan sanitasi HTML/Markdown & parameterized query.',
    'Bahasa: Seluruh teks antarmuka pengguna, label, dan pesan error wajib dalam Bahasa Indonesia.',
  ];

  if (project.uiux.isApplicable) {
    constraints.push(
      `UI Anti AI-Slop: Kontras tinggi (${project.uiux.designSystem.style || 'Minimalist'}), dilarang teks & latar berwarna senada (monochrome mud), dilarang gradien neon, serta wajib responsif di mobile 360px dan desktop 1280px.`
    );
  }

  return constraints;
}

export function buildMasterPrompt(project: DevPlanProject): StructuredPrompt {
  const platformLabel = getPlatformDisplayLabel(project.discovery.platform);
  const coreFeaturesSummary = project.features.items
    .filter((item) => item.category === 'core')
    .map((item) => `${item.id} ${item.name}`)
    .join(', ');
  const phaseListSummary = project.roadmap.phases
    .map((phase) => `${phase.id} (${phase.title} — ${phase.tasks.length} task)`)
    .join('; ');

  const projectContext = [
    `Proyek **${project.discovery.name}** (${platformLabel}, kompleksitas ${project.discovery.complexity}) bertujuan: ${project.discovery.description}`,
    `Masalah Utama: ${project.discovery.problemStatement}`,
    `Cakupan MVP (In-Scope): ${project.analysis.inScope.slice(0, 4).join('; ') || 'Sesuai fitur inti'}.`,
    `Fitur Core: ${coreFeaturesSummary || 'Lihat Step 03'}.`,
    summarizeDesignSystemContext(project),
    project.architecture.folderStructure.trim()
      ? `Struktur Folder Target:\n\`\`\`text\n${project.architecture.folderStructure.trim()}\n\`\`\``
      : 'Struktur Folder: Ikuti arsitektur modular 4 lapisan (Presentation, State, Pure Engines, Persistence).',
  ].join('\n\n');

  return {
    level: 'master',
    title: `MASTER PROJECT PROMPT — ${project.discovery.name.toUpperCase()}`,
    aiRole: `Senior Software Architect, ${platformLabel} Engineer, dan Clean Code Specialist yang disiplin menerapkan arsitektur modular.`,
    projectContext,
    previousProgress: summarizeCompletedProgress(project),
    currentObjective: `Menyelaraskan seluruh konteks arsitektur, kontrak data, Design System, dan peta fase (${phaseListSummary || 'PHASE_01 dst.'}) sebelum mengeksekusi pembangunan secara bertahap mulai PHASE_01 / TASK_01.`,
    technologyRequirements: formatTechnologyRequirements(project, false),
    detailedInstructions:
      'Jadikan dokumen PRD, ERD, dan Roadmap proyek ini sebagai Single Source of Truth. Pisahkan lapisan Presentation, State, Pure Domain Logic, dan Persistence secara tegas. Jangan menulis kode di luar task yang diminta secara eksplisit.',
    implementationSteps: [
      'Pelajari konteks proyek, fitur Core, Tech Stack (DB Engine, DB Provider, Dev Environment), serta struktur folder target.',
      'Konfirmasi pemahaman arsitektur, kontrak data, dan 3 Pilar Clean Code.',
      'Eksekusi pembangunan secara berurutan mulai dari PHASE_01 / TASK_01 hingga fase rilis akhir.',
    ],
    technicalConstraints: buildCleanCodeTechnicalConstraints(project),
    expectedOutput:
      'Konfirmasi singkat pemahaman arsitektur, Tech Stack, aturan Clean Code, dan kesiapan mengeksekusi PHASE_01 / TASK_01 tanpa membuat kode prematur.',
    acceptanceCriteria: [
      'Seluruh batasan arsitektur, Tech Stack 3 dimensi database, dan 3 Pilar Clean Code dipahami eksplisit.',
      'Tidak ada kode yang ditulis di luar cakupan task yang diminta.',
      'Seluruh dokumentasi dan interaksi menggunakan Bahasa Indonesia.',
    ],
    validationChecklist: [
      'Konteks PRD, Tech Stack, dan Design System telah selaras.',
      'Urutan fase dan dependensi roadmap tanpa circular dependency telah dikenali.',
      'Siap menerima instruksi eksekusi PHASE_01 / TASK_01.',
    ],
  };
}

export function buildPhasePrompt(project: DevPlanProject, phase: RoadmapPhase): StructuredPrompt {
  const platformLabel = getPlatformDisplayLabel(project.discovery.platform);
  const taskLines =
    phase.tasks.length > 0
      ? phase.tasks.map((task) => `${task.id}: ${task.title} (Output: ${task.expectedOutput})`)
      : ['Belum ada task pada fase ini.'];

  const compactContext = [
    `Proyek **${project.discovery.name}** (${platformLabel}): ${project.discovery.description}`,
    summarizeDesignSystemContext(project),
  ].join(' ');

  return {
    level: 'phase',
    title: `PHASE PROMPT — ${phase.id}: ${phase.title.toUpperCase()}`,
    aiRole: `Senior ${platformLabel} Engineer & Software Architect yang fokus menyelesaikan ${phase.id} secara bersih dan terverifikasi.`,
    projectContext: compactContext,
    previousProgress: summarizeCompletedProgress(project),
    currentObjective:
      phase.objective.trim() ||
      `Menyelesaikan seluruh task pada ${phase.id} (${phase.title}) secara berurutan dan teruji.`,
    technologyRequirements: formatTechnologyRequirements(project, true),
    detailedInstructions: `Kerjakan seluruh task pada ${phase.id} secara berurutan mengikuti dependensi yang ditetapkan. Pastikan setiap task lulus typecheck/build dan audit Clean Code sebelum lanjut ke task berikutnya.`,
    implementationSteps: taskLines,
    technicalConstraints: buildCleanCodeTechnicalConstraints(project),
    expectedOutput:
      phase.definitionOfDone.length > 0
        ? phase.definitionOfDone.join('; ')
        : `Seluruh ${phase.tasks.length} task pada ${phase.id} selesai, terintegrasi, dan lulus build 0 error.`,
    acceptanceCriteria:
      phase.definitionOfDone.length > 0
        ? [...phase.definitionOfDone]
        : [
            `Seluruh task pada ${phase.id} berstatus COMPLETED.`,
            'Typecheck dan production build lulus 0 error.',
          ],
    validationChecklist: [
      'Seluruh task pada fase ini memenuhi Acceptance Criteria masing-masing.',
      'Tidak ada error kompilasi, 0 penggunaan `any`, dan 3 Pilar Clean Code terpenuhi.',
      'Tampilan responsif aman di viewport 360px dan 1280px (jika berlaku).',
    ],
  };
}

export function buildTaskPrompt(
  project: DevPlanProject,
  phase: RoadmapPhase,
  task: RoadmapTask
): StructuredPrompt {
  const platformLabel = getPlatformDisplayLabel(project.discovery.platform);
  const linkedFeatures = project.features.items.filter((feature) =>
    task.relatedFeatureIds.includes(feature.id)
  );

  const featureContextDetail =
    linkedFeatures.length > 0
      ? linkedFeatures
          .map(
            (feature) =>
              `${feature.id} (${feature.name}): ${feature.input} → ${feature.process} → ${feature.output}`
          )
          .join(' | ')
      : `Bagian dari ${phase.id} (${phase.title}).`;

  const tightContext = `Proyek **${project.discovery.name}** (${platformLabel}) — ${project.discovery.description.slice(0, 180)}. Konteks fitur terkait: ${featureContextDetail}`;

  const acceptanceTexts =
    task.acceptanceCriteria.length > 0
      ? task.acceptanceCriteria.map((criterion) => criterion.text)
      : [`${task.title} berjalan sesuai Expected Output dan lulus build 0 error.`];

  return {
    level: 'task',
    title: `TASK PROMPT — ${task.id}: ${task.title.toUpperCase()}`,
    aiRole: `Senior ${platformLabel} & Clean Code Engineer fokus pada implementasi ${task.id} (${phase.id}).`,
    projectContext: tightContext,
    previousProgress: summarizeCompletedProgress(project, task.dependencies),
    currentObjective:
      task.description.trim() ||
      `Mengimplementasikan ${task.id} (${task.title}) hingga memenuhi seluruh Acceptance Criteria.`,
    technologyRequirements: formatTechnologyRequirements(project, true),
    detailedInstructions: `Kerjakan HANYA ruang lingkup ${task.id} (${task.title}) pada ${phase.id}. Jangan mengubah modul di luar cakupan task ini. Ikuti kontrak data dan struktur folder proyek yang telah ditetapkan.`,
    implementationSteps: [
      `Tinjau prasyarat (${task.dependencies.length > 0 ? task.dependencies.join(', ') : 'tidak ada prasyarat'}) dan kontrak tipe terkait.`,
      `Implementasikan komponen/fungsi untuk "${task.title}" dengan pemisahan tanggung jawab yang jelas.`,
      'Hubungkan integrasi state/penyimpanan serta pastikan seluruh teks UI & pesan error berbahasa Indonesia.',
      'Jalankan typecheck dan build untuk memastikan 0 error sebelum menandai selesai.',
    ],
    technicalConstraints: buildCleanCodeTechnicalConstraints(project),
    expectedOutput:
      task.expectedOutput.trim() ||
      `Implementasi lengkap ${task.id} (${task.title}) siap diverifikasi.`,
    acceptanceCriteria: acceptanceTexts,
    validationChecklist: [
      ...acceptanceTexts,
      'Typecheck & production build lulus 0 error dengan 0 penggunaan `any`.',
      '3 Pilar Clean Code (*Self-Documenting Naming*, *Satu Fungsi Satu Tugas*, *Intent-Only Comments*) terpenuhi.',
    ],
  };
}

export function validatePromptCompleteness(prompt: StructuredPrompt): PromptCompletenessReport {
  const checks: readonly { label: string; isFilled: boolean }[] = [
    { label: '1. AI Role', isFilled: prompt.aiRole.trim().length > 0 },
    { label: '2. Project Context', isFilled: prompt.projectContext.trim().length > 0 },
    { label: '3. Previous Progress', isFilled: prompt.previousProgress.trim().length > 0 },
    { label: '4. Current Objective', isFilled: prompt.currentObjective.trim().length > 0 },
    { label: '5. Technology Requirements', isFilled: prompt.technologyRequirements.trim().length > 0 },
    { label: '6. Detailed Instructions', isFilled: prompt.detailedInstructions.trim().length > 0 },
    { label: '7. Implementation Steps', isFilled: prompt.implementationSteps.some((s) => s.trim().length > 0) },
    { label: '8. Technical Constraints', isFilled: prompt.technicalConstraints.some((s) => s.trim().length > 0) },
    { label: '9. Expected Output', isFilled: prompt.expectedOutput.trim().length > 0 },
    { label: '10. Acceptance Criteria', isFilled: prompt.acceptanceCriteria.some((s) => s.trim().length > 0) },
    { label: '11. Validation Checklist', isFilled: prompt.validationChecklist.some((s) => s.trim().length > 0) },
  ];

  const missingSections = checks.filter((item) => !item.isFilled).map((item) => item.label);
  const score = 11 - missingSections.length;

  return {
    score,
    total: 11,
    label: `${score}/11`,
    isComplete: score === 11,
    missingSections,
  };
}

export function formatPromptToMarkdown(prompt: StructuredPrompt): string {
  const numberedSteps = prompt.implementationSteps
    .map((step, index) => `${index + 1}. ${step}`)
    .join('\n');
  const constraintsList = prompt.technicalConstraints.map((item) => `- ${item}`).join('\n');
  const acceptanceList = prompt.acceptanceCriteria.map((item) => `- ${item}`).join('\n');
  const checklistItems = prompt.validationChecklist.map((item) => `- [ ] ${item}`).join('\n');

  return [
    `# ${prompt.title}`,
    '',
    '## 1. AI Role',
    prompt.aiRole,
    '',
    '## 2. Project Context',
    prompt.projectContext,
    '',
    '## 3. Previous Progress',
    prompt.previousProgress,
    '',
    '## 4. Current Objective',
    prompt.currentObjective,
    '',
    '## 5. Technology Requirements',
    prompt.technologyRequirements,
    '',
    '## 6. Detailed Instructions',
    prompt.detailedInstructions,
    '',
    '## 7. Implementation Steps',
    numberedSteps,
    '',
    '## 8. Technical Constraints',
    constraintsList,
    '',
    '## 9. Expected Output',
    prompt.expectedOutput,
    '',
    '## 10. Acceptance Criteria',
    acceptanceList,
    '',
    '## 11. Validation Checklist',
    checklistItems,
  ].join('\n');
}
