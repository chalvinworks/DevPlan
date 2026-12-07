import { getPlatformDisplayLabel } from '@/lib/utils/projectMetrics';
import type { DevPlanProject, ProjectFeature } from '@/types/project';

function escapeMarkdownTableCell(rawValue: string): string {
  return rawValue.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim() || '-';
}

function buildMarkdownBulletList(items: readonly string[], emptyFallback: string): string {
  const validItems = items.map((item) => item.trim()).filter(Boolean);
  if (validItems.length === 0) {
    return `- ${emptyFallback}`;
  }

  return validItems.map((item) => `- ${item}`).join('\n');
}

export function buildPrdHeaderSection(project: DevPlanProject, compiledAtIso: string): string {
  const formattedDate = new Date(compiledAtIso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const platformLabel = getPlatformDisplayLabel(project.discovery.platform);

  return [
    `# PRODUCT REQUIREMENTS DOCUMENT (PRD) — ${project.discovery.name.toUpperCase()}`,
    '',
    `> **Versi Dokumen:** \`v${project.prd.version || '1.0.0'}\` | **Tanggal Kompilasi:** \`${formattedDate}\` | **Platform:** \`${platformLabel}\` | **Kompleksitas:** \`${project.discovery.complexity}\``,
  ].join('\n');
}

export function buildPrdOverviewSection(project: DevPlanProject): string {
  const { discovery } = project;

  return [
    '## 1. Ringkasan Eksekutif & Discovery',
    '',
    '### 1.1 Deskripsi Proyek',
    discovery.description.trim() || 'Deskripsi proyek belum diisi.',
    '',
    '### 1.2 Pernyataan Masalah',
    discovery.problemStatement.trim() || 'Pernyataan masalah belum dirinci.',
    '',
    '### 1.3 Tujuan Utama',
    buildMarkdownBulletList(discovery.objectives, 'Tujuan utama belum ditambahkan.'),
    '',
    '### 1.4 Target Pengguna',
    buildMarkdownBulletList(discovery.targetUsers, 'Target pengguna belum ditentukan.'),
  ].join('\n');
}

export function buildPrdAnalysisSection(project: DevPlanProject): string {
  const { analysis } = project;

  const riskRows =
    analysis.risks.length > 0
      ? analysis.risks
          .map(
            (riskItem) =>
              `| \`${escapeMarkdownTableCell(riskItem.id)}\` | ${escapeMarkdownTableCell(riskItem.risk)} | ${escapeMarkdownTableCell(riskItem.mitigation)} |`
          )
          .join('\n')
      : '| - | Belum ada risiko tercatat | - |';

  return [
    '## 2. Analisis Ide, Risiko & Batasan Ruang Lingkup',
    '',
    '### 2.1 Evaluasi Ide',
    analysis.ideaEvaluation.trim() || 'Evaluasi ide belum ditulis.',
    '',
    '### 2.2 Masalah Teridentifikasi',
    buildMarkdownBulletList(analysis.identifiedProblems, 'Belum ada poin masalah teridentifikasi.'),
    '',
    '### 2.3 Kebutuhan Utama',
    buildMarkdownBulletList(analysis.keyNeeds, 'Belum ada poin kebutuhan utama.'),
    '',
    '### 2.4 Analisis Risiko & Strategi Mitigasi',
    '| ID | Risiko | Strategi Mitigasi |',
    '|---|---|---|',
    riskRows,
    '',
    '### 2.5 Ruang Lingkup Masuk MVP (In-Scope)',
    buildMarkdownBulletList(analysis.inScope, 'Cakupan In-Scope belum ditentukan.'),
    '',
    '### 2.6 Di Luar Ruang Lingkup MVP (Out-of-Scope)',
    buildMarkdownBulletList(analysis.outOfScope, 'Cakupan Out-of-Scope belum ditentukan.'),
  ].join('\n');
}

function formatFeatureMarkdownBlock(feature: ProjectFeature): string {
  const priorityLabel = feature.category === 'core' ? 'Core (Wajib MVP)' : 'Tambahan';
  const signalText =
    feature.techSignals.length > 0
      ? feature.techSignals.map((signal) => `\`${signal}\``).join(', ')
      : '-';

  return [
    `#### \`${feature.id}\` — ${feature.name || 'Fitur Tanpa Nama'} (${priorityLabel})`,
    `- **Deskripsi:** ${feature.description.trim() || '-'}`,
    `- **User Story:** ${feature.userStory.trim() || '-'}`,
    `- **Alur I/P/O:** Input: ${feature.input.trim() || '-'} → Proses: ${feature.process.trim() || '-'} → Output: ${feature.output.trim() || '-'}`,
    `- **Sinyal Teknis:** ${signalText}`,
    '- **Acceptance Criteria:**',
    feature.acceptanceCriteria.length > 0
      ? feature.acceptanceCriteria.map((criterion) => `  - [ ] ${criterion}`).join('\n')
      : '  - [ ] Belum ada Acceptance Criteria.',
  ].join('\n');
}

export function buildPrdFeaturesSection(project: DevPlanProject): string {
  const { items, nonFunctionalRequirements } = project.features;

  const featuresBody =
    items.length > 0
      ? items.map(formatFeatureMarkdownBlock).join('\n\n')
      : 'Belum ada fitur yang ditambahkan pada Step 03.';

  const nfrRows =
    nonFunctionalRequirements.length > 0
      ? nonFunctionalRequirements
          .map(
            (nfr) =>
              `| \`${escapeMarkdownTableCell(nfr.id)}\` | ${escapeMarkdownTableCell(nfr.category)} | ${escapeMarkdownTableCell(nfr.requirement)} |`
          )
          .join('\n')
      : '| - | - | Belum ada NFR tercatat |';

  return [
    '## 3. Spesifikasi Fitur & Kebutuhan Non-Fungsional',
    '',
    '### 3.1 Katalog Fitur',
    featuresBody,
    '',
    '### 3.2 Kebutuhan Non-Fungsional (NFR)',
    '| ID | Kategori | Persyaratan |',
    '|---|---|---|',
    nfrRows,
  ].join('\n');
}

export function buildPrdTechStackSection(project: DevPlanProject): string {
  const { selections } = project.techStack;

  if (selections.length === 0) {
    return [
      '## 4. Tech Stack & Database Advisor',
      '',
      'Rekomendasi Tech Stack belum ditetapkan pada Step 04.',
    ].join('\n');
  }

  const summaryRows = selections
    .map(
      (item) =>
        `| **${escapeMarkdownTableCell(item.category)}** | ${escapeMarkdownTableCell(item.chosen)} | ${escapeMarkdownTableCell(item.estimatedCost)} | ${escapeMarkdownTableCell(item.alternatives.join(', '))} |`
    )
    .join('\n');

  const rationaleBlocks = selections
    .map((item) =>
      [
        `- **${item.category} (${item.chosen}):** ${item.reason}`,
        item.pros.length > 0 ? `  - *Kelebihan:* ${item.pros.join('; ')}` : null,
        item.cons.length > 0 ? `  - *Kekurangan:* ${item.cons.join('; ')}` : null,
      ]
        .filter(Boolean)
        .join('\n')
    )
    .join('\n');

  return [
    '## 4. Tech Stack & Database Advisor (Free-First)',
    '',
    '| Kategori | Pilihan Utama | Estimasi Biaya | Alternatif |',
    '|---|---|---|---|',
    summaryRows,
    '',
    '### 4.1 Rasional Pemilihan Teknologi',
    rationaleBlocks,
  ].join('\n');
}

export function buildPrdUiUxSection(project: DevPlanProject): string {
  const { uiux } = project;

  if (!uiux.isApplicable) {
    return [
      '## 5. Rencana UI/UX & Alur Pengguna',
      '',
      '> **Status:** Tidak Berlaku (`N/A`) — Proyek ini merupakan layanan headless / REST API tanpa antarmuka grafis.',
    ].join('\n');
  }

  const sitemapRows =
    uiux.sitemap.length > 0
      ? uiux.sitemap
          .map(
            (route) =>
              `| \`${escapeMarkdownTableCell(route.path)}\` | ${escapeMarkdownTableCell(route.title)} | ${escapeMarkdownTableCell(route.purpose)} |`
          )
          .join('\n')
      : '| - | Belum ada rute Sitemap | - |';

  const wireframeBlocks =
    uiux.wireframeNotes.length > 0
      ? uiux.wireframeNotes
          .map(
            (note) =>
              `- **${note.page || 'Halaman'}:** ${note.layout || '-'} *(Komponen: ${note.components.join(', ') || '-'})*`
          )
          .join('\n')
      : '- Belum ada catatan wireframe.';

  const userFlowBlock = uiux.userFlowMermaid.trim()
    ? ['```mermaid', uiux.userFlowMermaid.trim(), '```'].join('\n')
    : 'Diagram User Flow belum ditambahkan.';

  const referenceStyleBlock = uiux.referenceStyleNotes.trim()
    ? ['### 5.2 Catatan Gaya Referensi UI (Jalur B)', uiux.referenceStyleNotes.trim()].join('\n')
    : '### 5.2 Catatan Gaya Referensi UI (Jalur B)\nMengikuti token Design System utama di atas (belum ada ekstrak gambar referensi tambahan).';

  return [
    '## 5. Rencana UI/UX & Alur Pengguna',
    '',
    '### 5.1 Token Design System',
    `- **Identitas Gaya:** ${uiux.designSystem.style || '-'}`,
    `- **Tipografi:** ${uiux.designSystem.typography || '-'}`,
    `- **Warna Utama / Primary CTA:** \`${uiux.designSystem.primaryColor || '#14141B'}\``,
    `- **Dukungan Dark Mode:** ${uiux.designSystem.darkModeSupported ? 'Ya (Light & Dark Mode)' : 'Hanya Light Mode'}`,
    '',
    referenceStyleBlock,
    '',
    '### 5.3 Peta Halaman (Sitemap)',
    '| Path | Judul Halaman | Tujuan |',
    '|---|---|---|',
    sitemapRows,
    '',
    '### 5.4 Catatan Wireframe',
    wireframeBlocks,
    '',
    '### 5.5 Diagram Alur Pengguna (User Flow)',
    userFlowBlock,
  ].join('\n');
}

export function buildPrdArchitectureSection(project: DevPlanProject): string {
  const { architecture } = project;

  const systemDiagramBlock = architecture.systemArchitectureMermaid.trim()
    ? ['```mermaid', architecture.systemArchitectureMermaid.trim(), '```'].join('\n')
    : 'Diagram Arsitektur Sistem belum ditambahkan.';

  const erdDiagramBlock = architecture.erdMermaid.trim()
    ? ['```mermaid', architecture.erdMermaid.trim(), '```'].join('\n')
    : 'Diagram ERD belum ditambahkan.';

  const apiRows =
    architecture.apiEndpoints.length > 0
      ? architecture.apiEndpoints
          .map(
            (endpoint) =>
              `| \`${endpoint.method}\` | \`${escapeMarkdownTableCell(endpoint.path)}\` | ${escapeMarkdownTableCell(endpoint.description)} |`
          )
          .join('\n')
      : '| - | - | Belum ada endpoint API terdaftar |';

  const folderBlock = architecture.folderStructure.trim()
    ? ['```text', architecture.folderStructure.trim(), '```'].join('\n')
    : 'Struktur folder belum ditentukan.';

  return [
    '## 6. Arsitektur Sistem, Basis Data & Kontrak API',
    '',
    '### 6.1 Interaksi Antar Lapisan',
    architecture.systemInteractions.trim() || 'Belum ada catatan interaksi antar lapisan.',
    '',
    '### 6.2 Diagram Arsitektur Sistem',
    systemDiagramBlock,
    '',
    '### 6.3 Entity Relationship Diagram (ERD)',
    erdDiagramBlock,
    '',
    '### 6.4 Kontrak API / Operasi Data',
    '| Method | Path | Deskripsi |',
    '|---|---|---|',
    apiRows,
    '',
    '### 6.5 Struktur Folder Source Code',
    folderBlock,
  ].join('\n');
}

export function compileProjectPrdMarkdown(
  project: DevPlanProject,
  compiledAtIso: string = new Date().toISOString()
): string {
  return [
    buildPrdHeaderSection(project, compiledAtIso),
    buildPrdOverviewSection(project),
    buildPrdAnalysisSection(project),
    buildPrdFeaturesSection(project),
    buildPrdTechStackSection(project),
    buildPrdUiUxSection(project),
    buildPrdArchitectureSection(project),
  ].join('\n\n---\n\n');
}
