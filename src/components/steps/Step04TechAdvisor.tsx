import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Database, Layers, RefreshCw } from 'lucide-react';
import { TechStackCard } from '@/components/steps/TechStackCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  collectProjectTechSignals,
  getAdvisorProfileForProject,
  hasAllMandatoryDatabaseDimensions,
  isCoreDatabaseDimension,
  recommendTechStack,
} from '@/engines/databaseAdvisor';
import { getPlatformDisplayLabel } from '@/lib/utils/projectMetrics';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import type { TechStackSelection } from '@/types/project';

export function Step04TechAdvisor() {
  const activeProject = useWorkspaceStore((state) => state.activeProject);
  const updateProjectSection = useWorkspaceStore((state) => state.updateProjectSection);
  const setStepStatus = useWorkspaceStore((state) => state.setStepStatus);
  const setCurrentStep = useWorkspaceStore((state) => state.setCurrentStep);
  const [approvalError, setApprovalError] = useState<string | null>(null);
  const [regeneratedNotice, setRegeneratedNotice] = useState(false);

  const detectedSignals = useMemo(
    () => (activeProject ? collectProjectTechSignals(activeProject) : []),
    [activeProject]
  );

  const advisorProfile = useMemo(
    () => (activeProject ? getAdvisorProfileForProject(activeProject) : null),
    [activeProject]
  );

  useEffect(() => {
    if (!activeProject || activeProject.techStack.selections.length > 0) {
      return;
    }

    const generatedSelections = recommendTechStack(activeProject);
    updateProjectSection('techStack', { selections: generatedSelections });
  }, [activeProject, updateProjectSection]);

  if (!activeProject || !advisorProfile) {
    return null;
  }

  const selections = activeProject.techStack.selections;
  const isApproved = activeProject.stepStatuses[4] === 'APPROVED';

  const coreDatabaseSelections = selections.filter((item) =>
    isCoreDatabaseDimension(item.category)
  );
  const applicationStackSelections = selections.filter(
    (item) => !isCoreDatabaseDimension(item.category)
  );

  const handleUpdateSelection = (updatedSelection: TechStackSelection) => {
    setApprovalError(null);
    const nextSelections = selections.map((item) =>
      item.category === updatedSelection.category ? updatedSelection : item
    );
    updateProjectSection('techStack', { selections: nextSelections });
  };

  const handleRegenerateRecommendations = () => {
    const freshSelections = recommendTechStack(activeProject);
    setApprovalError(null);
    setRegeneratedNotice(true);
    updateProjectSection('techStack', { selections: freshSelections });
  };

  const handleApproveStep = () => {
    if (!hasAllMandatoryDatabaseDimensions(selections)) {
      setApprovalError(
        'Database Engine, Database Provider, dan Development Environment wajib terisi sebelum menyetujui Step 04.'
      );
      return;
    }

    setApprovalError(null);
    setStepStatus(4, 'APPROVED');
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="accent">Stage 02 • Step 04</Badge>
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
            Tech Stack &amp; Database Advisor
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Rekomendasi gratis (Free-First) yang memisahkan Database Engine, Database Provider, dan
            Development Environment sesuai platform &amp; fitur Anda.
          </p>
        </div>

        <Button type="button" variant="outline" onClick={handleRegenerateRecommendations}>
          <RefreshCw className="h-4 w-4" />
          <span>Generate Ulang Rekomendasi</span>
        </Button>
      </header>

      <Card className="border-transparent bg-accent p-5 text-accent-foreground">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent-foreground/75">
              Profil Rekomendasi Aktif • {getPlatformDisplayLabel(activeProject.discovery.platform)}
            </p>
            <h3 className="mt-1 text-base font-bold text-accent-foreground">
              {advisorProfile.title}
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-accent-foreground/80">
              {advisorProfile.summary}
            </p>
          </div>
        </div>

        {detectedSignals.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-black/10 pt-3 dark:border-white/15">
            <span className="mr-1 text-[11px] font-medium text-accent-foreground/80">
              Sinyal terdeteksi:
            </span>
            {detectedSignals.map((signal) => (
              <span
                key={signal}
                className="rounded-full bg-black/8 px-2.5 py-0.5 font-mono text-[11px] font-medium text-accent-foreground dark:bg-white/15"
              >
                {signal}
              </span>
            ))}
          </div>
        ) : null}
      </Card>

      {regeneratedNotice ? (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-xs text-foreground"
        >
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-status-done" aria-hidden="true" />
            <span>Rekomendasi stack &amp; database telah dihitung ulang dari Step 01–03.</span>
          </span>
          <button
            type="button"
            onClick={() => setRegeneratedNotice(false)}
            className="text-muted-foreground hover:text-foreground cursor-pointer"
          >
            Tutup
          </button>
        </div>
      ) : null}

      <section aria-labelledby="db-dimensions-heading" className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-foreground" />
          <h3 id="db-dimensions-heading" className="text-base font-semibold text-foreground">
            3 Dimensi Basis Data &amp; Lingkungan Kerja
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {coreDatabaseSelections.map((selection) => (
            <TechStackCard
              key={selection.category}
              selection={selection}
              isCoreDimension
              onUpdate={handleUpdateSelection}
            />
          ))}
        </div>
      </section>

      {applicationStackSelections.length > 0 ? (
        <section aria-labelledby="app-stack-heading" className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-foreground" />
            <h3 id="app-stack-heading" className="text-base font-semibold text-foreground">
              Stack Aplikasi &amp; Deployment
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {applicationStackSelections.map((selection) => (
              <TechStackCard
                key={selection.category}
                selection={selection}
                onUpdate={handleUpdateSelection}
              />
            ))}
          </div>
        </section>
      ) : null}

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
        <Button type="button" variant="outline" onClick={() => setCurrentStep(3)}>
          Kembali ke Step 03
        </Button>

        <div className="flex flex-wrap items-center gap-2.5">
          <motion.div whileTap={{ scale: 0.98 }}>
            <Button
              type="button"
              variant={isApproved ? 'secondary' : 'default'}
              onClick={handleApproveStep}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isApproved ? 'Step 04 Disetujui' : 'Setujui Step 04'}</span>
            </Button>
          </motion.div>

          <Button type="button" variant="outline" onClick={() => setCurrentStep(5)}>
            <span>Lanjut ke Step 05</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
