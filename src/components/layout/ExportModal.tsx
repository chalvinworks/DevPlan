import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
  Download,
  FileArchive,
  FileCode2,
  FileJson,
  Printer,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  buildExportDownloadFileName,
  buildProjectBackupJsonExport,
  buildProjectExportFilesMap,
  buildSinglePrdMarkdownExport,
  generateDevPlanZipBlob,
} from '@/engines/exportEngine';
import { triggerBlobFileDownload, triggerTextFileDownload } from '@/lib/utils/fileDownload';
import type { DevPlanProject } from '@/types/project';

interface ExportModalProps {
  isOpen: boolean;
  project: DevPlanProject;
  onClose: () => void;
  onRequestPrintPdf: () => void;
}

export function ExportModal({
  isOpen,
  project,
  onClose,
  onRequestPrintPdf,
}: ExportModalProps) {
  const [isGeneratingZip, setIsGeneratingZip] = useState(false);
  const [hasCopiedFallback, setHasCopiedFallback] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<{
    tone: 'success' | 'error';
    message: string;
  } | null>(null);

  const exportFileCount = useMemo(
    () => (isOpen ? Object.keys(buildProjectExportFilesMap(project)).length : 0),
    [isOpen, project]
  );

  const handleDownloadZipBundle = async () => {
    setIsGeneratingZip(true);
    setStatusFeedback(null);

    try {
      const zipBlob = await generateDevPlanZipBlob(project);
      const fileName = buildExportDownloadFileName(project, 'zip');
      triggerBlobFileDownload(zipBlob, fileName);
      setStatusFeedback({
        tone: 'success',
        message: `Paket ZIP "${fileName}" (${exportFileCount} berkas dalam folder DEVPLAN/) berhasil diunduh.`,
      });
    } catch {
      setStatusFeedback({
        tone: 'error',
        message:
          'Gagal membuat berkas ZIP di browser. Gunakan tombol fallback "Salin Seluruh Markdown" di bawah.',
      });
    } finally {
      setIsGeneratingZip(false);
    }
  };

  const handleDownloadSingleMarkdown = () => {
    const prdMarkdown = buildSinglePrdMarkdownExport(project);
    const fileName = buildExportDownloadFileName(project, 'md');
    triggerTextFileDownload(prdMarkdown, fileName, 'text/markdown;charset=utf-8');
    setStatusFeedback({
      tone: 'success',
      message: `Dokumen PRD Markdown "${fileName}" berhasil diunduh.`,
    });
  };

  const handleDownloadBackupJson = () => {
    const backupJson = buildProjectBackupJsonExport(project);
    const fileName = buildExportDownloadFileName(project, 'devplan.json');
    triggerTextFileDownload(backupJson, fileName, 'application/json;charset=utf-8');
    setStatusFeedback({
      tone: 'success',
      message: `Backup portabel "${fileName}" berhasil diunduh.`,
    });
  };

  const handleTriggerPrintPdf = () => {
    onClose();
    onRequestPrintPdf();
  };

  const handleCopyAllMarkdownFallback = async () => {
    try {
      const prdMarkdown = buildSinglePrdMarkdownExport(project);
      await navigator.clipboard.writeText(prdMarkdown);
      setHasCopiedFallback(true);
      setStatusFeedback({
        tone: 'success',
        message: 'Seluruh dokumen PRD Markdown berhasil disalin ke clipboard.',
      });
      setTimeout(() => setHasCopiedFallback(false), 2000);
    } catch {
      setStatusFeedback({
        tone: 'error',
        message: 'Gagal menyalin otomatis. Silakan salin teks dari Step 07 PRD Editor.',
      });
    }
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="global-export-modal-title"
          className="no-print fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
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
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="glass-surface relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col rounded-t-3xl shadow-2xl sm:rounded-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
              <div>
                <h2
                  id="global-export-modal-title"
                  className="text-base font-semibold text-foreground sm:text-lg"
                >
                  Export Paket Proyek
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Unduh seluruh dokumen, diagram, dan 3-level prompt siap pakai untuk Antigravity.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9 shrink-0"
                onClick={onClose}
                aria-label="Tutup modal export"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex flex-col gap-4 overflow-y-auto px-5 py-5 sm:px-6">
              {statusFeedback ? (
                <div
                  role={statusFeedback.tone === 'error' ? 'alert' : 'status'}
                  className="flex items-start gap-2.5 rounded-2xl border border-border bg-card px-4 py-3 text-xs leading-relaxed text-foreground"
                >
                  <span
                    className={
                      statusFeedback.tone === 'error'
                        ? 'mt-1 h-2 w-2 shrink-0 rounded-full bg-status-error'
                        : 'mt-1 h-2 w-2 shrink-0 rounded-full bg-status-done'
                    }
                    aria-hidden="true"
                  />
                  <span>{statusFeedback.message}</span>
                </div>
              ) : null}

              <div className="rounded-2xl border border-transparent bg-accent p-5 text-accent-foreground">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <FileArchive className="h-4 w-4 text-accent-foreground" />
                      <span className="text-sm font-bold text-accent-foreground">
                        Paket ZIP Struktur Folder DEVPLAN/
                      </span>
                      <Badge variant="default">Rekomendasi</Badge>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-accent-foreground/80">
                      Berisi {exportFileCount} berkas lengkap: README, PRD, Tech Stack, Arsitektur,
                      UI/UX, Roadmap, Master/Phase/Task Prompts, Quality Checklist, dan backup{' '}
                      <code className="font-mono">.devplan.json</code>.
                    </p>
                  </div>

                  <motion.div whileTap={{ scale: 0.98 }} className="shrink-0">
                    <Button
                      type="button"
                      onClick={() => void handleDownloadZipBundle()}
                      disabled={isGeneratingZip}
                    >
                      <Download className="h-4 w-4" />
                      <span>{isGeneratingZip ? 'Mengemas ZIP...' : 'Unduh ZIP'}</span>
                    </Button>
                  </motion.div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4">
                  <div>
                    <FileCode2 className="h-4 w-4 text-foreground" />
                    <h3 className="mt-2 text-sm font-semibold text-foreground">
                      Single PRD (.md)
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Satu berkas Markdown utuh mencakup Step 01–06 dan diagram Mermaid.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadSingleMarkdown}
                    className="w-full"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Unduh .md</span>
                  </Button>
                </div>

                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4">
                  <div>
                    <Printer className="h-4 w-4 text-foreground" />
                    <h3 className="mt-2 text-sm font-semibold text-foreground">
                      Cetak / Simpan PDF
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Format cetak bersih tanpa sidebar/dock dengan SVG Mermaid tajam.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleTriggerPrintPdf}
                    className="w-full"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Cetak PDF</span>
                  </Button>
                </div>

                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4">
                  <div>
                    <FileJson className="h-4 w-4 text-foreground" />
                    <h3 className="mt-2 text-sm font-semibold text-foreground">
                      Backup JSON
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Berkas portabel <code className="font-mono">.devplan.json</code> untuk
                      impor ulang kapan saja.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadBackupJson}
                    className="w-full"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Unduh JSON</span>
                  </Button>
                </div>
              </div>

              <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-border bg-muted/60 px-4 py-3 sm:flex-row sm:items-center">
                <span className="text-xs text-muted-foreground">
                  Alternatif cepat jika browser memblokir unduhan berkas:
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => void handleCopyAllMarkdownFallback()}
                >
                  {hasCopiedFallback ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-status-done" />
                      <span>Markdown Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Salin Seluruh Markdown</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
