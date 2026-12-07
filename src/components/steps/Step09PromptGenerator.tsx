import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, FileCode2, Layers, ListChecks, RefreshCw } from 'lucide-react';
import { CodePromptViewer } from '@/components/shared/CodePromptViewer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  buildMasterPrompt,
  buildPhasePrompt,
  buildTaskPrompt,
  formatPromptToMarkdown,
  validatePromptCompleteness,
} from '@/engines/promptEngine';
import { generateDevelopmentRoadmap } from '@/engines/roadmapGenerator';
import { cn } from '@/lib/utils';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import type { PromptLevel } from '@/types/prompt';

const PROMPT_LEVEL_TABS: readonly {
  id: PromptLevel;
  label: string;
  description: string;
  icon: typeof FileCode2;
}[] = [
  {
    id: 'master',
    label: 'Master Prompt',
    description: 'Penyelarasan konteks proyek utuh sebelum menulis kode pertama.',
    icon: FileCode2,
  },
  {
    id: 'phase',
    label: 'Phase Prompt',
    description: 'Fokus 1 fase lengkap dengan Selective Context Injection.',
    icon: Layers,
  },
  {
    id: 'task',
    label: 'Task Prompt',
    description: 'Instruksi tajam untuk 1 task beserta output prasyarat COMPLETED.',
    icon: ListChecks,
  },
];

export function Step09PromptGenerator() {
  const activeProject = useWorkspaceStore((state) => state.activeProject);
  const updateProjectSection = useWorkspaceStore((state) => state.updateProjectSection);
  const setStepStatus = useWorkspaceStore((state) => state.setStepStatus);
  const setCurrentStep = useWorkspaceStore((state) => state.setCurrentStep);

  const [selectedLevel, setSelectedLevel] = useState<PromptLevel>('master');
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>(
    () => activeProject?.roadmap.phases[0]?.id ?? ''
  );
  const [selectedTaskId, setSelectedTaskId] = useState<string>(
    () => activeProject?.roadmap.phases[0]?.tasks[0]?.id ?? ''
  );

  const phases = activeProject?.roadmap.phases ?? [];

  const activePhase = useMemo(
    () => phases.find((phase) => phase.id === selectedPhaseId) ?? phases[0] ?? null,
    [phases, selectedPhaseId]
  );

  const activeTask = useMemo(() => {
    if (!activePhase) {
      return null;
    }
    return activePhase.tasks.find((task) => task.id === selectedTaskId) ?? activePhase.tasks[0] ?? null;
  }, [activePhase, selectedTaskId]);

  const activeStructuredPrompt = useMemo(() => {
    if (!activeProject) {
      return null;
    }

    if (selectedLevel === 'phase' && activePhase) {
      return buildPhasePrompt(activeProject, activePhase);
    }

    if (selectedLevel === 'task' && activePhase && activeTask) {
      return buildTaskPrompt(activeProject, activePhase, activeTask);
    }

    return buildMasterPrompt(activeProject);
  }, [activeProject, selectedLevel, activePhase, activeTask]);

  if (!activeProject || !activeStructuredPrompt) {
    return null;
  }

  const isApproved = activeProject.stepStatuses[9] === 'APPROVED';
  const completeness = validatePromptCompleteness(activeStructuredPrompt);
  const formattedMarkdown = formatPromptToMarkdown(activeStructuredPrompt);

  const handlePhaseSelectionChange = (nextPhaseId: string) => {
    setSelectedPhaseId(nextPhaseId);
    const nextPhase = phases.find((phase) => phase.id === nextPhaseId);
    setSelectedTaskId(nextPhase?.tasks[0]?.id ?? '');
  };

  const handleQuickGenerateRoadmap = () => {
    const generatedPhases = generateDevelopmentRoadmap(activeProject);
    updateProjectSection('roadmap', { phases: generatedPhases });
    setSelectedPhaseId(generatedPhases[0]?.id ?? '');
    setSelectedTaskId(generatedPhases[0]?.tasks[0]?.id ?? '');
  };

  const handleApproveStep = () => {
    setStepStatus(9, 'APPROVED');
  };

  const activeTabMeta =
    PROMPT_LEVEL_TABS.find((tab) => tab.id === selectedLevel) ?? PROMPT_LEVEL_TABS[0];

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">Stage 03 • Step 09</Badge>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <span
                className={
                  isApproved
                    ? 'h-2 w-2 rounded-full bg-status-done'
                    : 'h-2 w-2 rounded-full bg-status-draft'
                }
                aria-hidden="true"
              />
              <span>{isApproved ? 'Disetujui' : 'Draf'}</span>
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
            3-Level Prompt Generator (Siap Antigravity)
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Setiap prompt otomatis memuat 11/11 komponen operasional, 3 Pilar Clean Code, dan
            Selective Context Injection sesuai level eksekusi.
          </p>
        </div>
      </header>

      <div
        role="tablist"
        aria-label="Level Prompt"
        className="grid grid-cols-3 gap-1 rounded-full border border-border bg-muted p-1"
      >
        {PROMPT_LEVEL_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = selectedLevel === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedLevel(tab.id)}
              className="relative flex items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-xs font-medium cursor-pointer"
            >
              {isActive ? (
                <motion.span
                  layoutId="step09-prompt-level-tab"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-primary"
                  aria-hidden="true"
                />
              ) : null}
              <span
                className={cn(
                  'relative z-10 flex items-center gap-1.5 transition-colors',
                  isActive ? 'text-primary-foreground' : 'text-foreground'
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      {selectedLevel !== 'master' && phases.length === 0 ? (
        <Card className="p-6 text-center">
          <p className="text-sm font-semibold text-foreground">
            Roadmap Step 08 belum memiliki Fase/Task
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Generate Roadmap otomatis terlebih dahulu untuk mencetak Phase Prompt dan Task Prompt.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button type="button" size="sm" onClick={handleQuickGenerateRoadmap}>
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Generate Roadmap Otomatis</span>
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setCurrentStep(8)}>
              Buka Step 08
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {selectedLevel !== 'master' && phases.length > 0 ? (
            <Card className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="step09-phase-select"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Pilih Fase ({phases.length} tersedia)
                </label>
                <select
                  id="step09-phase-select"
                  value={activePhase?.id ?? ''}
                  onChange={(event) => handlePhaseSelectionChange(event.target.value)}
                  className="h-10 rounded-xl border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {phases.map((phase) => (
                    <option key={phase.id} value={phase.id}>
                      {phase.id} — {phase.title}
                    </option>
                  ))}
                </select>
              </div>

              {selectedLevel === 'task' && activePhase ? (
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="step09-task-select"
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Pilih Task ({activePhase.tasks.length} tersedia)
                  </label>
                  <select
                    id="step09-task-select"
                    value={activeTask?.id ?? ''}
                    onChange={(event) => setSelectedTaskId(event.target.value)}
                    className="h-10 rounded-xl border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {activePhase.tasks.map((task) => (
                      <option key={task.id} value={task.id}>
                        {task.id} — {task.title} ({task.status})
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
            </Card>
          ) : null}

          <CodePromptViewer
            title={activeStructuredPrompt.title}
            content={formattedMarkdown}
            completeness={completeness}
            subtitle={activeTabMeta.description}
          />
        </>
      )}

      <footer className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button type="button" variant="outline" onClick={() => setCurrentStep(8)}>
          Kembali ke Step 08
        </Button>

        <div className="flex flex-wrap items-center gap-2.5">
          <motion.div whileTap={{ scale: 0.98 }}>
            <Button
              type="button"
              variant={isApproved ? 'secondary' : 'default'}
              onClick={handleApproveStep}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isApproved ? 'Step 09 Disetujui' : 'Setujui Step 09'}</span>
            </Button>
          </motion.div>

          <Button type="button" variant="outline" onClick={() => setCurrentStep(10)}>
            <span>Lanjut ke Step 10</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
