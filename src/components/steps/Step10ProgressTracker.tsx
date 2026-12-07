import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  RefreshCw,
  ShieldAlert,
  Square,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { generateDevelopmentRoadmap } from '@/engines/roadmapGenerator';
import { cn } from '@/lib/utils';
import {
  calculateRoadmapTaskMetrics,
  countUncheckedAcceptanceCriteria,
  isAllAcceptanceCriteriaChecked,
} from '@/lib/utils/qualityGate';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import type { RoadmapPhase, RoadmapTask, TaskStatus } from '@/types/project';

const TASK_STATUS_OPTIONS: readonly { value: TaskStatus; label: string }[] = [
  { value: 'NOT_STARTED', label: 'Belum Mulai' },
  { value: 'IN_PROGRESS', label: 'Sedang Dikerjakan' },
  { value: 'REVIEW', label: 'Dalam Review' },
  { value: 'COMPLETED', label: 'Selesai (COMPLETED)' },
  { value: 'BLOCKED', label: 'Terhambat (BLOCKED)' },
];

function getTaskStatusDotClassName(status: TaskStatus): string {
  switch (status) {
    case 'COMPLETED':
      return 'bg-status-done';
    case 'IN_PROGRESS':
    case 'REVIEW':
      return 'bg-status-draft';
    case 'BLOCKED':
      return 'bg-status-error';
    default:
      return 'bg-muted-foreground/40';
  }
}

export function Step10ProgressTracker() {
  const activeProject = useWorkspaceStore((state) => state.activeProject);
  const updateProjectSection = useWorkspaceStore((state) => state.updateProjectSection);
  const setStepStatus = useWorkspaceStore((state) => state.setStepStatus);
  const setCurrentStep = useWorkspaceStore((state) => state.setCurrentStep);

  const [qualityGateAlerts, setQualityGateAlerts] = useState<Record<string, string>>({});

  const phases = activeProject?.roadmap.phases ?? [];
  const metrics = useMemo(() => calculateRoadmapTaskMetrics(phases), [phases]);

  if (!activeProject) {
    return null;
  }

  const isApproved = activeProject.stepStatuses[10] === 'APPROVED';

  const commitPhases = (nextPhases: RoadmapPhase[]) => {
    updateProjectSection('roadmap', { phases: nextPhases });
  };

  const setTaskGateAlert = (taskId: string, message: string | null) => {
    setQualityGateAlerts((previous) => {
      if (!message) {
        const nextMap = { ...previous };
        delete nextMap[taskId];
        return nextMap;
      }

      return { ...previous, [taskId]: message };
    });
  };

  const handleStatusChange = (phaseId: string, task: RoadmapTask, nextStatus: TaskStatus) => {
    if (nextStatus === 'COMPLETED' && !isAllAcceptanceCriteriaChecked(task)) {
      const remainingCount = countUncheckedAcceptanceCriteria(task);
      const reasonMessage =
        task.acceptanceCriteria.length === 0
          ? `Quality Gate: ${task.id} belum memiliki Acceptance Criteria di Step 08 sehingga belum dapat ditandai COMPLETED.`
          : `Quality Gate: ${task.id} tidak dapat diubah ke COMPLETED karena masih ada ${remainingCount} Acceptance Criteria yang belum dicentang.`;

      setTaskGateAlert(task.id, reasonMessage);
      return;
    }

    setTaskGateAlert(task.id, null);

    const nextPhases = phases.map((phase) =>
      phase.id === phaseId
        ? {
            ...phase,
            tasks: phase.tasks.map((item) =>
              item.id === task.id ? { ...item, status: nextStatus } : item
            ),
          }
        : phase
    );

    commitPhases(nextPhases);
  };

  const handleToggleAcceptanceCriterion = (
    phaseId: string,
    task: RoadmapTask,
    criterionId: string
  ) => {
    const updatedCriteria = task.acceptanceCriteria.map((criterion) =>
      criterion.id === criterionId ? { ...criterion, checked: !criterion.checked } : criterion
    );

    const updatedTaskCandidate: RoadmapTask = {
      ...task,
      acceptanceCriteria: updatedCriteria,
    };

    const allCheckedAfterToggle = isAllAcceptanceCriteriaChecked(updatedTaskCandidate);
    const downgradedFromCompleted = task.status === 'COMPLETED' && !allCheckedAfterToggle;

    const finalTask: RoadmapTask = {
      ...updatedTaskCandidate,
      status: downgradedFromCompleted ? 'REVIEW' : task.status,
    };

    if (downgradedFromCompleted) {
      setTaskGateAlert(
        task.id,
        `Quality Gate: Status ${task.id} dikembalikan otomatis ke "Dalam Review" karena ada Acceptance Criteria yang batal dicentang.`
      );
    } else if (allCheckedAfterToggle) {
      setTaskGateAlert(task.id, null);
    }

    const nextPhases = phases.map((phase) =>
      phase.id === phaseId
        ? {
            ...phase,
            tasks: phase.tasks.map((item) => (item.id === task.id ? finalTask : item)),
          }
        : phase
    );

    commitPhases(nextPhases);
  };

  const handleUpdateAiNotes = (phaseId: string, taskId: string, notes: string) => {
    const nextPhases = phases.map((phase) =>
      phase.id === phaseId
        ? {
            ...phase,
            tasks: phase.tasks.map((item) =>
              item.id === taskId ? { ...item, aiExecutionNotes: notes } : item
            ),
          }
        : phase
    );
    commitPhases(nextPhases);
  };

  const handleQuickGenerateRoadmap = () => {
    const generatedPhases = generateDevelopmentRoadmap(activeProject);
    commitPhases(generatedPhases);
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">Stage 04 • Step 10</Badge>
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
            Pelacakan Progres &amp; Quality Gate
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Centang seluruh Acceptance Criteria sebelum menandai task sebagai{' '}
            <code className="rounded bg-muted px-1 py-0.5 text-xs text-foreground">COMPLETED</code>.
            Task yang selesai otomatis masuk ke <em>Previous Progress</em> di Step 09.
          </p>
        </div>

        <Button type="button" variant="outline" size="sm" onClick={() => setCurrentStep(9)}>
          Lihat Previous Progress (Step 09)
        </Button>
      </header>

      <Card className="border-transparent bg-accent p-5 text-accent-foreground sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent-foreground/75">
              Progres Eksekusi Task Real-Time
            </p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-accent-foreground">
              {metrics.completionPercentage}%
            </p>
            <p className="mt-0.5 text-xs text-accent-foreground/80">
              {metrics.completedTasks} dari {metrics.totalTasks} task selesai •{' '}
              {metrics.inProgressTasks + metrics.reviewTasks} aktif • {metrics.blockedTasks}{' '}
              terhambat
            </p>
          </div>

          <span className="rounded-full bg-black/8 px-3 py-1 font-mono text-xs font-semibold text-accent-foreground dark:bg-white/15">
            {metrics.completedTasks}/{metrics.totalTasks} COMPLETED
          </span>
        </div>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
          <motion.div
            initial={false}
            animate={{ width: `${metrics.completionPercentage}%` }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="h-full rounded-full bg-[#14141B] dark:bg-white"
          />
        </div>
      </Card>

      {phases.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm font-semibold text-foreground">
            Belum ada task untuk dilacak
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Generate Roadmap di Step 08 terlebih dahulu agar daftar task muncul di sini.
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
        <div className="flex flex-col gap-5">
          {phases.map((phase) => {
            const phaseCompletedCount = phase.tasks.filter(
              (task) => task.status === 'COMPLETED'
            ).length;

            return (
              <section key={phase.id} className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="font-mono">
                      {phase.id}
                    </Badge>
                    <h3 className="text-sm font-bold text-foreground sm:text-base">
                      {phase.title}
                    </h3>
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">
                    {phaseCompletedCount}/{phase.tasks.length} selesai
                  </span>
                </div>

                {phase.tasks.map((task) => {
                  const allAcChecked = isAllAcceptanceCriteriaChecked(task);
                  const gateWarning = qualityGateAlerts[task.id];

                  return (
                    <Card key={task.id} className="flex flex-col gap-4 p-5">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={cn(
                                'h-2.5 w-2.5 shrink-0 rounded-full',
                                getTaskStatusDotClassName(task.status)
                              )}
                              aria-hidden="true"
                            />
                            <span className="font-mono text-xs font-semibold text-foreground">
                              {task.id}
                            </span>
                            <h4 className="text-sm font-semibold text-foreground sm:text-base">
                              {task.title}
                            </h4>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            Expected Output: {task.expectedOutput || '-'}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-col items-stretch gap-1 sm:items-end">
                          <select
                            value={task.status}
                            onChange={(event) =>
                              handleStatusChange(phase.id, task, event.target.value as TaskStatus)
                            }
                            aria-label={`Status ${task.id}`}
                            className="h-9 rounded-full border border-input bg-card px-3.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {TASK_STATUS_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                          <span className="text-[11px] text-muted-foreground">
                            {allAcChecked
                              ? 'Quality Gate siap (100% AC)'
                              : `Sisa ${countUncheckedAcceptanceCriteria(task)} AC belum dicentang`}
                          </span>
                        </div>
                      </div>

                      {gateWarning ? (
                        <div
                          role="alert"
                          className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-muted px-3.5 py-2.5 text-xs leading-relaxed text-foreground"
                        >
                          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-status-error" />
                          <span>{gateWarning}</span>
                        </div>
                      ) : null}

                      <div className="flex flex-col gap-2">
                        <span className="text-xs font-semibold text-foreground">
                          Acceptance Criteria (Quality Gate Wajib)
                        </span>
                        {task.acceptanceCriteria.length === 0 ? (
                          <div className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">
                            <AlertTriangle className="h-3.5 w-3.5 text-status-draft" />
                            <span>Tambahkan minimal 1 Acceptance Criteria pada Step 08.</span>
                          </div>
                        ) : (
                          <ul className="flex flex-col gap-1.5">
                            {task.acceptanceCriteria.map((criterion) => (
                              <li key={criterion.id}>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleToggleAcceptanceCriterion(phase.id, task, criterion.id)
                                  }
                                  aria-pressed={criterion.checked}
                                  className="flex w-full items-start gap-2.5 rounded-xl border border-border bg-muted/50 px-3 py-2 text-left text-xs text-foreground transition-colors hover:bg-muted cursor-pointer"
                                >
                                  {criterion.checked ? (
                                    <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-status-done" />
                                  ) : (
                                    <Square className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                                  )}
                                  <span
                                    className={cn(
                                      'leading-relaxed',
                                      criterion.checked && 'line-through text-muted-foreground'
                                    )}
                                  >
                                    {criterion.text}
                                  </span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor={`ai-notes-${task.id}`}
                          className="text-xs font-medium text-muted-foreground"
                        >
                          Catatan Hasil Eksekusi AI / Antigravity
                        </label>
                        <Textarea
                          id={`ai-notes-${task.id}`}
                          rows={2}
                          value={task.aiExecutionNotes}
                          onChange={(event) =>
                            handleUpdateAiNotes(phase.id, task.id, event.target.value)
                          }
                          placeholder="Catat ringkasan file yang dibuat, hasil verifikasi tsc/build, atau catatan penting lainnya..."
                          className="min-h-16 text-xs"
                        />
                      </div>
                    </Card>
                  );
                })}
              </section>
            );
          })}
        </div>
      )}

      <footer className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button type="button" variant="outline" onClick={() => setCurrentStep(9)}>
          Kembali ke Step 09
        </Button>

        <div className="flex flex-wrap items-center gap-2.5">
          <motion.div whileTap={{ scale: 0.98 }}>
            <Button
              type="button"
              variant={isApproved ? 'secondary' : 'default'}
              onClick={() => setStepStatus(10, 'APPROVED')}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isApproved ? 'Step 10 Disetujui' : 'Setujui Step 10'}</span>
            </Button>
          </motion.div>

          <Button type="button" variant="outline" onClick={() => setCurrentStep(11)}>
            <span>Lanjut ke Step 11</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
