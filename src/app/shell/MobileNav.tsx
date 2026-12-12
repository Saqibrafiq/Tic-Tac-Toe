import { Menu } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { IconButton } from '@/shared/ui/IconButton/IconButton';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/shared/ui/Sheet/Sheet';

import { MainNav } from './MainNav';

/** The navigation in a drawer, for narrow screens. */
export function MobileNav({ className }: { className?: string }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <IconButton className={className} label={t('nav.openMenu')} icon={<Menu />} />
      </SheetTrigger>
      <SheetContent closeLabel={t('common.close')} aria-describedby={undefined}>
        <SheetTitle>{t('nav.menu')}</SheetTitle>
        <MainNav
          orientation="vertical"
          onNavigate={() => {
            setOpen(false);
          }}
        />
      </SheetContent>
    </Sheet>
  );
}
