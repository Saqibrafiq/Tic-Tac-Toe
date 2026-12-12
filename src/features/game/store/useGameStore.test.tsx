import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useGameStore } from './useGameStore';

function Probe() {
  const cursor = useGameStore((state) => state.game.cursor);
  return <span>{cursor}</span>;
}

describe('useGameStore', () => {
  it('throws a helpful error outside a provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Probe />)).toThrow('useGameStore must be used inside <GameStoreProvider>');
  });
});
