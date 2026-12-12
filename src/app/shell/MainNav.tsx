import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { cn } from '@/shared/lib/cn';

import { NAV_ITEMS } from './navItems';

/**
 * The page links. The router marks the current page with `aria-current="page"`, which is also
 * what the active style keys off.
 */
export function MainNav({
  className,
  orientation = 'horizontal',
  onNavigate,
}: {
  className?: string;
  orientation?: 'horizontal' | 'vertical';
  onNavigate?: () => void;
}) {
  const { t } = useTranslation();
  return (
    <nav aria-label={t('nav.label')} className={className}>
      <ul className={cn('flex gap-1', orientation === 'vertical' && 'flex-col')}>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              onClick={onNavigate}
              className={cn(
                'flex min-h-touch items-center gap-2 rounded-xl px-3 text-sm font-medium text-muted transition-colors duration-(--duration-fast)',
                'hover:bg-surface-muted hover:text-text aria-[current=page]:bg-surface-muted aria-[current=page]:text-text',
              )}
            >
              <Icon aria-hidden="true" className="size-4" />
              {t(label)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
