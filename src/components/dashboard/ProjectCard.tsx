import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Clock, Copy, Download, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  calculateProjectCompletionPercentage,
  countApprovedSteps,
  formatRelativeUpdatedTime,
  getPlatformDisplayLabel,
  isProjectCompleted,
} from '@/lib/utils/projectMetrics';
import type { DevPlanProject } from '@/types/project';

interface ProjectCardProps {
  project: DevPlanProject;
  onDuplicate: (projectId: string) => void;
  onExportJson: (project: DevPlanProject) => void;
  onRequestDelete: (project: DevPlanProject) => void;
}

export function ProjectCard({
  project,
  onDuplicate,
  onExportJson,
  onRequestDelete,
}: ProjectCardProps) {
  const completionPercentage = calculateProjectCompletionPercentage(project);
  const approvedSteps = countApprovedSteps(project);
  const isCompleted = isProjectCompleted(project);
  const platformLabel = getPlatformDisplayLabel(project.discovery.platform);
  const updatedTimeLabel = formatRelativeUpdatedTime(project.updatedAt);

  return (
    <Card className="flex flex-col justify-between gap-5 p-5 transition-colors hover:border-foreground/20 sm:p-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span
                className={
                  isCompleted
                    ? 'h-2 w-2 shrink-0 rounded-full bg-status-done'
                    : 'h-2 w-2 shrink-0 rounded-full bg-status-draft'
                }
                aria-hidden="true"
              />
              <h2 className="truncate text-base font-semibold tracking-tight text-foreground">
                {project.discovery.name}
              </h2>
            </div>
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {project.discovery.description || 'Belum ada deskripsi proyek.'}
            </p>
          </div>
          <Badge variant="outline" className="shrink-0">
            {platformLabel}
          </Badge>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-muted-foreground">
              Progres • {approvedSteps}/11 Step
            </span>
            <span className="font-mono font-medium text-foreground">{completionPercentage}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${completionPercentage}%` }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="h-full rounded-full bg-primary"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-border pt-4">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            <span>Diubah {updatedTimeLabel}</span>
          </span>
          <span className="font-mono">Step {String(project.currentStep).padStart(2, '0')}</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button asChild size="sm" className="flex-1 sm:flex-none">
            <Link to={`/workspace/${project.id}`}>
              <span>Buka Workspace</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>

          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onDuplicate(project.id)}
              title="Duplikat proyek"
              aria-label={`Duplikat proyek ${project.discovery.name}`}
            >
              <Copy className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onExportJson(project)}
              title="Export .devplan.json"
              aria-label={`Export JSON proyek ${project.discovery.name}`}
            >
              <Download className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
              onClick={() => onRequestDelete(project)}
              title="Hapus proyek"
              aria-label={`Hapus proyek ${project.discovery.name}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
