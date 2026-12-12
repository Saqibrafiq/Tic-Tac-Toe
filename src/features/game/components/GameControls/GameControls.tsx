import { Redo2, RotateCcw, Undo2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button/Button';
import { IconButton } from '@/shared/ui/IconButton/IconButton';

import { isApplePlatform } from '../../lib/platform';
import { selectCanRedo, selectCanUndo } from '../../store/gameStore';
import { useGameStore } from '../../store/useGameStore';
import { ShortcutTooltip } from '../ShortcutTooltip/ShortcutTooltip';

/** Undo, redo and new game, with keyboard shortcuts. */
export function GameControls({ className }: { className?: string }) {
  const { t } = useTranslation();
  const canUndo = useGameStore(selectCanUndo);
  const canRedo = useGameStore(selectCanRedo);
  const undo = useGameStore((state) => state.undo);
  const redo = useGameStore((state) => state.redo);
  const restart = useGameStore((state) => state.restart);

  const mod = isApplePlatform() ? t('game.keys.cmd') : t('game.keys.ctrl');
  const shift = t('game.keys.shift');

  return (
    <div
      role="group"
      aria-label={t('game.controls.label')}
      className={cn('flex flex-wrap items-center gap-1', className)}
    >
      <ShortcutTooltip label={t('game.controls.undo')} keys={[mod, 'Z']}>
        <IconButton
          label={t('game.controls.undo')}
          icon={<Undo2 />}
          disabled={!canUndo}
          aria-keyshortcuts="Control+Z Meta+Z"
          onClick={undo}
        />
      </ShortcutTooltip>
      <ShortcutTooltip label={t('game.controls.redo')} keys={[mod, shift, 'Z']}>
        <IconButton
          label={t('game.controls.redo')}
          icon={<Redo2 />}
          disabled={!canRedo}
          aria-keyshortcuts="Control+Shift+Z Meta+Shift+Z Control+Y"
          onClick={redo}
        />
      </ShortcutTooltip>
      <ShortcutTooltip label={t('game.controls.restart')} keys={['R']}>
        <Button variant="secondary" aria-keyshortcuts="R" onClick={restart}>
          <RotateCcw aria-hidden="true" />
          {t('game.controls.restart')}
        </Button>
      </ShortcutTooltip>
    </div>
  );
}
