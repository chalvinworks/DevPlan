import JSZip from 'jszip';
import {
  buildPrdArchitectureSection,
  buildPrdHeaderSection,
  buildPrdTechStackSection,
  buildPrdUiUxSection,
  compileProjectPrdMarkdown,
} from '@/engines/prdCompiler';
import {
  buildMasterPrompt,
  buildPhasePrompt,
  buildTaskPrompt,
  formatPromptToMarkdown,
} from '@/engines/promptEngine';
import { getPlatformDisplayLabel } from '@/lib/utils/projectMetrics';
import type { DevPlanProject } from '@/types/project';

export function sanitizeExportFileSegment(rawSegment: string, fallback = 'item'): string {
  const sanitized = rawSegment
    .replace(/\.\./g, '')
    .replace(/[/\\:*?"<>|]/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);

  return sanitized || fallback;
}

export function buildExportDownloadFileName(
  project: DevPlanProject,
  extension: 'zip' | 'md' | 'devplan.json'
): string {
  const safeSlug = sanitizeExportFileSegment(project.discovery.name, 'proyek-devplan').replace(
    /_/g,
    '-'
  );
  return `${safeSlug}.${extension}`;
}

export function buildSinglePrdMarkdownExport(project: DevPlanProject): string {
  if (project.prd.compiledMarkdown.trim().length > 0) {
    return project.prd.compiledMarkdown;
  }

  return compileProjectPrdMarkdown(project);
}

export function buildProjectBackupJsonExport(project: DevPlanProject): string {
  return JSON.stringify(project, null, 2);
}

function buildReadmeMarkdown(project: DevPlanProject, filePaths: readonly string[]): string {
  const platformLabel = getPlatformDisplayLabel(project.discovery.platform);
  const fileTreeList = filePaths.map((filePath) => `- \`${filePath}\``).join('\n');

  return [
    `# PAKET DOKUMENTASI PROYEK — ${project.discovery.name.toUpperCase()}`,
    '',
    `> Diekspor oleh **DevPlan** | Platform: \`${platformLabel}\` | Kompleksitas: \`${project.discovery.complexity}\``,
    '',
    '## Cara Menggunakan di Antigravity',
    '1. Ekstrak folder `DEVPLAN/` ke root workspace proyek Anda.',
    '2. Mulai dengan mengirim isi `DEVPLAN/05-PROMPTS/MASTER_PROMPT.md` sebagai konteks awal.',
    '3. Lanjutkan eksekusi bertahap mengikuti `DEVPLAN/05-PROMPTS/PHASES/*.md` dan `DEVPLAN/05-PROMPTS/TASKS/*.md`.',
    '4. Simpan `DEVPLAN/project-backup.devplan.json` agar proyek dapat diimpor ulang ke DevPlan kapan saja.',
    '',
    '## Daftar Berkas dalam Paket Ini',
    fileTreeList,
  ].join('\n');
}

function buildRoadmapMarkdown(project: DevPlanProject): string {
  const header = buildPrdHeaderSection(project, new Date().toISOString());

  if (project.roadmap.phases.length === 0) {
    return [header, '', '# DEVELOPMENT ROADMAP', '', 'Belum ada fase pada Step 08.'].join('\n');
  }

  const phaseSections = project.roadmap.phases.map((phase) => {
    const taskLines = phase.tasks.map((task) => {
      const deps = task.dependencies.length > 0 ? task.dependencies.join(', ') : 'Tidak ada';
      const acLines = task.acceptanceCriteria
        .map((criterion) => `  - [${criterion.checked ? 'x' : ' '}] ${criterion.text}`)
        .join('\n');

      return [
        `### \`${task.id}\` — ${task.title} (\`${task.status}\`)`,
        `- **Deskripsi:** ${task.description || '-'}`,
        `- **Dependensi:** ${deps}`,
        `- **Expected Output:** ${task.expectedOutput || '-'}`,
        '- **Acceptance Criteria:**',
        acLines || '  - [ ] Belum ada AC',
        task.aiExecutionNotes.trim()
          ? `- **Catatan Hasil AI:** ${task.aiExecutionNotes.trim()}`
          : null,
      ]
        .filter(Boolean)
        .join('\n');
    });

    return [
      `## \`${phase.id}\` — ${phase.title}`,
      `**Objective:** ${phase.objective || '-'}`,
      '',
      ...taskLines,
    ].join('\n\n');
  });

  return [header, '', '# DEVELOPMENT ROADMAP & PROGRESS', '', ...phaseSections].join('\n');
}

function buildTestingChecklistMarkdown(project: DevPlanProject): string {
  const { quality } = project;

  const testRows =
    quality.testCases.length > 0
      ? quality.testCases
          .map(
            (tc) =>
              `- [${tc.passed ? 'x' : ' '}] **\`${tc.id}\`** ${tc.scenario} → *Expected:* ${tc.expected}`
          )
          .join('\n')
      : '- [ ] Belum ada Test Cases tercatat.';

  const securityRows =
    quality.securityChecklist.length > 0
      ? quality.securityChecklist
          .map((item) => `- [${item.checked ? 'x' : ' '}] **\`${item.id}\`** ${item.item}`)
          .join('\n')
      : '- [ ] Belum ada Security Checklist tercatat.';

  const deployRows =
    quality.deploymentRequirements.length > 0
      ? quality.deploymentRequirements
          .map((item) => `- [${item.checked ? 'x' : ' '}] **\`${item.id}\`** ${item.item}`)
          .join('\n')
      : '- [ ] Belum ada Deployment Requirements tercatat.';

  return [
    `# TESTING, SECURITY & DEPLOYMENT CHECKLIST — ${project.discovery.name.toUpperCase()}`,
    '',
    '## 1. Test Cases',
    testRows,
    '',
    '## 2. Security Checklist (OWASP & Client-Side Safety)',
    securityRows,
    '',
    '## 3. Deployment Requirements',
    deployRows,
    '',
    '## 4. Bug Notes & Catatan QA',
    quality.bugNotes.trim() || 'Belum ada catatan bug.',
  ].join('\n');
}

export function buildProjectExportFilesMap(project: DevPlanProject): Record<string, string> {
  const compiledAtIso = new Date().toISOString();
  const prdHeader = buildPrdHeaderSection(project, compiledAtIso);
  const files: Record<string, string> = {};

  files['DEVPLAN/01-PRODUCT/PRD.md'] = buildSinglePrdMarkdownExport(project);
  files['DEVPLAN/02-TECHNICAL/TECH_STACK.md'] = [
    prdHeader,
    '',
    buildPrdTechStackSection(project),
  ].join('\n');
  files['DEVPLAN/02-TECHNICAL/SYSTEM_ARCHITECTURE.md'] = [
    prdHeader,
    '',
    buildPrdArchitectureSection(project),
  ].join('\n');
  files['DEVPLAN/03-UI-UX/UI_UX_SPEC.md'] = [prdHeader, '', buildPrdUiUxSection(project)].join('\n');
  files['DEVPLAN/04-DEVELOPMENT/ROADMAP.md'] = buildRoadmapMarkdown(project);

  const masterPrompt = buildMasterPrompt(project);
  files['DEVPLAN/05-PROMPTS/MASTER_PROMPT.md'] = formatPromptToMarkdown(masterPrompt);

  for (const phase of project.roadmap.phases) {
    const safePhaseId = sanitizeExportFileSegment(phase.id, 'phase').toUpperCase();
    const safePhaseSlug = sanitizeExportFileSegment(phase.title, 'fase').toUpperCase();
    const phasePrompt = buildPhasePrompt(project, phase);
    files[`DEVPLAN/05-PROMPTS/PHASES/${safePhaseId}_${safePhaseSlug}.md`] =
      formatPromptToMarkdown(phasePrompt);

    for (const task of phase.tasks) {
      const safeTaskId = sanitizeExportFileSegment(task.id, 'task').toUpperCase();
      const safeTaskSlug = sanitizeExportFileSegment(task.title, 'tugas').toUpperCase();
      const taskPrompt = buildTaskPrompt(project, phase, task);
      files[`DEVPLAN/05-PROMPTS/TASKS/${safeTaskId}_${safeTaskSlug}.md`] =
        formatPromptToMarkdown(taskPrompt);
    }
  }

  files['DEVPLAN/06-QUALITY/TESTING_CHECKLIST.md'] = buildTestingChecklistMarkdown(project);
  files['DEVPLAN/project-backup.devplan.json'] = buildProjectBackupJsonExport(project);

  const allSortedPaths = ['DEVPLAN/README.md', ...Object.keys(files).sort()];
  files['DEVPLAN/README.md'] = buildReadmeMarkdown(project, allSortedPaths);

  return files;
}

export async function generateDevPlanZipBlob(project: DevPlanProject): Promise<Blob> {
  const zip = new JSZip();
  const filesMap = buildProjectExportFilesMap(project);

  for (const [relativePath, fileContent] of Object.entries(filesMap)) {
    zip.file(relativePath, fileContent);
  }

  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
}
