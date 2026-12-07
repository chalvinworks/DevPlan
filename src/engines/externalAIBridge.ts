import { z } from 'zod';
import { formatZodValidationErrors, httpMethodSchema, taskStatusSchema } from '@/lib/validators/projectSchema';
import type {
  DevPlanProject,
  ProjectAnalysis,
  ProjectArchitectureSection,
  ProjectFeaturesSection,
  ProjectPrdSection,
  ProjectQualitySection,
  ProjectRoadmapSection,
  ProjectTechStackSection,
  ProjectUiUxSection,
} from '@/types/project';

export type ProjectSectionUpdate =
  | { section: 'analysis'; value: ProjectAnalysis }
  | { section: 'features'; value: ProjectFeaturesSection }
  | { section: 'techStack'; value: ProjectTechStackSection }
  | { section: 'uiux'; value: ProjectUiUxSection }
  | { section: 'architecture'; value: ProjectArchitectureSection }
  | { section: 'prd'; value: ProjectPrdSection }
  | { section: 'roadmap'; value: ProjectRoadmapSection }
  | { section: 'quality'; value: ProjectQualitySection };

export type ExternalAiTargetKey =
  | 'step_02'
  | 'step_03'
  | 'step_04'
  | 'step_05'
  | 'step_05_visual_ref'
  | 'step_06'
  | 'step_07'
  | 'step_08'
  | 'step_09';

export interface ExternalAiTargetMeta {
  key: ExternalAiTargetKey;
  stepNumber: number;
  label: string;
  shortLabel: string;
  description: string;
  isVisualReferencePath?: boolean;
}

export const EXTERNAL_AI_TARGETS: readonly ExternalAiTargetMeta[] = [
  {
    key: 'step_02',
    stepNumber: 2,
    label: 'Step 02 — Analisis & Risiko',
    shortLabel: 'Step 02',
    description: 'Perdalam evaluasi ide, daftar risiko & mitigasi, serta batasan In/Out-of-Scope.',
  },
  {
    key: 'step_03',
    stepNumber: 3,
    label: 'Step 03 — Perencanaan Fitur',
    shortLabel: 'Step 03',
    description: 'Hasilkan daftar fitur terstruktur (FT-01..), Acceptance Criteria, techSignals, & NFR.',
  },
  {
    key: 'step_04',
    stepNumber: 4,
    label: 'Step 04 — Tech & DB Advisor',
    shortLabel: 'Step 04',
    description: 'Minta rekomendasi stack lengkap yang memisahkan DB Engine, DB Provider, & Dev Env.',
  },
  {
    key: 'step_05',
    stepNumber: 5,
    label: 'Step 05 — UI/UX & User Flow',
    shortLabel: 'Step 05',
    description: 'Susun sitemap, wireframe notes, diagram Mermaid user flow, dan design system.',
  },
  {
    key: 'step_05_visual_ref',
    stepNumber: 5,
    label: 'Jalur B — Ekstrak Gambar Referensi UI',
    shortLabel: 'Jalur B UI',
    description:
      'Lampirkan 1–3 gambar referensi desain di ChatGPT/Gemini untuk mengekstrak gaya visual & token desain.',
    isVisualReferencePath: true,
  },
  {
    key: 'step_06',
    stepNumber: 6,
    label: 'Step 06 — Arsitektur Sistem',
    shortLabel: 'Step 06',
    description: 'Bangun diagram System Architecture Mermaid, ERD Mermaid, API Endpoints, & Folder Tree.',
  },
  {
    key: 'step_07',
    stepNumber: 7,
    label: 'Step 07 — Penyempurnaan PRD',
    shortLabel: 'Step 07',
    description: 'Sempurnakan narasi dokumen PRD Markdown agar tajam, lengkap, dan siap cetak.',
  },
  {
    key: 'step_08',
    stepNumber: 8,
    label: 'Step 08 — Development Roadmap',
    shortLabel: 'Step 08',
    description: 'Pecah implementasi menjadi beberapa Phase dan Task terurut tanpa circular dependency.',
  },
  {
    key: 'step_09',
    stepNumber: 9,
    label: 'Step 09 — Penyempurnaan Prompt',
    shortLabel: 'Step 09',
    description: 'Tinjau atau perkaya catatan prompt eksekusi sebelum diberikan ke Antigravity.',
  },
];

export type ExternalAiProjectPatch =
  | { section: 'analysis'; data: Partial<ProjectAnalysis> }
  | { section: 'features'; data: Partial<ProjectFeaturesSection> }
  | { section: 'techStack'; data: ProjectTechStackSection }
  | { section: 'uiux'; data: Partial<ProjectUiUxSection> }
  | { section: 'architecture'; data: Partial<ProjectArchitectureSection> }
  | { section: 'prd'; data: Partial<ProjectPrdSection> }
  | { section: 'roadmap'; data: ProjectRoadmapSection };

export type ExternalAiParseResult =
  | { mode: 'empty'; message: string }
  | {
      mode: 'structured';
      targetKey: ExternalAiTargetKey;
      summaryItems: string[];
      patch: ExternalAiProjectPatch;
      previewJson: string;
    }
  | {
      mode: 'fallback';
      targetKey: ExternalAiTargetKey;
      reason: string;
      markdownContent: string;
      fallbackDestinationLabel: string;
    };

export function resolveDefaultTargetForStep(stepNumber: number): ExternalAiTargetKey {
  const matched = EXTERNAL_AI_TARGETS.find(
    (target) => target.stepNumber === stepNumber && !target.isVisualReferencePath
  );
  return matched ? matched.key : 'step_02';
}

export function getExternalAiTargetMeta(targetKey: ExternalAiTargetKey): ExternalAiTargetMeta {
  return EXTERNAL_AI_TARGETS.find((item) => item.key === targetKey) ?? EXTERNAL_AI_TARGETS[0];
}

export function buildProjectContextSnapshot(project: DevPlanProject): string {
  const featureNames =
    project.features.items.length > 0
      ? project.features.items.map((item) => `${item.id} ${item.name} (${item.category})`).join('; ')
      : 'Belum ada fitur terdaftar';

  const stackSummary =
    project.techStack.selections.length > 0
      ? project.techStack.selections.map((item) => `${item.category}: ${item.chosen}`).join('; ')
      : 'Belum ditetapkan';

  return [
    `- Nama Proyek: ${project.discovery.name}`,
    `- Platform: ${project.discovery.platform} | Kompleksitas: ${project.discovery.complexity} | Pengalaman: ${project.discovery.experience}`,
    `- Deskripsi: ${project.discovery.description}`,
    `- Masalah Utama: ${project.discovery.problemStatement}`,
    `- Tujuan: ${project.discovery.objectives.join('; ') || '-'}`,
    `- Target Pengguna: ${project.discovery.targetUsers.join(', ') || '-'}`,
    `- Fitur Saat Ini: ${featureNames}`,
    `- Tech Stack Saat Ini: ${stackSummary}`,
  ].join('\n');
}

const JSON_CONTRACT_TEMPLATES: Record<ExternalAiTargetKey, string> = {
  step_02: `{
  "ideaEvaluation": "Ringkasan evaluasi kelayakan ide...",
  "identifiedProblems": ["Masalah 1", "Masalah 2"],
  "keyNeeds": ["Kebutuhan utama 1", "Kebutuhan utama 2"],
  "risks": [
    { "id": "RSK-01", "risk": "Deskripsi risiko", "mitigation": "Strategi mitigasi" }
  ],
  "inScope": ["Cakupan MVP 1", "Cakupan MVP 2"],
  "outOfScope": ["Fitur ditunda 1"]
}`,
  step_03: `{
  "items": [
    {
      "id": "FT-01",
      "name": "Nama Fitur",
      "category": "core",
      "description": "Deskripsi singkat fitur",
      "userStory": "Sebagai [pengguna], saya ingin [aksi] agar [manfaat]",
      "input": "Data masukan",
      "process": "Proses sistem",
      "output": "Hasil keluaran",
      "acceptanceCriteria": ["Kriteria lulus 1", "Kriteria lulus 2"],
      "techSignals": ["crud", "auth", "relational"]
    }
  ],
  "nonFunctionalRequirements": [
    { "id": "NFR-01", "category": "Performa", "requirement": "Waktu muat di bawah 1 detik" }
  ]
}`,
  step_04: `{
  "selections": [
    {
      "category": "Database Engine",
      "chosen": "PostgreSQL",
      "reason": "Alasan pemilihan...",
      "pros": ["Kelebihan 1"],
      "cons": ["Kekurangan 1"],
      "alternatives": ["SQLite", "IndexedDB"],
      "estimatedCost": "Rp 0 (Open-Source / Free Tier)"
    },
    {
      "category": "Database Provider",
      "chosen": "Supabase (Free Tier)",
      "reason": "Alasan penyedia...",
      "pros": ["Kelebihan 1"],
      "cons": ["Kekurangan 1"],
      "alternatives": ["Neon Free"],
      "estimatedCost": "Rp 0 (Open-Source / Free Tier)"
    },
    {
      "category": "Development Environment",
      "chosen": "Node.js LTS + VS Code",
      "reason": "Alasan lingkungan kerja...",
      "pros": ["Kelebihan 1"],
      "cons": ["Kekurangan 1"],
      "alternatives": ["Docker"],
      "estimatedCost": "Rp 0 (Open-Source / Free Tier)"
    }
  ]
}`,
  step_05: `{
  "sitemap": [
    { "path": "/dashboard", "title": "Dashboard", "purpose": "Ringkasan proyek aktif" }
  ],
  "userFlowMermaid": "flowchart TD\\n  A[Mulai] --> B[Dashboard]\\n  B --> C[Workspace]",
  "wireframeNotes": [
    { "page": "Dashboard", "layout": "Sidebar kiri + grid 3 kolom", "components": ["BentoStats", "ProjectCard"] }
  ],
  "designSystem": {
    "style": "Obsidian & Frosted Minimalist SaaS",
    "typography": "Poppins & JetBrains Mono",
    "primaryColor": "#14141B",
    "darkModeSupported": true
  }
}`,
  step_05_visual_ref: `{
  "referenceStyleNotes": "Ringkasan lengkap gaya visual dari gambar referensi: struktur layout, hierarki tipografi, palet warna kontras tinggi (tanpa monochrome mud), radius sudut, gaya kartu/sidebar, penggunaan glassmorphism hanya pada permukaan melayang, dan catatan adaptasi mobile.",
  "designSystem": {
    "style": "Nama gaya visual yang diekstrak",
    "typography": "Pasangan font utama & monospace",
    "primaryColor": "#14141B",
    "darkModeSupported": true
  }
}`,
  step_06: `{
  "systemArchitectureMermaid": "flowchart LR\\n  UI[Frontend] --> Store[State Store]\\n  Store --> DB[(Database)]",
  "erdMermaid": "erDiagram\\n  PROJECT ||--o{ FEATURE : has",
  "apiEndpoints": [
    { "method": "GET", "path": "/api/projects", "description": "Mengambil daftar proyek" }
  ],
  "folderStructure": "src/\\n├── pages/\\n├── components/\\n└── engines/",
  "systemInteractions": "Penjelasan alur interaksi antar lapisan sistem..."
}`,
  step_07: `{
  "compiledMarkdown": "# PRODUCT REQUIREMENTS DOCUMENT\\n\\n## 1. Ringkasan Eksekutif\\n..."
}`,
  step_08: `{
  "phases": [
    {
      "id": "PHASE_01",
      "title": "Fondasi & Setup Proyek",
      "objective": "Menyiapkan fondasi aplikasi siap kembang",
      "prerequisites": ["Node.js LTS terpasang"],
      "definitionOfDone": ["Build lulus 0 error"],
      "tasks": [
        {
          "id": "TASK_01",
          "title": "Inisialisasi Proyek",
          "description": "Setup Vite, React, TypeScript strict, dan Tailwind.",
          "relatedFeatureIds": ["FT-01"],
          "dependencies": [],
          "expectedOutput": "Struktur proyek berjalan lokal",
          "acceptanceCriteria": [
            { "id": "AC-01", "text": "tsc --noEmit lulus 0 error", "checked": false }
          ],
          "status": "NOT_STARTED",
          "aiExecutionNotes": ""
        }
      ]
    }
  ]
}`,
  step_09: `{
  "compiledMarkdown": "# CATATAN PENYEMPURNAAN PROMPT\\n\\nTambahkan instruksi detail dan batasan teknis berikut ke PRD / Prompt..."
}`,
};

export function generateExternalAiPrompt(
  project: DevPlanProject,
  targetKey: ExternalAiTargetKey
): string {
  const targetMeta = getExternalAiTargetMeta(targetKey);
  const contextSnapshot = buildProjectContextSnapshot(project);
  const jsonTemplate = JSON_CONTRACT_TEMPLATES[targetKey];

  if (targetKey === 'step_05_visual_ref') {
    return [
      'Anda adalah Senior UI/UX Designer & Design System Architect.',
      'TUGAS: Analisis 1–3 gambar referensi antarmuka (screenshot/mockup) yang saya lampirkan bersama prompt ini, lalu ekstrak pedoman desain visualnya untuk proyek berikut:',
      '',
      'KONTEKS PROYEK:',
      contextSnapshot,
      '',
      'ATURAN ANALISIS WAJIB:',
      '1. Gunakan Bahasa Indonesia penuh.',
      '2. Identifikasi struktur navigasi desktop & mobile, palet warna latar/kartu/teks, kontras warna (dilarang teks dan latar warna senada / monochrome mud, dilarang gradien neon), radius sudut, whitespace, dan tipografi.',
      '3. Kembalikan HANYA satu blok JSON valid di dalam ```json ... ``` sesuai skema berikut tanpa komentar di dalam JSON:',
      '',
      '```json',
      jsonTemplate,
      '```',
    ].join('\n');
  }

  return [
    `Anda adalah Senior Software Architect & Product Engineer yang membantu menyusun ${targetMeta.label} untuk proyek perangkat lunak pribadi.`,
    '',
    'KONTEKS PROYEK SAAT INI:',
    contextSnapshot,
    '',
    `TUJUAN SAAT INI: ${targetMeta.description}`,
    '',
    'ATURAN WAJIB:',
    '1. Seluruh isi wajib dalam Bahasa Indonesia yang jelas, konkret, dan realistis untuk developer solo (prioritaskan solusi Free-First / Rp 0).',
    '2. Untuk Step 04, wajib pisahkan kategori "Database Engine", "Database Provider", dan "Development Environment".',
    '3. Kembalikan HANYA satu blok JSON valid di dalam ```json ... ``` sesuai kontrak berikut agar dapat langsung dipetakan oleh DevPlan (jangan sertakan komentar di dalam JSON):',
    '',
    '```json',
    jsonTemplate,
    '```',
  ].join('\n');
}

export function extractJsonCandidateFromResponse(rawResponse: string): string | null {
  const trimmed = rawResponse.trim();
  if (!trimmed) {
    return null;
  }

  const fencedJsonMatch = /```(?:json)?\s*([\s\S]*?)```/i.exec(trimmed);
  if (fencedJsonMatch && fencedJsonMatch[1]?.trim()) {
    return fencedJsonMatch[1].trim();
  }

  const firstBraceIndex = trimmed.indexOf('{');
  const lastBraceIndex = trimmed.lastIndexOf('}');
  if (firstBraceIndex !== -1 && lastBraceIndex > firstBraceIndex) {
    return trimmed.slice(firstBraceIndex, lastBraceIndex + 1).trim();
  }

  return null;
}

const step02PasteSchema = z
  .object({
    ideaEvaluation: z.string().optional(),
    identifiedProblems: z.array(z.string()).optional(),
    keyNeeds: z.array(z.string()).optional(),
    risks: z
      .array(
        z.object({
          id: z.string().min(1),
          risk: z.string(),
          mitigation: z.string(),
        })
      )
      .optional(),
    inScope: z.array(z.string()).optional(),
    outOfScope: z.array(z.string()).optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: 'Minimal satu field analisis (ideaEvaluation, risks, inScope, dll.) harus tersedia.',
  });

const step03PasteSchema = z
  .object({
    items: z
      .array(
        z.object({
          id: z.string().min(1),
          name: z.string().min(1),
          category: z.enum(['core', 'additional']).default('core'),
          description: z.string().default(''),
          userStory: z.string().default(''),
          input: z.string().default(''),
          process: z.string().default(''),
          output: z.string().default(''),
          acceptanceCriteria: z.array(z.string()).default([]),
          techSignals: z.array(z.string()).default([]),
        })
      )
      .optional(),
    nonFunctionalRequirements: z
      .array(
        z.object({
          id: z.string().min(1),
          category: z.string(),
          requirement: z.string(),
        })
      )
      .optional(),
  })
  .refine((data) => Boolean(data.items?.length || data.nonFunctionalRequirements?.length), {
    message: 'Field items (fitur) atau nonFunctionalRequirements wajib diisi minimal 1 item.',
  });

const step04PasteSchema = z.object({
  selections: z
    .array(
      z.object({
        category: z.string().min(1),
        chosen: z.string().min(1),
        reason: z.string().default(''),
        pros: z.array(z.string()).default([]),
        cons: z.array(z.string()).default([]),
        alternatives: z.array(z.string()).default([]),
        estimatedCost: z.string().default('Rp 0 (Open-Source / Free Tier)'),
      })
    )
    .min(1, 'Field selections wajib berisi minimal 1 kategori teknologi.'),
});

const designSystemPasteSchema = z.object({
  style: z.string(),
  typography: z.string(),
  primaryColor: z.string(),
  darkModeSupported: z.boolean().default(true),
});

const step05PasteSchema = z
  .object({
    isApplicable: z.boolean().optional(),
    sitemap: z
      .array(
        z.object({
          path: z.string(),
          title: z.string(),
          purpose: z.string(),
        })
      )
      .optional(),
    userFlowMermaid: z.string().optional(),
    wireframeNotes: z
      .array(
        z.object({
          page: z.string(),
          layout: z.string(),
          components: z.array(z.string()).default([]),
        })
      )
      .optional(),
    referenceStyleNotes: z.string().optional(),
    designSystem: designSystemPasteSchema.optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: 'Minimal satu field UI/UX (sitemap, userFlowMermaid, designSystem, dll.) harus ada.',
  });

const step05VisualRefPasteSchema = z
  .object({
    referenceStyleNotes: z.string().min(10, 'Catatan gaya visual minimal 10 karakter.').optional(),
    designSystem: designSystemPasteSchema.optional(),
  })
  .refine((data) => Boolean(data.referenceStyleNotes || data.designSystem), {
    message: 'Field referenceStyleNotes atau designSystem wajib tersedia untuk Jalur B.',
  });

const step06PasteSchema = z
  .object({
    systemArchitectureMermaid: z.string().optional(),
    erdMermaid: z.string().optional(),
    apiEndpoints: z
      .array(
        z.object({
          method: httpMethodSchema,
          path: z.string(),
          description: z.string(),
        })
      )
      .optional(),
    folderStructure: z.string().optional(),
    systemInteractions: z.string().optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: 'Minimal satu field arsitektur (diagram Mermaid, API, atau folderStructure) harus ada.',
  });

const step07Or09PasteSchema = z.object({
  compiledMarkdown: z.string().min(10, 'Isi compiledMarkdown minimal 10 karakter.'),
});

const step08PasteSchema = z.object({
  phases: z
    .array(
      z.object({
        id: z.string().min(1),
        title: z.string().min(1),
        objective: z.string().default(''),
        prerequisites: z.array(z.string()).default([]),
        definitionOfDone: z.array(z.string()).default([]),
        tasks: z.array(
          z.object({
            id: z.string().min(1),
            title: z.string().min(1),
            description: z.string().default(''),
            relatedFeatureIds: z.array(z.string()).default([]),
            dependencies: z.array(z.string()).default([]),
            expectedOutput: z.string().default(''),
            acceptanceCriteria: z
              .array(
                z.object({
                  id: z.string().min(1),
                  text: z.string(),
                  checked: z.boolean().default(false),
                })
              )
              .default([]),
            status: taskStatusSchema.default('NOT_STARTED'),
            aiExecutionNotes: z.string().default(''),
          })
        ),
      })
    )
    .min(1, 'Field phases wajib berisi minimal 1 fase pengembangan.'),
});

function getFallbackDestinationLabel(targetKey: ExternalAiTargetKey): string {
  switch (targetKey) {
    case 'step_02':
      return 'Step 02 — Evaluasi Ide (Analysis)';
    case 'step_05':
    case 'step_05_visual_ref':
      return 'Step 05 — Catatan Gaya Referensi UI (referenceStyleNotes)';
    case 'step_06':
      return 'Step 06 — Catatan Interaksi Sistem (systemInteractions)';
    case 'step_07':
    case 'step_09':
      return 'Step 07 — Dokumen PRD Markdown (compiledMarkdown)';
    default:
      return 'Step 11 — Catatan Tambahan & Referensi AI (quality.bugNotes)';
  }
}

function buildStructuredValidationResult(
  targetKey: ExternalAiTargetKey,
  parsedJson: unknown
):
  | { ok: true; patch: ExternalAiProjectPatch; summaryItems: string[] }
  | { ok: false; errorReason: string } {
  switch (targetKey) {
    case 'step_02': {
      const result = step02PasteSchema.safeParse(parsedJson);
      if (!result.success) {
        return { ok: false, errorReason: formatZodValidationErrors(result.error) };
      }

      const summaryItems: string[] = [];
      if (result.data.ideaEvaluation) summaryItems.push('Memperbarui Evaluasi Ide');
      if (result.data.risks) summaryItems.push(`${result.data.risks.length} Risiko & Mitigasi`);
      if (result.data.inScope) summaryItems.push(`${result.data.inScope.length} poin In-Scope`);
      if (result.data.outOfScope) {
        summaryItems.push(`${result.data.outOfScope.length} poin Out-of-Scope`);
      }

      return { ok: true, patch: { section: 'analysis', data: result.data }, summaryItems };
    }

    case 'step_03': {
      const result = step03PasteSchema.safeParse(parsedJson);
      if (!result.success) {
        return { ok: false, errorReason: formatZodValidationErrors(result.error) };
      }

      const summaryItems: string[] = [];
      if (result.data.items) summaryItems.push(`${result.data.items.length} fitur terstruktur`);
      if (result.data.nonFunctionalRequirements) {
        summaryItems.push(`${result.data.nonFunctionalRequirements.length} poin NFR`);
      }

      return { ok: true, patch: { section: 'features', data: result.data }, summaryItems };
    }

    case 'step_04': {
      const result = step04PasteSchema.safeParse(parsedJson);
      if (!result.success) {
        return { ok: false, errorReason: formatZodValidationErrors(result.error) };
      }

      return {
        ok: true,
        patch: { section: 'techStack', data: { selections: result.data.selections } },
        summaryItems: [`${result.data.selections.length} kategori Tech Stack & Database`],
      };
    }

    case 'step_05': {
      const result = step05PasteSchema.safeParse(parsedJson);
      if (!result.success) {
        return { ok: false, errorReason: formatZodValidationErrors(result.error) };
      }

      const summaryItems: string[] = [];
      if (result.data.sitemap) summaryItems.push(`${result.data.sitemap.length} rute Sitemap`);
      if (result.data.userFlowMermaid) summaryItems.push('Diagram Mermaid User Flow');
      if (result.data.wireframeNotes) {
        summaryItems.push(`${result.data.wireframeNotes.length} catatan Wireframe`);
      }
      if (result.data.designSystem) summaryItems.push('Token Design System');

      return { ok: true, patch: { section: 'uiux', data: result.data }, summaryItems };
    }

    case 'step_05_visual_ref': {
      const result = step05VisualRefPasteSchema.safeParse(parsedJson);
      if (!result.success) {
        return { ok: false, errorReason: formatZodValidationErrors(result.error) };
      }

      const summaryItems: string[] = [];
      if (result.data.referenceStyleNotes) {
        summaryItems.push('Catatan Ekstrak Gaya Referensi UI (Jalur B)');
      }
      if (result.data.designSystem) {
        summaryItems.push(`Design System: ${result.data.designSystem.style}`);
      }

      return { ok: true, patch: { section: 'uiux', data: result.data }, summaryItems };
    }

    case 'step_06': {
      const result = step06PasteSchema.safeParse(parsedJson);
      if (!result.success) {
        return { ok: false, errorReason: formatZodValidationErrors(result.error) };
      }

      const summaryItems: string[] = [];
      if (result.data.systemArchitectureMermaid) summaryItems.push('Diagram Arsitektur Sistem');
      if (result.data.erdMermaid) summaryItems.push('Diagram ERD Mermaid');
      if (result.data.apiEndpoints) {
        summaryItems.push(`${result.data.apiEndpoints.length} spesifikasi API Endpoint`);
      }
      if (result.data.folderStructure) summaryItems.push('Struktur Folder Proyek');

      return { ok: true, patch: { section: 'architecture', data: result.data }, summaryItems };
    }

    case 'step_07':
    case 'step_09': {
      const result = step07Or09PasteSchema.safeParse(parsedJson);
      if (!result.success) {
        return { ok: false, errorReason: formatZodValidationErrors(result.error) };
      }

      return {
        ok: true,
        patch: {
          section: 'prd',
          data: {
            compiledMarkdown: result.data.compiledMarkdown,
            isCustomEdited: true,
            lastCompiledAt: new Date().toISOString(),
          },
        },
        summaryItems: [
          `Dokumen Markdown (${result.data.compiledMarkdown.length} karakter) siap diterapkan`,
        ],
      };
    }

    case 'step_08': {
      const result = step08PasteSchema.safeParse(parsedJson);
      if (!result.success) {
        return { ok: false, errorReason: formatZodValidationErrors(result.error) };
      }

      const totalTasks = result.data.phases.reduce((sum, phase) => sum + phase.tasks.length, 0);
      return {
        ok: true,
        patch: { section: 'roadmap', data: { phases: result.data.phases } },
        summaryItems: [`${result.data.phases.length} Fase dengan total ${totalTasks} Task`],
      };
    }
  }
}

export function parseExternalAiPasteBack(
  rawResponse: string,
  targetKey: ExternalAiTargetKey
): ExternalAiParseResult {
  const cleanedText = rawResponse.trim();
  if (!cleanedText) {
    return {
      mode: 'empty',
      message: 'Tempelkan terlebih dahulu jawaban dari ChatGPT, Gemini, atau Claude.',
    };
  }

  const destinationLabel = getFallbackDestinationLabel(targetKey);
  const jsonCandidate = extractJsonCandidateFromResponse(cleanedText);

  if (!jsonCandidate) {
    return {
      mode: 'fallback',
      targetKey,
      reason: 'Tidak ditemukan blok JSON terstruktur pada jawaban AI. Dialihkan aman ke Mode Fallback Markdown.',
      markdownContent: cleanedText,
      fallbackDestinationLabel: destinationLabel,
    };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(jsonCandidate);
  } catch {
    return {
      mode: 'fallback',
      targetKey,
      reason: 'Blok JSON dari AI terpotong atau tidak valid secara sintaks. Dialihkan aman ke Mode Fallback Markdown.',
      markdownContent: cleanedText,
      fallbackDestinationLabel: destinationLabel,
    };
  }

  const validation = buildStructuredValidationResult(targetKey, parsedJson);

  if (!validation.ok) {
    return {
      mode: 'fallback',
      targetKey,
      reason: `Skema JSON belum sesuai target (${validation.errorReason}). Dialihkan aman ke Mode Fallback Markdown.`,
      markdownContent: cleanedText,
      fallbackDestinationLabel: destinationLabel,
    };
  }

  return {
    mode: 'structured',
    targetKey,
    summaryItems: validation.summaryItems,
    patch: validation.patch,
    previewJson: JSON.stringify(parsedJson, null, 2),
  };
}

export function mergeExternalAiPatchIntoSection(
  project: DevPlanProject,
  patch: ExternalAiProjectPatch
): ProjectSectionUpdate {
  switch (patch.section) {
    case 'analysis':
      return { section: 'analysis', value: { ...project.analysis, ...patch.data } };
    case 'features':
      return { section: 'features', value: { ...project.features, ...patch.data } };
    case 'techStack':
      return { section: 'techStack', value: patch.data };
    case 'uiux':
      return {
        section: 'uiux',
        value: {
          ...project.uiux,
          ...patch.data,
          designSystem: patch.data.designSystem
            ? { ...project.uiux.designSystem, ...patch.data.designSystem }
            : project.uiux.designSystem,
        },
      };
    case 'architecture':
      return { section: 'architecture', value: { ...project.architecture, ...patch.data } };
    case 'prd':
      return { section: 'prd', value: { ...project.prd, ...patch.data } };
    case 'roadmap':
      return { section: 'roadmap', value: patch.data };
  }
}

export function mergeFallbackMarkdownIntoSection(
  project: DevPlanProject,
  targetKey: ExternalAiTargetKey,
  markdownContent: string
): ProjectSectionUpdate {
  const stampedBlock = `\n\n--- Catatan AI Eksternal (${getExternalAiTargetMeta(targetKey).shortLabel}) ---\n${markdownContent}`;

  if (targetKey === 'step_02') {
    const nextEvaluation = project.analysis.ideaEvaluation
      ? `${project.analysis.ideaEvaluation}${stampedBlock}`
      : markdownContent;
    return {
      section: 'analysis',
      value: { ...project.analysis, ideaEvaluation: nextEvaluation },
    };
  }

  if (targetKey === 'step_05' || targetKey === 'step_05_visual_ref') {
    const nextNotes = project.uiux.referenceStyleNotes
      ? `${project.uiux.referenceStyleNotes}${stampedBlock}`
      : markdownContent;
    return {
      section: 'uiux',
      value: { ...project.uiux, referenceStyleNotes: nextNotes },
    };
  }

  if (targetKey === 'step_06') {
    const nextInteractions = project.architecture.systemInteractions
      ? `${project.architecture.systemInteractions}${stampedBlock}`
      : markdownContent;
    return {
      section: 'architecture',
      value: { ...project.architecture, systemInteractions: nextInteractions },
    };
  }

  if (targetKey === 'step_07' || targetKey === 'step_09') {
    const nextMarkdown = project.prd.compiledMarkdown
      ? `${project.prd.compiledMarkdown}${stampedBlock}`
      : markdownContent;
    return {
      section: 'prd',
      value: {
        ...project.prd,
        compiledMarkdown: nextMarkdown,
        isCustomEdited: true,
        lastCompiledAt: new Date().toISOString(),
      },
    };
  }

  const nextBugNotes = project.quality.bugNotes
    ? `${project.quality.bugNotes}${stampedBlock}`
    : markdownContent;
  return {
    section: 'quality',
    value: { ...project.quality, bugNotes: nextBugNotes },
  };
}
