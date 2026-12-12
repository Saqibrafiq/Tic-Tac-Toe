import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { VisuallyHidden } from '@/shared/ui/VisuallyHidden/VisuallyHidden';

import { useAiOpponent } from '../../hooks/useAiOpponent';
import { useCelebration } from '../../hooks/useCelebration';
import { useGameShortcuts } from '../../hooks/useGameShortcuts';
import { Announcer } from '../Announcer/Announcer';
import { Board } from '../Board/Board';
import { GameControls } from '../GameControls/GameControls';
import { GameSetup } from '../GameSetup/GameSetup';
import { Mark } from '../Mark/Mark';
import { MoveHistory } from '../MoveHistory/MoveHistory';
import { Scoreboard } from '../Scoreboard/Scoreboard';
import { StatusBar } from '../StatusBar/StatusBar';

/** The local two-player game: board, status, controls, score and move history. */
export function GamePage() {
  const { t } = useTranslation();
  const headingId = useId();
  useGameShortcuts();
  useCelebration();
  useAiOpponent();

  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-5xl content-start gap-8 px-4 py-8 sm:px-6 lg:py-16">
      <header className="flex items-center gap-3">
        <span className="flex size-10 shrink-0">
          <Mark player="X" animate={false} />
          <Mark player="O" animate={false} />
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t('app.title')}</h1>
          <p className="text-sm text-muted">{t('app.tagline')}</p>
        </div>
      </header>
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
          <GameControls />
        </section>
        <aside className="flex flex-col gap-4">
          <GameSetup />
          <Scoreboard />
          <MoveHistory />
        </aside>
      </div>
      <Announcer />
    </main>
  );
}
