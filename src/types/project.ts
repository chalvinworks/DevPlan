export type PlatformType = 'web_app' | 'mobile_app' | 'rest_api' | 'custom';
export type ComplexityLevel = 'sederhana' | 'menengah' | 'kompleks';
export type ExperienceLevel = 'pemula' | 'menengah' | 'mahir';
export type StepStatus = 'NOT_STARTED' | 'DRAFT' | 'APPROVED';
export type TaskStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'REVIEW' | 'COMPLETED' | 'BLOCKED';

export type ThemeMode = 'light' | 'dark' | 'system';
export type DefaultAiMode = 'manual' | 'external';

export interface AppSettings {
  theme: ThemeMode;
  defaultAiMode: DefaultAiMode;
}

export interface ProjectRisk {
  id: string;
  risk: string;
  mitigation: string;
}

export interface ProjectFeature {
  id: string;
  name: string;
  category: 'core' | 'additional';
  description: string;
  userStory: string;
  input: string;
  process: string;
  output: string;
  acceptanceCriteria: string[];
  techSignals: string[];
}

export interface TechStackSelection {
  category: string;
  chosen: string;
  reason: string;
  pros: string[];
  cons: string[];
  alternatives: string[];
  estimatedCost: string;
}

export interface RoadmapTaskAcceptanceCriterion {
  id: string;
  text: string;
  checked: boolean;
}

export interface RoadmapTask {
  id: string;
  title: string;
  description: string;
  relatedFeatureIds: string[];
  dependencies: string[];
  expectedOutput: string;
  acceptanceCriteria: RoadmapTaskAcceptanceCriterion[];
  status: TaskStatus;
  aiExecutionNotes: string;
}

export interface RoadmapPhase {
  id: string;
  title: string;
  objective: string;
  prerequisites: string[];
  definitionOfDone: string[];
  tasks: RoadmapTask[];
}

export interface ProjectDiscovery {
  name: string;
  description: string;
  objectives: string[];
  problemStatement: string;
  targetUsers: string[];
  platform: PlatformType;
  complexity: ComplexityLevel;
  experience: ExperienceLevel;
}

export interface ProjectAnalysis {
  ideaEvaluation: string;
  identifiedProblems: string[];
  keyNeeds: string[];
  risks: ProjectRisk[];
  inScope: string[];
  outOfScope: string[];
}

export interface NonFunctionalRequirement {
  id: string;
  category: string;
  requirement: string;
}

export interface ProjectFeaturesSection {
  items: ProjectFeature[];
  nonFunctionalRequirements: NonFunctionalRequirement[];
}

export interface ProjectTechStackSection {
  selections: TechStackSelection[];
}

export interface SitemapItem {
  path: string;
  title: string;
  purpose: string;
}

export interface WireframeNote {
  page: string;
  layout: string;
  components: string[];
}

export interface DesignSystemSpec {
  style: string;
  typography: string;
  primaryColor: string;
  darkModeSupported: boolean;
}

export interface ProjectUiUxSection {
  isApplicable: boolean;
  sitemap: SitemapItem[];
  userFlowMermaid: string;
  wireframeNotes: WireframeNote[];
  referenceStyleNotes: string;
  designSystem: DesignSystemSpec;
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiEndpointSpec {
  method: HttpMethod;
  path: string;
  description: string;
}

export interface ProjectArchitectureSection {
  systemArchitectureMermaid: string;
  erdMermaid: string;
  apiEndpoints: ApiEndpointSpec[];
  folderStructure: string;
  systemInteractions: string;
}

export interface ProjectPrdSection {
  compiledMarkdown: string;
  isCustomEdited: boolean;
  version: string;
  lastCompiledAt: string;
}

export interface ProjectRoadmapSection {
  phases: RoadmapPhase[];
}

export interface QualityTestCase {
  id: string;
  scenario: string;
  expected: string;
  passed: boolean;
}

export interface QualityChecklistItem {
  id: string;
  item: string;
  checked: boolean;
}

export interface ProjectQualitySection {
  testCases: QualityTestCase[];
  securityChecklist: QualityChecklistItem[];
  deploymentRequirements: QualityChecklistItem[];
  bugNotes: string;
}

export interface DevPlanProject {
  schemaVersion: '1.0.0';
  id: string;
  createdAt: string;
  updatedAt: string;
  currentStep: number;
  stepStatuses: Record<number, StepStatus>;
  discovery: ProjectDiscovery;
  analysis: ProjectAnalysis;
  features: ProjectFeaturesSection;
  techStack: ProjectTechStackSection;
  uiux: ProjectUiUxSection;
  architecture: ProjectArchitectureSection;
  prd: ProjectPrdSection;
  roadmap: ProjectRoadmapSection;
  quality: ProjectQualitySection;
}
