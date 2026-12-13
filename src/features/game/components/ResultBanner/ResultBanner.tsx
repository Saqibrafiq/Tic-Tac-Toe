import { Bot, Handshake, RotateCcw, Trophy } from 'lucide-react';
import * as m from 'motion/react-m';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/shared/lib/cn';
import { DURATION, EASE_OUT_EXPO } from '@/shared/lib/motion';
import { Button } from '@/shared/ui/Button/Button';

import { resultSummary, type ResultTone } from '../../lib/result';
import { useGameStore } from '../../store/useGameStore';

const ICONS = { win: Trophy, loss: Bot, draw: Handshake } as const;
/** The banner rises this far (px) as it appears. */
const ENTER_OFFSET_PX = 8;

function iconClasses(tone: ResultTone, winner: string | null) {
  if (tone === 'loss') return 'bg-danger/10 text-danger';
  if (tone === 'draw') return 'bg-surface-muted text-muted';
  return winner === 'O' ? 'bg-player-o/10 text-player-o' : 'bg-player-x/10 text-player-x';
}

/**
 * How the game ended, in words, with a way to play again. Shown for wins, losses and draws so
 * every ending is unmistakable. Visual only: the Announcer already speaks the result, so this is
 * not a live region.
 */
export function ResultBanner({ className }: { className?: string }) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDivElement>(null);
  const status = useGameStore((state) => state.game.status);
  const mode = useGameStore((state) => state.mode);
  const difficulty = useGameStore((state) => state.difficulty);
  const names = useGameStore((state) => state.playerNames);
  const restart = useGameStore((state) => state.restart);

  const summary = resultSummary(t, status, mode, difficulty, names);
  if (!summary) return null;
  const Icon = ICONS[summary.tone];

  function playAgain() {
    // This banner disappears with the new game; keep keyboard focus on the board.
    ref.current
      ?.closest('section')
      ?.querySelector<HTMLElement>('[role="grid"] [tabindex="0"]')
      ?.focus();
    restart();
  }

  return (
    <m.div
      ref={ref}
      data-testid="result-banner"
      data-tone={summary.tone}
      initial={{ opacity: 0, y: ENTER_OFFSET_PX }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.slow, ease: EASE_OUT_EXPO }}
      className={cn(
        'flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-surface p-4 shadow-soft',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-xl',
          iconClasses(summary.tone, summary.winner),
        )}
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold tracking-tight break-words">{summary.title}</p>
        <p className="text-sm text-muted">{summary.detail}</p>
      </div>
      <Button onClick={playAgain}>
        <RotateCcw aria-hidden="true" />
        {t('game.result.playAgain')}
      </Button>
    </m.div>
  );
}
