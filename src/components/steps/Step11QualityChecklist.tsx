import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bug,
  CheckCircle2,
  CheckSquare,
  ClipboardCheck,
  Plus,
  Rocket,
  RotateCcw,
  ShieldCheck,
  Square,
  Trash2,
} from 'lucide-react';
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
import { cn } from '@/lib/utils';
import { buildDefaultQualitySection } from '@/lib/utils/qualityGate';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import type {
  ProjectQualitySection,
  QualityChecklistItem,
  QualityTestCase,
} from '@/types/project';

type QualityTabKey = 'test-cases' | 'security' | 'deployment' | 'bug-notes';

const QUALITY_TABS: readonly {
  id: QualityTabKey;
  label: string;
  icon: typeof ClipboardCheck;
}[] = [
  { id: 'test-cases', label: 'Test Cases', icon: ClipboardCheck },
  { id: 'security', label: 'Security Checklist', icon: ShieldCheck },
  { id: 'deployment', label: 'Deployment', icon: Rocket },
  { id: 'bug-notes', label: 'Bug Notes', icon: Bug },
];

function generateNextId(existingIds: readonly string[], prefix: string): string {
  const regex = new RegExp(`^${prefix}-(\\d+)$`);
  const maxNumber = existingIds.reduce((highest, id) => {
    const match = regex.exec(id);
    if (!match) {
      return highest;
    }

    const parsed = Number(match[1]);
    return parsed > highest ? parsed : highest;
  }, 0);

  return `${prefix}-${String(maxNumber + 1).padStart(2, '0')}`;
}

export function Step11QualityChecklist() {
  const activeProject = useWorkspaceStore((state) => state.activeProject);
  const updateProjectSection = useWorkspaceStore((state) => state.updateProjectSection);
  const setStepStatus = useWorkspaceStore((state) => state.setStepStatus);
  const setCurrentStep = useWorkspaceStore((state) => state.setCurrentStep);

  const [activeTab, setActiveTab] = useState<QualityTabKey>('test-cases');
  const [newChecklistText, setNewChecklistText] = useState('');

  useEffect(() => {
    if (!activeProject) {
      return;
    }

    const { quality } = activeProject;
    const isCompletelyEmpty =
      quality.testCases.length === 0 &&
      quality.securityChecklist.length === 0 &&
      quality.deploymentRequirements.length === 0;

    if (!isCompletelyEmpty) {
      return;
    }

    updateProjectSection('quality', buildDefaultQualitySection(activeProject));
  }, [activeProject, updateProjectSection]);

  if (!activeProject) {
    return null;
  }

  const { quality } = activeProject;
  const isApproved = activeProject.stepStatuses[11] === 'APPROVED';

  const commitQuality = (nextQuality: ProjectQualitySection) => {
    updateProjectSection('quality', nextQuality);
  };

  const handleResetDefaultChecklists = () => {
    commitQuality(buildDefaultQualitySection(activeProject));
  };

  const handleAddTestCase = () => {
    const nextTestCase: QualityTestCase = {
      id: generateNextId(
        quality.testCases.map((item) => item.id),
        'TC'
      ),
      scenario: '',
      expected: '',
      passed: false,
    };
    commitQuality({ ...quality, testCases: [...quality.testCases, nextTestCase] });
  };

  const handleUpdateTestCase = (testCaseId: string, updates: Partial<QualityTestCase>) => {
    commitQuality({
      ...quality,
      testCases: quality.testCases.map((item) =>
        item.id === testCaseId ? { ...item, ...updates } : item
      ),
    });
  };

  const handleDeleteTestCase = (testCaseId: string) => {
    commitQuality({
      ...quality,
      testCases: quality.testCases.filter((item) => item.id !== testCaseId),
    });
  };

  const handleToggleChecklistItem = (
    listKey: 'securityChecklist' | 'deploymentRequirements',
    itemId: string
  ) => {
    commitQuality({
      ...quality,
      [listKey]: quality[listKey].map((entry) =>
        entry.id === itemId ? { ...entry, checked: !entry.checked } : entry
      ),
    });
  };

  const handleAddChecklistItem = (
    listKey: 'securityChecklist' | 'deploymentRequirements',
    prefix: 'SEC' | 'DEP'
  ) => {
    const trimmed = newChecklistText.trim();
    if (!trimmed) {
      return;
    }

    const nextItem: QualityChecklistItem = {
      id: generateNextId(
        quality[listKey].map((item) => item.id),
        prefix
      ),
      item: trimmed,
      checked: false,
    };
    commitQuality({ ...quality, [listKey]: [...quality[listKey], nextItem] });
    setNewChecklistText('');
  };

  const handleDeleteChecklistItem = (
    listKey: 'securityChecklist' | 'deploymentRequirements',
    itemId: string
  ) => {
    commitQuality({
      ...quality,
      [listKey]: quality[listKey].filter((entry) => entry.id !== itemId),
    });
  };

  const passedTestsCount = quality.testCases.filter((item) => item.passed).length;
  const checkedSecurityCount = quality.securityChecklist.filter((item) => item.checked).length;
  const checkedDeployCount = quality.deploymentRequirements.filter((item) => item.checked).length;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">Stage 04 • Step 11</Badge>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <span
                className={
                  isApproved
                    ? 'h-2 w-2 rounded-full bg-status-done'
                    : 'h-2 w-2 rounded-full bg-status-draft'
                }
                aria-hidden="true"
              />
              <span>{isApproved ? 'Disetujui (Siap Rilis)' : 'Draf'}</span>
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
            Testing, Security &amp; Deployment Checklist
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Verifikasi skenario uji, standar keamanan OWASP/AppSec, persyaratan rilis, dan catat
            temuan bug sebelum publikasi.
          </p>
        </div>

        <Button type="button" variant="outline" size="sm" onClick={handleResetDefaultChecklists}>
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Muat Checklist Default</span>
        </Button>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Test Cases Lulus</p>
          <p className="mt-1 font-mono text-xl font-bold text-foreground">
            {passedTestsCount}/{quality.testCases.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Security Checklist</p>
          <p className="mt-1 font-mono text-xl font-bold text-foreground">
            {checkedSecurityCount}/{quality.securityChecklist.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Deployment Readiness</p>
          <p className="mt-1 font-mono text-xl font-bold text-foreground">
            {checkedDeployCount}/{quality.deploymentRequirements.length}
          </p>
        </Card>
      </div>

      <div
        role="tablist"
        aria-label="Tab kualitas dan rilis"
        className="grid grid-cols-2 gap-1 rounded-2xl border border-border bg-muted p-1 lg:grid-cols-4 lg:rounded-full"
      >
        {QUALITY_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setActiveTab(tab.id);
                setNewChecklistText('');
              }}
              className="relative flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-medium cursor-pointer lg:rounded-full"
            >
              {isActive ? (
                <motion.span
                  layoutId="step11-quality-tab"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-primary lg:rounded-full"
                  aria-hidden="true"
                />
              ) : null}
              <span
                className={cn(
                  'relative z-10 flex items-center gap-1.5 transition-colors',
                  isActive ? 'text-primary-foreground' : 'text-foreground'
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      {activeTab === 'test-cases' ? (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">
                Skenario Pengujian ({quality.testCases.length})
              </CardTitle>
              <CardDescription>
                Uji fungsionalitas utama, validasi input rusak, proteksi XSS, dan responsivitas.
              </CardDescription>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={handleAddTestCase}>
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Test Case</span>
            </Button>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {quality.testCases.map((testCase) => (
              <div
                key={testCase.id}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateTestCase(testCase.id, { passed: !testCase.passed })
                      }
                      aria-pressed={testCase.passed}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer"
                    >
                      {testCase.passed ? (
                        <CheckSquare className="h-4 w-4 text-status-done" />
                      ) : (
                        <Square className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span className="font-mono">{testCase.id}</span>
                      <Badge variant={testCase.passed ? 'accent' : 'outline'}>
                        {testCase.passed ? 'Lulus' : 'Belum Diuji'}
                      </Badge>
                    </button>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDeleteTestCase(testCase.id)}
                    aria-label={`Hapus ${testCase.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">Skenario Uji</label>
                    <Input
                      value={testCase.scenario}
                      onChange={(event) =>
                        handleUpdateTestCase(testCase.id, { scenario: event.target.value })
                      }
                      placeholder="Langkah pengujian yang dilakukan..."
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">
                      Hasil yang Diharapkan
                    </label>
                    <Input
                      value={testCase.expected}
                      onChange={(event) =>
                        handleUpdateTestCase(testCase.id, { expected: event.target.value })
                      }
                      placeholder="Perilaku aplikasi yang benar..."
                      className="h-9 text-xs"
                    />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {activeTab === 'security' || activeTab === 'deployment' ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {activeTab === 'security'
                ? 'Security Checklist (OWASP & Client-Side Safety)'
                : 'Deployment Requirements & Release Readiness'}
            </CardTitle>
            <CardDescription>
              {activeTab === 'security'
                ? 'Pastikan validasi input/JSON ketat, sanitasi XSS/Mermaid strict, bebas hardcoded secrets, dan integritas backup terjaga.'
                : 'Pastikan build produksi lulus 0 error, konfigurasi hosting siap, dan backup akhir tersedia.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex gap-2">
              <Input
                value={newChecklistText}
                onChange={(event) => setNewChecklistText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    handleAddChecklistItem(
                      activeTab === 'security' ? 'securityChecklist' : 'deploymentRequirements',
                      activeTab === 'security' ? 'SEC' : 'DEP'
                    );
                  }
                }}
                placeholder={
                  activeTab === 'security'
                    ? 'Tambah poin pemeriksaan keamanan baru...'
                    : 'Tambah syarat deployment baru...'
                }
                className="h-9 text-xs"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  handleAddChecklistItem(
                    activeTab === 'security' ? 'securityChecklist' : 'deploymentRequirements',
                    activeTab === 'security' ? 'SEC' : 'DEP'
                  )
                }
                disabled={!newChecklistText.trim()}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah</span>
              </Button>
            </div>

            <ul className="flex flex-col gap-2">
              {(activeTab === 'security'
                ? quality.securityChecklist
                : quality.deploymentRequirements
              ).map((entry) => {
                const listKey =
                  activeTab === 'security' ? 'securityChecklist' : 'deploymentRequirements';

                return (
                  <li
                    key={entry.id}
                    className="flex items-start justify-between gap-2 rounded-2xl border border-border bg-muted/50 px-3.5 py-3"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleChecklistItem(listKey, entry.id)}
                      aria-pressed={entry.checked}
                      className="flex min-w-0 flex-1 items-start gap-2.5 text-left text-xs text-foreground cursor-pointer"
                    >
                      {entry.checked ? (
                        <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-status-done" />
                      ) : (
                        <Square className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                      )}
                      <span className="min-w-0 leading-relaxed">
                        <strong className="mr-1.5 font-mono text-[11px]">{entry.id}</strong>
                        <span className={cn(entry.checked && 'line-through text-muted-foreground')}>
                          {entry.item}
                        </span>
                      </span>
                    </button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDeleteChecklistItem(listKey, entry.id)}
                      aria-label={`Hapus ${entry.id}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      ) : null}

      {activeTab === 'bug-notes' ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Bug Notes &amp; Catatan Temuan QA</CardTitle>
            <CardDescription>
              Catat bug minor, langkah reproduksi, atau ide perbaikan untuk rilis berikutnya.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              rows={10}
              value={quality.bugNotes}
              onChange={(event) => commitQuality({ ...quality, bugNotes: event.target.value })}
              placeholder="Contoh: [MINOR] Perlu pengujian tambahan pada Safari iOS untuk ukuran dialog..."
              className="font-mono text-xs leading-relaxed"
              aria-label="Catatan bug dan temuan QA"
            />
          </CardContent>
        </Card>
      ) : null}

      <footer className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button type="button" variant="outline" onClick={() => setCurrentStep(10)}>
          Kembali ke Step 10
        </Button>

        <motion.div whileTap={{ scale: 0.98 }}>
          <Button
            type="button"
            variant={isApproved ? 'secondary' : 'default'}
            onClick={() => setStepStatus(11, 'APPROVED')}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{isApproved ? 'Step 11 Disetujui (Siap Rilis)' : 'Setujui Step 11'}</span>
          </Button>
        </motion.div>
      </footer>
    </div>
  );
}
