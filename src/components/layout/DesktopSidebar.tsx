import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Monitor, Moon, Sun } from 'lucide-react';
import { GENERAL_NAVIGATION_ITEMS } from '@/components/layout/navigationItems';
import { useTheme } from '@/components/layout/ThemeProvider';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { cn } from '@/lib/utils';
import type { ThemeMode } from '@/types/project';

interface DesktopSidebarProps {
  customContent?: ReactNode;
}

const THEME_OPTIONS: readonly { mode: ThemeMode; label: string; icon: typeof Sun }[] = [
  { mode: 'light', label: 'Terang', icon: Sun },
  { mode: 'dark', label: 'Gelap', icon: Moon },
  { mode: 'system', label: 'Sistem', icon: Monitor },
];

export function DesktopSidebar({ customContent }: DesktopSidebarProps) {
  const { theme, setTheme } = useTheme();

  return (
    <aside
      aria-label="Navigasi utama desktop"
      className="no-print hidden lg:flex lg:w-[260px] lg:shrink-0 lg:flex-col lg:justify-between border-r border-sidebar-border bg-sidebar text-sidebar-foreground sticky top-0 h-screen"
    >
      <div className="flex flex-col gap-6 overflow-y-auto p-5">
        <Link
          to="/"
          className="flex items-center justify-between rounded-xl px-2 py-1.5 transition-opacity hover:opacity-90"
        >
          <BrandLogo size="md" surface="dark-sidebar" subtitle="Perencana Proyek" />
          <span className="h-2 w-2 shrink-0 rounded-full bg-status-done" aria-hidden="true" />
        </Link>

        {customContent ? (
          <div className="flex flex-col gap-2">{customContent}</div>
        ) : (
          <nav aria-label="Menu utama" className="flex flex-col gap-1.5">
            <span className="px-3 pb-1 text-[11px] font-medium uppercase tracking-wider text-sidebar-muted">
              Menu Utama
            </span>
            {GENERAL_NAVIGATION_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.id}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-white text-[#111116]'
                        : 'text-sidebar-muted hover:bg-white/8 hover:text-sidebar-foreground'
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        )}
      </div>

      <div className="border-t border-sidebar-border p-4">
        <p className="mb-2 px-1 text-[11px] font-medium uppercase tracking-wider text-sidebar-muted">
          Mode Tema
        </p>
        <div
          role="group"
          aria-label="Pilihan tema tampilan"
          className="grid grid-cols-3 gap-1 rounded-full bg-white/6 p-1"
        >
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = theme === option.mode;

            return (
              <button
                key={option.mode}
                type="button"
                onClick={() => setTheme(option.mode)}
                aria-pressed={isSelected}
                className={cn(
                  'flex items-center justify-center gap-1 rounded-full px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  isSelected
                    ? 'bg-white text-[#111116]'
                    : 'text-sidebar-muted hover:text-sidebar-foreground'
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
