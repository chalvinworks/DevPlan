import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { GENERAL_NAVIGATION_ITEMS } from '@/components/layout/navigationItems';
import { cn } from '@/lib/utils';

export interface MobileDockActionItem {
  id: string;
  label: string;
  icon: LucideIcon;
  to?: string;
  isActive?: boolean;
  onClick?: () => void;
}

interface MobileFloatingDockProps {
  customItems?: readonly MobileDockActionItem[];
}

const NON_KEYBOARD_INPUT_TYPES = new Set([
  'checkbox',
  'radio',
  'button',
  'submit',
  'reset',
  'file',
  'range',
  'color',
]);

function isTextInputElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  if (target.isContentEditable) {
    return true;
  }

  const tagName = target.tagName.toLowerCase();
  if (tagName === 'textarea') {
    return true;
  }

  if (tagName === 'input') {
    const inputType = (target.getAttribute('type') ?? 'text').toLowerCase();
    return !NON_KEYBOARD_INPUT_TYPES.has(inputType);
  }

  return false;
}

function useIsTextFieldFocused(): boolean {
  const [isTextFieldFocused, setIsTextFieldFocused] = useState(false);

  useEffect(() => {
    const handleFocusIn = (event: FocusEvent) => {
      if (isTextInputElement(event.target)) {
        setIsTextFieldFocused(true);
      }
    };

    const handleFocusOut = () => {
      // Tunda satu tick agar perpindahan fokus langsung antar input tidak memicu kedipan dock.
      window.setTimeout(() => {
        setIsTextFieldFocused(isTextInputElement(document.activeElement));
      }, 0);
    };

    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);

    return () => {
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  return isTextFieldFocused;
}

function buildDefaultDockItems(currentPathname: string): MobileDockActionItem[] {
  return GENERAL_NAVIGATION_ITEMS.map((item) => ({
    id: item.id,
    label: item.shortLabel,
    icon: item.icon,
    to: item.to,
    isActive: currentPathname === item.to || currentPathname.startsWith(`${item.to}/`),
  }));
}

export function MobileFloatingDock({ customItems }: MobileFloatingDockProps) {
  const { pathname } = useLocation();
  const isTextFieldFocused = useIsTextFieldFocused();
  const dockItems = customItems ?? buildDefaultDockItems(pathname);

  return (
    <AnimatePresence>
      {!isTextFieldFocused ? (
        <motion.nav
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.18 }}
          aria-label="Navigasi cepat mobile"
          className="no-print lg:hidden fixed bottom-4 inset-x-4 z-40 mx-auto max-w-md rounded-full glass-surface p-1.5 shadow-lg"
        >
          <ul
            className={cn(
              'grid items-center gap-1',
              dockItems.length === 4 ? 'grid-cols-4' : 'grid-cols-3'
            )}
          >
            {dockItems.map((item) => {
              const Icon = item.icon;
              const isActive = Boolean(item.isActive);

              const sharedContent = (
                <>
                  {isActive ? (
                    <motion.span
                      layoutId="mobile-dock-active-bubble"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-primary"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span
                    className={cn(
                      'relative z-10 flex items-center justify-center gap-1.5 px-2.5 py-2.5 text-xs font-medium transition-colors',
                      isActive ? 'text-primary-foreground' : 'text-foreground'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                </>
              );

              return (
                <li key={item.id} className="min-w-0">
                  {item.to ? (
                    <Link
                      to={item.to}
                      aria-current={isActive ? 'page' : undefined}
                      className="relative flex w-full items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {sharedContent}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={item.onClick}
                      className="relative flex w-full items-center justify-center rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {sharedContent}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </motion.nav>
      ) : null}
    </AnimatePresence>
  );
}
