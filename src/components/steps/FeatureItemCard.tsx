import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Trash2 } from 'lucide-react';
import { DiscoveryListField } from '@/components/steps/DiscoveryListField';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { ProjectFeature } from '@/types/project';

const SUGGESTED_TECH_SIGNALS: readonly string[] = [
  'offline',
  'auth',
  'realtime',
  'crud',
  'relational',
  'reporting',
  'search',
  'export',
];

interface FeatureItemCardProps {
  feature: ProjectFeature;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onChange: (updatedFeature: ProjectFeature) => void;
  onDelete: () => void;
}

export function FeatureItemCard({
  feature,
  isExpanded,
  onToggleExpand,
  onChange,
  onDelete,
}: FeatureItemCardProps) {
  const [customSignalInput, setCustomSignalInput] = useState('');

  const handleToggleSignal = (signal: string) => {
    const exists = feature.techSignals.includes(signal);
    const nextSignals = exists
      ? feature.techSignals.filter((item) => item !== signal)
      : [...feature.techSignals, signal];

    onChange({ ...feature, techSignals: nextSignals });
  };

  const handleAddCustomSignal = () => {
    const normalized = customSignalInput.trim().toLowerCase().replace(/\s+/g, '_');
    if (!normalized || feature.techSignals.includes(normalized)) {
      setCustomSignalInput('');
      return;
    }

    onChange({ ...feature, techSignals: [...feature.techSignals, normalized] });
    setCustomSignalInput('');
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
        >
          <span className="shrink-0 rounded-lg border border-border bg-muted px-2.5 py-1 font-mono text-xs font-semibold text-foreground">
            {feature.id}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="truncate text-sm font-semibold text-foreground sm:text-base">
                {feature.name || 'Fitur Baru Tanpa Nama'}
              </span>
              <Badge variant={feature.category === 'core' ? 'accent' : 'outline'}>
                {feature.category === 'core' ? 'Core' : 'Tambahan'}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {feature.acceptanceCriteria.length} Acceptance Criteria • {feature.techSignals.length}{' '}
              sinyal teknis
            </p>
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
          aria-label={`Hapus fitur ${feature.id}`}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <AnimatePresence initial={false}>
        {isExpanded ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-border"
          >
            <div className="flex flex-col gap-5 p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-medium text-muted-foreground">Nama Fitur</label>
                  <Input
                    value={feature.name}
                    onChange={(event) => onChange({ ...feature, name: event.target.value })}
                    placeholder="Contoh: Manajemen Invoice & Status Bayar"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-muted-foreground">Prioritas</span>
                  <div className="grid grid-cols-2 gap-1 rounded-full border border-border bg-muted p-1">
                    <button
                      type="button"
                      onClick={() => onChange({ ...feature, category: 'core' })}
                      className={cn(
                        'rounded-full py-1.5 text-xs font-medium transition-colors cursor-pointer',
                        feature.category === 'core'
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      Core
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange({ ...feature, category: 'additional' })}
                      className={cn(
                        'rounded-full py-1.5 text-xs font-medium transition-colors cursor-pointer',
                        feature.category === 'additional'
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      Tambahan
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Deskripsi Fitur
                  </label>
                  <Textarea
                    rows={2}
                    value={feature.description}
                    onChange={(event) => onChange({ ...feature, description: event.target.value })}
                    placeholder="Apa fungsi utama fitur ini?"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-muted-foreground">User Story</label>
                  <Textarea
                    rows={2}
                    value={feature.userStory}
                    onChange={(event) => onChange({ ...feature, userStory: event.target.value })}
                    placeholder="Sebagai [pengguna], saya ingin [aksi] agar [manfaat]..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Input</label>
                  <Input
                    value={feature.input}
                    onChange={(event) => onChange({ ...feature, input: event.target.value })}
                    placeholder="Data masukan fitur"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Proses</label>
                  <Input
                    value={feature.process}
                    onChange={(event) => onChange({ ...feature, process: event.target.value })}
                    placeholder="Logika pemrosesan utama"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Output</label>
                  <Input
                    value={feature.output}
                    onChange={(event) => onChange({ ...feature, output: event.target.value })}
                    placeholder="Hasil yang dilihat pengguna"
                  />
                </div>
              </div>

              <DiscoveryListField
                label="Acceptance Criteria"
                helperText="Syarat objektif yang menandakan fitur ini selesai dan lolos uji."
                placeholder="Contoh: Form menolak input kosong dengan pesan Bahasa Indonesia..."
                items={feature.acceptanceCriteria}
                onChange={(acceptanceCriteria) => onChange({ ...feature, acceptanceCriteria })}
              />

              <div className="flex flex-col gap-2">
                <div>
                  <span className="text-sm font-medium text-foreground">
                    Tag Sinyal Teknis (<code className="text-xs">techSignals</code>)
                  </span>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Digunakan oleh Tech &amp; DB Advisor (Step 04) untuk menyusun rekomendasi stack
                    dan basis data.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_TECH_SIGNALS.map((signal) => {
                    const isActive = feature.techSignals.includes(signal);
                    return (
                      <button
                        key={signal}
                        type="button"
                        onClick={() => handleToggleSignal(signal)}
                        aria-pressed={isActive}
                        className={cn(
                          'rounded-full border px-3 py-1 font-mono text-xs font-medium transition-colors cursor-pointer',
                          isActive
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-card text-foreground hover:bg-muted'
                        )}
                      >
                        {signal}
                      </button>
                    );
                  })}

                  {feature.techSignals
                    .filter((signal) => !SUGGESTED_TECH_SIGNALS.includes(signal))
                    .map((customSignal) => (
                      <button
                        key={customSignal}
                        type="button"
                        onClick={() => handleToggleSignal(customSignal)}
                        className="rounded-full border border-transparent bg-accent px-3 py-1 font-mono text-xs font-medium text-accent-foreground transition-opacity hover:opacity-85 cursor-pointer"
                        title="Klik untuk menghapus sinyal kustom"
                      >
                        {customSignal} ×
                      </button>
                    ))}
                </div>

                <div className="mt-1 flex max-w-sm gap-2">
                  <Input
                    value={customSignalInput}
                    onChange={(event) => setCustomSignalInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        handleAddCustomSignal();
                      }
                    }}
                    placeholder="Tambah tag sinyal kustom..."
                    className="h-9 text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddCustomSignal}
                    disabled={!customSignalInput.trim()}
                  >
                    Tambah
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </Card>
  );
}
