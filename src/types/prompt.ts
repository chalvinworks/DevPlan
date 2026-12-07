export type PromptLevel = 'master' | 'phase' | 'task';

export interface StructuredPrompt {
  level: PromptLevel;
  title: string;
  aiRole: string;
  projectContext: string;
  previousProgress: string;
  currentObjective: string;
  technologyRequirements: string;
  detailedInstructions: string;
  implementationSteps: string[];
  technicalConstraints: string[];
  expectedOutput: string;
  acceptanceCriteria: string[];
  validationChecklist: string[];
}
