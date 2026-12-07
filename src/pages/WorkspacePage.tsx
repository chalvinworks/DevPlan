import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Download, Home, Layers, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { ExportModal } from '@/components/layout/ExportModal';
import type { MobileDockActionItem } from '@/components/layout/MobileFloatingDock';
import { MobileStepperSheet } from '@/components/layout/MobileStepperSheet';
import { WorkspaceHeader } from '@/components/layout/WorkspaceHeader';
import { WorkspaceSidebarStepper } from '@/components/layout/WorkspaceSidebarStepper';
import { ExternalAIPanel } from '@/components/shared/ExternalAIPanel';
import { MarkdownViewer } from '@/components/shared/MarkdownViewer';
import { Step01DiscoverySummary } from '@/components/steps/Step01DiscoverySummary';
import { Step02Analysis } from '@/components/steps/Step02Analysis';
import { Step03FeaturePlanner } from '@/components/steps/Step03FeaturePlanner';
import { Step04TechAdvisor } from '@/components/steps/Step04TechAdvisor';
import { Step05UiUxPlanner } from '@/components/steps/Step05UiUxPlanner';
import { Step06ArchitecturePlanner } from '@/components/steps/Step06ArchitecturePlanner';
import { Step07PrdBuilder } from '@/components/steps/Step07PrdBuilder';
import { Step08Roadmap } from '@/components/steps/Step08Roadmap';
import { Step09PromptGenerator } from '@/components/steps/Step09PromptGenerator';
import { Step10ProgressTracker } from '@/components/steps/Step10ProgressTracker';
import { Step11QualityChecklist } from '@/components/steps/Step11QualityChecklist';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { buildSinglePrdMarkdownExport } from '@/engines/exportEngine';
import type { ExternalAiTargetKey } from '@/engines/externalAIBridge';
import { useBeforeUnloadGuard } from '@/lib/hooks/useBeforeUnloadGuard';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';

function renderWorkspaceStepContent(
  currentStep: number,
  onOpenVisualReferenceAi: () => void
) {
  switch (currentStep) {
    case 1:
      return <Step01DiscoverySummary />;
    case 2:
      return <Step02Analysis />;
    case 3:
      return <Step03FeaturePlanner />;
    case 4:
      return <Step04TechAdvisor />;
    case 5:
      return <Step05UiUxPlanner onOpenVisualReferenceAi={onOpenVisualReferenceAi} />;
    case 6:
      return <Step06ArchitecturePlanner />;
    case 7:
      return <Step07PrdBuilder />;
    case 8:
      return <Step08Roadmap />;
    case 9:
      return <Step09PromptGenerator />;
    case 10:
      return <Step10ProgressTracker />;
    case 11:
      return <Step11QualityChecklist />;
    default:
      return <Step01DiscoverySummary />;
  }
}

export function WorkspacePage() {
  const { projectId } = useParams<{ projectId: string }>();
  const activeProject = useWorkspaceStore((state) => state.activeProject);
  const isLoadingProject = useWorkspaceStore((state) => state.isLoadingProject);
  const loadErrorMessage = useWorkspaceStore((state) => state.loadErrorMessage);
  const saveStatus = useWorkspaceStore((state) => state.saveStatus);
  const loadProject = useWorkspaceStore((state) => state.loadProject);
  const setCurrentStep = useWorkspaceStore((state) => state.setCurrentStep);

  const [isMobileStepperOpen, setIsMobileStepperOpen] = useState(false);
  const [isExternalAiOpen, setIsExternalAiOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isPrintViewActive, setIsPrintViewActive] = useState(false);
  const [externalAiTargetOverride, setExternalAiTargetOverride] = useState<
    ExternalAiTargetKey | undefined
  >(undefined);

  useBeforeUnloadGuard();

  useEffect(() => {
    if (!projectId) {
      return;
    }

    if (activeProject?.id === projectId) {
      return;
    }

    void loadProject(projectId);
  }, [projectId, activeProject?.id, loadProject]);

  useEffect(() => {
    if (!isPrintViewActive) {
      return;
    }

    const handleAfterPrint = () => {
      setIsPrintViewActive(false);
    };

    window.addEventListener('afterprint', handleAfterPrint);
    // Beri jeda singkat agar diagram Mermaid selesai merender SVG sebelum dialog cetak dibuka.
    const printTimer = setTimeout(() => {
      window.print();
    }, 450);

    return () => {
      clearTimeout(printTimer);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [isPrintViewActive]);

  if (isLoadingProject) {
    return (
      <AppShell pageTitle="Memuat Workspace">
        <Card className="p-8">
          <div className="h-6 w-1/3 animate-pulse rounded-lg bg-muted" />
          <div className="mt-4 h-4 w-2/3 animate-pulse rounded-lg bg-muted" />
          <div className="mt-6 h-32 w-full animate-pulse rounded-xl bg-muted" />
        </Card>
      </AppShell>
    );
  }

  if (!activeProject || loadErrorMessage) {
    return (
      <AppShell pageTitle="Proyek Tidak Ditemukan">
        <Card className="mx-auto max-w-xl p-8 text-center">
          <CardHeader className="p-0">
            <CardTitle>Workspace Tidak Ditemukan</CardTitle>
            <CardDescription className="mt-2">
              {loadErrorMessage ??
                'Proyek yang Anda cari belum tersimpan di IndexedDB perangkat ini.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="mt-6 flex flex-wrap items-center justify-center gap-3 p-0">
            <Button asChild variant="outline">
              <Link to="/dashboard">
                <ArrowLeft className="h-4 w-4" />
                <span>Kembali ke Dashboard</span>
              </Link>
            </Button>
            <Button asChild>
              <Link to="/new">Buat Proyek Baru</Link>
            </Button>
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  const currentStep = activeProject.currentStep;

  const handleOpenExternalAiPanel = (targetOverride?: ExternalAiTargetKey) => {
    setExternalAiTargetOverride(targetOverride);
    setIsMobileStepperOpen(false);
    setIsExportModalOpen(false);
    setIsExternalAiOpen(true);
  };

  const handleOpenExportModal = () => {
    setIsMobileStepperOpen(false);
    setIsExternalAiOpen(false);
    setIsExportModalOpen(true);
  };

  const workspaceDockItems: readonly MobileDockActionItem[] = [
    {
      id: 'workspace-steps',
      label: `Step ${String(currentStep).padStart(2, '0')}`,
      icon: Layers,
      isActive: isMobileStepperOpen || (!isExternalAiOpen && !isExportModalOpen),
      onClick: () => {
        setIsExternalAiOpen(false);
        setIsExportModalOpen(false);
        setIsMobileStepperOpen(true);
      },
    },
    {
      id: 'workspace-ai',
      label: 'AI',
      icon: Sparkles,
      isActive: isExternalAiOpen,
      onClick: () => handleOpenExternalAiPanel(),
    },
    {
      id: 'workspace-export',
      label: 'Export',
      icon: Download,
      isActive: isExportModalOpen,
      onClick: handleOpenExportModal,
    },
    {
      id: 'workspace-home',
      label: 'Home',
      icon: Home,
      to: '/dashboard',
      isActive: false,
    },
  ];

  return (
    <AppShell
      hideMobileTopbar
      topBar={
        <WorkspaceHeader
          projectName={activeProject.discovery.name}
          currentStep={currentStep}
          saveStatus={saveStatus}
          onOpenExternalAi={() => handleOpenExternalAiPanel()}
          onOpenExportModal={handleOpenExportModal}
        />
      }
      sidebarContent={
        <WorkspaceSidebarStepper
          project={activeProject}
          currentStep={currentStep}
          onSelectStep={setCurrentStep}
        />
      }
      mobileDockItems={workspaceDockItems}
    >
      <div className="no-print flex flex-col gap-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {renderWorkspaceStepContent(currentStep, () =>
              handleOpenExternalAiPanel('step_05_visual_ref')
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {isPrintViewActive ? (
        <section className="print-document hidden print:block">
          <MarkdownViewer
            content={buildSinglePrdMarkdownExport(activeProject)}
            className="border-none p-0"
          />
        </section>
      ) : null}

      <MobileStepperSheet
        isOpen={isMobileStepperOpen}
        project={activeProject}
        currentStep={currentStep}
        onSelectStep={setCurrentStep}
        onClose={() => setIsMobileStepperOpen(false)}
      />

      <ExternalAIPanel
        isOpen={isExternalAiOpen}
        initialTargetKey={externalAiTargetOverride}
        onClose={() => setIsExternalAiOpen(false)}
      />

      <ExportModal
        isOpen={isExportModalOpen}
        project={activeProject}
        onClose={() => setIsExportModalOpen(false)}
        onRequestPrintPdf={() => setIsPrintViewActive(true)}
      />
    </AppShell>
  );
}
