import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Plus, Trash2 } from 'lucide-react';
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
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import type { ProjectAnalysis, ProjectRisk } from '@/types/project';

function generateNextRiskId(risks: readonly ProjectRisk[]): string {
  const maxNumber = risks.reduce((highest, item) => {
    const match = /^RSK-(\d+)$/.exec(item.id);
    if (!match) {
      return highest;
    }

    const parsed = Number(match[1]);
    return parsed > highest ? parsed : highest;
  }, 0);

  return `RSK-${String(maxNumber + 1).padStart(2, '0')}`;
}

function validateAnalysisApproval(analysis: ProjectAnalysis): string | null {
  const validInScopeCount = analysis.inScope.filter((item) => item.trim().length > 0).length;
  const validRisksCount = analysis.risks.filter(
    (item) => item.risk.trim().length > 0 && item.mitigation.trim().length > 0
  ).length;

  if (validInScopeCount < 1 && validRisksCount < 1) {
    return 'Step 02 membutuhkan minimal 1 poin In-Scope dan 1 Risiko beserta Mitigasi sebelum disetujui.';
  }

  if (validInScopeCount < 1) {
    return 'Tambahkan minimal 1 poin ruang lingkup In-Scope sebelum menyetujui Step 02.';
  }

  if (validRisksCount < 1) {
    return 'Tambahkan minimal 1 Risiko lengkap dengan Mitigasi sebelum menyetujui Step 02.';
  }

  return null;
}

export function Step02Analysis() {
  const activeProject = useWorkspaceStore((state) => state.activeProject);
  const updateProjectSection = useWorkspaceStore((state) => state.updateProjectSection);
  const setStepStatus = useWorkspaceStore((state) => state.setStepStatus);
  const setCurrentStep = useWorkspaceStore((state) => state.setCurrentStep);
  const [approvalError, setApprovalError] = useState<string | null>(null);

  if (!activeProject) {
    return null;
  }

  const { analysis } = activeProject;
  const isApproved = activeProject.stepStatuses[2] === 'APPROVED';

  const commitAnalysisChange = (nextAnalysis: ProjectAnalysis) => {
    setApprovalError(null);
    updateProjectSection('analysis', nextAnalysis);
  };

  const handleAddRisk = () => {
    const nextRisk: ProjectRisk = {
      id: generateNextRiskId(analysis.risks),
      risk: '',
      mitigation: '',
    };
    commitAnalysisChange({ ...analysis, risks: [...analysis.risks, nextRisk] });
  };

  const handleUpdateRiskField = (
    riskId: string,
    field: 'risk' | 'mitigation',
    nextValue: string
  ) => {
    const updatedRisks = analysis.risks.map((item) =>
      item.id === riskId ? { ...item, [field]: nextValue } : item
    );
    commitAnalysisChange({ ...analysis, risks: updatedRisks });
  };

  const handleRemoveRisk = (riskId: string) => {
    const remainingRisks = analysis.risks.filter((item) => item.id !== riskId);
    commitAnalysisChange({ ...analysis, risks: remainingRisks });
  };

  const handleApproveStep = () => {
    const validationError = validateAnalysisApproval(analysis);
    if (validationError) {
      setApprovalError(validationError);
      return;
    }

    setApprovalError(null);
    setStepStatus(2, 'APPROVED');
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="accent">Stage 01 • Step 02</Badge>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <span
                className={
                  isApproved
                    ? 'h-2 w-2 rounded-full bg-status-done'
                    : 'h-2 w-2 rounded-full bg-status-draft'
                }
                aria-hidden="true"
              />
              <span>{isApproved ? 'Disetujui' : 'Draf'}</span>
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
            Analisis Ide, Risiko &amp; Ruang Lingkup
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Tinjau hasil evaluasi otomatis, petakan risiko beserta mitigasinya, dan kunci batasan
            MVP.
          </p>
        </div>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Evaluasi Ide Proyek</CardTitle>
          <CardDescription>
            Ringkasan kelayakan awal yang akan dimasukkan ke bagian pembuka dokumen PRD.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            rows={4}
            value={analysis.ideaEvaluation}
            onChange={(event) =>
              commitAnalysisChange({ ...analysis, ideaEvaluation: event.target.value })
            }
            placeholder="Tuliskan evaluasi singkat kelayakan ide, keunggulan utama, dan fokus MVP..."
            aria-label="Evaluasi ide proyek"
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Masalah Teridentifikasi</CardTitle>
          </CardHeader>
          <CardContent>
            <DiscoveryListField
              label="Daftar Masalah"
              helperText="Tambahkan poin masalah utama yang dihadapi pengguna."
              placeholder="Contoh: Pencatatan manual rentan selisih data..."
              items={analysis.identifiedProblems}
              onChange={(identifiedProblems) =>
                commitAnalysisChange({ ...analysis, identifiedProblems })
              }
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Kebutuhan Utama</CardTitle>
          </CardHeader>
          <CardContent>
            <DiscoveryListField
              label="Daftar Kebutuhan"
              helperText="Kebutuhan fungsional/bisnis utama untuk menjawab masalah di atas."
              placeholder="Contoh: Rekap otomatis laporan bulanan..."
              items={analysis.keyNeeds}
              onChange={(keyNeeds) => commitAnalysisChange({ ...analysis, keyNeeds })}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base">
              Risiko &amp; Strategi Mitigasi ({analysis.risks.length})
            </CardTitle>
            <CardDescription>
              Wajib minimal 1 risiko lengkap dengan rencana mitigasinya agar Step 02 dapat disetujui.
            </CardDescription>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={handleAddRisk}>
            <Plus className="h-4 w-4" />
            <span>Tambah Risiko</span>
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {analysis.risks.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
              Belum ada risiko tercatat. Klik &ldquo;Tambah Risiko&rdquo; untuk menambahkan.
            </p>
          ) : (
            analysis.risks.map((riskItem) => (
              <div
                key={riskItem.id}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/50 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-foreground">
                    {riskItem.id}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => handleRemoveRisk(riskItem.id)}
                    aria-label={`Hapus risiko ${riskItem.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">Risiko</label>
                    <Input
                      value={riskItem.risk}
                      onChange={(event) =>
                        handleUpdateRiskField(riskItem.id, 'risk', event.target.value)
                      }
                      placeholder="Jelaskan potensi risiko teknis atau produk..."
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">Mitigasi</label>
                    <Input
                      value={riskItem.mitigation}
                      onChange={(event) =>
                        handleUpdateRiskField(riskItem.id, 'mitigation', event.target.value)
                      }
                      placeholder="Jelaskan langkah pencegahan atau penanganannya..."
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">In-Scope (Masuk MVP)</CardTitle>
            <CardDescription>
              Hal-hal yang pasti dibangun pada versi pertama (minimal 1 poin).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DiscoveryListField
              label="Ruang Lingkup Masuk MVP"
              helperText="Tambahkan fitur atau cakupan kerja yang dikerjakan sekarang."
              placeholder="Contoh: CRUD data transaksi + ekspor JSON..."
              items={analysis.inScope}
              onChange={(inScope) => commitAnalysisChange({ ...analysis, inScope })}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Out-of-Scope (Di Luar MVP)</CardTitle>
            <CardDescription>
              Batasan eksplisit agar pengerjaan tidak melebar dari target rilis awal.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DiscoveryListField
              label="Ruang Lingkup Ditunda"
              helperText="Catat fitur yang sengaja ditunda untuk versi mendatang."
              placeholder="Contoh: Integrasi payment gateway berbayar..."
              items={analysis.outOfScope}
              onChange={(outOfScope) => commitAnalysisChange({ ...analysis, outOfScope })}
            />
          </CardContent>
        </Card>
      </div>

      {approvalError ? (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground"
        >
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-status-error" aria-hidden="true" />
          <span>{approvalError}</span>
        </div>
      ) : null}

      <footer className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button type="button" variant="outline" onClick={() => setCurrentStep(1)}>
          Kembali ke Step 01
        </Button>

        <div className="flex flex-wrap items-center gap-2.5">
          <motion.div whileTap={{ scale: 0.98 }}>
            <Button
              type="button"
              variant={isApproved ? 'secondary' : 'default'}
              onClick={handleApproveStep}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isApproved ? 'Step 02 Disetujui' : 'Setujui Step 02'}</span>
            </Button>
          </motion.div>

          <Button type="button" variant="outline" onClick={() => setCurrentStep(3)}>
            <span>Lanjut ke Step 03</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
