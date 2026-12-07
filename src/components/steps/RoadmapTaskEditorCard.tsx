import { useState } from 'react';
import { ChevronDown, Plus, Trash2, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { ProjectFeature, RoadmapTask } from '@/types/project';

interface RoadmapTaskEditorCardProps {
  task: RoadmapTask;
  availableDependencyTasks: readonly { id: string; title: string }[];
  availableFeatures: readonly ProjectFeature[];
  onChange: (updatedTask: RoadmapTask) => void;
  onToggleDependency: (dependencyId: string) => void;
  onDelete: () => void;
}

export function RoadmapTaskEditorCard({
  task,
  availableDependencyTasks,
  availableFeatures,
  onChange,
  onToggleDependency,
  onDelete,
}: RoadmapTaskEditorCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [newAcText, setNewAcText] = useState('');

  const handleAddAcceptanceCriterion = () => {
    const trimmed = newAcText.trim();
    if (!trimmed) {
      return;
    }

    const nextAcId = `AC-${String(task.acceptanceCriteria.length + 1).padStart(2, '0')}`;
    onChange({
      ...task,
      acceptanceCriteria: [
        ...task.acceptanceCriteria,
        { id: nextAcId, text: trimmed, checked: false },
      ],
    });
    setNewAcText('');
  };

  const handleRemoveAcceptanceCriterion = (criterionId: string) => {
    onChange({
      ...task,
      acceptanceCriteria: task.acceptanceCriteria.filter((item) => item.id !== criterionId),
    });
  };

  const handleToggleRelatedFeature = (featureId: string) => {
    const exists = task.relatedFeatureIds.includes(featureId);
    const nextIds = exists
      ? task.relatedFeatureIds.filter((id) => id !== featureId)
      : [...task.relatedFeatureIds, featureId];
    onChange({ ...task, relatedFeatureIds: nextIds });
  };

  return (
    <div className="rounded-2xl border border-border bg-card">
      <div className="flex items-center justify-between gap-2 p-3.5 sm:p-4">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
        >
          <span className="shrink-0 rounded-lg border border-border bg-muted px-2 py-0.5 font-mono text-xs font-semibold text-foreground">
            {task.id}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">
              {task.title || 'Task Tanpa Judul'}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
              <span>{task.acceptanceCriteria.length} AC</span>
              {task.dependencies.length > 0 ? (
                <>
                  <span>•</span>
                  <span className="font-mono">Dep: {task.dependencies.join(', ')}</span>
                </>
              ) : null}
              {task.relatedFeatureIds.length > 0 ? (
                <>
                  <span>•</span>
                  <span className="font-mono">{task.relatedFeatureIds.join(', ')}</span>
                </>
              ) : null}
            </div>
          </div>
          <ChevronDown
            className={cn(
              'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200',
              isExpanded && 'rotate-180'
            )}
          />
        </button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
          onClick={onDelete}
          aria-label={`Hapus ${task.id}`}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      {isExpanded ? (
        <div className="flex flex-col gap-4 border-t border-border p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">Judul Task</label>
              <Input
                value={task.title}
                onChange={(event) => onChange({ ...task, title: event.target.value })}
                placeholder="Contoh: Implementasi FT-01 Dashboard"
                className="h-9 text-xs"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">
                Expected Output (Wajib)
              </label>
              <Input
                value={task.expectedOutput}
                onChange={(event) => onChange({ ...task, expectedOutput: event.target.value })}
                placeholder="Output konkret yang dihasilkan setelah task selesai..."
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-muted-foreground">Deskripsi Teknis</label>
            <Textarea
              rows={2}
              value={task.description}
              onChange={(event) => onChange({ ...task, description: event.target.value })}
              placeholder="Rincian pekerjaan teknis yang harus dilakukan..."
              className="text-xs"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              Dependensi Task (Otomatis dicek dari Circular Dependency)
            </span>
            {availableDependencyTasks.length === 0 ? (
              <p className="text-xs text-muted-foreground">Belum ada task lain untuk dijadikan dependensi.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {availableDependencyTasks.map((depTask) => {
                  const isSelected = task.dependencies.includes(depTask.id);
                  return (
                    <button
                      key={depTask.id}
                      type="button"
                      onClick={() => onToggleDependency(depTask.id)}
                      aria-pressed={isSelected}
                      title={depTask.title}
                      className={cn(
                        'rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer',
                        isSelected
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-muted text-foreground hover:bg-card'
                      )}
                    >
                      {depTask.id}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {availableFeatures.length > 0 ? (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Fitur Terkait (Step 03)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {availableFeatures.map((feature) => {
                  const isLinked = task.relatedFeatureIds.includes(feature.id);
                  return (
                    <button
                      key={feature.id}
                      type="button"
                      onClick={() => handleToggleRelatedFeature(feature.id)}
                      aria-pressed={isLinked}
                      className="cursor-pointer"
                    >
                      <Badge variant={isLinked ? 'accent' : 'outline'}>
                        {feature.id} • {feature.name.slice(0, 24)}
                      </Badge>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Acceptance Criteria ({task.acceptanceCriteria.length})
            </span>
            <div className="flex gap-2">
              <Input
                value={newAcText}
                onChange={(event) => setNewAcText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    handleAddAcceptanceCriterion();
                  }
                }}
                placeholder="Tambah syarat lulus task..."
                className="h-9 text-xs"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddAcceptanceCriterion}
                disabled={!newAcText.trim()}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah</span>
              </Button>
            </div>

            {task.acceptanceCriteria.length > 0 ? (
              <ul className="flex flex-col gap-1.5">
                {task.acceptanceCriteria.map((criterion) => (
                  <li
                    key={criterion.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted px-3 py-2 text-xs text-foreground"
                  >
                    <span className="min-w-0 flex-1 break-words">{criterion.text}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveAcceptanceCriterion(criterion.id)}
                      aria-label={`Hapus ${criterion.id}`}
                      className="text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
