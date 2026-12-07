import { Download, FolderKanban, HardDrive } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface DashboardBentoStatsProps {
  totalProjects: number;
  completedProjects: number;
  inProgressProjects: number;
  onBackupAllProjects: () => void;
  isBackingUp: boolean;
}

export function DashboardBentoStats({
  totalProjects,
  completedProjects,
  inProgressProjects,
  onBackupAllProjects,
  isBackingUp,
}: DashboardBentoStatsProps) {
  return (
    <section
      aria-label="Ringkasan statistik proyek"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <Card className="flex flex-col justify-between border-transparent bg-accent p-5 text-accent-foreground sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-accent-foreground">Total Proyek</span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/8 text-accent-foreground dark:bg-white/10">
            <FolderKanban className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-5">
          <p className="text-3xl font-bold tracking-tight text-accent-foreground">
            {totalProjects}
          </p>
          <p className="mt-1 text-xs text-accent-foreground/75">
            {inProgressProjects} proyek sedang dalam tahap perencanaan
          </p>
        </div>
      </Card>

      <Card className="flex flex-col justify-between p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-muted-foreground">Proyek Selesai</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs font-medium text-foreground">
            <span className="h-2 w-2 rounded-full bg-status-done" aria-hidden="true" />
            <span>11/11 Step</span>
          </span>
        </div>
        <div className="mt-5">
          <p className="text-3xl font-bold tracking-tight text-foreground">{completedProjects}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Seluruh dokumen PRD, roadmap, &amp; prompt disetujui
          </p>
        </div>
      </Card>

      <Card className="flex flex-col justify-between p-5 sm:col-span-2 sm:p-6 lg:col-span-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-muted-foreground">Penyimpanan Lokal</span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted text-foreground">
            <HardDrive className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <span className="h-2 w-2 rounded-full bg-status-done" aria-hidden="true" />
              <span>IndexedDB Aktif</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              100% privat di perangkat ini
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onBackupAllProjects}
            disabled={totalProjects === 0 || isBackingUp}
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isBackingUp ? 'Memproses...' : 'Backup Semua JSON'}</span>
          </Button>
        </div>
      </Card>
    </section>
  );
}
