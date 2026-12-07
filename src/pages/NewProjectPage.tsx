import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { DiscoveryListField } from '@/components/steps/DiscoveryListField';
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
import { PROJECT_PRESETS, type ProjectPreset } from '@/data/presets';
import { createProjectFromDiscovery } from '@/engines/ruleEngine';
import { saveProject } from '@/lib/db/projectRepository';
import { projectDiscoveryFormSchema } from '@/lib/validators/projectSchema';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import type {
  ComplexityLevel,
  ExperienceLevel,
  PlatformType,
  ProjectDiscovery,
} from '@/types/project';

const PLATFORM_OPTIONS: readonly { value: PlatformType; label: string; note: string }[] = [
  { value: 'web_app', label: 'Web App', note: 'Browser desktop & mobile' },
  { value: 'mobile_app', label: 'Mobile App', note: 'Android / lintas perangkat' },
  { value: 'rest_api', label: 'REST API', note: 'Backend service tanpa UI' },
  { value: 'custom', label: 'Custom', note: 'CLI, desktop, atau hybrid' },
];

const COMPLEXITY_OPTIONS: readonly { value: ComplexityLevel; label: string }[] = [
  { value: 'sederhana', label: 'Sederhana' },
  { value: 'menengah', label: 'Menengah' },
  { value: 'kompleks', label: 'Kompleks' },
];

const EXPERIENCE_OPTIONS: readonly { value: ExperienceLevel; label: string }[] = [
  { value: 'pemula', label: 'Pemula' },
  { value: 'menengah', label: 'Menengah' },
  { value: 'mahir', label: 'Mahir' },
];

const EMPTY_DISCOVERY_DEFAULTS: ProjectDiscovery = {
  name: '',
  description: '',
  objectives: [],
  problemStatement: '',
  targetUsers: [],
  platform: 'web_app',
  complexity: 'sederhana',
  experience: 'menengah',
};

function generateNewProjectId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `devplan-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function NewProjectPage() {
  const navigate = useNavigate();
  const setActiveProject = useWorkspaceStore((state) => state.setActiveProject);
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [submitErrorMessage, setSubmitErrorMessage] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProjectDiscovery>({
    resolver: zodResolver(projectDiscoveryFormSchema),
    defaultValues: EMPTY_DISCOVERY_DEFAULTS,
    mode: 'onBlur',
  });

  const descriptionValue = watch('description');

  const handleApplyPreset = (preset: ProjectPreset) => {
    setSelectedPresetId(preset.id);
    setSubmitErrorMessage(null);
    reset(structuredClone(preset.discovery));
  };

  const handleResetForm = () => {
    setSelectedPresetId(null);
    setSubmitErrorMessage(null);
    reset(EMPTY_DISCOVERY_DEFAULTS);
  };

  const handleCreateProjectSubmit = async (validatedDiscovery: ProjectDiscovery) => {
    setSubmitErrorMessage(null);

    try {
      const projectId = generateNewProjectId();
      const createdAtIso = new Date().toISOString();
      const generatedProject = createProjectFromDiscovery(
        validatedDiscovery,
        projectId,
        createdAtIso
      );
      const savedProject = await saveProject(generatedProject);

      setActiveProject(savedProject);
      navigate(`/workspace/${savedProject.id}`);
    } catch {
      setSubmitErrorMessage(
        'Gagal menyimpan proyek baru ke IndexedDB. Pastikan penyimpanan browser aktif.'
      );
    }
  };

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="accent">Stage 01 • Step 01</Badge>
            <span className="text-xs text-muted-foreground">Discovery Wizard</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Buat Proyek Baru
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Pilih preset cepat atau isi detail ide Anda untuk menghasilkan draf analisis &amp; fitur
            secara otomatis.
          </p>
        </div>

        <Button asChild variant="outline" size="sm" className="self-start sm:self-center">
          <Link to="/dashboard">
            <ArrowLeft className="h-4 w-4" />
            <span>Dashboard</span>
          </Link>
        </Button>
      </header>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4" />
              <span>Preset Cepat (Opsional)</span>
            </CardTitle>
            <CardDescription>
              Klik salah satu preset untuk langsung mengisi formulir dengan contoh realistis yang
              bisa Anda ubah.
            </CardDescription>
          </div>
          {selectedPresetId ? (
            <Button type="button" variant="ghost" size="sm" onClick={handleResetForm}>
              Kosongkan
            </Button>
          ) : null}
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PROJECT_PRESETS.map((preset) => {
            const isSelected = selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                aria-pressed={isSelected}
                className={
                  isSelected
                    ? 'flex flex-col items-start gap-1.5 rounded-2xl border border-transparent bg-accent p-4 text-left text-accent-foreground transition-colors cursor-pointer'
                    : 'flex flex-col items-start gap-1.5 rounded-2xl border border-border bg-card p-4 text-left text-foreground transition-colors hover:bg-muted cursor-pointer'
                }
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{preset.label}</span>
                  <span
                    className={
                      isSelected
                        ? 'rounded-full bg-black/10 px-2.5 py-0.5 text-[11px] font-medium text-accent-foreground dark:bg-white/15'
                        : 'rounded-full border border-border px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground'
                    }
                  >
                    {preset.badge}
                  </span>
                </div>
                <p
                  className={
                    isSelected
                      ? 'text-xs leading-relaxed text-accent-foreground/80'
                      : 'text-xs leading-relaxed text-muted-foreground'
                  }
                >
                  {preset.summary}
                </p>
              </button>
            );
          })}
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit(handleCreateProjectSubmit)} noValidate className="flex flex-col gap-6">
        {submitErrorMessage ? (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground"
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-status-error" aria-hidden="true" />
            <span>{submitErrorMessage}</span>
          </div>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Informasi Dasar Proyek</CardTitle>
            <CardDescription>
              Jelaskan identitas proyek, latar masalah, dan siapa pengguna utamanya.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="project-name" className="text-sm font-medium text-foreground">
                Nama Proyek
              </label>
              <Input
                id="project-name"
                type="text"
                placeholder="Contoh: KasirKu SaaS — Manajemen Invoice UMKM"
                aria-invalid={Boolean(errors.name)}
                {...register('name')}
              />
              {errors.name?.message ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.name.message}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="project-description"
                  className="text-sm font-medium text-foreground"
                >
                  Deskripsi Singkat Proyek
                </label>
                <span className="font-mono text-xs text-muted-foreground">
                  {descriptionValue.trim().length}/20 min
                </span>
              </div>
              <Textarea
                id="project-description"
                rows={3}
                placeholder="Jelaskan apa yang dibangun aplikasi ini dan manfaat utamanya (minimal 20 karakter)..."
                aria-invalid={Boolean(errors.description)}
                {...register('description')}
              />
              {errors.description?.message ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.description.message}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="project-problem" className="text-sm font-medium text-foreground">
                Pernyataan Masalah
              </label>
              <Textarea
                id="project-problem"
                rows={3}
                placeholder="Masalah konkret apa yang ingin diselesaikan oleh aplikasi ini?"
                aria-invalid={Boolean(errors.problemStatement)}
                {...register('problemStatement')}
              />
              {errors.problemStatement?.message ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.problemStatement.message}
                </p>
              ) : null}
            </div>

            <Controller
              control={control}
              name="objectives"
              render={({ field }) => (
                <DiscoveryListField
                  label="Tujuan Utama Proyek"
                  helperText="Tambahkan minimal 1 target terukur yang ingin dicapai oleh MVP."
                  placeholder="Contoh: Mempercepat pembuatan invoice pelanggan..."
                  items={field.value}
                  errorMessage={errors.objectives?.message}
                  onChange={field.onChange}
                />
              )}
            />

            <Controller
              control={control}
              name="targetUsers"
              render={({ field }) => (
                <DiscoveryListField
                  label="Target Pengguna"
                  helperText="Tambahkan minimal 1 kelompok pengguna utama."
                  placeholder="Contoh: Pemilik UMKM, Admin Inventaris..."
                  items={field.value}
                  errorMessage={errors.targetUsers?.message}
                  onChange={field.onChange}
                />
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Karakteristik Teknis</CardTitle>
            <CardDescription>
              Pilihan ini memengaruhi draf fitur awal, rekomendasi stack/database, dan opsi UI/UX.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <Controller
              control={control}
              name="platform"
              render={({ field }) => (
                <div className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-foreground">Target Platform</span>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {PLATFORM_OPTIONS.map((option) => {
                      const isSelected = field.value === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => field.onChange(option.value)}
                          aria-pressed={isSelected}
                          className={
                            isSelected
                              ? 'flex flex-col items-start rounded-xl border border-primary bg-primary px-4 py-3 text-left text-primary-foreground transition-colors cursor-pointer'
                              : 'flex flex-col items-start rounded-xl border border-border bg-card px-4 py-3 text-left text-foreground transition-colors hover:bg-muted cursor-pointer'
                          }
                        >
                          <span className="text-sm font-semibold">{option.label}</span>
                          <span
                            className={
                              isSelected
                                ? 'mt-0.5 text-xs text-primary-foreground/80'
                                : 'mt-0.5 text-xs text-muted-foreground'
                            }
                          >
                            {option.note}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Controller
                control={control}
                name="complexity"
                render={({ field }) => (
                  <div className="flex flex-col gap-2">
                    <span className="text-sm font-medium text-foreground">Tingkat Kompleksitas</span>
                    <div className="grid grid-cols-3 gap-1.5 rounded-full border border-border bg-muted p-1">
                      {COMPLEXITY_OPTIONS.map((option) => {
                        const isSelected = field.value === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => field.onChange(option.value)}
                            aria-pressed={isSelected}
                            className={
                              isSelected
                                ? 'rounded-full bg-primary px-2.5 py-2 text-xs font-medium text-primary-foreground transition-colors cursor-pointer'
                                : 'rounded-full px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer'
                            }
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              />

              <Controller
                control={control}
                name="experience"
                render={({ field }) => (
                  <div className="flex flex-col gap-2">
                    <span className="text-sm font-medium text-foreground">Pengalaman Developer</span>
                    <div className="grid grid-cols-3 gap-1.5 rounded-full border border-border bg-muted p-1">
                      {EXPERIENCE_OPTIONS.map((option) => {
                        const isSelected = field.value === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => field.onChange(option.value)}
                            aria-pressed={isSelected}
                            className={
                              isSelected
                                ? 'rounded-full bg-primary px-2.5 py-2 text-xs font-medium text-primary-foreground transition-colors cursor-pointer'
                                : 'rounded-full px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer'
                            }
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button asChild variant="outline">
            <Link to="/dashboard">Batal</Link>
          </Button>

          <motion.div whileTap={{ scale: 0.98 }}>
            <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
              <span>
                {isSubmitting
                  ? 'Menyusun Workspace...'
                  : 'Buat Workspace & Generate Analisis'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </motion.div>
        </div>
      </form>
    </section>
  );
}
