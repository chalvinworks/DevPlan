import { z } from 'zod';
import type { DevPlanProject, StepStatus } from '@/types/project';

export const platformTypeSchema = z.enum(['web_app', 'mobile_app', 'rest_api', 'custom'], {
  error: 'Platform proyek harus berupa web_app, mobile_app, rest_api, atau custom.',
});

export const complexityLevelSchema = z.enum(['sederhana', 'menengah', 'kompleks'], {
  error: 'Tingkat kompleksitas harus berupa sederhana, menengah, atau kompleks.',
});

export const experienceLevelSchema = z.enum(['pemula', 'menengah', 'mahir'], {
  error: 'Tingkat pengalaman harus berupa pemula, menengah, atau mahir.',
});

export const stepStatusSchema = z.enum(['NOT_STARTED', 'DRAFT', 'APPROVED'], {
  error: 'Status step tidak valid.',
});

export const taskStatusSchema = z.enum(
  ['NOT_STARTED', 'IN_PROGRESS', 'REVIEW', 'COMPLETED', 'BLOCKED'],
  {
    error: 'Status task tidak valid.',
  }
);

export const httpMethodSchema = z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], {
  error: 'Metode HTTP tidak valid.',
});

export const themeModeSchema = z.enum(['light', 'dark', 'system'], {
  error: 'Mode tema harus berupa light, dark, atau system.',
});

export const defaultAiModeSchema = z.enum(['manual', 'external'], {
  error: 'Mode AI bawaan harus berupa manual atau external.',
});

export const appSettingsSchema = z.object({
  theme: themeModeSchema,
  defaultAiMode: defaultAiModeSchema,
});

export const projectDiscoveryFormSchema = z.object({
  name: z
    .string({ error: 'Nama proyek wajib diisi.' })
    .trim()
    .min(3, 'Nama proyek minimal 3 karakter.')
    .max(120, 'Nama proyek maksimal 120 karakter.'),
  description: z
    .string({ error: 'Deskripsi proyek wajib diisi.' })
    .trim()
    .min(20, 'Deskripsi proyek minimal 20 karakter.'),
  objectives: z
    .array(z.string().trim().min(1, 'Tujuan proyek tidak boleh kosong.'))
    .min(1, 'Minimal tambahkan 1 tujuan utama proyek.'),
  problemStatement: z
    .string({ error: 'Pernyataan masalah wajib diisi.' })
    .trim()
    .min(10, 'Pernyataan masalah minimal 10 karakter.'),
  targetUsers: z
    .array(z.string().trim().min(1, 'Target pengguna tidak boleh kosong.'))
    .min(1, 'Minimal tambahkan 1 target pengguna.'),
  platform: platformTypeSchema,
  complexity: complexityLevelSchema,
  experience: experienceLevelSchema,
});

const projectDiscoverySchema = z.object({
  name: z.string({ error: 'Nama proyek wajib berupa teks.' }).min(1, 'Nama proyek wajib diisi.'),
  description: z.string({ error: 'Deskripsi proyek wajib berupa teks.' }),
  objectives: z.array(z.string()),
  problemStatement: z.string(),
  targetUsers: z.array(z.string()),
  platform: platformTypeSchema,
  complexity: complexityLevelSchema,
  experience: experienceLevelSchema,
});

const projectRiskSchema = z.object({
  id: z.string().min(1),
  risk: z.string(),
  mitigation: z.string(),
});

const projectAnalysisSchema = z.object({
  ideaEvaluation: z.string(),
  identifiedProblems: z.array(z.string()),
  keyNeeds: z.array(z.string()),
  risks: z.array(projectRiskSchema),
  inScope: z.array(z.string()),
  outOfScope: z.array(z.string()),
});

const projectFeatureSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  category: z.enum(['core', 'additional']),
  description: z.string(),
  userStory: z.string(),
  input: z.string(),
  process: z.string(),
  output: z.string(),
  acceptanceCriteria: z.array(z.string()),
  techSignals: z.array(z.string()),
});

const nonFunctionalRequirementSchema = z.object({
  id: z.string().min(1),
  category: z.string(),
  requirement: z.string(),
});

const projectFeaturesSectionSchema = z.object({
  items: z.array(projectFeatureSchema),
  nonFunctionalRequirements: z.array(nonFunctionalRequirementSchema),
});

const techStackSelectionSchema = z.object({
  category: z.string(),
  chosen: z.string(),
  reason: z.string(),
  pros: z.array(z.string()),
  cons: z.array(z.string()),
  alternatives: z.array(z.string()),
  estimatedCost: z.string(),
});

const projectTechStackSectionSchema = z.object({
  selections: z.array(techStackSelectionSchema),
});

const sitemapItemSchema = z.object({
  path: z.string(),
  title: z.string(),
  purpose: z.string(),
});

const wireframeNoteSchema = z.object({
  page: z.string(),
  layout: z.string(),
  components: z.array(z.string()),
});

const designSystemSpecSchema = z.object({
  style: z.string(),
  typography: z.string(),
  primaryColor: z.string(),
  darkModeSupported: z.boolean(),
});

const projectUiUxSectionSchema = z.object({
  isApplicable: z.boolean(),
  sitemap: z.array(sitemapItemSchema),
  userFlowMermaid: z.string(),
  wireframeNotes: z.array(wireframeNoteSchema),
  referenceStyleNotes: z.string(),
  designSystem: designSystemSpecSchema,
});

const apiEndpointSpecSchema = z.object({
  method: httpMethodSchema,
  path: z.string(),
  description: z.string(),
});

const projectArchitectureSectionSchema = z.object({
  systemArchitectureMermaid: z.string(),
  erdMermaid: z.string(),
  apiEndpoints: z.array(apiEndpointSpecSchema),
  folderStructure: z.string(),
  systemInteractions: z.string(),
});

const projectPrdSectionSchema = z.object({
  compiledMarkdown: z.string(),
  isCustomEdited: z.boolean(),
  version: z.string(),
  lastCompiledAt: z.string(),
});

const roadmapTaskAcceptanceCriterionSchema = z.object({
  id: z.string().min(1),
  text: z.string(),
  checked: z.boolean(),
});

const roadmapTaskSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  description: z.string(),
  relatedFeatureIds: z.array(z.string()),
  dependencies: z.array(z.string()),
  expectedOutput: z.string(),
  acceptanceCriteria: z.array(roadmapTaskAcceptanceCriterionSchema),
  status: taskStatusSchema,
  aiExecutionNotes: z.string(),
});

const roadmapPhaseSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  objective: z.string(),
  prerequisites: z.array(z.string()),
  definitionOfDone: z.array(z.string()),
  tasks: z.array(roadmapTaskSchema),
});

const projectRoadmapSectionSchema = z.object({
  phases: z.array(roadmapPhaseSchema),
});

const qualityTestCaseSchema = z.object({
  id: z.string().min(1),
  scenario: z.string(),
  expected: z.string(),
  passed: z.boolean(),
});

const qualityChecklistItemSchema = z.object({
  id: z.string().min(1),
  item: z.string(),
  checked: z.boolean(),
});

const projectQualitySectionSchema = z.object({
  testCases: z.array(qualityTestCaseSchema),
  securityChecklist: z.array(qualityChecklistItemSchema),
  deploymentRequirements: z.array(qualityChecklistItemSchema),
  bugNotes: z.string(),
});

function normalizeStepStatusesMap(
  rawRecord: Record<string, StepStatus>
): Record<number, StepStatus> {
  const normalizedStatuses: Record<number, StepStatus> = {};

  for (const [stepKey, statusValue] of Object.entries(rawRecord)) {
    const parsedStepNumber = Number(stepKey);
    if (Number.isInteger(parsedStepNumber) && parsedStepNumber >= 1 && parsedStepNumber <= 11) {
      normalizedStatuses[parsedStepNumber] = statusValue;
    }
  }

  return normalizedStatuses;
}

const stepStatusesRecordSchema = z
  .record(z.string(), stepStatusSchema, {
    error: 'Daftar status step (stepStatuses) wajib berupa objek yang valid.',
  })
  .transform(normalizeStepStatusesMap);

export const devPlanProjectSchema: z.ZodType<DevPlanProject> = z.object({
  schemaVersion: z.literal('1.0.0', {
    error: 'Atribut schemaVersion tidak valid atau tidak ditemukan. Versi yang didukung adalah "1.0.0".',
  }),
  id: z.string({ error: 'ID proyek wajib diisi.' }).min(1, 'ID proyek tidak boleh kosong.'),
  createdAt: z.string({ error: 'Tanggal dibuat (createdAt) wajib diisi.' }).min(1),
  updatedAt: z.string({ error: 'Tanggal diperbarui (updatedAt) wajib diisi.' }).min(1),
  currentStep: z
    .number({ error: 'currentStep wajib berupa angka.' })
    .int('currentStep harus berupa bilangan bulat.')
    .min(1, 'currentStep minimal bernilai 1.')
    .max(11, 'currentStep maksimal bernilai 11.'),
  stepStatuses: stepStatusesRecordSchema,
  discovery: projectDiscoverySchema,
  analysis: projectAnalysisSchema,
  features: projectFeaturesSectionSchema,
  techStack: projectTechStackSectionSchema,
  uiux: projectUiUxSectionSchema,
  architecture: projectArchitectureSectionSchema,
  prd: projectPrdSectionSchema,
  roadmap: projectRoadmapSectionSchema,
  quality: projectQualitySectionSchema,
});

export function formatZodValidationErrors(error: z.ZodError): string {
  const firstIssues = error.issues.slice(0, 3).map((issue) => {
    const fieldPath = issue.path.length > 0 ? `${issue.path.join('.')}: ` : '';
    return `${fieldPath}${issue.message}`;
  });

  return firstIssues.join(' | ');
}
