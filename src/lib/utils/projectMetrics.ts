import type { DevPlanProject, PlatformType } from '@/types/project';

const TOTAL_PLANNING_STEPS = 11;

const PLATFORM_LABELS: Record<PlatformType, string> = {
  web_app: 'Web App',
  mobile_app: 'Mobile App',
  rest_api: 'REST API',
  custom: 'Custom',
};

export function getPlatformDisplayLabel(platform: PlatformType): string {
  return PLATFORM_LABELS[platform];
}

export function countApprovedSteps(project: DevPlanProject): number {
  let approvedCount = 0;

  for (let step = 1; step <= TOTAL_PLANNING_STEPS; step += 1) {
    if (project.stepStatuses[step] === 'APPROVED') {
      approvedCount += 1;
    }
  }

  return approvedCount;
}

export function calculateProjectCompletionPercentage(project: DevPlanProject): number {
  const approvedCount = countApprovedSteps(project);
  return Math.round((approvedCount / TOTAL_PLANNING_STEPS) * 100);
}

export function isProjectCompleted(project: DevPlanProject): boolean {
  return countApprovedSteps(project) === TOTAL_PLANNING_STEPS;
}

export function formatRelativeUpdatedTime(isoDateString: string): string {
  const parsedDate = new Date(isoDateString);
  if (Number.isNaN(parsedDate.getTime())) {
    return 'Waktu tidak diketahui';
  }

  const diffMilliseconds = Date.now() - parsedDate.getTime();
  const diffMinutes = Math.floor(diffMilliseconds / 60_000);

  if (diffMinutes < 1) {
    return 'Baru saja';
  }

  if (diffMinutes < 60) {
    return `${diffMinutes} menit lalu`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} jam lalu`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return `${diffDays} hari lalu`;
  }

  return parsedDate.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function createSafeFileNameSlug(rawName: string): string {
  const normalized = rawName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return normalized || 'proyek-devplan';
}
