import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FolderOpen, PlusCircle, Search, Upload, X } from 'lucide-react';
import { DashboardBentoStats } from '@/components/dashboard/DashboardBentoStats';
import { DeleteProjectModal } from '@/components/dashboard/DeleteProjectModal';
import { ImportConflictModal } from '@/components/dashboard/ImportConflictModal';
import { ProjectCard } from '@/components/dashboard/ProjectCard';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  deleteProject,
  duplicateProject,
  exportAllProjectsToJson,
  exportProjectToJson,
  getProjectById,
  importProject,
  parseAndValidateImportedJson,
} from '@/lib/db/projectRepository';
import { useAllProjectsQuery } from '@/lib/hooks/useProjectQueries';
import { triggerTextFileDownload } from '@/lib/utils/fileDownload';
import { createSafeFileNameSlug, isProjectCompleted } from '@/lib/utils/projectMetrics';
import type { DevPlanProject } from '@/types/project';

interface FeedbackBannerState {
  tone: 'success' | 'error';
  message: string;
}

interface PendingImportConflict {
  existingProject: DevPlanProject;
  importedProject: DevPlanProject;
}

function filterProjectsByKeyword(
  projects: readonly DevPlanProject[],
  searchKeyword: string
): DevPlanProject[] {
  const normalizedQuery = searchKeyword.trim().toLowerCase();
  if (!normalizedQuery) {
    return [...projects];
  }

  return projects.filter((project) => {
    const searchableText = [
      project.discovery.name,
      project.discovery.description,
      project.discovery.platform,
    ]
      .join(' ')
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });
}

export function DashboardPage() {
  const { projects, isLoading } = useAllProjectsQuery();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState<FeedbackBannerState | null>(null);
  const [pendingConflict, setPendingConflict] = useState<PendingImportConflict | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<DevPlanProject | null>(null);
  const [isMutating, setIsMutating] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const completedProjectsCount = useMemo(
    () => projects.filter((project) => isProjectCompleted(project)).length,
    [projects]
  );

  const filteredProjects = useMemo(
    () => filterProjectsByKeyword(projects, searchKeyword),
    [projects, searchKeyword]
  );

  const handleTriggerImportDialog = () => {
    fileInputRef.current?.click();
  };

  const handleImportFileSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    event.target.value = '';

    if (!selectedFile) {
      return;
    }

    try {
      const rawJsonContent = await selectedFile.text();
      const validationResult = parseAndValidateImportedJson(rawJsonContent);

      if (!validationResult.success) {
        setFeedbackBanner({
          tone: 'error',
          message: validationResult.errorMessage,
        });
        return;
      }

      const existingProject = await getProjectById(validationResult.project.id);

      if (existingProject) {
        setPendingConflict({
          existingProject,
          importedProject: validationResult.project,
        });
        return;
      }

      await importProject(validationResult.project, 'overwrite');
      setFeedbackBanner({
        tone: 'success',
        message: `Proyek "${validationResult.project.discovery.name}" berhasil diimpor ke IndexedDB.`,
      });
    } catch {
      setFeedbackBanner({
        tone: 'error',
        message: 'Gagal membaca berkas yang dipilih. Pastikan berkas berformat .devplan.json.',
      });
    }
  };

  const handleResolveImportConflict = async (strategy: 'overwrite' | 'copy') => {
    if (!pendingConflict) {
      return;
    }

    setIsMutating(true);
    try {
      const savedProject = await importProject(pendingConflict.importedProject, strategy);
      const actionDescription =
        strategy === 'overwrite'
          ? `Proyek "${savedProject.discovery.name}" berhasil ditimpa.`
          : `Proyek diimpor sebagai salinan baru "${savedProject.discovery.name}".`;

      setFeedbackBanner({ tone: 'success', message: actionDescription });
      setPendingConflict(null);
    } catch {
      setFeedbackBanner({
        tone: 'error',
        message: 'Terjadi kesalahan saat menyimpan proyek hasil impor.',
      });
    } finally {
      setIsMutating(false);
    }
  };

  const handleDuplicateProject = async (projectId: string) => {
    try {
      const duplicatedProject = await duplicateProject(projectId);
      setFeedbackBanner({
        tone: 'success',
        message: `Salinan "${duplicatedProject.discovery.name}" berhasil dibuat.`,
      });
    } catch {
      setFeedbackBanner({
        tone: 'error',
        message: 'Gagal menduplikasi proyek. Silakan coba lagi.',
      });
    }
  };

  const handleExportSingleProject = (project: DevPlanProject) => {
    const serializedJson = exportProjectToJson(project);
    const fileSlug = createSafeFileNameSlug(project.discovery.name);
    triggerTextFileDownload(serializedJson, `${fileSlug}.devplan.json`);
    setFeedbackBanner({
      tone: 'success',
      message: `Berkas "${fileSlug}.devplan.json" berhasil diekspor.`,
    });
  };

  const handleBackupAllProjects = async () => {
    setIsBackingUp(true);
    try {
      const serializedBackup = await exportAllProjectsToJson();
      const dateStamp = new Date().toISOString().slice(0, 10);
      triggerTextFileDownload(serializedBackup, `devplan-backup-${dateStamp}.json`);
      setFeedbackBanner({
        tone: 'success',
        message: `Backup seluruh proyek (${projects.length} proyek) berhasil diunduh.`,
      });
    } catch {
      setFeedbackBanner({
        tone: 'error',
        message: 'Gagal membuat berkas backup seluruh proyek.',
      });
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleConfirmDeleteProject = async () => {
    if (!projectToDelete) {
      return;
    }

    setIsMutating(true);
    try {
      const deletedName = projectToDelete.discovery.name;
      await deleteProject(projectToDelete.id);
      setProjectToDelete(null);
      setFeedbackBanner({
        tone: 'success',
        message: `Proyek "${deletedName}" telah dihapus dari penyimpanan lokal.`,
      });
    } catch {
      setFeedbackBanner({
        tone: 'error',
        message: 'Gagal menghapus proyek dari IndexedDB.',
      });
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <section className="flex flex-col gap-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.devplan.json,application/json"
        onChange={handleImportFileSelected}
        className="hidden"
        aria-label="Pilih berkas .devplan.json untuk diimpor"
      />

      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Dashboard Proyek
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Kelola rencana perangkat lunak lokal Anda, ekspor backup, atau lanjutkan workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button type="button" variant="outline" onClick={handleTriggerImportDialog}>
            <Upload className="h-4 w-4" />
            <span>Import .devplan.json</span>
          </Button>
          <motion.div whileTap={{ scale: 0.98 }}>
            <Button asChild>
              <Link to="/new">
                <PlusCircle className="h-4 w-4" />
                <span>Proyek Baru</span>
              </Link>
            </Button>
          </motion.div>
        </div>
      </header>

      {feedbackBanner ? (
        <div
          role={feedbackBanner.tone === 'error' ? 'alert' : 'status'}
          className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3.5 text-sm text-foreground"
        >
          <div className="flex items-start gap-2.5">
            <span
              className={
                feedbackBanner.tone === 'error'
                  ? 'mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-status-error'
                  : 'mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-status-done'
              }
              aria-hidden="true"
            />
            <p className="leading-relaxed">{feedbackBanner.message}</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 shrink-0"
            onClick={() => setFeedbackBanner(null)}
            aria-label="Tutup pemberitahuan"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : null}

      <DashboardBentoStats
        totalProjects={projects.length}
        completedProjects={completedProjectsCount}
        inProgressProjects={Math.max(0, projects.length - completedProjectsCount)}
        onBackupAllProjects={handleBackupAllProjects}
        isBackingUp={isBackingUp}
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Daftar Proyek ({filteredProjects.length})
          </h2>

          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchKeyword}
              onChange={(event) => setSearchKeyword(event.target.value)}
              placeholder="Cari nama atau deskripsi proyek..."
              aria-label="Cari proyek"
              className="pl-10"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((skeletonId) => (
              <Card key={skeletonId} className="h-52 animate-pulse p-6">
                <div className="h-5 w-2/3 rounded-lg bg-muted" />
                <div className="mt-3 h-4 w-full rounded-lg bg-muted" />
                <div className="mt-2 h-4 w-4/5 rounded-lg bg-muted" />
              </Card>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <Card className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <FolderOpen className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-lg font-semibold tracking-tight text-foreground">
              Belum ada proyek tersimpan
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
              Mulai proyek perencanaan pertama Anda atau pulihkan rencana proyek dari berkas backup{' '}
              <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
                .devplan.json
              </code>
              .
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button asChild>
                <Link to="/new">
                  <PlusCircle className="h-4 w-4" />
                  <span>Buat Proyek Pertama</span>
                </Link>
              </Button>
              <Button type="button" variant="outline" onClick={handleTriggerImportDialog}>
                <Upload className="h-4 w-4" />
                <span>Import .devplan.json</span>
              </Button>
            </div>
          </Card>
        ) : filteredProjects.length === 0 ? (
          <Card className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <p className="text-base font-semibold text-foreground">
              Tidak ada proyek yang cocok dengan &ldquo;{searchKeyword}&rdquo;
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Coba kata kunci lain atau bersihkan filter pencarian.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => setSearchKeyword('')}
            >
              Reset Pencarian
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onDuplicate={handleDuplicateProject}
                onExportJson={handleExportSingleProject}
                onRequestDelete={setProjectToDelete}
              />
            ))}
          </div>
        )}
      </div>

      <ImportConflictModal
        existingProject={pendingConflict?.existingProject ?? null}
        importedProject={pendingConflict?.importedProject ?? null}
        isProcessing={isMutating}
        onResolveOverwrite={() => handleResolveImportConflict('overwrite')}
        onResolveCopy={() => handleResolveImportConflict('copy')}
        onCancel={() => setPendingConflict(null)}
      />

      <DeleteProjectModal
        project={projectToDelete}
        isDeleting={isMutating}
        onConfirmDelete={handleConfirmDeleteProject}
        onCancel={() => setProjectToDelete(null)}
      />
    </section>
  );
}
