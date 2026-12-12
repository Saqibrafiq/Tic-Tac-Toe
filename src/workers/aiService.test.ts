import { describe, expect, it } from 'vitest';

import { createAiService } from './aiService';

describe('createAiService', () => {
  it('chooses a move and reports how long it took', () => {
    let time = 100;
    const service = createAiService(() => (time += 5));
    const response = service.chooseMove({
      moves: [0, 4, 1],
      firstPlayer: 'X',
      difficulty: 'unbeatable',
      seed: 1,
    });
    expect(response.move).toBe(2);
    expect(response.source).toBe('search');
    expect(response.timeMs).toBe(5);
  });

  it('reuses solved positions across requests', () => {
    const service = createAiService();
    const request = { moves: [], firstPlayer: 'X', difficulty: 'unbeatable', seed: 1 } as const;
    const first = service.chooseMove(request);
    const second = service.chooseMove(request);
    expect(second.stats.nodes).toBeLessThan(first.stats.nodes);
    expect(second.timeMs).toBeGreaterThanOrEqual(0);
  });
});
