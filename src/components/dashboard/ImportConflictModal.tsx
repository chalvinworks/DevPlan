import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CopyPlus, RefreshCw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { DevPlanProject } from '@/types/project';

interface ImportConflictModalProps {
  existingProject: DevPlanProject | null;
  importedProject: DevPlanProject | null;
  isProcessing: boolean;
  onResolveOverwrite: () => void;
  onResolveCopy: () => void;
  onCancel: () => void;
}

export function ImportConflictModal({
  existingProject,
  importedProject,
  isProcessing,
  onResolveOverwrite,
  onResolveCopy,
  onCancel,
}: ImportConflictModalProps) {
  const isOpen = Boolean(existingProject && importedProject);

  return (
    <AnimatePresence>
      {isOpen && existingProject && importedProject ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="import-conflict-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onCancel}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="glass-surface relative z-10 w-full max-w-lg rounded-2xl p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <div>
                  <h2
                    id="import-conflict-title"
                    className="text-base font-semibold text-foreground"
                  >
                    Konflik ID Proyek Terdeteksi
                  </h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Proyek dengan ID yang sama sudah tersimpan di browser Anda.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={onCancel}
                aria-label="Tutup dialog konflik impor"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="mt-5 flex flex-col gap-2.5 rounded-xl border border-border bg-card p-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">Proyek Tersimpan</span>
                <span className="truncate font-medium text-foreground">
                  {existingProject.discovery.name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">Berkas Impor</span>
                <span className="truncate font-medium text-foreground">
                  {importedProject.discovery.name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-border pt-2">
                <span className="text-xs text-muted-foreground">ID Proyek</span>
                <span className="truncate font-mono text-xs text-muted-foreground">
                  {importedProject.id}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={isProcessing}
              >
                Batal
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={onResolveCopy}
                disabled={isProcessing}
              >
                <CopyPlus className="h-4 w-4" />
                <span>Simpan sebagai Salinan Baru</span>
              </Button>
              <Button type="button" onClick={onResolveOverwrite} disabled={isProcessing}>
                <RefreshCw className="h-4 w-4" />
                <span>Timpa Proyek Lama</span>
              </Button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
