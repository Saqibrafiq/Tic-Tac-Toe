import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/ui/Button/Button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/Dialog/Dialog';
import { toast } from '@/shared/ui/Toast/toast';

/** A reset button that asks for confirmation first, because the data cannot be restored. */
export function ResetStatsDialog({ onReset }: { onReset: () => void }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Trash2 aria-hidden="true" />
          {t('stats.reset')}
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel={t('common.close')}>
        <DialogHeader>
          <DialogTitle>{t('stats.resetTitle')}</DialogTitle>
          <DialogDescription>{t('stats.resetDescription')}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{t('stats.cancel')}</Button>
          </DialogClose>
          <Button
            variant="destructive"
            onClick={() => {
              onReset();
              setOpen(false);
              toast(t('stats.resetDone'));
            }}
          >
            {t('stats.resetConfirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
