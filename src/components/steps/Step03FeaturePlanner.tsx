import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { FeatureItemCard } from '@/components/steps/FeatureItemCard';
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
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import type {
  NonFunctionalRequirement,
  ProjectFeature,
  ProjectFeaturesSection,
} from '@/types/project';

function generateNextSequentialId(existingIds: readonly string[], prefix: string): string {
  const pattern = new RegExp(`^${prefix}-(\\d+)$`);
  const maxNumber = existingIds.reduce((highest, currentId) => {
    const match = pattern.exec(currentId);
    if (!match) {
      return highest;
    }

    const parsed = Number(match[1]);
    return parsed > highest ? parsed : highest;
  }, 0);

  return `${prefix}-${String(maxNumber + 1).padStart(2, '0')}`;
}

function validateFeaturesApproval(featuresSection: ProjectFeaturesSection): string | null {
  const validCoreFeatures = featuresSection.items.filter(
    (feature) =>
      feature.category === 'core' &&
      feature.name.trim().length > 0 &&
      feature.acceptanceCriteria.some((criterion) => criterion.trim().length > 0)
  );

  if (validCoreFeatures.length < 1) {
    return 'Step 03 membutuhkan minimal 1 fitur berkategori Core lengkap dengan nama dan minimal 1 Acceptance Criteria sebelum disetujui.';
  }

  return null;
}

export function Step03FeaturePlanner() {
  const activeProject = useWorkspaceStore((state) => state.activeProject);
  const updateProjectSection = useWorkspaceStore((state) => state.updateProjectSection);
  const setStepStatus = useWorkspaceStore((state) => state.setStepStatus);
  const setCurrentStep = useWorkspaceStore((state) => state.setCurrentStep);
  const [expandedFeatureId, setExpandedFeatureId] = useState<string | null>(
    () => activeProject?.features.items[0]?.id ?? null
  );
  const [approvalError, setApprovalError] = useState<string | null>(null);

  if (!activeProject) {
    return null;
  }

  const { features } = activeProject;
  const isApproved = activeProject.stepStatuses[3] === 'APPROVED';

  const commitFeaturesChange = (nextFeatures: ProjectFeaturesSection) => {
    setApprovalError(null);
    updateProjectSection('features', nextFeatures);
  };

  const handleAddFeature = () => {
    const nextFeatureId = generateNextSequentialId(
      features.items.map((item) => item.id),
      'FT'
    );

    const newFeature: ProjectFeature = {
      id: nextFeatureId,
      name: '',
      category: 'core',
      description: '',
      userStory: '',
      input: '',
      process: '',
      output: '',
      acceptanceCriteria: [],
      techSignals: ['crud'],
    };

    commitFeaturesChange({
      ...features,
      items: [...features.items, newFeature],
    });
    setExpandedFeatureId(nextFeatureId);
  };

  const handleUpdateFeature = (updatedFeature: ProjectFeature) => {
    const nextItems = features.items.map((item) =>
      item.id === updatedFeature.id ? updatedFeature : item
    );
    commitFeaturesChange({ ...features, items: nextItems });
  };

  const handleDeleteFeature = (featureId: string) => {
    const nextItems = features.items.filter((item) => item.id !== featureId);
    commitFeaturesChange({ ...features, items: nextItems });

    if (expandedFeatureId === featureId) {
      setExpandedFeatureId(nextItems[0]?.id ?? null);
    }
  };

  const handleAddNfr = () => {
    const nextNfrId = generateNextSequentialId(
      features.nonFunctionalRequirements.map((item) => item.id),
      'NFR'
    );

    const nextNfr: NonFunctionalRequirement = {
      id: nextNfrId,
      category: 'Performa',
      requirement: '',
    };

    commitFeaturesChange({
      ...features,
      nonFunctionalRequirements: [...features.nonFunctionalRequirements, nextNfr],
    });
  };

  const handleUpdateNfr = (
    nfrId: string,
    field: 'category' | 'requirement',
    nextValue: string
  ) => {
    const nextNfrs = features.nonFunctionalRequirements.map((item) =>
      item.id === nfrId ? { ...item, [field]: nextValue } : item
    );
    commitFeaturesChange({ ...features, nonFunctionalRequirements: nextNfrs });
  };

  const handleDeleteNfr = (nfrId: string) => {
    const nextNfrs = features.nonFunctionalRequirements.filter((item) => item.id !== nfrId);
    commitFeaturesChange({ ...features, nonFunctionalRequirements: nextNfrs });
  };

  const handleApproveStep = () => {
    const validationError = validateFeaturesApproval(features);
    if (validationError) {
      setApprovalError(validationError);
      return;
    }

    setApprovalError(null);
    setStepStatus(3, 'APPROVED');
  };

  const coreCount = features.items.filter((item) => item.category === 'core').length;
  const additionalCount = features.items.length - coreCount;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="accent">Stage 02 • Step 03</Badge>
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
            Perencanaan Fitur &amp; Kebutuhan Non-Fungsional
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Rinci fitur inti ({coreCount} Core, {additionalCount} Tambahan), Acceptance Criteria,
            dan sinyal teknis untuk Step 04.
          </p>
        </div>

        <Button type="button" onClick={handleAddFeature}>
          <Plus className="h-4 w-4" />
          <span>Tambah Fitur</span>
        </Button>
      </header>

      <section aria-label="Daftar fitur proyek" className="flex flex-col gap-3">
        {features.items.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-sm text-muted-foreground">
              Belum ada fitur terdaftar. Tambahkan fitur Core pertama Anda.
            </p>
            <Button type="button" variant="outline" className="mt-4" onClick={handleAddFeature}>
              <Plus className="h-4 w-4" />
              <span>Tambah Fitur FT-01</span>
            </Button>
          </Card>
        ) : (
          features.items.map((feature) => (
            <FeatureItemCard
              key={feature.id}
              feature={feature}
              isExpanded={expandedFeatureId === feature.id}
              onToggleExpand={() =>
                setExpandedFeatureId((currentId) => (currentId === feature.id ? null : feature.id))
              }
              onChange={handleUpdateFeature}
              onDelete={() => handleDeleteFeature(feature.id)}
            />
          ))
        )}
      </section>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base">
              Non-Functional Requirements ({features.nonFunctionalRequirements.length})
            </CardTitle>
            <CardDescription>
              Standar performa, keamanan, responsivitas, dan kualitas kode proyek.
            </CardDescription>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={handleAddNfr}>
            <Plus className="h-4 w-4" />
            <span>Tambah NFR</span>
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {features.nonFunctionalRequirements.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
              Belum ada NFR. Tambahkan standar kualitas proyek di sini.
            </p>
          ) : (
            features.nonFunctionalRequirements.map((nfr) => (
              <div
                key={nfr.id}
                className="grid grid-cols-1 items-center gap-2.5 rounded-xl border border-border bg-muted/50 p-3 sm:grid-cols-12"
              >
                <span className="font-mono text-xs font-semibold text-foreground sm:col-span-2">
                  {nfr.id}
                </span>
                <Input
                  value={nfr.category}
                  onChange={(event) => handleUpdateNfr(nfr.id, 'category', event.target.value)}
                  placeholder="Kategori (Keamanan, Performa...)"
                  className="h-9 text-xs sm:col-span-3"
                />
                <Input
                  value={nfr.requirement}
                  onChange={(event) => handleUpdateNfr(nfr.id, 'requirement', event.target.value)}
                  placeholder="Pernyataan syarat non-fungsional..."
                  className="h-9 text-xs sm:col-span-6"
                />
                <div className="flex justify-end sm:col-span-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDeleteNfr(nfr.id)}
                    aria-label={`Hapus ${nfr.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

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
        <Button type="button" variant="outline" onClick={() => setCurrentStep(2)}>
          Kembali ke Step 02
        </Button>

        <div className="flex flex-wrap items-center gap-2.5">
          <motion.div whileTap={{ scale: 0.98 }}>
            <Button
              type="button"
              variant={isApproved ? 'secondary' : 'default'}
              onClick={handleApproveStep}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isApproved ? 'Step 03 Disetujui' : 'Setujui Step 03'}</span>
            </Button>
          </motion.div>

          <Button type="button" variant="outline" onClick={() => setCurrentStep(4)}>
            <span>Lanjut ke Step 04</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
