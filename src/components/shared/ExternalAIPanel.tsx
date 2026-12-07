import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  ClipboardPaste,
  Copy,
  Image as ImageIcon,
  Sparkles,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  EXTERNAL_AI_TARGETS,
  generateExternalAiPrompt,
  getExternalAiTargetMeta,
  mergeExternalAiPatchIntoSection,
  mergeFallbackMarkdownIntoSection,
  parseExternalAiPasteBack,
  resolveDefaultTargetForStep,
  type ExternalAiParseResult,
  type ExternalAiTargetKey,
  type ProjectSectionUpdate,
} from '@/engines/externalAIBridge';
import { cn } from '@/lib/utils';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';

type ExternalAiTab = 'copy' | 'paste';

interface ExternalAIPanelProps {
  isOpen: boolean;
  initialTargetKey?: ExternalAiTargetKey;
  onClose: () => void;
}

function useIsDesktopViewport(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const handleChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches);

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return isDesktop;
}

export function ExternalAIPanel({ isOpen, initialTargetKey, onClose }: ExternalAIPanelProps) {
  const activeProject = useWorkspaceStore((state) => state.activeProject);
  const updateProjectSection = useWorkspaceStore((state) => state.updateProjectSection);
  const isDesktop = useIsDesktopViewport();

  const [activeTab, setActiveTab] = useState<ExternalAiTab>('copy');
  const [selectedTarget, setSelectedTarget] = useState<ExternalAiTargetKey>('step_02');
  const [hasCopiedPrompt, setHasCopiedPrompt] = useState(false);
  const [rawPasteInput, setRawPasteInput] = useState('');
  const [parseResult, setParseResult] = useState<ExternalAiParseResult | null>(null);
  const [appliedSuccessMessage, setAppliedSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !activeProject) {
      return;
    }

    const nextTarget =
      initialTargetKey ?? resolveDefaultTargetForStep(activeProject.currentStep);
    setSelectedTarget(nextTarget);
    setHasCopiedPrompt(false);
    setAppliedSuccessMessage(null);
  }, [isOpen, initialTargetKey, activeProject]);

  const generatedPrompt = useMemo(() => {
    if (!activeProject) {
      return '';
    }
    return generateExternalAiPrompt(activeProject, selectedTarget);
  }, [activeProject, selectedTarget]);

  const targetMeta = getExternalAiTargetMeta(selectedTarget);

  if (!activeProject) {
    return null;
  }

  const applySectionUpdateToStore = (update: ProjectSectionUpdate) => {
    switch (update.section) {
      case 'analysis':
        updateProjectSection('analysis', update.value);
        break;
      case 'features':
        updateProjectSection('features', update.value);
        break;
      case 'techStack':
        updateProjectSection('techStack', update.value);
        break;
      case 'uiux':
        updateProjectSection('uiux', update.value);
        break;
      case 'architecture':
        updateProjectSection('architecture', update.value);
        break;
      case 'prd':
        updateProjectSection('prd', update.value);
        break;
      case 'roadmap':
        updateProjectSection('roadmap', update.value);
        break;
      case 'quality':
        updateProjectSection('quality', update.value);
        break;
    }
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setHasCopiedPrompt(true);
      setTimeout(() => setHasCopiedPrompt(false), 2000);
    } catch {
      setAppliedSuccessMessage(
        'Gagal menyalin otomatis. Silakan blok teks prompt secara manual lalu tekan Ctrl+C.'
      );
    }
  };

  const handleAnalyzePasteBack = () => {
    setAppliedSuccessMessage(null);
    const result = parseExternalAiPasteBack(rawPasteInput, selectedTarget);
    setParseResult(result);
  };

  const handleApproveAndApply = () => {
    if (!parseResult || parseResult.mode === 'empty') {
      return;
    }

    if (parseResult.mode === 'structured') {
      const sectionUpdate = mergeExternalAiPatchIntoSection(activeProject, parseResult.patch);
      applySectionUpdateToStore(sectionUpdate);
      setAppliedSuccessMessage(
        `Hasil terstruktur (${targetMeta.shortLabel}) berhasil diterapkan dan disimpan otomatis ke IndexedDB.`
      );
      setRawPasteInput('');
      setParseResult(null);
      return;
    }

    const fallbackUpdate = mergeFallbackMarkdownIntoSection(
      activeProject,
      parseResult.targetKey,
      parseResult.markdownContent
    );
    applySectionUpdateToStore(fallbackUpdate);
    setAppliedSuccessMessage(
      `Teks Mode Fallback berhasil disimpan aman ke ${parseResult.fallbackDestinationLabel}.`
    );
    setRawPasteInput('');
    setParseResult(null);
  };

  const handleSelectTarget = (nextKey: ExternalAiTargetKey) => {
    setSelectedTarget(nextKey);
    setHasCopiedPrompt(false);
    setParseResult(null);
    setAppliedSuccessMessage(null);
  };

  const panelAnimation = isDesktop
    ? {
        initial: { x: '100%' },
        animate: { x: 0 },
        exit: { x: '100%' },
      }
    : {
        initial: { y: '100%' },
        animate: { y: 0 },
        exit: { y: '100%' },
      };

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="external-ai-panel-title"
          className="fixed inset-0 z-50 flex items-end lg:items-stretch lg:justify-end"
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
            initial={panelAnimation.initial}
            animate={panelAnimation.animate}
            exit={panelAnimation.exit}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className={cn(
              'glass-surface relative z-10 flex w-full flex-col shadow-2xl',
              'max-h-[88vh] rounded-t-3xl border-b-0',
              'lg:h-full lg:max-h-none lg:max-w-xl lg:rounded-none lg:border-y-0 lg:border-r-0 lg:border-l'
            )}
          >
            <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-foreground" />
                  <h2
                    id="external-ai-panel-title"
                    className="text-base font-semibold text-foreground"
                  >
                    External AI Bridge (Mode 2)
                  </h2>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Salin prompt ke ChatGPT/Gemini gratis, lalu tempel hasilnya dengan pratinjau aman.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9 shrink-0"
                onClick={onClose}
                aria-label="Tutup panel AI Eksternal"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex flex-col gap-3 border-b border-border px-5 py-3.5">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {EXTERNAL_AI_TARGETS.map((target) => {
                  const isSelected = selectedTarget === target.key;
                  return (
                    <button
                      key={target.key}
                      type="button"
                      onClick={() => handleSelectTarget(target.key)}
                      className={cn(
                        'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                        isSelected
                          ? 'border-primary bg-primary text-primary-foreground'
                          : target.isVisualReferencePath
                            ? 'border-transparent bg-accent text-accent-foreground hover:opacity-90'
                            : 'border-border bg-card text-foreground hover:bg-muted'
                      )}
                    >
                      {target.isVisualReferencePath ? (
                        <ImageIcon className="h-3 w-3" />
                      ) : null}
                      <span>{target.shortLabel}</span>
                    </button>
                  );
                })}
              </div>

              <div
                role="tablist"
                aria-label="Mode panel AI Eksternal"
                className="grid grid-cols-2 gap-1 rounded-full border border-border bg-muted p-1"
              >
                {(
                  [
                    { id: 'copy', label: '1. Salin Prompt' },
                    { id: 'paste', label: '2. Tempel Hasil (Paste-Back)' },
                  ] as const
                ).map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.id)}
                      className="relative rounded-full px-3 py-2 text-xs font-medium cursor-pointer"
                    >
                      {isActive ? (
                        <motion.span
                          layoutId="external-ai-panel-tab"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-primary"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span
                        className={cn(
                          'relative z-10 transition-colors',
                          isActive ? 'text-primary-foreground' : 'text-foreground'
                        )}
                      >
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4 pb-8">
              <div className="rounded-xl border border-border bg-card px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-foreground">{targetMeta.label}</span>
                  {targetMeta.isVisualReferencePath ? (
                    <Badge variant="accent">Lampirkan 1–3 Gambar UI</Badge>
                  ) : null}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {targetMeta.description}
                </p>
              </div>

              {appliedSuccessMessage ? (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-2xl border border-border bg-card px-4 py-3 text-xs leading-relaxed text-foreground"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-status-done" />
                  <span>{appliedSuccessMessage}</span>
                </div>
              ) : null}

              {activeTab === 'copy' ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-muted-foreground">
                      {generatedPrompt.length.toLocaleString('id-ID')} karakter
                    </span>

                    <motion.div whileTap={{ scale: 0.98 }}>
                      <Button type="button" size="sm" onClick={() => void handleCopyPrompt()}>
                        {hasCopiedPrompt ? (
                          <>
                            <Check className="h-4 w-4 text-status-done" />
                            <span>Tersalin!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            <span>Salin Prompt</span>
                          </>
                        )}
                      </Button>
                    </motion.div>
                  </div>

                  {/* Area baca prompt wajib solid ber-kontras tinggi sesuai aturan Anti AI-Slop. */}
                  <pre className="max-h-[48vh] overflow-auto rounded-2xl border border-border bg-card p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-foreground">
                    {generatedPrompt}
                  </pre>

                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveTab('paste')}
                    >
                      <ClipboardPaste className="h-3.5 w-3.5" />
                      <span>Sudah Punya Jawaban? Lanjut Tempel Hasil</span>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="external-ai-paste-input"
                      className="text-xs font-medium text-foreground"
                    >
                      Tempel Jawaban Mentah dari AI (JSON atau Teks Biasa)
                    </label>
                    <Textarea
                      id="external-ai-paste-input"
                      rows={7}
                      value={rawPasteInput}
                      onChange={(event) => {
                        setRawPasteInput(event.target.value);
                        setParseResult(null);
                      }}
                      placeholder="Tempel seluruh balasan ChatGPT/Gemini/Claude di sini. Blok ```json``` akan diekstrak dan divalidasi otomatis..."
                      className="font-mono text-xs"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setRawPasteInput('');
                        setParseResult(null);
                      }}
                      disabled={!rawPasteInput}
                    >
                      Bersihkan
                    </Button>
                    <Button
                      type="button"
                      onClick={handleAnalyzePasteBack}
                      disabled={!rawPasteInput.trim()}
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>Analisis &amp; Pratinjau Hasil</span>
                    </Button>
                  </div>

                  {parseResult?.mode === 'empty' ? (
                    <div
                      role="alert"
                      className="rounded-xl border border-border bg-card px-4 py-3 text-xs text-foreground"
                    >
                      {parseResult.message}
                    </div>
                  ) : null}

                  {parseResult?.mode === 'structured' ? (
                    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full bg-status-done"
                          aria-hidden="true"
                        />
                        <span className="text-sm font-semibold text-foreground">
                          JSON Valid &amp; Siap Diterapkan (Approval-Based)
                        </span>
                      </div>

                      <ul className="flex flex-col gap-1 text-xs text-muted-foreground">
                        {parseResult.summaryItems.map((item, index) => (
                          <li key={`${item}-${index}`}>• {item}</li>
                        ))}
                      </ul>

                      <pre className="max-h-48 overflow-auto rounded-xl border border-border bg-muted p-3 font-mono text-[11px] leading-relaxed text-foreground">
                        {parseResult.previewJson}
                      </pre>

                      <div className="flex justify-end gap-2 pt-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setParseResult(null)}
                        >
                          Batal
                        </Button>
                        <motion.div whileTap={{ scale: 0.98 }}>
                          <Button type="button" size="sm" onClick={handleApproveAndApply}>
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Terapkan ke Workspace</span>
                          </Button>
                        </motion.div>
                      </div>
                    </div>
                  ) : null}

                  {parseResult?.mode === 'fallback' ? (
                    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full bg-status-draft"
                          aria-hidden="true"
                        />
                        <span className="text-sm font-semibold text-foreground">
                          Mode Fallback Markdown Aktif
                        </span>
                      </div>

                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {parseResult.reason}
                      </p>

                      <div className="rounded-xl bg-muted px-3 py-2 text-xs text-foreground">
                        Tujuan simpan aman:{' '}
                        <strong className="font-semibold">
                          {parseResult.fallbackDestinationLabel}
                        </strong>
                      </div>

                      <pre className="max-h-44 overflow-auto rounded-xl border border-border bg-muted p-3 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-foreground">
                        {parseResult.markdownContent}
                      </pre>

                      <div className="flex justify-end gap-2 pt-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setParseResult(null)}
                        >
                          Batal
                        </Button>
                        <motion.div whileTap={{ scale: 0.98 }}>
                          <Button type="button" size="sm" onClick={handleApproveAndApply}>
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Simpan via Mode Fallback</span>
                          </Button>
                        </motion.div>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
