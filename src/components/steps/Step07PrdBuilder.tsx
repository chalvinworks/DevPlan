import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  FileCode2,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { MarkdownViewer } from '@/components/shared/MarkdownViewer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { compileProjectPrdMarkdown } from '@/engines/prdCompiler';
import { cn } from '@/lib/utils';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';

type MobilePrdTab = 'editor' | 'preview';

export function Step07PrdBuilder() {
  const activeProject = useWorkspaceStore((state) => state.activeProject);
  const updateProjectSection = useWorkspaceStore((state) => state.updateProjectSection);
  const setStepStatus = useWorkspaceStore((state) => state.setStepStatus);
  const setCurrentStep = useWorkspaceStore((state) => state.setCurrentStep);

  const [mobileTab, setMobileTab] = useState<MobilePrdTab>('editor');
  const [pendingOverwriteAction, setPendingOverwriteAction] = useState<'resync' | 'reset' | null>(
    null
  );
  const [hasCopiedMarkdown, setHasCopiedMarkdown] = useState(false);
  const [approvalError, setApprovalError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeProject || activeProject.prd.compiledMarkdown.trim().length > 0) {
      return;
    }

    const compiledAtIso = new Date().toISOString();
    const compiledMarkdown = compileProjectPrdMarkdown(activeProject, compiledAtIso);

    updateProjectSection('prd', {
      ...activeProject.prd,
      compiledMarkdown,
      isCustomEdited: false,
      lastCompiledAt: compiledAtIso,
    });
  }, [activeProject, updateProjectSection]);

  if (!activeProject) {
    return null;
  }

  const { prd } = activeProject;
  const isApproved = activeProject.stepStatuses[7] === 'APPROVED';

  const executeRecompileFromSteps = () => {
    const compiledAtIso = new Date().toISOString();
    const freshMarkdown = compileProjectPrdMarkdown(activeProject, compiledAtIso);

    updateProjectSection('prd', {
      ...prd,
      compiledMarkdown: freshMarkdown,
      isCustomEdited: false,
      lastCompiledAt: compiledAtIso,
    });
    setPendingOverwriteAction(null);
    setApprovalError(null);
  };

  const handleRequestResync = () => {
    if (prd.isCustomEdited) {
      setPendingOverwriteAction('resync');
      return;
    }

    executeRecompileFromSteps();
  };

  const handleRequestResetToAuto = () => {
    setPendingOverwriteAction('reset');
  };

  const handleManualMarkdownChange = (nextMarkdown: string) => {
    setApprovalError(null);
    setPendingOverwriteAction(null);
    updateProjectSection('prd', {
      ...prd,
      compiledMarkdown: nextMarkdown,
      isCustomEdited: true,
    });
  };

  const handleCopyPrdMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(prd.compiledMarkdown);
      setHasCopiedMarkdown(true);
      setTimeout(() => setHasCopiedMarkdown(false), 2000);
    } catch {
      setApprovalError('Gagal menyalin otomatis. Anda dapat menyalin teks langsung dari editor.');
    }
  };

  const handleApproveStep = () => {
    if (prd.compiledMarkdown.trim().length < 50) {
      setApprovalError('Dokumen PRD masih terlalu singkat atau kosong untuk disetujui.');
      return;
    }

    setApprovalError(null);
    setStepStatus(7, 'APPROVED');
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">Stage 03 • Step 07</Badge>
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
              <span
                className={
                  prd.isCustomEdited
                    ? 'h-1.5 w-1.5 rounded-full bg-status-draft'
                    : 'h-1.5 w-1.5 rounded-full bg-status-done'
                }
                aria-hidden="true"
              />
              <span>{prd.isCustomEdited ? 'Diedit Manual' : 'Tersinkron Otomatis'}</span>
            </Badge>
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
            PRD Builder (Split-View Markdown)
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Seluruh hasil Step 01–06 dikompilasi otomatis ke dokumen PRD Bahasa Indonesia dengan
            pratinjau aman anti-XSS dan render diagram Mermaid langsung.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={handleRequestResync}>
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Sinkronkan Ulang</span>
          </Button>

          {prd.isCustomEdited ? (
            <Button type="button" variant="secondary" size="sm" onClick={handleRequestResetToAuto}>
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Kembalikan ke Otomatis</span>
            </Button>
          ) : null}

          <Button type="button" variant="outline" size="sm" onClick={() => void handleCopyPrdMarkdown()}>
            {hasCopiedMarkdown ? (
              <>
                <Check className="h-3.5 w-3.5 text-status-done" />
                <span>Tersalin!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Salin MD</span>
              </>
            )}
          </Button>
        </div>
      </header>

      {pendingOverwriteAction ? (
        <Card className="border-foreground/20 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-sm text-foreground">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-status-draft" />
              <div>
                <p className="font-semibold">Konfirmasi Timpa Suntingan Manual</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  PRD ini telah diedit secara manual.{' '}
                  {pendingOverwriteAction === 'resync'
                    ? 'Sinkronisasi ulang akan mengganti isi editor dengan kompilasi terbaru dari Step 01–06.'
                    : 'Mengembalikan ke otomatis akan menghapus perubahan manual Anda.'}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPendingOverwriteAction(null)}
              >
                Batal
              </Button>
              <Button type="button" size="sm" onClick={executeRecompileFromSteps}>
                Ya, Timpa &amp; Sinkronkan
              </Button>
            </div>
          </div>
        </Card>
      ) : null}

      <div
        role="tablist"
        aria-label="Mode tampilan PRD mobile"
        className="grid grid-cols-2 gap-1 rounded-full border border-border bg-muted p-1 lg:hidden"
      >
        {(
          [
            { id: 'editor', label: 'Editor Markdown', icon: FileCode2 },
            { id: 'preview', label: 'Live Preview', icon: Eye },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = mobileTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setMobileTab(tab.id)}
              className="relative flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium cursor-pointer"
            >
              {isActive ? (
                <motion.span
                  layoutId="step07-mobile-tab"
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
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div
          className={cn(
            'flex min-w-0 flex-col gap-2',
            mobileTab !== 'editor' && 'hidden lg:flex'
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="step07-prd-editor" className="text-xs font-semibold text-foreground">
              Editor Markdown (JetBrains Mono)
            </label>
            <span className="font-mono text-xs text-muted-foreground">
              {prd.compiledMarkdown.length.toLocaleString('id-ID')} karakter
            </span>
          </div>
          <Textarea
            id="step07-prd-editor"
            rows={26}
            value={prd.compiledMarkdown}
            onChange={(event) => handleManualMarkdownChange(event.target.value)}
            placeholder="# PRODUCT REQUIREMENTS DOCUMENT..."
            className="min-h-[540px] font-mono text-xs leading-relaxed"
          />
        </div>

        <div
          className={cn(
            'flex min-w-0 flex-col gap-2',
            mobileTab !== 'preview' && 'hidden lg:flex'
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-foreground">
              Live Preview (Sanitasi Anti-XSS + Mermaid)
            </span>
            <span className="font-mono text-xs text-muted-foreground">v{prd.version}</span>
          </div>
          <div className="max-h-[680px] overflow-y-auto rounded-2xl">
            <MarkdownViewer content={prd.compiledMarkdown} />
          </div>
        </div>
      </div>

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
        <Button type="button" variant="outline" onClick={() => setCurrentStep(6)}>
          Kembali ke Step 06
        </Button>

        <div className="flex flex-wrap items-center gap-2.5">
          <motion.div whileTap={{ scale: 0.98 }}>
            <Button
              type="button"
              variant={isApproved ? 'secondary' : 'default'}
              onClick={handleApproveStep}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isApproved ? 'Step 07 Disetujui' : 'Setujui Step 07'}</span>
            </Button>
          </motion.div>

          <Button type="button" variant="outline" onClick={() => setCurrentStep(8)}>
            <span>Lanjut ke Step 08</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
