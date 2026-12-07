import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { RoadmapTaskEditorCard } from '@/components/steps/RoadmapTaskEditorCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  detectCircularDependencies,
  flattenAllRoadmapTasks,
  generateDevelopmentRoadmap,
  generateNextPhaseId,
  generateNextTaskId,
  validateRoadmapForApproval,
} from '@/engines/roadmapGenerator';
import { cn } from '@/lib/utils';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import type { RoadmapPhase, RoadmapTask } from '@/types/project';

export function Step08Roadmap() {
  const activeProject = useWorkspaceStore((state) => state.activeProject);
  const updateProjectSection = useWorkspaceStore((state) => state.updateProjectSection);
  const setStepStatus = useWorkspaceStore((state) => state.setStepStatus);
  const setCurrentStep = useWorkspaceStore((state) => state.setCurrentStep);

  const [expandedPhaseId, setExpandedPhaseId] = useState<string | null>(
    () => activeProject?.roadmap.phases[0]?.id ?? 'PHASE_01'
  );
  const [dependencyError, setDependencyError] = useState<string | null>(null);
  const [approvalError, setApprovalError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeProject || activeProject.roadmap.phases.length > 0) {
      return;
    }

    const generatedPhases = generateDevelopmentRoadmap(activeProject);
    updateProjectSection('roadmap', { phases: generatedPhases });
    setExpandedPhaseId(generatedPhases[0]?.id ?? null);
  }, [activeProject, updateProjectSection]);

  const phases = activeProject?.roadmap.phases ?? [];
  const allTasks = useMemo(() => flattenAllRoadmapTasks(phases), [phases]);
  const liveCycleCheck = useMemo(() => detectCircularDependencies(phases), [phases]);

  if (!activeProject) {
    return null;
  }

  const isApproved = activeProject.stepStatuses[8] === 'APPROVED';

  const commitPhasesChange = (nextPhases: RoadmapPhase[]) => {
    setApprovalError(null);
    updateProjectSection('roadmap', { phases: nextPhases });
  };

  const handleGenerateAutomaticRoadmap = () => {
    const freshPhases = generateDevelopmentRoadmap(activeProject);
    setDependencyError(null);
    setApprovalError(null);
    updateProjectSection('roadmap', { phases: freshPhases });
    setExpandedPhaseId(freshPhases[0]?.id ?? null);
  };

  const handleAddPhase = () => {
    const nextPhaseId = generateNextPhaseId(phases);
    const newPhase: RoadmapPhase = {
      id: nextPhaseId,
      title: 'Fase Pengembangan Baru',
      objective: '',
      prerequisites: [],
      definitionOfDone: [],
      tasks: [],
    };
    commitPhasesChange([...phases, newPhase]);
    setExpandedPhaseId(nextPhaseId);
  };

  const handleUpdatePhase = (phaseId: string, updates: Partial<RoadmapPhase>) => {
    const nextPhases = phases.map((phase) =>
      phase.id === phaseId ? { ...phase, ...updates } : phase
    );
    commitPhasesChange(nextPhases);
  };

  const handleDeletePhase = (phaseId: string) => {
    const removedTaskIds = new Set(
      (phases.find((phase) => phase.id === phaseId)?.tasks ?? []).map((task) => task.id)
    );

    const nextPhases = phases
      .filter((phase) => phase.id !== phaseId)
      .map((phase) => ({
        ...phase,
        tasks: phase.tasks.map((task) => ({
          ...task,
          dependencies: task.dependencies.filter((depId) => !removedTaskIds.has(depId)),
        })),
      }));

    setDependencyError(null);
    commitPhasesChange(nextPhases);
  };

  const handleAddTaskToPhase = (phaseId: string) => {
    const nextTaskId = generateNextTaskId(phases);
    const newTask: RoadmapTask = {
      id: nextTaskId,
      title: '',
      description: '',
      relatedFeatureIds: [],
      dependencies: [],
      expectedOutput: '',
      acceptanceCriteria: [
        { id: 'AC-01', text: 'Build dan typecheck lulus 0 error', checked: false },
      ],
      status: 'NOT_STARTED',
      aiExecutionNotes: '',
    };

    const nextPhases = phases.map((phase) =>
      phase.id === phaseId ? { ...phase, tasks: [...phase.tasks, newTask] } : phase
    );
    commitPhasesChange(nextPhases);
  };

  const handleUpdateTaskInPhase = (phaseId: string, updatedTask: RoadmapTask) => {
    const nextPhases = phases.map((phase) =>
      phase.id === phaseId
        ? {
            ...phase,
            tasks: phase.tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
          }
        : phase
    );
    commitPhasesChange(nextPhases);
  };

  const handleToggleTaskDependency = (
    phaseId: string,
    taskId: string,
    dependencyId: string
  ) => {
    const candidatePhases = phases.map((phase) => {
      if (phase.id !== phaseId) {
        return phase;
      }

      return {
        ...phase,
        tasks: phase.tasks.map((task) => {
          if (task.id !== taskId) {
            return task;
          }

          const exists = task.dependencies.includes(dependencyId);
          const nextDependencies = exists
            ? task.dependencies.filter((id) => id !== dependencyId)
            : [...task.dependencies, dependencyId];

          return { ...task, dependencies: nextDependencies };
        }),
      };
    });

    const cycleCheck = detectCircularDependencies(candidatePhases);
    if (cycleCheck.hasCycle) {
      setDependencyError(cycleCheck.errorMessage);
      return;
    }

    setDependencyError(null);
    commitPhasesChange(candidatePhases);
  };

  const handleDeleteTask = (phaseId: string, taskId: string) => {
    const nextPhases = phases.map((phase) => ({
      ...phase,
      tasks: phase.tasks
        .filter((task) => !(phase.id === phaseId && task.id === taskId))
        .map((task) => ({
          ...task,
          dependencies: task.dependencies.filter((depId) => depId !== taskId),
        })),
    }));

    setDependencyError(null);
    commitPhasesChange(nextPhases);
  };

  const handleApproveStep = () => {
    const validationError = validateRoadmapForApproval(phases);
    if (validationError) {
      setApprovalError(validationError);
      return;
    }

    setApprovalError(null);
    setStepStatus(8, 'APPROVED');
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">Stage 03 • Step 08</Badge>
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
            <Badge variant="outline">
              {phases.length} Fase • {allTasks.length} Task
            </Badge>
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
            Development Roadmap &amp; Task Breakdown
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pecah seluruh fitur Core Step 03 menjadi fase dan task terurut bebas circular
            dependency sebagai sumber prompt Antigravity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={handleGenerateAutomaticRoadmap}>
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Generate Roadmap Otomatis</span>
          </Button>
          <Button type="button" size="sm" onClick={handleAddPhase}>
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah Fase</span>
          </Button>
        </div>
      </header>

      {dependencyError || liveCycleCheck.errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-destructive/40 bg-card px-4 py-3.5 text-sm text-foreground"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-status-error" />
          <div className="flex-1">
            <p className="font-semibold">Dependensi Melingkar Ditolak</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {dependencyError ?? liveCycleCheck.errorMessage}
            </p>
          </div>
          {dependencyError ? (
            <button
              type="button"
              onClick={() => setDependencyError(null)}
              className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Tutup
            </button>
          ) : null}
        </div>
      ) : null}

      <section aria-label="Daftar fase roadmap" className="flex flex-col gap-4">
        {phases.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-sm text-muted-foreground">
              Belum ada fase pada Roadmap. Klik &ldquo;Generate Roadmap Otomatis&rdquo; untuk
              memetakan fitur Step 03.
            </p>
          </Card>
        ) : (
          phases.map((phase) => {
            const isExpanded = expandedPhaseId === phase.id;

            return (
              <Card key={phase.id} className="overflow-hidden">
                <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedPhaseId((current) => (current === phase.id ? null : phase.id))
                    }
                    aria-expanded={isExpanded}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
                  >
                    <span className="shrink-0 rounded-xl bg-accent px-3 py-1 font-mono text-xs font-semibold text-accent-foreground">
                      {phase.id}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-bold text-foreground sm:text-base">
                        {phase.title || 'Fase Tanpa Judul'}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {phase.tasks.length} task • {phase.objective || 'Belum ada tujuan fase'}
                      </p>
                    </div>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200',
                        isExpanded && 'rotate-180'
                      )}
                    />
                  </button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDeletePhase(phase.id)}
                    aria-label={`Hapus ${phase.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <AnimatePresence initial={false}>
                  {isExpanded ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden border-t border-border bg-muted/30"
                    >
                      <div className="flex flex-col gap-5 p-4 sm:p-5">
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          <div className="flex flex-col gap-1">
                            <label className="text-xs font-medium text-muted-foreground">
                              Judul Fase
                            </label>
                            <Input
                              value={phase.title}
                              onChange={(event) =>
                                handleUpdatePhase(phase.id, { title: event.target.value })
                              }
                            />
                          </div>
                          <div className="flex flex-col gap-1">
                            <label className="text-xs font-medium text-muted-foreground">
                              Tujuan Fase (Objective)
                            </label>
                            <Textarea
                              rows={2}
                              value={phase.objective}
                              onChange={(event) =>
                                handleUpdatePhase(phase.id, { objective: event.target.value })
                              }
                              className="min-h-10 text-xs"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                              Daftar Task ({phase.tasks.length})
                            </span>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleAddTaskToPhase(phase.id)}
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Tambah Task</span>
                            </Button>
                          </div>

                          {phase.tasks.length === 0 ? (
                            <p className="rounded-xl border border-dashed border-border bg-card px-4 py-5 text-center text-xs text-muted-foreground">
                              Belum ada task pada fase ini.
                            </p>
                          ) : (
                            phase.tasks.map((task) => {
                              const otherTasks = allTasks
                                .filter((candidate) => candidate.id !== task.id)
                                .map((candidate) => ({
                                  id: candidate.id,
                                  title: candidate.title,
                                }));

                              return (
                                <RoadmapTaskEditorCard
                                  key={task.id}
                                  task={task}
                                  availableDependencyTasks={otherTasks}
                                  availableFeatures={activeProject.features.items}
                                  onChange={(updatedTask) =>
                                    handleUpdateTaskInPhase(phase.id, updatedTask)
                                  }
                                  onToggleDependency={(dependencyId) =>
                                    handleToggleTaskDependency(phase.id, task.id, dependencyId)
                                  }
                                  onDelete={() => handleDeleteTask(phase.id, task.id)}
                                />
                              );
                            })
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </Card>
            );
          })
        )}
      </section>

      {approvalError ? (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground"
        >
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-status-error" aria-hidden="true" />
          <span>{approvalError}</span>
        </div>
      ) : null}

      <footer className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button type="button" variant="outline" onClick={() => setCurrentStep(7)}>
          Kembali ke Step 07
        </Button>

        <div className="flex flex-wrap items-center gap-2.5">
          <motion.div whileTap={{ scale: 0.98 }}>
            <Button
              type="button"
              variant={isApproved ? 'secondary' : 'default'}
              onClick={handleApproveStep}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isApproved ? 'Step 08 Disetujui' : 'Setujui Step 08'}</span>
            </Button>
          </motion.div>

          <Button type="button" variant="outline" onClick={() => setCurrentStep(9)}>
            <span>Lanjut ke Step 09</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
