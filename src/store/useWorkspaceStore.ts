import { create } from 'zustand';
import { getProjectById, saveProject } from '@/lib/db/projectRepository';
import type { DevPlanProject, StepStatus } from '@/types/project';

export type SaveStatus = 'IDLE' | 'SAVING' | 'SAVED' | 'ERROR';

export type EditableProjectSection =
  | 'discovery'
  | 'analysis'
  | 'features'
  | 'techStack'
  | 'uiux'
  | 'architecture'
  | 'prd'
  | 'roadmap'
  | 'quality';

interface WorkspaceState {
  activeProject: DevPlanProject | null;
  isLoadingProject: boolean;
  loadErrorMessage: string | null;
  saveStatus: SaveStatus;
  saveErrorMessage: string | null;
  lastSavedAt: string | null;
}

interface WorkspaceActions {
  loadProject: (projectId: string) => Promise<boolean>;
  setActiveProject: (project: DevPlanProject) => void;
  updateProjectSection: <K extends EditableProjectSection>(
    section: K,
    value: DevPlanProject[K]
  ) => void;
  setStepStatus: (stepNumber: number, status: StepStatus) => void;
  setCurrentStep: (stepNumber: number) => void;
  flushPendingSave: () => Promise<void>;
  resetActiveProject: () => void;
}

export type WorkspaceStore = WorkspaceState & WorkspaceActions;

const AUTOSAVE_DEBOUNCE_MS = 500;
const MIN_STEP_NUMBER = 1;
const MAX_STEP_NUMBER = 11;

let pendingAutoSaveTimer: ReturnType<typeof setTimeout> | null = null;
let latestSaveRevision = 0;

const INITIAL_WORKSPACE_STATE: WorkspaceState = {
  activeProject: null,
  isLoadingProject: false,
  loadErrorMessage: null,
  saveStatus: 'IDLE',
  saveErrorMessage: null,
  lastSavedAt: null,
};

function cancelPendingAutoSave(): void {
  if (pendingAutoSaveTimer !== null) {
    clearTimeout(pendingAutoSaveTimer);
    pendingAutoSaveTimer = null;
  }
}

function clampStepNumber(stepNumber: number): number {
  return Math.min(MAX_STEP_NUMBER, Math.max(MIN_STEP_NUMBER, Math.trunc(stepNumber)));
}

function createTimestampedProject(
  project: DevPlanProject,
  updates: Partial<DevPlanProject>
): DevPlanProject {
  return {
    ...project,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
}

export const useWorkspaceStore = create<WorkspaceStore>((set, get) => {
  const persistProjectRevision = async (
    projectToPersist: DevPlanProject,
    revision: number
  ): Promise<void> => {
    try {
      const savedProject = await saveProject(projectToPersist);

      // Abaikan hasil simpan lama jika sudah ada mutasi lebih baru selama proses IndexedDB.
      if (revision !== latestSaveRevision) {
        return;
      }

      set({
        saveStatus: 'SAVED',
        saveErrorMessage: null,
        lastSavedAt: savedProject.updatedAt,
      });
    } catch {
      if (revision !== latestSaveRevision) {
        return;
      }

      set({
        saveStatus: 'ERROR',
        saveErrorMessage: 'Gagal menyimpan perubahan proyek ke penyimpanan lokal.',
      });
    }
  };

  const commitProjectMutation = (nextProject: DevPlanProject): void => {
    cancelPendingAutoSave();
    latestSaveRevision += 1;
    const currentRevision = latestSaveRevision;

    set({
      activeProject: nextProject,
      saveStatus: 'SAVING',
      saveErrorMessage: null,
    });

    pendingAutoSaveTimer = setTimeout(() => {
      pendingAutoSaveTimer = null;
      void persistProjectRevision(nextProject, currentRevision);
    }, AUTOSAVE_DEBOUNCE_MS);
  };

  return {
    ...INITIAL_WORKSPACE_STATE,

    loadProject: async (projectId: string): Promise<boolean> => {
      cancelPendingAutoSave();
      latestSaveRevision += 1;

      set({
        isLoadingProject: true,
        loadErrorMessage: null,
        saveStatus: 'IDLE',
        saveErrorMessage: null,
      });

      try {
        const foundProject = await getProjectById(projectId);

        if (!foundProject) {
          set({
            activeProject: null,
            isLoadingProject: false,
            loadErrorMessage: 'Proyek tidak ditemukan di penyimpanan lokal browser Anda.',
          });
          return false;
        }

        set({
          activeProject: foundProject,
          isLoadingProject: false,
          loadErrorMessage: null,
          saveStatus: 'IDLE',
          lastSavedAt: foundProject.updatedAt,
        });
        return true;
      } catch {
        set({
          activeProject: null,
          isLoadingProject: false,
          loadErrorMessage: 'Terjadi kesalahan saat membaca proyek dari IndexedDB.',
        });
        return false;
      }
    },

    setActiveProject: (project: DevPlanProject): void => {
      cancelPendingAutoSave();
      latestSaveRevision += 1;

      set({
        activeProject: project,
        isLoadingProject: false,
        loadErrorMessage: null,
        saveStatus: 'SAVED',
        saveErrorMessage: null,
        lastSavedAt: project.updatedAt,
      });
    },

    updateProjectSection: <K extends EditableProjectSection>(
      section: K,
      value: DevPlanProject[K]
    ): void => {
      const currentProject = get().activeProject;
      if (!currentProject) {
        return;
      }

      const updatedProject = createTimestampedProject(currentProject, {
        [section]: value,
      });
      commitProjectMutation(updatedProject);
    },

    setStepStatus: (stepNumber: number, status: StepStatus): void => {
      const currentProject = get().activeProject;
      if (!currentProject) {
        return;
      }

      const validStep = clampStepNumber(stepNumber);
      const updatedProject = createTimestampedProject(currentProject, {
        stepStatuses: {
          ...currentProject.stepStatuses,
          [validStep]: status,
        },
      });
      commitProjectMutation(updatedProject);
    },

    setCurrentStep: (stepNumber: number): void => {
      const currentProject = get().activeProject;
      if (!currentProject) {
        return;
      }

      const validStep = clampStepNumber(stepNumber);
      if (currentProject.currentStep === validStep) {
        return;
      }

      const updatedProject = createTimestampedProject(currentProject, {
        currentStep: validStep,
      });
      commitProjectMutation(updatedProject);
    },

    flushPendingSave: async (): Promise<void> => {
      const currentProject = get().activeProject;
      if (!currentProject || get().saveStatus !== 'SAVING') {
        return;
      }

      cancelPendingAutoSave();
      latestSaveRevision += 1;
      await persistProjectRevision(currentProject, latestSaveRevision);
    },

    resetActiveProject: (): void => {
      cancelPendingAutoSave();
      latestSaveRevision += 1;
      set(INITIAL_WORKSPACE_STATE);
    },
  };
});
