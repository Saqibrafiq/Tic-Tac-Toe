import { useTranslation } from 'react-i18next';

import { VisuallyHidden } from '@/shared/ui/VisuallyHidden/VisuallyHidden';

import { announcementFor } from '../../lib/announcement';
import { useGameStore } from '../../store/useGameStore';

/** Toggled on alternate events so a repeated message still counts as a change. */
const REPEAT_MARKER = '\u00a0';

/**
 * A polite live region that speaks each game event. It is always mounted, so screen readers
 * register it before the first message arrives.
 */
export function Announcer() {
  const { t } = useTranslation();
  const game = useGameStore((state) => state.game);
  const lastEvent = useGameStore((state) => state.lastEvent);
  const eventId = useGameStore((state) => state.eventId);
  const mode = useGameStore((state) => state.mode);
  const names = useGameStore((state) => state.playerNames);

  const message = lastEvent ? announcementFor(t, lastEvent, game, mode, names) : '';
  const marker = eventId % 2 === 1 ? REPEAT_MARKER : '';

  return (
    <VisuallyHidden role="status" aria-live="polite" aria-atomic="true" data-testid="announcer">
      {message && `${message}${marker}`}
    </VisuallyHidden>
  );
}
