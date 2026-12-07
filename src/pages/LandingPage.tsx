import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Database,
  FileArchive,
  Moon,
  Sparkles,
  Sun,
  type LucideIcon,
} from 'lucide-react';
import { useTheme } from '@/components/layout/ThemeProvider';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface WorkflowStagePreview {
  stage: string;
  title: string;
  steps: string;
  summary: string;
  statusTone: 'done' | 'draft';
}

interface FeatureHighlight {
  title: string;
  description: string;
  icon: LucideIcon;
}

const WORKFLOW_STAGES: readonly WorkflowStagePreview[] = [
  {
    stage: 'Stage 01',
    title: 'Discover',
    steps: 'Step 01–02',
    summary: 'Rumuskan ide, target pengguna, risiko, serta batasan ruang lingkup proyek.',
    statusTone: 'done',
  },
  {
    stage: 'Stage 02',
    title: 'Design',
    steps: 'Step 03–06',
    summary: 'Susun fitur, saran stack & database gratis, UI/UX, serta diagram Mermaid.',
    statusTone: 'done',
  },
  {
    stage: 'Stage 03',
    title: 'Blueprint',
    steps: 'Step 07–09',
    summary: 'Kompilasi PRD Markdown otomatis, roadmap fase, dan 3-level prompt Antigravity.',
    statusTone: 'draft',
  },
  {
    stage: 'Stage 04',
    title: 'Execute',
    steps: 'Step 10–11',
    summary: 'Pantau progres task dengan Quality Gate, test case, dan checklist rilis.',
    statusTone: 'draft',
  },
];

const FEATURE_HIGHLIGHTS: readonly FeatureHighlight[] = [
  {
    title: 'Hybrid AI 2 Mode',
    description:
      'Gunakan mesin aturan lokal otomatis secara instan atau perluas hasil dengan jembatan prompt ChatGPT/Gemini tanpa biaya API.',
    icon: Sparkles,
  },
  {
    title: 'Penyimpanan Lokal IndexedDB',
    description:
      'Seluruh rencana proyek tersimpan permanen di browser Anda dengan auto-save 500ms serta backup portabel .devplan.json.',
    icon: Database,
  },
  {
    title: 'Export ZIP Siap Antigravity',
    description:
      'Unduh seluruh dokumen PRD, diagram arsitektur, roadmap, dan prompt terstruktur dalam struktur folder rapi siap eksekusi.',
    icon: FileArchive,
  },
];

export function LandingPage() {
  const { resolvedTheme, setTheme } = useTheme();

  const handleToggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background text-foreground">
      <header className="glass-surface sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center transition-opacity hover:opacity-90">
            <BrandLogo size="lg" />
          </Link>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleToggleTheme}
              aria-label="Ubah mode tema"
              className="h-9 w-9"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
            <Button asChild size="sm">
              <Link to="/dashboard">Buka Dashboard</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-16 px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col items-start gap-5 lg:col-span-6"
          >
            <Badge variant="accent">Perencana Proyek Pribadi • 100% Lokal</Badge>

            <h1 className="text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">
              Rancang perangkat lunak lebih terarah sebelum baris kode pertama ditulis.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              DevPlan mengubah ide Web App, Mobile App, atau REST API Anda menjadi PRD lengkap,
              diagram Mermaid, roadmap teknis, dan 3-level prompt siap pakai untuk Antigravity —
              langsung di browser tanpa login.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <motion.div whileTap={{ scale: 0.98 }}>
                <Button asChild size="lg">
                  <Link to="/dashboard">
                    <span>Mulai Merencanakan</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </motion.div>

              <Button asChild variant="outline" size="lg">
                <Link to="/new">Buat Proyek Baru</Link>
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 }}
            className="lg:col-span-6"
          >
            <div className="glass-surface rounded-2xl p-5 shadow-sm sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-border pb-3.5">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Pratinjau Alur Kerja
                  </p>
                  <h2 className="mt-0.5 text-base font-semibold text-foreground">
                    4 Macro-Stages • 11 Step Terstruktur
                  </h2>
                </div>
                <span className="rounded-full border border-border bg-card px-2.5 py-1 font-mono text-xs text-foreground">
                  v1.0 MVP
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {WORKFLOW_STAGES.map((item) => (
                  <div
                    key={item.stage}
                    className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-muted-foreground">{item.stage}</span>
                      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <span
                          className={
                            item.statusTone === 'done'
                              ? 'h-2 w-2 rounded-full bg-status-done'
                              : 'h-2 w-2 rounded-full bg-status-draft'
                          }
                          aria-hidden="true"
                        />
                        <span>{item.steps}</span>
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">{item.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </section>

        <section aria-labelledby="landing-features-heading" className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2
              id="landing-features-heading"
              className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
            >
              Dirancang untuk developer solo yang mengutamakan kendali penuh
            </h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Tanpa langganan server, tanpa penyimpanan awan wajib, dan tetap rapi di layar desktop
              maupun ponsel.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {FEATURE_HIGHLIGHTS.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="flex flex-col gap-4 p-6">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="flex flex-col gap-2">
                    <h3 className="text-base font-semibold tracking-tight text-foreground">
                      {feature.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <span>DevPlan — Perencana Pengembangan Perangkat Lunak Pribadi</span>
          <span>100% Client-Side • Data Tersimpan Lokal di IndexedDB</span>
        </div>
      </footer>
    </div>
  );
}
