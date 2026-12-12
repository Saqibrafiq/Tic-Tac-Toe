import { use, useEffect, useState } from 'react';

import type { SearchTreeNode, SearchTreeStats } from '@/domain/ai';
import { type CellIndex, type Player, replay } from '@/domain/game';

import { InsightContext } from '../insightContext';
import { replaceNode } from '../lib/treeOps';

/** Levels shown at first, and loaded each time a deeper node is opened. */
const INITIAL_DEPTH = 2;
const EXPAND_DEPTH = 2;

export interface InsightPosition {
  readonly moves: readonly CellIndex[];
  readonly firstPlayer: Player;
}

interface ReadyTree {
  readonly status: 'ready';
  readonly root: SearchTreeNode;
  readonly stats: SearchTreeStats;
  readonly timeMs: number;
  /** The player to move at the root: scores are from their side. */
  readonly perspective: Player;
}

export type SearchTreeState =
  | { readonly status: 'loading' }
  | { readonly status: 'over' }
  | { readonly status: 'error' }
  | ReadyTree;

type Result = (ReadyTree | { readonly status: 'error' }) & { readonly key: string };

/**
 * Searches the given position (in the worker when the app provides one) and loads deeper levels
 * on demand. A result for a position that is no longer current is ignored.
 */
export function useSearchTree({ moves, firstPlayer }: InsightPosition) {
  const buildTree = use(InsightContext);
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState<ReadonlySet<string>>(new Set());
  const [attempt, setAttempt] = useState(0);

  const game = replay(moves, firstPlayer);
  const turn = game.status.kind === 'in-progress' ? game.status.turn : null;
  const key = `${firstPlayer}:${moves.join(',')}:${String(attempt)}`;

  useEffect(() => {
    if (turn === null) return;
    let current = true;
    buildTree({ moves, firstPlayer, depthLimit: INITIAL_DEPTH }).then(
      ({ root, stats, timeMs }) => {
        if (current) setResult({ key, status: 'ready', root, stats, timeMs, perspective: turn });
      },
      () => {
        if (current) setResult({ key, status: 'error' });
      },
    );
    return () => {
      current = false;
    };
    // `key` stands for `moves` and `firstPlayer`, whose identity may change on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, buildTree, turn]);

  const state: SearchTreeState =
    turn === null ? { status: 'over' } : result?.key === key ? result : { status: 'loading' };

  /** Loads the children of a node that was cut off by the depth limit. */
  function expand(node: SearchTreeNode) {
    if (state.status !== 'ready' || !node.truncated || loading.has(node.id)) return;
    const path = node.id.split('.').map(Number) as CellIndex[];
    const requestKey = key;
    setLoading((ids) => new Set(ids).add(node.id));
    void buildTree({
      moves: [...moves, ...path],
      firstPlayer,
      depthLimit: EXPAND_DEPTH,
      perspective: state.perspective,
      alpha: node.alpha,
      beta: node.beta,
      path,
      principal: node.principal,
    })
      .then(({ root }) => {
        setResult((previous) =>
          previous?.status === 'ready' && previous.key === requestKey
            ? { ...previous, root: replaceNode(previous.root, node.id, root) }
            : previous,
        );
      })
      .catch(() => undefined) // The node stays closed; opening it again retries.
      .finally(() => {
        setLoading((ids) => {
          const next = new Set(ids);
          next.delete(node.id);
          return next;
        });
      });
  }

  function retry() {
    setAttempt((count) => count + 1);
  }

  return { state, loading, expand, retry };
}
