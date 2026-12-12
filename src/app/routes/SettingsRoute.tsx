import { GameSetup } from '@/features/game/components/GameSetup/GameSetup';
import { SettingsPage } from '@/features/settings/components/SettingsPage/SettingsPage';

import { InstallCard } from '../pwa/InstallCard';
import { GameProviders } from './GameProviders';

/** /settings: app preferences plus the game's own setup and the install card. */
export function SettingsRoute() {
  return (
    <GameProviders>
      <SettingsPage gameSettings={<GameSetup />} install={<InstallCard />} />
    </GameProviders>
  );
}
