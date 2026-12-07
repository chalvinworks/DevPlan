import { LayoutGrid, PlusCircle, Settings, type LucideIcon } from 'lucide-react';

export interface AppNavigationItem {
  id: string;
  label: string;
  shortLabel: string;
  to: string;
  icon: LucideIcon;
}

export const GENERAL_NAVIGATION_ITEMS: readonly AppNavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Dashboard',
    to: '/dashboard',
    icon: LayoutGrid,
  },
  {
    id: 'new-project',
    label: 'Proyek Baru',
    shortLabel: 'Proyek Baru',
    to: '/new',
    icon: PlusCircle,
  },
  {
    id: 'settings',
    label: 'Pengaturan',
    shortLabel: 'Pengaturan',
    to: '/settings',
    icon: Settings,
  },
];
