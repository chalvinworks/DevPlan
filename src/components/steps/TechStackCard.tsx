import { useState } from 'react';
import { Check, Pencil } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { TechStackSelection } from '@/types/project';

interface TechStackCardProps {
  selection: TechStackSelection;
  isCoreDimension?: boolean;
  onUpdate: (updatedSelection: TechStackSelection) => void;
}

export function TechStackCard({
  selection,
  isCoreDimension = false,
  onUpdate,
}: TechStackCardProps) {
  const [isEditing, setIsEditing] = useState(false);

  const handleSwapWithAlternative = (alternativeName: string) => {
    const previousChosen = selection.chosen;
    const nextAlternatives = selection.alternatives
      .filter((item) => item !== alternativeName)
      .concat(previousChosen ? [previousChosen] : []);

    onUpdate({
      ...selection,
      chosen: alternativeName,
      alternatives: Array.from(new Set(nextAlternatives)),
    });
  };

  return (
    <Card
      className={cn(
        'flex flex-col justify-between gap-4 p-5 sm:p-6',
        isCoreDimension && 'border-foreground/15'
      )}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={isCoreDimension ? 'accent' : 'secondary'}>
                {selection.category}
              </Badge>
            </div>
            <h3 className="mt-2.5 text-base font-bold tracking-tight text-foreground">
              {selection.chosen || 'Belum dipilih'}
            </h3>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsEditing((prev) => !prev)}
            className="shrink-0"
          >
            {isEditing ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Selesai</span>
              </>
            ) : (
              <>
                <Pencil className="h-3.5 w-3.5" />
                <span>Ubah Pilihan</span>
              </>
            )}
          </Button>
        </div>

        {isEditing ? (
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/60 p-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">
                Pilihan Utama ({selection.category})
              </label>
              <Input
                value={selection.chosen}
                onChange={(event) => onUpdate({ ...selection, chosen: event.target.value })}
                placeholder="Ketik teknologi pilihan Anda..."
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">
                Alasan Pemilihan
              </label>
              <Textarea
                rows={3}
                value={selection.reason}
                onChange={(event) => onUpdate({ ...selection, reason: event.target.value })}
                placeholder="Mengapa teknologi ini dipilih untuk proyek Anda?"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">Estimasi Biaya</label>
              <Input
                value={selection.estimatedCost}
                onChange={(event) =>
                  onUpdate({ ...selection, estimatedCost: event.target.value })
                }
                placeholder="Contoh: Rp 0 (Open-Source / Free Tier)"
              />
            </div>
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-muted-foreground">{selection.reason}</p>
        )}

        <div className="grid grid-cols-1 gap-3 border-t border-border pt-3.5 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <span className="h-2 w-2 rounded-full bg-status-done" aria-hidden="true" />
              <span>Kelebihan</span>
            </span>
            <ul className="flex flex-col gap-1 text-xs leading-relaxed text-muted-foreground">
              {selection.pros.map((proItem, index) => (
                <li key={`${proItem}-${index}`}>• {proItem}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <span className="h-2 w-2 rounded-full bg-status-draft" aria-hidden="true" />
              <span>Kekurangan</span>
            </span>
            <ul className="flex flex-col gap-1 text-xs leading-relaxed text-muted-foreground">
              {selection.cons.map((conItem, index) => (
                <li key={`${conItem}-${index}`}>• {conItem}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-border pt-3.5">
        {selection.alternatives.length > 0 ? (
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Alternatif (Klik untuk ganti cepat)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {selection.alternatives.map((alternative) => (
                <button
                  key={alternative}
                  type="button"
                  onClick={() => handleSwapWithAlternative(alternative)}
                  className="rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-primary hover:text-primary-foreground cursor-pointer"
                >
                  {alternative}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="flex items-center justify-between gap-2 rounded-xl bg-muted px-3 py-2 text-xs">
          <span className="text-muted-foreground">Estimasi Biaya</span>
          <span className="font-mono font-semibold text-foreground">
            {selection.estimatedCost}
          </span>
        </div>
      </div>
    </Card>
  );
}
