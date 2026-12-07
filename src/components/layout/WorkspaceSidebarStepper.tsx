import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import {
  getStepStatusDotClassName,
  WORKSPACE_MACRO_STAGES,
} from '@/components/layout/workspaceStepsConfig';
import { cn } from '@/lib/utils';
import {
  calculateProjectCompletionPercentage,
  countApprovedSteps,
  getPlatformDisplayLabel,
} from '@/lib/utils/projectMetrics';
import type { DevPlanProject } from '@/types/project';

interface WorkspaceSidebarStepperProps {
  project: DevPlanProject;
  currentStep: number;
  onSelectStep: (stepNumber: number) => void;
}

export function WorkspaceSidebarStepper({
  project,
  currentStep,
  onSelectStep,
}: WorkspaceSidebarStepperProps) {
  const approvedSteps = countApprovedSteps(project);
  const completionPercentage = calculateProjectCompletionPercentage(project);
  const platformLabel = getPlatformDisplayLabel(project.discovery.platform);

  return (
    <div className="flex flex-col gap-5">
      <Link
        to="/dashboard"
        className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-sidebar-muted transition-colors hover:bg-white/8 hover:text-sidebar-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
        <span>Kembali ke Dashboard</span>
      </Link>

      <div className="rounded-xl border border-sidebar-border bg-white/5 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-sidebar-foreground">
            {platformLabel}
          </span>
          <span className="font-mono text-[11px] text-sidebar-muted">
            {approvedSteps}/11 Step
          </span>
        </div>
        <p className="mt-2 line-clamp-2 text-sm font-semibold leading-snug text-sidebar-foreground">
          {project.discovery.name}
        </p>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={false}
            animate={{ width: `${completionPercentage}%` }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="h-full rounded-full bg-white"
          />
        </div>
      </div>

      <nav aria-label="Tahapan perencanaan proyek" className="flex flex-col gap-4">
        {WORKSPACE_MACRO_STAGES.map((stage) => (
          <div key={stage.id} className="flex flex-col gap-1">
            <div className="flex items-center justify-between px-2.5 pb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-sidebar-muted">
                {stage.label} • {stage.title}
              </span>
            </div>

            {stage.steps.map((step) => {
              const stepStatus = project.stepStatuses[step.stepNumber];
              const isActive = currentStep === step.stepNumber;
              const isUiUxNotApplicable = step.stepNumber === 5 && !project.uiux.isApplicable;

              return (
                <button
                  key={step.stepNumber}
                  type="button"
                  onClick={() => onSelectStep(step.stepNumber)}
                  aria-current={isActive ? 'step' : undefined}
                  className={cn(
                    'flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer',
                    isActive
                      ? 'bg-white text-[#111116]'
                      : 'text-sidebar-muted hover:bg-white/8 hover:text-sidebar-foreground'
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={cn(
                        'h-2 w-2 shrink-0 rounded-full',
                        getStepStatusDotClassName(stepStatus)
                      )}
                      aria-hidden="true"
                    />
                    <span
                      className={cn(
                        'font-mono text-[11px]',
                        isActive ? 'text-[#111116]/70' : 'text-sidebar-muted'
                      )}
                    >
                      {step.code}
                    </span>
                    <span className="truncate">{step.title}</span>
                  </span>

                  {isUiUxNotApplicable ? (
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium',
                        isActive
                          ? 'bg-black/10 text-[#111116]'
                          : 'bg-white/10 text-sidebar-muted'
                      )}
                    >
                      N/A
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ))}
      </nav>
    </div>
  );
}
