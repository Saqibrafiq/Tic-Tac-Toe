import { Link } from '@tanstack/react-router';
import { Play } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';

import { selectRecords } from '@/features/game/store/gameStore';
import { useGameStore } from '@/features/game/store/useGameStore';
import { StatsPage } from '@/features/stats/components/StatsPage/StatsPage';
import { Button } from '@/shared/ui/Button/Button';

import { GameProviders } from './GameProviders';
import { splitRecords } from './statsRecords';

/** /stats: the stats page fed from the game's saved records. */
export function StatsRoute() {
  return (
    <GameProviders>
      <GameStats />
    </GameProviders>
  );
}

function GameStats() {
  const { t } = useTranslation();
  const state = useGameStore(
    useShallow(({ game, mode, difficulty, records }) => ({ game, mode, difficulty, records })),
  );
  const clearRecords = useGameStore((store) => store.clearRecords);
  const { aiGames, localResults } = splitRecords(selectRecords(state));

  return (
    <StatsPage
      aiGames={aiGames}
      localResults={localResults}
      onReset={clearRecords}
      emptyAction={
        <Button asChild>
          <Link to="/play">
            <Play aria-hidden="true" />
            {t('stats.play')}
          </Link>
        </Button>
      }
    />
  );
}
