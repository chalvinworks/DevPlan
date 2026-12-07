import { devPlanDb } from '@/lib/db/dexie';
import {
  appSettingsSchema,
  devPlanProjectSchema,
  formatZodValidationErrors,
} from '@/lib/validators/projectSchema';
import type { AppSettings, DevPlanProject } from '@/types/project';

const APP_SETTINGS_KEY = 'app_settings' as const;

export const DEFAULT_APP_SETTINGS: AppSettings = {
  theme: 'system',
  defaultAiMode: 'manual',
};

export type ImportedJsonValidationResult =
  | { success: true; project: DevPlanProject }
  | { success: false; errorMessage: string };

export type ImportConflictStrategy = 'overwrite' | 'copy';

export interface ProjectsBackupBundle {
  schemaVersion: '1.0.0';
  exportedAt: string;
  totalProjects: number;
  projects: DevPlanProject[];
}

function generateUniqueProjectId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `devplan-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function getAllProjects(): Promise<DevPlanProject[]> {
  return devPlanDb.projects.orderBy('updatedAt').reverse().toArray();
}

export async function getProjectById(projectId: string): Promise<DevPlanProject | undefined> {
  return devPlanDb.projects.get(projectId);
}

export async function saveProject(project: DevPlanProject): Promise<DevPlanProject> {
  const projectToSave: DevPlanProject = {
    ...project,
    updatedAt: new Date().toISOString(),
  };

  await devPlanDb.projects.put(projectToSave);
  return projectToSave;
}

export async function importProject(
  project: DevPlanProject,
  strategy: ImportConflictStrategy
): Promise<DevPlanProject> {
  if (strategy === 'overwrite') {
    const exactProject = structuredClone(project);
    await devPlanDb.projects.put(exactProject);
    return exactProject;
  }

  const timestamp = new Date().toISOString();
  const copiedProject: DevPlanProject = {
    ...structuredClone(project),
    id: generateUniqueProjectId(),
    createdAt: timestamp,
    updatedAt: timestamp,
    discovery: {
      ...structuredClone(project.discovery),
      name: `${project.discovery.name} (Impor)`,
    },
  };

  await devPlanDb.projects.put(copiedProject);
  return copiedProject;
}

export async function duplicateProject(projectId: string): Promise<DevPlanProject> {
  const sourceProject = await getProjectById(projectId);

  if (!sourceProject) {
    throw new Error('Proyek sumber tidak ditemukan sehingga tidak dapat diduplikasi.');
  }

  const timestamp = new Date().toISOString();
  const clonedProject: DevPlanProject = {
    ...structuredClone(sourceProject),
    id: generateUniqueProjectId(),
    createdAt: timestamp,
    updatedAt: timestamp,
    discovery: {
      ...structuredClone(sourceProject.discovery),
      name: `${sourceProject.discovery.name} (Salinan)`,
    },
  };

  await devPlanDb.projects.put(clonedProject);
  return clonedProject;
}

export async function deleteProject(projectId: string): Promise<void> {
  await devPlanDb.projects.delete(projectId);
}

export function exportProjectToJson(project: DevPlanProject): string {
  return JSON.stringify(project, null, 2);
}

export async function exportAllProjectsToJson(): Promise<string> {
  const allProjects = await getAllProjects();
  const backupBundle: ProjectsBackupBundle = {
    schemaVersion: '1.0.0',
    exportedAt: new Date().toISOString(),
    totalProjects: allProjects.length,
    projects: allProjects,
  };

  return JSON.stringify(backupBundle, null, 2);
}

export function parseAndValidateImportedJson(rawJsonText: string): ImportedJsonValidationResult {
  const trimmedText = rawJsonText.trim();

  if (!trimmedText) {
    return {
      success: false,
      errorMessage: 'Isi berkas JSON kosong. Pilih berkas .devplan.json yang valid.',
    };
  }

  let parsedPayload: unknown;

  try {
    parsedPayload = JSON.parse(trimmedText);
  } catch {
    return {
      success: false,
      errorMessage: 'Format JSON rusak atau tidak dapat dibaca. Pastikan berkas tidak terpotong.',
    };
  }

  const validationResult = devPlanProjectSchema.safeParse(parsedPayload);

  if (!validationResult.success) {
    return {
      success: false,
      errorMessage: `Struktur proyek .devplan.json tidak valid: ${formatZodValidationErrors(validationResult.error)}`,
    };
  }

  return {
    success: true,
    project: validationResult.data,
  };
}

export async function getAppSettings(): Promise<AppSettings> {
  const storedRecord = await devPlanDb.settings.get(APP_SETTINGS_KEY);

  if (!storedRecord) {
    return DEFAULT_APP_SETTINGS;
  }

  const validationResult = appSettingsSchema.safeParse(storedRecord.value);
  return validationResult.success ? validationResult.data : DEFAULT_APP_SETTINGS;
}

export async function saveAppSettings(settings: AppSettings): Promise<AppSettings> {
  const validationResult = appSettingsSchema.safeParse(settings);

  if (!validationResult.success) {
    throw new Error(
      `Pengaturan aplikasi tidak valid: ${formatZodValidationErrors(validationResult.error)}`
    );
  }

  await devPlanDb.settings.put({
    key: APP_SETTINGS_KEY,
    value: validationResult.data,
  });

  return validationResult.data;
}

export async function deleteAllLocalData(): Promise<void> {
  await devPlanDb.transaction('rw', devPlanDb.projects, devPlanDb.settings, async () => {
    await devPlanDb.projects.clear();
    await devPlanDb.settings.clear();
  });
}
