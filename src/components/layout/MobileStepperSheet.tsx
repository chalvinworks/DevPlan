import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import {
  getStepStatusDotClassName,
  getStepStatusLabel,
  WORKSPACE_MACRO_STAGES,
} from '@/components/layout/workspaceStepsConfig';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { countApprovedSteps } from '@/lib/utils/projectMetrics';
import type { DevPlanProject } from '@/types/project';

interface MobileStepperSheetProps {
  isOpen: boolean;
  project: DevPlanProject;
  currentStep: number;
  onSelectStep: (stepNumber: number) => void;
  onClose: () => void;
}

export function MobileStepperSheet({
  isOpen,
  project,
  currentStep,
  onSelectStep,
  onClose,
}: MobileStepperSheetProps) {
  const approvedSteps = countApprovedSteps(project);

  const handleChooseStep = (stepNumber: number) => {
    onSelectStep(stepNumber);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-stepper-sheet-title"
          className="fixed inset-0 z-50 flex items-end lg:hidden"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="glass-surface relative z-10 flex max-h-[82vh] w-full flex-col rounded-t-3xl border-b-0 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <h2
                  id="mobile-stepper-sheet-title"
                  className="text-base font-semibold text-foreground"
                >
                  Navigasi 11 Step Proyek
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {approvedSteps} dari 11 step telah disetujui
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9"
                onClick={onClose}
                aria-label="Tutup daftar step"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex flex-col gap-5 overflow-y-auto px-5 py-4 pb-8">
              {WORKSPACE_MACRO_STAGES.map((stage) => (
                <div key={stage.id} className="flex flex-col gap-1.5">
                  <span className="px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {stage.label} • {stage.title}
                  </span>

                  <div className="flex flex-col gap-1.5">
                    {stage.steps.map((step) => {
                      const status = project.stepStatuses[step.stepNumber];
                      const isActive = currentStep === step.stepNumber;
                      const isUiUxNotApplicable =
                        step.stepNumber === 5 && !project.uiux.isApplicable;

                      return (
                        <button
                          key={step.stepNumber}
                          type="button"
                          onClick={() => handleChooseStep(step.stepNumber)}
                          aria-current={isActive ? 'step' : undefined}
                          className={cn(
                            'flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors cursor-pointer',
                            isActive
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-card text-foreground hover:bg-muted'
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span
                              className={cn(
                                'h-2.5 w-2.5 shrink-0 rounded-full',
                                getStepStatusDotClassName(status)
                              )}
                              aria-hidden="true"
                            />
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-medium">
                                {step.code}. {step.title}
                              </span>
                              <span
                                className={cn(
                                  'block text-[11px]',
                                  isActive
                                    ? 'text-primary-foreground/80'
                                    : 'text-muted-foreground'
                                )}
                              >
                                {isUiUxNotApplicable ? 'N/A (REST API)' : getStepStatusLabel(status)}
                              </span>
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
