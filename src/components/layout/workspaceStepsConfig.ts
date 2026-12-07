import type { StepStatus } from '@/types/project';

export interface WorkspaceStepMeta {
  stepNumber: number;
  code: string;
  title: string;
  shortTitle: string;
  stageId: number;
}

export interface WorkspaceMacroStage {
  id: number;
  label: string;
  title: string;
  steps: readonly WorkspaceStepMeta[];
}

export const WORKSPACE_MACRO_STAGES: readonly WorkspaceMacroStage[] = [
  {
    id: 1,
    label: 'Stage 1',
    title: 'Discover',
    steps: [
      { stepNumber: 1, code: '01', title: 'Ide & Discovery', shortTitle: 'Discovery', stageId: 1 },
      { stepNumber: 2, code: '02', title: 'Analisis & Risiko', shortTitle: 'Analisis', stageId: 1 },
    ],
  },
  {
    id: 2,
    label: 'Stage 2',
    title: 'Design',
    steps: [
      { stepNumber: 3, code: '03', title: 'Perencanaan Fitur', shortTitle: 'Fitur', stageId: 2 },
      { stepNumber: 4, code: '04', title: 'Tech & DB Advisor', shortTitle: 'Tech & DB', stageId: 2 },
      { stepNumber: 5, code: '05', title: 'UI/UX Planner', shortTitle: 'UI/UX', stageId: 2 },
      { stepNumber: 6, code: '06', title: 'Arsitektur Sistem', shortTitle: 'Arsitektur', stageId: 2 },
    ],
  },
  {
    id: 3,
    label: 'Stage 3',
    title: 'Blueprint',
    steps: [
      { stepNumber: 7, code: '07', title: 'PRD Builder', shortTitle: 'PRD', stageId: 3 },
      { stepNumber: 8, code: '08', title: 'Development Roadmap', shortTitle: 'Roadmap', stageId: 3 },
      { stepNumber: 9, code: '09', title: 'Prompt Generator', shortTitle: 'Prompt', stageId: 3 },
    ],
  },
  {
    id: 4,
    label: 'Stage 4',
    title: 'Execute',
    steps: [
      { stepNumber: 10, code: '10', title: 'Pelacakan Progres', shortTitle: 'Tracker', stageId: 4 },
      { stepNumber: 11, code: '11', title: 'Testing & Deployment', shortTitle: 'Kualitas', stageId: 4 },
    ],
  },
];

const ALL_STEPS_FLAT: readonly WorkspaceStepMeta[] = WORKSPACE_MACRO_STAGES.flatMap(
  (stage) => stage.steps
);

export function getWorkspaceStepMeta(stepNumber: number): WorkspaceStepMeta {
  return ALL_STEPS_FLAT.find((step) => step.stepNumber === stepNumber) ?? ALL_STEPS_FLAT[0];
}

export function getStepStatusDotClassName(status: StepStatus | undefined): string {
  if (status === 'APPROVED') {
    return 'bg-status-done';
  }

  if (status === 'DRAFT') {
    return 'bg-status-draft';
  }

  return 'bg-muted-foreground/35';
}

export function getStepStatusLabel(status: StepStatus | undefined): string {
  if (status === 'APPROVED') {
    return 'Disetujui';
  }

  if (status === 'DRAFT') {
    return 'Draf';
  }

  return 'Belum mulai';
}
