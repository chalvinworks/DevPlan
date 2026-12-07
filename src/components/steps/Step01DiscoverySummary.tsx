import { ArrowRight, CheckCircle2 } from 'lucide-react';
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
import { getPlatformDisplayLabel } from '@/lib/utils/projectMetrics';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';

export function Step01DiscoverySummary() {
  const activeProject = useWorkspaceStore((state) => state.activeProject);
  const updateProjectSection = useWorkspaceStore((state) => state.updateProjectSection);
  const setCurrentStep = useWorkspaceStore((state) => state.setCurrentStep);

  if (!activeProject) {
    return null;
  }

  const { discovery } = activeProject;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="accent">Step 01 • Ide &amp; Discovery</Badge>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <CheckCircle2 className="h-3.5 w-3.5 text-status-done" />
              <span>Disetujui</span>
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
            Ringkasan Discovery Proyek
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Perubahan di sini tersimpan otomatis ke IndexedDB dan menjadi konteks utama seluruh
            dokumen proyek.
          </p>
        </div>

        <Button type="button" onClick={() => setCurrentStep(2)}>
          <span>Lanjut ke Step 02</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Identitas &amp; Latar Masalah</CardTitle>
          <CardDescription>
            Platform: <strong className="text-foreground">{getPlatformDisplayLabel(discovery.platform)}</strong> •
            Kompleksitas: <strong className="text-foreground">{discovery.complexity}</strong> •
            Pengalaman: <strong className="text-foreground">{discovery.experience}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="workspace-discovery-name" className="text-sm font-medium text-foreground">
              Nama Proyek
            </label>
            <Input
              id="workspace-discovery-name"
              value={discovery.name}
              onChange={(event) =>
                updateProjectSection('discovery', { ...discovery, name: event.target.value })
              }
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="workspace-discovery-description"
              className="text-sm font-medium text-foreground"
            >
              Deskripsi Singkat
            </label>
            <Textarea
              id="workspace-discovery-description"
              rows={3}
              value={discovery.description}
              onChange={(event) =>
                updateProjectSection('discovery', { ...discovery, description: event.target.value })
              }
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="workspace-discovery-problem"
              className="text-sm font-medium text-foreground"
            >
              Pernyataan Masalah
            </label>
            <Textarea
              id="workspace-discovery-problem"
              rows={3}
              value={discovery.problemStatement}
              onChange={(event) =>
                updateProjectSection('discovery', {
                  ...discovery,
                  problemStatement: event.target.value,
                })
              }
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tujuan Utama ({discovery.objectives.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2 text-sm text-foreground">
              {discovery.objectives.map((objective, index) => (
                <li
                  key={`${objective}-${index}`}
                  className="rounded-xl border border-border bg-muted px-3.5 py-2.5"
                >
                  {objective}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Target Pengguna ({discovery.targetUsers.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {discovery.targetUsers.map((user, index) => (
                <Badge key={`${user}-${index}`} variant="secondary">
                  {user}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
