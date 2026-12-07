import type { ReactNode } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { DesktopSidebar } from '@/components/layout/DesktopSidebar';
import {
  MobileFloatingDock,
  type MobileDockActionItem,
} from '@/components/layout/MobileFloatingDock';
import { useTheme } from '@/components/layout/ThemeProvider';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { Button } from '@/components/ui/button';

interface AppShellProps {
  children?: ReactNode;
  pageTitle?: string;
  topBar?: ReactNode;
  sidebarContent?: ReactNode;
  mobileDockItems?: readonly MobileDockActionItem[];
  hideMobileTopbar?: boolean;
}

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard Proyek',
  '/new': 'Proyek Baru',
  '/settings': 'Pengaturan',
};

function resolveMobilePageTitle(pathname: string, explicitTitle?: string): string {
  if (explicitTitle) {
    return explicitTitle;
  }

  if (pathname.startsWith('/workspace/')) {
    return 'Workspace Proyek';
  }

  return ROUTE_TITLES[pathname] ?? 'DevPlan';
}

export function AppShell({
  children,
  pageTitle,
  topBar,
  sidebarContent,
  mobileDockItems,
  hideMobileTopbar = false,
}: AppShellProps) {
  const { pathname } = useLocation();
  const { resolvedTheme, setTheme } = useTheme();
  const currentTitle = resolveMobilePageTitle(pathname, pageTitle);

  const handleQuickToggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className="flex min-h-screen w-full overflow-x-clip bg-background text-foreground">
      <DesktopSidebar customContent={sidebarContent} />

      <div className="flex min-w-0 max-w-full flex-1 flex-col">
        {topBar ??
          (!hideMobileTopbar ? (
            <header className="no-print glass-surface sticky top-0 z-30 flex items-center justify-between px-4 py-3 lg:hidden">
              <Link to="/" className="flex min-w-0 items-center gap-2.5">
                <BrandLogo size="sm" showWordmark={false} />
                <span className="truncate text-sm font-semibold tracking-tight text-foreground">
                  {currentTitle}
                </span>
              </Link>

              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleQuickToggleTheme}
                aria-label="Ubah mode tema"
                className="h-9 w-9 shrink-0"
              >
                {resolvedTheme === 'dark' ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </Button>
            </header>
          ) : null)}

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:py-8">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {children ?? <Outlet />}
          </motion.div>
        </main>
      </div>

      <MobileFloatingDock customItems={mobileDockItems} />
    </div>
  );
}
