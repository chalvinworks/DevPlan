import { Download, Loader2, Moon, Sparkles, Sun } from 'lucide-react';
import { useTheme } from '@/components/layout/ThemeProvider';
import { getWorkspaceStepMeta } from '@/components/layout/workspaceStepsConfig';
import { Button } from '@/components/ui/button';
import type { SaveStatus } from '@/store/useWorkspaceStore';

interface WorkspaceHeaderProps {
  projectName: string;
  currentStep: number;
  saveStatus: SaveStatus;
  onOpenExternalAi: () => void;
  onOpenExportModal: () => void;
}

function renderAutoSaveIndicator(saveStatus: SaveStatus) {
  if (saveStatus === 'SAVING') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-status-draft" aria-hidden="true" />
        <span>Menyimpan...</span>
      </span>
    );
  }

  if (saveStatus === 'ERROR') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
        <span className="h-2 w-2 rounded-full bg-status-error" aria-hidden="true" />
        <span>Gagal menyimpan</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
      <span className="h-2 w-2 rounded-full bg-status-done" aria-hidden="true" />
      <span>Tersimpan lokal</span>
    </span>
  );
}

export function WorkspaceHeader({
  projectName,
  currentStep,
  saveStatus,
  onOpenExternalAi,
  onOpenExportModal,
}: WorkspaceHeaderProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const activeStepMeta = getWorkspaceStepMeta(currentStep);

  const handleToggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="no-print glass-surface sticky top-0 z-30 w-full max-w-full overflow-hidden border-x-0 border-t-0">
      <div className="mx-auto flex w-full min-w-0 max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="flex min-w-0 items-center gap-2">
            <h1
              title={projectName}
              className="min-w-0 truncate text-sm font-semibold tracking-tight text-foreground sm:text-base"
            >
              {projectName}
            </h1>
            <span className="hidden shrink-0 text-muted-foreground sm:inline" aria-hidden="true">
              •
            </span>
            <span className="hidden shrink-0 font-mono text-xs text-muted-foreground sm:inline">
              Step {activeStepMeta.code} ({activeStepMeta.shortTitle})
            </span>
          </div>
          <div className="mt-0.5 flex items-center gap-2">
            {renderAutoSaveIndicator(saveStatus)}
            <span className="font-mono text-[11px] text-muted-foreground sm:hidden">
              • Step {activeStepMeta.code}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleToggleTheme}
            aria-label="Ubah mode tema"
            className="h-9 w-9 lg:hidden"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenExternalAi}
            className="hidden sm:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI Eksternal</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={onOpenExportModal}
            className="hidden sm:inline-flex"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
