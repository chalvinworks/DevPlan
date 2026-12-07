import {
  ADVISOR_PROFILE_CATALOG,
  CORE_DATABASE_CATEGORIES,
  type AdvisorProfileCatalog,
  type AdvisorProfileId,
} from '@/data/advisorRules';
import type {
  ComplexityLevel,
  DevPlanProject,
  PlatformType,
  TechStackSelection,
} from '@/types/project';

const KEYWORD_SIGNAL_HINTS: readonly { signal: string; keywords: readonly string[] }[] = [
  { signal: 'offline', keywords: ['offline', 'tanpa internet', 'lokal', 'single-user', 'nol server'] },
  { signal: 'no-auth', keywords: ['tanpa login', 'no-auth', 'pribadi', 'single-user'] },
  { signal: 'auth', keywords: ['login', 'akun', 'jwt', 'multi-pengguna', 'role', 'hak akses'] },
  { signal: 'academic', keywords: ['kampus', 'akademik', 'skripsi', 'universitas', 'sistem informasi', 'inventaris'] },
  { signal: 'php', keywords: ['php', 'laravel', 'laragon', 'xampp', 'codeigniter'] },
  { signal: 'realtime', keywords: ['realtime', 'real-time', 'webhook', 'notifikasi', 'chat'] },
  { signal: 'relational', keywords: ['transaksi', 'invoice', 'peminjaman', 'relasi', 'pesanan', 'pelanggan'] },
  { signal: 'crud', keywords: ['crud', 'pendataan', 'kelola', 'manajemen', 'catat'] },
];

export function collectProjectTechSignals(project: DevPlanProject): string[] {
  const signalSet = new Set<string>();

  for (const feature of project.features.items) {
    for (const rawSignal of feature.techSignals) {
      const normalized = rawSignal.trim().toLowerCase();
      if (normalized) {
        signalSet.add(normalized);
      }
    }
  }

  const discoveryText = [
    project.discovery.name,
    project.discovery.description,
    project.discovery.problemStatement,
    ...project.discovery.objectives,
  ]
    .join(' ')
    .toLowerCase();

  for (const hint of KEYWORD_SIGNAL_HINTS) {
    if (hint.keywords.some((keyword) => discoveryText.includes(keyword))) {
      signalSet.add(hint.signal);
    }
  }

  return Array.from(signalSet);
}

export function resolveAdvisorProfileId(
  platform: PlatformType,
  signals: readonly string[],
  complexity: ComplexityLevel
): AdvisorProfileId {
  const signalSet = new Set(signals);

  if (platform === 'mobile_app') {
    return 'mobile_offline_sync';
  }

  if (platform === 'rest_api') {
    return 'rest_api_service';
  }

  if (platform === 'custom') {
    return 'custom_general';
  }

  const wantsPhpOrAcademic = signalSet.has('php') || signalSet.has('academic');
  if (wantsPhpOrAcademic && !signalSet.has('offline') && !signalSet.has('offline_storage')) {
    return 'web_si_mysql';
  }

  const hasOfflineSignal =
    signalSet.has('offline') ||
    signalSet.has('offline_storage') ||
    signalSet.has('single-user') ||
    signalSet.has('no-auth');
  const hasAuthOrCloudRelational = signalSet.has('auth') || signalSet.has('realtime');

  if (hasOfflineSignal && !hasAuthOrCloudRelational && complexity !== 'kompleks') {
    return 'web_offline_local';
  }

  return 'web_saas_relational';
}

export function getAdvisorProfileForProject(project: DevPlanProject): AdvisorProfileCatalog {
  const signals = collectProjectTechSignals(project);
  const profileId = resolveAdvisorProfileId(
    project.discovery.platform,
    signals,
    project.discovery.complexity
  );

  return ADVISOR_PROFILE_CATALOG[profileId];
}

function enrichSelectionReason(
  selection: TechStackSelection,
  signals: readonly string[],
  complexity: ComplexityLevel
): TechStackSelection {
  const cloned: TechStackSelection = {
    ...selection,
    pros: [...selection.pros],
    cons: [...selection.cons],
    alternatives: [...selection.alternatives],
  };

  if (selection.category === 'Database Engine' && signals.length > 0) {
    const highlightedSignals = signals.slice(0, 4).join(', ');
    cloned.reason = `${selection.reason} (Cocok dengan sinyal fitur: ${highlightedSignals}; skala ${complexity}).`;
  }

  return cloned;
}

export function recommendTechStack(project: DevPlanProject): TechStackSelection[] {
  const signals = collectProjectTechSignals(project);
  const profile = getAdvisorProfileForProject(project);

  return profile.selections.map((selection) =>
    enrichSelectionReason(selection, signals, project.discovery.complexity)
  );
}

export function isCoreDatabaseDimension(category: string): boolean {
  return (CORE_DATABASE_CATEGORIES as readonly string[]).includes(category);
}

export function hasAllMandatoryDatabaseDimensions(
  selections: readonly TechStackSelection[]
): boolean {
  return CORE_DATABASE_CATEGORIES.every((requiredCategory) =>
    selections.some(
      (item) => item.category === requiredCategory && item.chosen.trim().length > 0
    )
  );
}
