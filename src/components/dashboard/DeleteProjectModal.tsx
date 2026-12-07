import { AnimatePresence, motion } from 'framer-motion';
import { Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { DevPlanProject } from '@/types/project';

interface DeleteProjectModalProps {
  project: DevPlanProject | null;
  isDeleting: boolean;
  onConfirmDelete: () => void;
  onCancel: () => void;
}

export function DeleteProjectModal({
  project,
  isDeleting,
  onConfirmDelete,
  onCancel,
}: DeleteProjectModalProps) {
  return (
    <AnimatePresence>
      {project ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-project-title"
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
            className="glass-surface relative z-10 w-full max-w-md rounded-2xl p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                  <Trash2 className="h-5 w-5" />
                </span>
                <div>
                  <h2
                    id="delete-project-title"
                    className="text-base font-semibold text-foreground"
                  >
                    Hapus Proyek Lokal?
                  </h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Tindakan ini tidak dapat dibatalkan setelah dikonfirmasi.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={onCancel}
                aria-label="Tutup dialog hapus proyek"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <p className="mt-4 rounded-xl border border-border bg-card p-3.5 text-sm text-foreground">
              Anda akan menghapus <strong className="font-semibold">{project.discovery.name}</strong>{' '}
              beserta seluruh PRD, diagram, dan roadmap di dalamnya dari IndexedDB.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={onCancel} disabled={isDeleting}>
                Batal
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={onConfirmDelete}
                disabled={isDeleting}
              >
                <Trash2 className="h-4 w-4" />
                <span>{isDeleting ? 'Menghapus...' : 'Ya, Hapus Proyek'}</span>
              </Button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
