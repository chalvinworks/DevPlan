import { cn } from '@/lib/utils';

type BrandLogoSize = 'sm' | 'md' | 'lg';
type BrandLogoSurface = 'light-or-dark' | 'dark-sidebar';

interface BrandLogoProps {
  size?: BrandLogoSize;
  surface?: BrandLogoSurface;
  showWordmark?: boolean;
  subtitle?: string;
  className?: string;
}

const ICON_SIZE_CLASSES: Record<BrandLogoSize, string> = {
  sm: 'max-h-7 h-7 w-auto',
  md: 'max-h-8 h-8 w-auto',
  lg: 'max-h-10 h-10 w-auto',
};

export function BrandLogo({
  size = 'md',
  surface = 'light-or-dark',
  showWordmark = true,
  subtitle,
  className,
}: BrandLogoProps) {
  const isDarkSidebar = surface === 'dark-sidebar';

  return (
    <span className={cn('inline-flex min-w-0 items-center gap-2.5', className)}>
      <img
        src="/logo-devplan.svg"
        alt="Logo DevPlan"
        className={cn(
          'shrink-0 rounded-xl object-contain',
          ICON_SIZE_CLASSES[size],
          isDarkSidebar
            ? 'ring-1 ring-white/15'
            : 'ring-1 ring-black/10 dark:ring-white/15'
        )}
      />

      {showWordmark ? (
        <span className="flex min-w-0 flex-col">
          <span
            className={cn(
              'truncate font-semibold leading-none tracking-tight',
              size === 'lg' ? 'text-lg' : 'text-base',
              isDarkSidebar ? 'text-sidebar-foreground' : 'text-foreground'
            )}
          >
            DevPlan
          </span>
          {subtitle ? (
            <span
              className={cn(
                'mt-1 truncate text-[11px]',
                isDarkSidebar ? 'text-sidebar-muted' : 'text-muted-foreground'
              )}
            >
              {subtitle}
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
