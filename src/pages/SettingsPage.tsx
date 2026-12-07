import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Cpu,
  Download,
  HardDrive,
  Monitor,
  Moon,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import { useTheme } from '@/components/layout/ThemeProvider';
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
import {
  DEFAULT_APP_SETTINGS,
  deleteAllLocalData,
  exportAllProjectsToJson,
  getAppSettings,
  saveAppSettings,
} from '@/lib/db/projectRepository';
import { useAllProjectsQuery } from '@/lib/hooks/useProjectQueries';
import { triggerTextFileDownload } from '@/lib/utils/fileDownload';
import type { AppSettings, DefaultAiMode, ThemeMode } from '@/types/project';

const THEME_OPTIONS: readonly {
  mode: ThemeMode;
  label: string;
  description: string;
  icon: typeof Sun;
}[] = [
  { mode: 'light', label: 'Terang', description: 'Kanvas terang & sidebar gelap', icon: Sun },
  { mode: 'dark', label: 'Gelap', description: 'Permukaan obsidian hemat mata', icon: Moon },
  { mode: 'system', label: 'Sistem', description: 'Ikuti pengaturan perangkat', icon: Monitor },
];

const AI_MODE_OPTIONS: readonly {
  mode: DefaultAiMode;
  label: string;
  description: string;
  icon: typeof Cpu;
}[] = [
  {
    mode: 'manual',
    label: 'Mode 1 — Otomatis Lokal',
    description: 'Menggunakan Rule Engine & Database Advisor 100% offline tanpa AI eksternal.',
    icon: Cpu,
  },
  {
    mode: 'external',
    label: 'Mode 2 — Bantuan AI Eksternal',
    description: 'Menampilkan alur Salin Prompt & Paste-Back untuk ChatGPT/Gemini secara default.',
    icon: Sparkles,
  },
];

const DELETE_CONFIRMATION_KEYWORD = 'HAPUS';

function formatStorageBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const kilobytes = bytes / 1024;
  if (kilobytes < 1024) {
    return `${kilobytes.toFixed(1)} KB`;
  }

  return `${(kilobytes / 1024).toFixed(2)} MB`;
}

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { projects } = useAllProjectsQuery();
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [storageUsageLabel, setStorageUsageLabel] = useState<string>('Menghitung...');
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeletingAll, setIsDeletingAll] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadInitialSettings = async () => {
      try {
        const storedSettings = await getAppSettings();
        if (isMounted) {
          setSettings(storedSettings);
        }
      } catch {
        if (isMounted) {
          setStatusMessage({
            tone: 'error',
            text: 'Gagal memuat pengaturan dari IndexedDB.',
          });
        }
      }
    };

    const estimateLocalStorageUsage = async () => {
      if (typeof navigator === 'undefined' || !navigator.storage?.estimate) {
        if (isMounted) {
          setStorageUsageLabel('Tersedia (estimasi browser tidak didukung)');
        }
        return;
      }

      try {
        const estimate = await navigator.storage.estimate();
        if (!isMounted) {
          return;
        }

        const usedText = formatStorageBytes(estimate.usage ?? 0);
        const quotaText = estimate.quota ? formatStorageBytes(estimate.quota) : 'N/A';
        setStorageUsageLabel(`${usedText} terpakai dari kuota ${quotaText}`);
      } catch {
        if (isMounted) {
          setStorageUsageLabel('IndexedDB aktif');
        }
      }
    };

    void loadInitialSettings();
    void estimateLocalStorageUsage();

    return () => {
      isMounted = false;
    };
  }, [projects.length]);

  const handleSelectTheme = async (nextTheme: ThemeMode) => {
    const nextSettings: AppSettings = { ...settings, theme: nextTheme };
    setSettings(nextSettings);
    setTheme(nextTheme);

    try {
      await saveAppSettings(nextSettings);
      setStatusMessage({
        tone: 'success',
        text: 'Preferensi tema berhasil disimpan permanen ke IndexedDB.',
      });
    } catch {
      setStatusMessage({
        tone: 'error',
        text: 'Gagal menyimpan preferensi tema ke IndexedDB.',
      });
    }
  };

  const handleSelectDefaultAiMode = async (nextAiMode: DefaultAiMode) => {
    const nextSettings: AppSettings = { ...settings, defaultAiMode: nextAiMode };
    setSettings(nextSettings);

    try {
      await saveAppSettings(nextSettings);
      setStatusMessage({
        tone: 'success',
        text: 'Mode AI bawaan berhasil diperbarui di IndexedDB.',
      });
    } catch {
      setStatusMessage({
        tone: 'error',
        text: 'Gagal menyimpan pengaturan Mode AI.',
      });
    }
  };

  const handleBackupAllProjects = async () => {
    setIsBackingUp(true);
    try {
      const backupJson = await exportAllProjectsToJson();
      const dateStamp = new Date().toISOString().slice(0, 10);
      triggerTextFileDownload(backupJson, `devplan-backup-${dateStamp}.json`);
      setStatusMessage({
        tone: 'success',
        text: `Berhasil mengekspor backup seluruh proyek (${projects.length} proyek).`,
      });
    } catch {
      setStatusMessage({
        tone: 'error',
        text: 'Gagal mengekspor backup proyek lokal.',
      });
    } finally {
      setIsBackingUp(false);
    }
  };

  const isDeleteConfirmed = deleteConfirmText.trim() === DELETE_CONFIRMATION_KEYWORD;

  const handleDeleteAllLocalData = async () => {
    if (!isDeleteConfirmed) {
      return;
    }

    setIsDeletingAll(true);
    try {
      await deleteAllLocalData();
      setSettings(DEFAULT_APP_SETTINGS);
      setTheme(DEFAULT_APP_SETTINGS.theme);
      setDeleteConfirmText('');
      setStatusMessage({
        tone: 'success',
        text: 'Seluruh proyek dan pengaturan lokal telah dihapus bersih dari IndexedDB.',
      });
    } catch {
      setStatusMessage({
        tone: 'error',
        text: 'Terjadi kesalahan saat menghapus data lokal.',
      });
    } finally {
      setIsDeletingAll(false);
    }
  };

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Pengaturan &amp; Data Lokal
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Atur preferensi tema, mode AI bawaan, serta kelola penyimpanan IndexedDB browser Anda.
          </p>
        </div>
        <Badge variant="accent">Tersimpan di IndexedDB</Badge>
      </header>

      {statusMessage ? (
        <div
          role={statusMessage.tone === 'error' ? 'alert' : 'status'}
          className="flex items-center gap-2.5 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground"
        >
          <span
            className={
              statusMessage.tone === 'error'
                ? 'h-2.5 w-2.5 shrink-0 rounded-full bg-status-error'
                : 'h-2.5 w-2.5 shrink-0 rounded-full bg-status-done'
            }
            aria-hidden="true"
          />
          <span>{statusMessage.text}</span>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Tema Tampilan</CardTitle>
          <CardDescription>
            Pilih tampilan antarmuka yang paling nyaman. Perubahan langsung tersimpan permanen di
            IndexedDB.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = theme === option.mode;

            return (
              <button
                key={option.mode}
                type="button"
                onClick={() => void handleSelectTheme(option.mode)}
                aria-pressed={isSelected}
                className={
                  isSelected
                    ? 'flex flex-col items-start gap-2 rounded-2xl border border-primary bg-primary p-4 text-left text-primary-foreground transition-colors cursor-pointer'
                    : 'flex flex-col items-start gap-2 rounded-2xl border border-border bg-card p-4 text-left text-foreground transition-colors hover:bg-muted cursor-pointer'
                }
              >
                <Icon className="h-4 w-4" />
                <div>
                  <p className="text-sm font-semibold">{option.label}</p>
                  <p
                    className={
                      isSelected
                        ? 'mt-0.5 text-xs text-primary-foreground/80'
                        : 'mt-0.5 text-xs text-muted-foreground'
                    }
                  >
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Mode AI Default</CardTitle>
          <CardDescription>
            Tentukan alur kerja bawaan saat menyusun proyek baru di Workspace.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {AI_MODE_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = settings.defaultAiMode === option.mode;

            return (
              <button
                key={option.mode}
                type="button"
                onClick={() => void handleSelectDefaultAiMode(option.mode)}
                aria-pressed={isSelected}
                className={
                  isSelected
                    ? 'flex flex-col items-start gap-2.5 rounded-2xl border border-transparent bg-accent p-4 text-left text-accent-foreground transition-colors cursor-pointer'
                    : 'flex flex-col items-start gap-2.5 rounded-2xl border border-border bg-card p-4 text-left text-foreground transition-colors hover:bg-muted cursor-pointer'
                }
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <Icon className="h-4 w-4" />
                  {isSelected ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                      <span className="h-2 w-2 rounded-full bg-status-done" aria-hidden="true" />
                      <span>Aktif</span>
                    </span>
                  ) : null}
                </div>
                <div>
                  <p className="text-sm font-semibold">{option.label}</p>
                  <p
                    className={
                      isSelected
                        ? 'mt-1 text-xs leading-relaxed text-accent-foreground/80'
                        : 'mt-1 text-xs leading-relaxed text-muted-foreground'
                    }
                  >
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Penyimpanan Lokal &amp; Backup</CardTitle>
          <CardDescription>
            Seluruh data DevPlan berada di IndexedDB browser Anda dan tidak dikirim ke server mana
            pun.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
              <HardDrive className="h-5 w-5" />
            </span>
            <div className="text-sm">
              <p className="font-semibold text-foreground">{projects.length} proyek tersimpan</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{storageUsageLabel}</p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => void handleBackupAllProjects()}
            disabled={projects.length === 0 || isBackingUp}
          >
            <Download className="h-4 w-4" />
            <span>{isBackingUp ? 'Menyiapkan Backup...' : 'Backup Semua Proyek (.json)'}</span>
          </Button>
        </CardContent>
      </Card>

      <Card className="border-destructive/40">
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-status-error" aria-hidden="true" />
            <CardTitle>Zona Bahaya</CardTitle>
          </div>
          <CardDescription>
            Menghapus seluruh proyek dan pengaturan dari IndexedDB secara permanen. Unduh backup
            terlebih dahulu jika masih diperlukan.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted p-3.5 text-xs leading-relaxed text-foreground">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-status-error" />
            <span>
              Untuk melanjutkan penghapusan total, ketik kata{' '}
              <code className="rounded bg-card px-1.5 py-0.5 font-mono font-semibold text-foreground">
                HAPUS
              </code>{' '}
              secara persis pada kolom di bawah ini.
            </span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Input
              type="text"
              value={deleteConfirmText}
              onChange={(event) => setDeleteConfirmText(event.target.value)}
              placeholder='Ketik "HAPUS" untuk konfirmasi'
              aria-label="Konfirmasi hapus semua data lokal"
              className="sm:max-w-xs"
            />
            <Button
              type="button"
              variant="destructive"
              onClick={() => void handleDeleteAllLocalData()}
              disabled={!isDeleteConfirmed || isDeletingAll}
            >
              <Trash2 className="h-4 w-4" />
              <span>{isDeletingAll ? 'Menghapus Data...' : 'Hapus Semua Data Lokal'}</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
