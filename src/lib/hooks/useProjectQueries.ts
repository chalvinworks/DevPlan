import { useLiveQuery } from 'dexie-react-hooks';
import { getAllProjects } from '@/lib/db/projectRepository';
import type { DevPlanProject } from '@/types/project';

interface ProjectsQueryResult {
  projects: DevPlanProject[];
  isLoading: boolean;
}

export function useAllProjectsQuery(): ProjectsQueryResult {
  const queryResult = useLiveQuery(() => getAllProjects(), []);

  return {
    projects: queryResult ?? [],
    isLoading: queryResult === undefined,
  };
}
