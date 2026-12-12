import { Redo2, RotateCcw, Undo2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { type Player, PLAYERS, selectCanRedo, selectCanUndo } from '@/domain/game';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button/Button';
import { IconButton } from '@/shared/ui/IconButton/IconButton';
import { SegmentedControl } from '@/shared/ui/SegmentedControl/SegmentedControl';

import { playerName } from '../../lib/announcement';
import { isApplePlatform } from '../../lib/platform';
import { useGameStore } from '../../store/useGameStore';
import { ShortcutTooltip } from '../ShortcutTooltip/ShortcutTooltip';

/** Undo, redo, new game and who moves first. */
export function GameControls({ className }: { className?: string }) {
  const { t } = useTranslation();
  const canUndo = useGameStore((state) => selectCanUndo(state.game));
  const canRedo = useGameStore((state) => selectCanRedo(state.game));
  const firstPlayer = useGameStore((state) => state.preferredFirstPlayer);
  const undo = useGameStore((state) => state.undo);
  const redo = useGameStore((state) => state.redo);
  const restart = useGameStore((state) => state.restart);
  const setFirstPlayer = useGameStore((state) => state.setFirstPlayer);

  const mod = isApplePlatform() ? t('game.keys.cmd') : t('game.keys.ctrl');
  const shift = t('game.keys.shift');

  return (
    <div
      role="group"
      aria-label={t('game.controls.label')}
      className={cn('flex flex-wrap items-center justify-between gap-3', className)}
    >
      <div className="flex items-center gap-1">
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
      <SegmentedControl<Player>
        label={t('game.controls.firstPlayer')}
        value={firstPlayer}
        onValueChange={setFirstPlayer}
        options={PLAYERS.map((player) => ({ value: player, label: playerName(t, player) }))}
      />
    </div>
  );
}
