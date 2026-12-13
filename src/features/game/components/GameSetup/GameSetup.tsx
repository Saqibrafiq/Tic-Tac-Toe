import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { DIFFICULTIES, type Difficulty } from '@/domain/ai';
import { type Player, PLAYERS } from '@/domain/game';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card/Card';
import { Input } from '@/shared/ui/Input/Input';
import { SegmentedControl } from '@/shared/ui/SegmentedControl/SegmentedControl';

import { playerName } from '../../lib/announcement';
import {
  GAME_MODES,
  type GameMode,
  HUMAN_PLAYER,
  PLAYER_NAME_MAX_LENGTH,
} from '../../store/gameStore';
import { useGameStore } from '../../store/useGameStore';
import { Mark } from '../Mark/Mark';

const MODE_KEYS = { local: 'game.setup.local', ai: 'game.setup.ai' } as const;
const DIFFICULTY_KEYS = {
  easy: 'game.difficulty.easy',
  medium: 'game.difficulty.medium',
  unbeatable: 'game.difficulty.unbeatable',
} as const;

/** A two-player name field, labelled with the player's mark. */
function PlayerNameField({ player }: { player: Player }) {
  const { t } = useTranslation();
  const id = useId();
  const name = useGameStore((state) => state.playerNames[player]);
  const setPlayerName = useGameStore((state) => state.setPlayerName);

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="flex items-center gap-1.5 text-xs font-medium text-muted">
        <Mark player={player} animate={false} className="size-3.5" />
        {t('game.setup.player', { player: playerName(t, player) })}
      </label>
      <Input
        id={id}
        value={name}
        maxLength={PLAYER_NAME_MAX_LENGTH}
        placeholder={t('game.setup.namePlaceholder')}
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => {
          setPlayerName(player, event.target.value);
        }}
      />
    </div>
  );
}

/** Who plays: two people (with their names) or the computer, how strong it is, and who starts. */
export function GameSetup({ className }: { className?: string }) {
  const { t } = useTranslation();
  const mode = useGameStore((state) => state.mode);
  const difficulty = useGameStore((state) => state.difficulty);
  const firstPlayer = useGameStore((state) => state.preferredFirstPlayer);
  const names = useGameStore((state) => state.playerNames);
  const setMode = useGameStore((state) => state.setMode);
  const setDifficulty = useGameStore((state) => state.setDifficulty);
  const setFirstPlayer = useGameStore((state) => state.setFirstPlayer);

  const vsComputer = mode === 'ai';
  const firstPlayerLabel = (player: Player) => {
    if (!vsComputer) return playerName(t, player, names);
    return player === HUMAN_PLAYER ? t('game.setup.you') : t('game.setup.computer');
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{t('game.setup.title')}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          {/* Visible caption; the control has the same accessible name. */}
          <span aria-hidden="true" className="text-xs font-medium text-muted">
            {t('game.setup.mode')}
          </span>
          <SegmentedControl<GameMode>
            label={t('game.setup.mode')}
            value={mode}
            onValueChange={setMode}
            options={GAME_MODES.map((value) => ({ value, label: t(MODE_KEYS[value]) }))}
          />
        </div>
        {!vsComputer && (
          <div className="grid grid-cols-2 gap-3">
            {PLAYERS.map((player) => (
              <PlayerNameField key={player} player={player} />
            ))}
          </div>
        )}
        {vsComputer && (
          <div className="flex flex-col gap-1.5">
            {/* Visible caption; the control has the same accessible name. */}
            <span aria-hidden="true" className="text-xs font-medium text-muted">
              {t('game.setup.difficulty')}
            </span>
            <SegmentedControl<Difficulty>
              label={t('game.setup.difficulty')}
              value={difficulty}
              onValueChange={setDifficulty}
              options={DIFFICULTIES.map((value) => ({ value, label: t(DIFFICULTY_KEYS[value]) }))}
            />
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          {/* Visible caption; the control has the same accessible name. */}
          <span aria-hidden="true" className="text-xs font-medium text-muted">
            {t('game.controls.firstPlayer')}
          </span>
          <SegmentedControl<Player>
            label={t('game.controls.firstPlayer')}
            value={firstPlayer}
            onValueChange={setFirstPlayer}
            options={PLAYERS.map((value) => ({ value, label: firstPlayerLabel(value) }))}
          />
        </div>
      </CardContent>
    </Card>
  );
}
