import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Ban,
  CheckCircle2,
  GitBranch,
  Image as ImageIcon,
  LayoutTemplate,
  Palette,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { MermaidRenderer } from '@/components/shared/MermaidRenderer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
  buildDefaultSitemap,
  buildDefaultUserFlowMermaid,
  buildDefaultWireframeNotes,
} from '@/lib/utils/uiUxTemplates';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import type { ProjectUiUxSection, SitemapItem, WireframeNote } from '@/types/project';

type UiUxTabKey = 'visual-style' | 'sitemap-wireframe' | 'user-flow';

interface Step05UiUxPlannerProps {
  onOpenVisualReferenceAi: () => void;
}

const UIUX_TABS: readonly { id: UiUxTabKey; label: string; icon: typeof Palette }[] = [
  { id: 'visual-style', label: 'Visual Style & Jalur B', icon: Palette },
  { id: 'sitemap-wireframe', label: 'Sitemap & Wireframe', icon: LayoutTemplate },
  { id: 'user-flow', label: 'User Flow Mermaid', icon: GitBranch },
];

function validateUiUxApproval(uiux: ProjectUiUxSection): string | null {
  if (!uiux.isApplicable) {
    return null;
  }

  const hasStyle = uiux.designSystem.style.trim().length > 0;
  const hasSitemap = uiux.sitemap.some((item) => item.path.trim().length > 0);
  const hasUserFlow = uiux.userFlowMermaid.trim().length > 0;

  if (!hasStyle || (!hasSitemap && !hasUserFlow)) {
    return 'Lengkapi minimal Gaya Visual dan salah satu dari Sitemap atau User Flow Mermaid sebelum menyetujui Step 05.';
  }

  return null;
}

export function Step05UiUxPlanner({ onOpenVisualReferenceAi }: Step05UiUxPlannerProps) {
  const activeProject = useWorkspaceStore((state) => state.activeProject);
  const updateProjectSection = useWorkspaceStore((state) => state.updateProjectSection);
  const setStepStatus = useWorkspaceStore((state) => state.setStepStatus);
  const setCurrentStep = useWorkspaceStore((state) => state.setCurrentStep);

  const [activeTab, setActiveTab] = useState<UiUxTabKey>('visual-style');
  const [approvalError, setApprovalError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeProject || !activeProject.uiux.isApplicable) {
      return;
    }

    const needsStarterTemplate =
      activeProject.uiux.sitemap.length === 0 &&
      activeProject.uiux.wireframeNotes.length === 0 &&
      activeProject.uiux.userFlowMermaid.trim().length === 0;

    if (!needsStarterTemplate) {
      return;
    }

    updateProjectSection('uiux', {
      ...activeProject.uiux,
      sitemap: buildDefaultSitemap(activeProject),
      wireframeNotes: buildDefaultWireframeNotes(activeProject),
      userFlowMermaid: buildDefaultUserFlowMermaid(activeProject),
    });
  }, [activeProject, updateProjectSection]);

  if (!activeProject) {
    return null;
  }

  const { uiux } = activeProject;
  const isApproved = activeProject.stepStatuses[5] === 'APPROVED';
  const isRestApiProject = activeProject.discovery.platform === 'rest_api';

  const commitUiUxChange = (nextUiUx: ProjectUiUxSection) => {
    setApprovalError(null);
    updateProjectSection('uiux', nextUiUx);
  };

  const handleToggleNotApplicable = () => {
    const nextApplicable = !uiux.isApplicable;
    commitUiUxChange({ ...uiux, isApplicable: nextApplicable });
  };

  const handleResetUserFlowTemplate = () => {
    commitUiUxChange({
      ...uiux,
      userFlowMermaid: buildDefaultUserFlowMermaid(activeProject),
    });
  };

  const handleResetSitemapAndWireframe = () => {
    commitUiUxChange({
      ...uiux,
      sitemap: buildDefaultSitemap(activeProject),
      wireframeNotes: buildDefaultWireframeNotes(activeProject),
    });
  };

  const handleAddSitemapRow = () => {
    const nextRow: SitemapItem = { path: '/halaman-baru', title: '', purpose: '' };
    commitUiUxChange({ ...uiux, sitemap: [...uiux.sitemap, nextRow] });
  };

  const handleUpdateSitemapRow = (
    targetIndex: number,
    field: keyof SitemapItem,
    nextValue: string
  ) => {
    const nextSitemap = uiux.sitemap.map((item, index) =>
      index === targetIndex ? { ...item, [field]: nextValue } : item
    );
    commitUiUxChange({ ...uiux, sitemap: nextSitemap });
  };

  const handleDeleteSitemapRow = (targetIndex: number) => {
    commitUiUxChange({
      ...uiux,
      sitemap: uiux.sitemap.filter((_, index) => index !== targetIndex),
    });
  };

  const handleAddWireframeNote = () => {
    const nextNote: WireframeNote = { page: '', layout: '', components: [] };
    commitUiUxChange({ ...uiux, wireframeNotes: [...uiux.wireframeNotes, nextNote] });
  };

  const handleUpdateWireframeNote = (
    targetIndex: number,
    updates: Partial<WireframeNote>
  ) => {
    const nextNotes = uiux.wireframeNotes.map((item, index) =>
      index === targetIndex ? { ...item, ...updates } : item
    );
    commitUiUxChange({ ...uiux, wireframeNotes: nextNotes });
  };

  const handleDeleteWireframeNote = (targetIndex: number) => {
    commitUiUxChange({
      ...uiux,
      wireframeNotes: uiux.wireframeNotes.filter((_, index) => index !== targetIndex),
    });
  };

  const handleApproveStep = () => {
    const validationError = validateUiUxApproval(uiux);
    if (validationError) {
      setApprovalError(validationError);
      return;
    }

    setApprovalError(null);
    setStepStatus(5, 'APPROVED');
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">Stage 02 • Step 05</Badge>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <span
                className={
                  isApproved
                    ? 'h-2 w-2 rounded-full bg-status-done'
                    : 'h-2 w-2 rounded-full bg-status-draft'
                }
                aria-hidden="true"
              />
              <span>
                {!uiux.isApplicable ? 'N/A (Tidak Berlaku)' : isApproved ? 'Disetujui' : 'Draf'}
              </span>
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
            UI/UX Planner &amp; Alur Pengguna
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Rancang identitas visual (termasuk Ekstrak Gambar Referensi Jalur B), sitemap, catatan
            wireframe, dan diagram User Flow Mermaid.
          </p>
        </div>

        <Button
          type="button"
          variant={uiux.isApplicable ? 'outline' : 'secondary'}
          size="sm"
          onClick={handleToggleNotApplicable}
        >
          <Ban className="h-3.5 w-3.5" />
          <span>
            {uiux.isApplicable
              ? isRestApiProject
                ? 'Tandai Tidak Berlaku (N/A — REST API)'
                : 'Tandai Tidak Berlaku (N/A)'
              : 'Aktifkan Perencanaan UI/UX'}
          </span>
        </Button>
      </header>

      {!uiux.isApplicable ? (
        <Card className="p-6">
          <div className="flex flex-col items-start gap-3">
            <Badge variant="secondary">Step 05 Ditandai N/A</Badge>
            <h3 className="text-base font-semibold text-foreground">
              Perencanaan UI/UX Dilewati untuk Proyek Headless / REST API
            </h3>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Karena proyek Anda tidak memerlukan antarmuka grafis, Step 05 ditandai tidak berlaku
              (N/A) dan Anda dapat langsung menyetujui step ini untuk melanjutkan ke Step 06
              (Arsitektur Sistem &amp; API Endpoints).
            </p>
            <Button type="button" variant="outline" size="sm" onClick={handleToggleNotApplicable}>
              Aktifkan Kembali Step 05 UI/UX
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <div
            role="tablist"
            aria-label="Tab perencanaan UI/UX"
            className="grid grid-cols-1 gap-1 rounded-2xl border border-border bg-muted p-1 sm:grid-cols-3 sm:rounded-full"
          >
            {UIUX_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className="relative flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium cursor-pointer sm:rounded-full"
                >
                  {isActive ? (
                    <motion.span
                      layoutId="step05-uiux-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-primary sm:rounded-full"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span
                    className={cn(
                      'relative z-10 flex items-center gap-1.5 transition-colors',
                      isActive ? 'text-primary-foreground' : 'text-foreground'
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {activeTab === 'visual-style' ? (
            <div className="flex flex-col gap-5">
              <Card className="border-transparent bg-accent p-5 text-accent-foreground sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="max-w-xl">
                    <div className="flex items-center gap-2">
                      <ImageIcon className="h-4 w-4 text-accent-foreground" />
                      <span className="text-xs font-semibold uppercase tracking-wider text-accent-foreground/80">
                        Jalur B • Ekstrak Gambar Referensi UI
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-accent-foreground">
                      Punya screenshot atau inspirasi desain antarmuka?
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-accent-foreground/80">
                      Salin prompt khusus Jalur B, lampirkan 1–3 gambar referensi ke ChatGPT/Gemini,
                      lalu tempel hasilnya lewat Paste-Back agar token desain terisi otomatis.
                    </p>
                  </div>

                  <motion.div whileTap={{ scale: 0.98 }} className="shrink-0">
                    <Button type="button" onClick={onOpenVisualReferenceAi}>
                      <Sparkles className="h-4 w-4" />
                      <span>Salin Prompt Analisis Gambar UI</span>
                    </Button>
                  </motion.div>
                </div>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Catatan Gaya Referensi UI (Output Jalur B)
                  </CardTitle>
                  <CardDescription>
                    Terisi otomatis dari Paste-Back AI Eksternal Jalur B atau dapat Anda tulis
                    langsung secara manual.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Textarea
                    rows={5}
                    value={uiux.referenceStyleNotes}
                    onChange={(event) =>
                      commitUiUxChange({ ...uiux, referenceStyleNotes: event.target.value })
                    }
                    placeholder="Contoh: Sidebar kiri gelap (#121218), kanvas terang (#F7F8FA), kartu putih rounded-2xl, aksen pastel lembut dengan teks kontras tinggi..."
                    aria-label="Catatan gaya referensi UI"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Token Design System</CardTitle>
                  <CardDescription>
                    Pedoman visual yang akan disuntikkan langsung ke dokumen PRD dan Prompt
                    Antigravity.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Identitas Gaya Desain
                    </label>
                    <Input
                      value={uiux.designSystem.style}
                      onChange={(event) =>
                        commitUiUxChange({
                          ...uiux,
                          designSystem: { ...uiux.designSystem, style: event.target.value },
                        })
                      }
                      placeholder="Contoh: Obsidian & Frosted Minimalist SaaS"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Pasangan Tipografi
                    </label>
                    <Input
                      value={uiux.designSystem.typography}
                      onChange={(event) =>
                        commitUiUxChange({
                          ...uiux,
                          designSystem: { ...uiux.designSystem, typography: event.target.value },
                        })
                      }
                      placeholder="Contoh: Poppins & JetBrains Mono"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Warna Aksen / Primary CTA (Hex)
                    </label>
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-10 w-10 shrink-0 rounded-xl border border-border"
                        style={{ backgroundColor: uiux.designSystem.primaryColor || '#14141B' }}
                        aria-hidden="true"
                      />
                      <Input
                        value={uiux.designSystem.primaryColor}
                        onChange={(event) =>
                          commitUiUxChange({
                            ...uiux,
                            designSystem: {
                              ...uiux.designSystem,
                              primaryColor: event.target.value,
                            },
                          })
                        }
                        placeholder="#14141B"
                        className="font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-1.5">
                    <span className="text-xs font-medium text-muted-foreground">
                      Dukungan Dark Mode
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        commitUiUxChange({
                          ...uiux,
                          designSystem: {
                            ...uiux.designSystem,
                            darkModeSupported: !uiux.designSystem.darkModeSupported,
                          },
                        })
                      }
                      aria-pressed={uiux.designSystem.darkModeSupported}
                      className={cn(
                        'flex h-10 items-center justify-between rounded-xl border px-3.5 text-sm font-medium transition-colors cursor-pointer',
                        uiux.designSystem.darkModeSupported
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-card text-foreground hover:bg-muted'
                      )}
                    >
                      <span>
                        {uiux.designSystem.darkModeSupported
                          ? 'Mendukung Light & Dark Mode'
                          : 'Hanya Light Mode'}
                      </span>
                      <span
                        className={cn(
                          'h-2.5 w-2.5 rounded-full',
                          uiux.designSystem.darkModeSupported
                            ? 'bg-status-done'
                            : 'bg-muted-foreground/40'
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : null}

          {activeTab === 'sitemap-wireframe' ? (
            <div className="flex flex-col gap-5">
              <Card>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-base">
                      Peta Halaman / Sitemap ({uiux.sitemap.length})
                    </CardTitle>
                    <CardDescription>
                      Daftar rute utama aplikasi beserta tujuan setiap halaman.
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleResetSitemapAndWireframe}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset Default</span>
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={handleAddSitemapRow}>
                      <Plus className="h-3.5 w-3.5" />
                      <span>Tambah Halaman</span>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  {uiux.sitemap.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                      Belum ada rute pada Sitemap. Klik &ldquo;Tambah Halaman&rdquo; atau &ldquo;Reset
                      Default&rdquo;.
                    </p>
                  ) : (
                    uiux.sitemap.map((item, index) => (
                      <div
                        key={`sitemap-${index}`}
                        className="grid grid-cols-1 items-center gap-2.5 rounded-xl border border-border bg-muted/50 p-3 sm:grid-cols-12"
                      >
                        <Input
                          value={item.path}
                          onChange={(event) =>
                            handleUpdateSitemapRow(index, 'path', event.target.value)
                          }
                          placeholder="/dashboard"
                          className="h-9 font-mono text-xs sm:col-span-3"
                        />
                        <Input
                          value={item.title}
                          onChange={(event) =>
                            handleUpdateSitemapRow(index, 'title', event.target.value)
                          }
                          placeholder="Judul Halaman"
                          className="h-9 text-xs sm:col-span-3"
                        />
                        <Input
                          value={item.purpose}
                          onChange={(event) =>
                            handleUpdateSitemapRow(index, 'purpose', event.target.value)
                          }
                          placeholder="Tujuan utama halaman ini..."
                          className="h-9 text-xs sm:col-span-5"
                        />
                        <div className="flex justify-end sm:col-span-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => handleDeleteSitemapRow(index)}
                            aria-label={`Hapus rute ${item.path || index + 1}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-base">
                      Catatan Wireframe ({uiux.wireframeNotes.length})
                    </CardTitle>
                    <CardDescription>
                      Struktur tata letak dan komponen utama per halaman.
                    </CardDescription>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddWireframeNote}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Tambah Catatan</span>
                  </Button>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  {uiux.wireframeNotes.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                      Belum ada catatan wireframe.
                    </p>
                  ) : (
                    uiux.wireframeNotes.map((note, index) => (
                      <div
                        key={`wireframe-${index}`}
                        className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/50 p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Input
                            value={note.page}
                            onChange={(event) =>
                              handleUpdateWireframeNote(index, { page: event.target.value })
                            }
                            placeholder="Nama Halaman (misal: Dashboard Utama)"
                            className="h-9 max-w-sm text-xs font-semibold"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => handleDeleteWireframeNote(index)}
                            aria-label={`Hapus catatan wireframe ${note.page || index + 1}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          <div className="flex flex-col gap-1">
                            <label className="text-xs font-medium text-muted-foreground">
                              Struktur Layout
                            </label>
                            <Input
                              value={note.layout}
                              onChange={(event) =>
                                handleUpdateWireframeNote(index, { layout: event.target.value })
                              }
                              placeholder="Contoh: Sidebar kiri + Bento 3 kolom + Grid proyek"
                              className="h-9 text-xs"
                            />
                          </div>
                          <div className="flex flex-col gap-1">
                            <label className="text-xs font-medium text-muted-foreground">
                              Komponen Utama (pisahkan dengan koma)
                            </label>
                            <Input
                              value={note.components.join(', ')}
                              onChange={(event) =>
                                handleUpdateWireframeNote(index, {
                                  components: event.target.value
                                    .split(',')
                                    .map((part) => part.trim())
                                    .filter(Boolean),
                                })
                              }
                              placeholder="Header, Kartu Statistik, Form Editor"
                              className="h-9 text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          ) : null}

          {activeTab === 'user-flow' ? (
            <Card>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base">User Flow Diagram (Mermaid Split View)</CardTitle>
                  <CardDescription>
                    Edit sintaks Mermaid di sebelah kiri dan lihat pratinjau SVG secara real-time di
                    sebelah kanan.
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleResetUserFlowTemplate}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset ke Template Default</span>
                </Button>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="step05-mermaid-editor"
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Editor Sintaks Mermaid (JetBrains Mono)
                  </label>
                  <Textarea
                    id="step05-mermaid-editor"
                    rows={13}
                    value={uiux.userFlowMermaid}
                    onChange={(event) =>
                      commitUiUxChange({ ...uiux, userFlowMermaid: event.target.value })
                    }
                    placeholder={'flowchart TD\n  A[Mulai] --> B[Dashboard]'}
                    className="min-h-64 font-mono text-xs leading-relaxed"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    Pratinjau SVG Real-Time (securityLevel: strict)
                  </span>
                  <MermaidRenderer
                    code={uiux.userFlowMermaid}
                    onResetDefault={handleResetUserFlowTemplate}
                  />
                </div>
              </CardContent>
            </Card>
          ) : null}
        </>
      )}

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
        <Button type="button" variant="outline" onClick={() => setCurrentStep(4)}>
          Kembali ke Step 04
        </Button>

        <div className="flex flex-wrap items-center gap-2.5">
          <motion.div whileTap={{ scale: 0.98 }}>
            <Button
              type="button"
              variant={isApproved ? 'secondary' : 'default'}
              onClick={handleApproveStep}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {isApproved
                  ? 'Step 05 Disetujui'
                  : uiux.isApplicable
                    ? 'Setujui Step 05'
                    : 'Setujui Step 05 (N/A)'}
              </span>
            </Button>
          </motion.div>

          <Button type="button" variant="outline" onClick={() => setCurrentStep(6)}>
            <span>Lanjut ke Step 06</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
