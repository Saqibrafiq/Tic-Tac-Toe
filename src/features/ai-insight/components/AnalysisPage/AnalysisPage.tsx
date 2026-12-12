import { Eraser, Undo2 } from 'lucide-react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { type Player, PLAYERS, replay } from '@/domain/game';
import { Button } from '@/shared/ui/Button/Button';
import { SegmentedControl } from '@/shared/ui/SegmentedControl/SegmentedControl';
import { VisuallyHidden } from '@/shared/ui/VisuallyHidden/VisuallyHidden';

import type { InsightPosition } from '../../hooks/useSearchTree';
import { AnalysisBoard } from '../AnalysisBoard/AnalysisBoard';
import { InsightPanel } from '../InsightPanel/InsightPanel';

export interface AnalysisPageProps {
  /** A legal position (the app validates the URL before passing it). */
  position: InsightPosition;
  onPositionChange: (position: InsightPosition) => void;
}

/** Set up any position by playing both sides, and see how the computer searches it. */
export function AnalysisPage({ position, onPositionChange }: AnalysisPageProps) {
  const { t } = useTranslation();
  const boardHeadingId = useId();
  const { moves, firstPlayer } = position;
  const game = replay(moves, firstPlayer);
  const { status } = game;

  const statusText = () => {
    switch (status.kind) {
      case 'in-progress':
        return t('game.status.turn', { player: t(`player.${status.turn}`) });
      case 'won':
        return t('game.status.won', { player: t(`player.${status.winner}`) });
      case 'draw':
        return t('game.status.draw');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <title>{t('app.pageTitle', { page: t('nav.insight') })}</title>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t('analysis.title')}</h1>
        <p className="text-sm text-muted">{t('analysis.description')}</p>
      </header>
      <div className="grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <section aria-labelledby={boardHeadingId} className="flex flex-col gap-4">
          <VisuallyHidden asChild>
            <h2 id={boardHeadingId}>{t('analysis.board')}</h2>
          </VisuallyHidden>
          <p className="text-sm font-medium" aria-live="polite">
            {statusText()}
          </p>
          <AnalysisBoard
            board={game.board}
            winningLine={status.kind === 'won' ? status.line : null}
            disabled={status.kind !== 'in-progress'}
            onPlay={(cell) => {
              onPositionChange({ firstPlayer, moves: [...moves, cell] });
            }}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              disabled={moves.length === 0}
              onClick={() => {
                onPositionChange({ firstPlayer, moves: moves.slice(0, -1) });
              }}
            >
              <Undo2 aria-hidden="true" />
              {t('analysis.undo')}
            </Button>
            <Button
              variant="secondary"
              disabled={moves.length === 0}
              onClick={() => {
                onPositionChange({ firstPlayer, moves: [] });
              }}
            >
              <Eraser aria-hidden="true" />
              {t('analysis.clear')}
            </Button>
          </div>
          <div className="flex flex-col gap-1.5">
            {/* Visible caption; the control has the same accessible name. */}
            <span aria-hidden="true" className="text-xs font-medium text-muted">
              {t('game.controls.firstPlayer')}
            </span>
            <SegmentedControl<Player>
              label={t('game.controls.firstPlayer')}
              value={firstPlayer}
              onValueChange={(next) => {
                // The same squares with the marks swapped is always a legal position too.
                onPositionChange({ firstPlayer: next, moves });
              }}
              options={PLAYERS.map((value) => ({ value, label: t(`player.${value}`) }))}
            />
          </div>
        </section>
        <InsightPanel position={position} />
      </div>
    </div>
  );
}
