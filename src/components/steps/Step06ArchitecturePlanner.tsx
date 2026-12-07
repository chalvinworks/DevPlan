import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Database,
  FolderTree,
  Network,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  Webhook,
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
import {
  generateDefaultApiEndpoints,
  generateDefaultArchitectureSection,
  generateDefaultErdMermaid,
  generateDefaultFolderStructure,
  generateDefaultSystemArchitectureMermaid,
  isIndexedDbSelected,
} from '@/engines/ruleEngine';
import { cn } from '@/lib/utils';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import type {
  ApiEndpointSpec,
  HttpMethod,
  ProjectArchitectureSection,
} from '@/types/project';

type ArchitectureTabKey = 'system-arch' | 'erd' | 'api-endpoints' | 'folder-structure';

const ARCHITECTURE_TABS: readonly {
  id: ArchitectureTabKey;
  label: string;
  icon: typeof Network;
}[] = [
  { id: 'system-arch', label: 'Arsitektur Sistem', icon: Network },
  { id: 'erd', label: 'ERD Database', icon: Database },
  { id: 'api-endpoints', label: 'API Endpoints', icon: Webhook },
  { id: 'folder-structure', label: 'Folder Structure', icon: FolderTree },
];

const HTTP_METHODS: readonly HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

function validateArchitectureApproval(architecture: ProjectArchitectureSection): string | null {
  const hasSystemDiagram = architecture.systemArchitectureMermaid.trim().length > 0;
  const hasErdDiagram = architecture.erdMermaid.trim().length > 0;
  const hasFolderStructure = architecture.folderStructure.trim().length > 0;

  if (!hasSystemDiagram || !hasErdDiagram || !hasFolderStructure) {
    return 'Pastikan Diagram Arsitektur Sistem, Diagram ERD, dan Folder Structure telah terisi sebelum menyetujui Step 06.';
  }

  return null;
}

export function Step06ArchitecturePlanner() {
  const activeProject = useWorkspaceStore((state) => state.activeProject);
  const updateProjectSection = useWorkspaceStore((state) => state.updateProjectSection);
  const setStepStatus = useWorkspaceStore((state) => state.setStepStatus);
  const setCurrentStep = useWorkspaceStore((state) => state.setCurrentStep);

  const [activeTab, setActiveTab] = useState<ArchitectureTabKey>('system-arch');
  const [approvalError, setApprovalError] = useState<string | null>(null);
  const [regeneratedNotice, setRegeneratedNotice] = useState(false);

  useEffect(() => {
    if (!activeProject) {
      return;
    }

    const { architecture } = activeProject;
    const isCompletelyEmpty =
      architecture.systemArchitectureMermaid.trim().length === 0 &&
      architecture.erdMermaid.trim().length === 0 &&
      architecture.apiEndpoints.length === 0 &&
      architecture.folderStructure.trim().length === 0;

    if (!isCompletelyEmpty) {
      return;
    }

    updateProjectSection('architecture', generateDefaultArchitectureSection(activeProject));
  }, [activeProject, updateProjectSection]);

  if (!activeProject) {
    return null;
  }

  const { architecture } = activeProject;
  const isApproved = activeProject.stepStatuses[6] === 'APPROVED';
  const usesIndexedDb = isIndexedDbSelected(activeProject);

  const commitArchitectureChange = (nextArchitecture: ProjectArchitectureSection) => {
    setApprovalError(null);
    updateProjectSection('architecture', nextArchitecture);
  };

  const handleRegenerateAllFromTechStack = () => {
    setApprovalError(null);
    setRegeneratedNotice(true);
    updateProjectSection('architecture', generateDefaultArchitectureSection(activeProject));
  };

  const handleResetSystemArch = () => {
    commitArchitectureChange({
      ...architecture,
      systemArchitectureMermaid: generateDefaultSystemArchitectureMermaid(activeProject),
    });
  };

  const handleResetErd = () => {
    commitArchitectureChange({
      ...architecture,
      erdMermaid: generateDefaultErdMermaid(activeProject),
    });
  };

  const handleResetApiEndpoints = () => {
    commitArchitectureChange({
      ...architecture,
      apiEndpoints: generateDefaultApiEndpoints(activeProject),
    });
  };

  const handleResetFolderStructure = () => {
    commitArchitectureChange({
      ...architecture,
      folderStructure: generateDefaultFolderStructure(activeProject),
    });
  };

  const handleAddEndpoint = () => {
    const newEndpoint: ApiEndpointSpec = {
      method: 'GET',
      path: '/api/v1/resource',
      description: '',
    };
    commitArchitectureChange({
      ...architecture,
      apiEndpoints: [...architecture.apiEndpoints, newEndpoint],
    });
  };

  const handleUpdateEndpoint = (
    targetIndex: number,
    updates: Partial<ApiEndpointSpec>
  ) => {
    const nextEndpoints = architecture.apiEndpoints.map((item, index) =>
      index === targetIndex ? { ...item, ...updates } : item
    );
    commitArchitectureChange({ ...architecture, apiEndpoints: nextEndpoints });
  };

  const handleDeleteEndpoint = (targetIndex: number) => {
    commitArchitectureChange({
      ...architecture,
      apiEndpoints: architecture.apiEndpoints.filter((_, index) => index !== targetIndex),
    });
  };

  const handleApproveStep = () => {
    const validationError = validateArchitectureApproval(architecture);
    if (validationError) {
      setApprovalError(validationError);
      return;
    }

    setApprovalError(null);
    setStepStatus(6, 'APPROVED');
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">Stage 02 • Step 06</Badge>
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
            Perencanaan Arsitektur Sistem &amp; Basis Data
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Template otomatis menyesuaikan pilihan Tech Stack &amp; Database Step 04 (
            {usesIndexedDb ? 'Mode Client-Side Store IndexedDB' : 'Mode Layanan & Database Terstruktur'}
            ).
          </p>
        </div>

        <Button type="button" variant="outline" size="sm" onClick={handleRegenerateAllFromTechStack}>
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Generate Ulang dari Step 04</span>
        </Button>
      </header>

      {regeneratedNotice ? (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-xs text-foreground"
        >
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-status-done" aria-hidden="true" />
            <span>Template Arsitektur, ERD, API Endpoints, dan Folder Structure telah disegarkan dari Step 04.</span>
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

      <div
        role="tablist"
        aria-label="Tab arsitektur sistem"
        className="grid grid-cols-2 gap-1 rounded-2xl border border-border bg-muted p-1 lg:grid-cols-4 lg:rounded-full"
      >
        {ARCHITECTURE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className="relative flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-medium cursor-pointer lg:rounded-full"
            >
              {isActive ? (
                <motion.span
                  layoutId="step06-arch-tab"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-primary lg:rounded-full"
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

      {activeTab === 'system-arch' ? (
        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base">Diagram Arsitektur Sistem (Mermaid)</CardTitle>
                <CardDescription>
                  Diagram dapat digeser horizontal dengan aman pada layar ponsel 360px.
                </CardDescription>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={handleResetSystemArch}>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Default</span>
              </Button>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="step06-system-arch-editor"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Editor Sintaks Mermaid (JetBrains Mono)
                </label>
                <Textarea
                  id="step06-system-arch-editor"
                  rows={12}
                  value={architecture.systemArchitectureMermaid}
                  onChange={(event) =>
                    commitArchitectureChange({
                      ...architecture,
                      systemArchitectureMermaid: event.target.value,
                    })
                  }
                  className="min-h-64 font-mono text-xs leading-relaxed"
                />
              </div>

              <div className="flex min-w-0 flex-col gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Pratinjau SVG Real-Time
                </span>
                <MermaidRenderer
                  code={architecture.systemArchitectureMermaid}
                  onResetDefault={handleResetSystemArch}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Ringkasan Interaksi Antar Lapisan</CardTitle>
              <CardDescription>
                Penjelasan alur komunikasi antara antarmuka, state, domain engine, dan basis data.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                rows={4}
                value={architecture.systemInteractions}
                onChange={(event) =>
                  commitArchitectureChange({
                    ...architecture,
                    systemInteractions: event.target.value,
                  })
                }
                placeholder="Jelaskan batas lapisan dan alur data utama sistem..."
                aria-label="Ringkasan interaksi antar lapisan sistem"
              />
            </CardContent>
          </Card>
        </div>
      ) : null}

      {activeTab === 'erd' ? (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="text-base">Entity Relationship Diagram (Mermaid)</CardTitle>
                <Badge variant="secondary">
                  {usesIndexedDb ? 'Client-Side Store (IndexedDB)' : 'Skema Database'}
                </Badge>
              </div>
              <CardDescription className="mt-1">
                Gunakan sintaks <code className="text-xs">erDiagram</code> untuk memetakan entitas
                dan relasi kunci.
              </CardDescription>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={handleResetErd}>
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Default</span>
            </Button>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="step06-erd-editor"
                className="text-xs font-medium text-muted-foreground"
              >
                Editor Sintaks erDiagram (JetBrains Mono)
              </label>
              <Textarea
                id="step06-erd-editor"
                rows={14}
                value={architecture.erdMermaid}
                onChange={(event) =>
                  commitArchitectureChange({ ...architecture, erdMermaid: event.target.value })
                }
                className="min-h-72 font-mono text-xs leading-relaxed"
              />
            </div>

            <div className="flex min-w-0 flex-col gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Pratinjau ERD Real-Time
              </span>
              <MermaidRenderer
                code={architecture.erdMermaid}
                onResetDefault={handleResetErd}
                className="min-h-72"
              />
            </div>
          </CardContent>
        </Card>
      ) : null}

      {activeTab === 'api-endpoints' ? (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">
                Kontrak API / Operasi Data ({architecture.apiEndpoints.length})
              </CardTitle>
              <CardDescription>
                {usesIndexedDb
                  ? 'Karena proyek memakai IndexedDB lokal, daftar ini mencatat kontrak operasi repository lokal (atau endpoint opsional).'
                  : 'Tentukan HTTP Method, Path, dan deskripsi setiap endpoint layanan.'}
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={handleResetApiEndpoints}>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Default</span>
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={handleAddEndpoint}>
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Endpoint</span>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {architecture.apiEndpoints.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                Belum ada endpoint terdaftar. Klik &ldquo;Tambah Endpoint&rdquo; untuk menambahkan.
              </p>
            ) : (
              architecture.apiEndpoints.map((endpoint, index) => (
                <div
                  key={`endpoint-${index}`}
                  className="grid grid-cols-1 items-center gap-2.5 rounded-2xl border border-border bg-muted/50 p-3.5 sm:grid-cols-12"
                >
                  <select
                    value={endpoint.method}
                    onChange={(event) =>
                      handleUpdateEndpoint(index, { method: event.target.value as HttpMethod })
                    }
                    aria-label={`Metode HTTP endpoint ${index + 1}`}
                    className="h-9 rounded-xl border border-input bg-card px-2.5 font-mono text-xs font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:col-span-2"
                  >
                    {HTTP_METHODS.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>

                  <Input
                    value={endpoint.path}
                    onChange={(event) =>
                      handleUpdateEndpoint(index, { path: event.target.value })
                    }
                    placeholder="/api/v1/items/:id"
                    aria-label={`Path endpoint ${index + 1}`}
                    className="h-9 font-mono text-xs sm:col-span-4"
                  />

                  <Input
                    value={endpoint.description}
                    onChange={(event) =>
                      handleUpdateEndpoint(index, { description: event.target.value })
                    }
                    placeholder="Deskripsi fungsi endpoint..."
                    aria-label={`Deskripsi endpoint ${index + 1}`}
                    className="h-9 text-xs sm:col-span-5"
                  />

                  <div className="flex justify-end sm:col-span-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDeleteEndpoint(index)}
                      aria-label={`Hapus endpoint ${endpoint.path || index + 1}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      ) : null}

      {activeTab === 'folder-structure' ? (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">Struktur Folder Source Code</CardTitle>
              <CardDescription>
                Menjadi pedoman struktur direktori saat prompt dieksekusi di Antigravity.
              </CardDescription>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={handleResetFolderStructure}>
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Default</span>
            </Button>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="step06-folder-editor"
                className="text-xs font-medium text-muted-foreground"
              >
                Editor Struktur Folder (JetBrains Mono)
              </label>
              <Textarea
                id="step06-folder-editor"
                rows={15}
                value={architecture.folderStructure}
                onChange={(event) =>
                  commitArchitectureChange({
                    ...architecture,
                    folderStructure: event.target.value,
                  })
                }
                className="min-h-72 font-mono text-xs leading-relaxed"
              />
            </div>

            <div className="flex min-w-0 flex-col gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Pratinjau Pohon Folder
              </span>
              <pre className="min-h-72 overflow-x-auto rounded-2xl border border-border bg-muted p-4 font-mono text-xs leading-relaxed text-foreground">
                {architecture.folderStructure || 'Belum ada struktur folder.'}
              </pre>
            </div>
          </CardContent>
        </Card>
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
        <Button type="button" variant="outline" onClick={() => setCurrentStep(5)}>
          Kembali ke Step 05
        </Button>

        <div className="flex flex-wrap items-center gap-2.5">
          <motion.div whileTap={{ scale: 0.98 }}>
            <Button
              type="button"
              variant={isApproved ? 'secondary' : 'default'}
              onClick={handleApproveStep}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isApproved ? 'Step 06 Disetujui' : 'Setujui Step 06'}</span>
            </Button>
          </motion.div>

          <Button type="button" variant="outline" onClick={() => setCurrentStep(7)}>
            <span>Lanjut ke Step 07</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
