import Dexie, { type EntityTable } from 'dexie';
import type { AppSettings, DevPlanProject } from '@/types/project';

export interface AppSettingsRecord {
  key: 'app_settings';
  value: AppSettings;
}

class DevPlanDatabase extends Dexie {
  projects!: EntityTable<DevPlanProject, 'id'>;
  settings!: EntityTable<AppSettingsRecord, 'key'>;

  constructor() {
    super('DevPlanDB');
    this.version(1).stores({
      projects: 'id, updatedAt, discovery.platform, discovery.name',
      settings: 'key',
    });
  }
}

export const devPlanDb = new DevPlanDatabase();
