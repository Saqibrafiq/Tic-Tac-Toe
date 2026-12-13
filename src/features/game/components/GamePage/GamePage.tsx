import { Sparkles } from 'lucide-react';
import { type ReactNode, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { CellIndex, Player } from '@/domain/game';
import { Button } from '@/shared/ui/Button/Button';
import { VisuallyHidden } from '@/shared/ui/VisuallyHidden/VisuallyHidden';

import { useAiOpponent } from '../../hooks/useAiOpponent';
import { useCelebration } from '../../hooks/useCelebration';
import { useGameShortcuts } from '../../hooks/useGameShortcuts';
import { useGameSounds } from '../../hooks/useGameSounds';
import { useGameStore } from '../../store/useGameStore';
import { Announcer } from '../Announcer/Announcer';
import { Board } from '../Board/Board';
import { GameControls } from '../GameControls/GameControls';
import { GameSetup } from '../GameSetup/GameSetup';
import { MoveHistory } from '../MoveHistory/MoveHistory';
import { ResultBanner } from '../ResultBanner/ResultBanner';
import { Scoreboard } from '../Scoreboard/Scoreboard';
import { StatusBar } from '../StatusBar/StatusBar';

/** A position to analyse: the moves played so far and who started. */
export interface InsightPosition {
  readonly moves: readonly CellIndex[];
  readonly firstPlayer: Player;
}

export interface GamePageProps {
  /**
   * Renders the AI Insight panel for a position. Supplied by the app, because features may not
   * import each other; without it the toggle is hidden.
   */
  renderInsight?: (position: InsightPosition) => ReactNode;
}

/** The game: board, status, result, controls, setup, score and move history. */
export function GamePage({ renderInsight }: GamePageProps) {
  const { t } = useTranslation();
  const headingId = useId();
  const insightId = useId();
  const [showInsight, setShowInsight] = useState(false);
  const game = useGameStore((state) => state.game);
  useGameShortcuts();
  useCelebration();
  useGameSounds();
  useAiOpponent();

  return (
    <div className="grid content-start gap-8">
      <title>{t('app.pageTitle', { page: t('play.title') })}</title>
      {/* The board speaks for itself; the heading is for screen-reader navigation. */}
      <VisuallyHidden asChild>
        <h1>{t('play.title')}</h1>
      </VisuallyHidden>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section
          aria-labelledby={headingId}
          className="mx-auto flex w-full max-w-md flex-col gap-5"
        >
          <VisuallyHidden asChild>
            <h2 id={headingId}>{t('game.board')}</h2>
          </VisuallyHidden>
          <StatusBar />
          <Board />
          <ResultBanner />
          <GameControls />
        </section>
        <aside className="flex flex-col gap-4">
          <GameSetup />
          <Scoreboard />
          <MoveHistory />
        </aside>
      </div>
      {renderInsight && (
        <section className="flex flex-col gap-4" aria-label={t('insight.title')}>
          <Button
            variant="outline"
            className="self-start"
            aria-expanded={showInsight}
            aria-controls={insightId}
            onClick={() => {
              setShowInsight((open) => !open);
            }}
          >
            <Sparkles aria-hidden="true" />
            {showInsight ? t('insight.hide') : t('insight.show')}
          </Button>
          <div id={insightId} hidden={!showInsight}>
            {showInsight &&
              renderInsight({
                moves: game.moves.slice(0, game.cursor),
                firstPlayer: game.firstPlayer,
              })}
          </div>
        </section>
      )}
      <Announcer />
    </div>
  );
}
