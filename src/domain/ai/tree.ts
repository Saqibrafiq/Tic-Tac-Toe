import { replay } from '../game/game';
import { opponentOf, placeMark } from '../game/rules';
import type { Board, CellIndex, Player } from '../game/types';
import { orderedMoves, terminalScore } from './search';

/** Whether a score is exact or only a bound, because alpha-beta stopped searching early. */
export type ScoreBound = 'exact' | 'lower' | 'upper';

export interface SearchTreeNode {
  /** The moves from the tree's root to this position, joined with ".". The root is "". */
  readonly id: string;
  /** The move that led here (null at the root) and who played it. */
  readonly move: CellIndex | null;
  readonly mover: Player | null;
  readonly board: Board;
  /** Plies from the start of the search (including any path to a loaded subtree). */
  readonly depth: number;
  /**
   * The value of this position for the perspective player: > 0 they win, 0 draw, < 0 they lose.
   * Null for a pruned branch, which was never searched.
   */
  readonly score: number | null;
  /** For `score`: "lower" means at least this good, "upper" at most this good. */
  readonly bound: ScoreBound | null;
  readonly kind: 'searched' | 'terminal' | 'pruned';
  /** On the line both sides would play (the principal variation). */
  readonly principal: boolean;
  /** Searched, but its children are beyond the depth limit; expand to load them. */
  readonly truncated: boolean;
  /** The alpha-beta window this position was searched with, from the side to move. */
  readonly alpha: number;
  readonly beta: number;
  readonly children: readonly SearchTreeNode[];
}

export interface SearchTreeStats {
  /** Positions the search visited, including those below the depth limit. */
  readonly nodes: number;
  /** Times a position stopped searching its remaining moves. */
  readonly cutoffs: number;
  /** Branches skipped by those cutoffs. */
  readonly pruned: number;
  /** Deepest ply reached by the search. */
  readonly depth: number;
  /** Nodes included in the tree (the rest are summarised by `truncated`). */
  readonly recorded: number;
}

export interface SearchTree {
  readonly root: SearchTreeNode;
  readonly stats: SearchTreeStats;
}

export interface BuildTreeOptions {
  /** Plies of nodes to include below the root. The search itself always goes to the end. */
  readonly depthLimit: number;
  /** Whose point of view scores use. Defaults to the player to move at the root. */
  readonly perspective?: Player;
  /** Search window for the root, from its side to move (to re-search a node exactly as before). */
  readonly alpha?: number;
  readonly beta?: number;
  /** Moves from the full tree's root to this root, so ids stay unique when a subtree is loaded. */
  readonly path?: readonly CellIndex[];
  /** Whether this root is on the principal variation (true for a whole tree). */
  readonly principal?: boolean;
}

interface Context {
  readonly depthLimit: number;
  readonly perspective: Player;
  nodes: number;
  cutoffs: number;
  pruned: number;
  depth: number;
  recorded: number;
}

/** A negamax value for `toMove`, seen from the perspective player. */
function view(value: number, toMove: Player, ctx: Context) {
  const seen = toMove === ctx.perspective ? value : -value;
  return seen === 0 ? 0 : seen; // no -0
}

function viewBound(bound: ScoreBound, toMove: Player, ctx: Context): ScoreBound {
  if (bound === 'exact' || toMove === ctx.perspective) return bound;
  return bound === 'lower' ? 'upper' : 'lower';
}

function pathId(path: readonly CellIndex[]) {
  return path.join('.');
}

function prunedNode(
  board: Board,
  cell: CellIndex,
  mover: Player,
  path: readonly CellIndex[],
): SearchTreeNode {
  return {
    id: pathId([...path, cell]),
    move: cell,
    mover,
    board: placeMark(board, cell, mover),
    depth: path.length + 1,
    score: null,
    bound: null,
    kind: 'pruned',
    principal: false,
    truncated: false,
    alpha: 0,
    beta: 0,
    children: [],
  };
}

interface Visit {
  /** Negamax value for the side to move at this position. */
  readonly value: number;
  /** The node; below the depth limit it has no children and is not kept by its parent. */
  readonly node: SearchTreeNode;
}

/** Alpha-beta search that records the positions it visits down to the depth limit. */
function visit(
  board: Board,
  toMove: Player,
  alpha: number,
  beta: number,
  depth: number,
  path: readonly CellIndex[],
  ctx: Context,
): Visit {
  ctx.nodes += 1;
  ctx.depth = Math.max(ctx.depth, depth);
  const record = depth <= ctx.depthLimit;
  if (record) ctx.recorded += 1;

  const move = path.at(-1) ?? null;
  const base = {
    id: pathId(path),
    move,
    mover: move === null ? null : opponentOf(toMove),
    board,
    depth: path.length,
    principal: false,
    alpha,
    beta,
  };

  const terminal = terminalScore(board);
  if (terminal !== null) {
    const node: SearchTreeNode = {
      ...base,
      score: view(terminal, toMove, ctx),
      bound: 'exact',
      kind: 'terminal',
      truncated: false,
      children: [],
    };
    return { value: terminal, node };
  }

  const recordChildren = depth < ctx.depthLimit;
  const children: SearchTreeNode[] = [];
  const moves = orderedMoves(board);
  let best = -Infinity;
  let windowAlpha = alpha;

  for (const [index, cell] of moves.entries()) {
    const child = visit(
      placeMark(board, cell, toMove),
      opponentOf(toMove),
      -beta,
      -windowAlpha,
      depth + 1,
      [...path, cell],
      ctx,
    );
    if (recordChildren) children.push(child.node);
    best = Math.max(best, -child.value);
    windowAlpha = Math.max(windowAlpha, best);
    if (windowAlpha >= beta) {
      const skipped = moves.slice(index + 1);
      ctx.cutoffs += 1;
      ctx.pruned += skipped.length;
      if (recordChildren) {
        for (const rest of skipped) {
          children.push(prunedNode(board, rest, toMove, path));
          ctx.recorded += 1;
        }
      }
      break;
    }
  }

  const bound: ScoreBound = best <= alpha ? 'upper' : best >= beta ? 'lower' : 'exact';
  const node: SearchTreeNode = {
    ...base,
    score: view(best, toMove, ctx),
    bound: viewBound(bound, toMove, ctx),
    kind: 'searched',
    truncated: !recordChildren,
    children,
  };
  return { value: best, node };
}

/**
 * Marks the principal variation: from a node on it, the first child whose exact score equals the
 * node's score is the move both sides would choose.
 */
function markPrincipal(node: SearchTreeNode): SearchTreeNode {
  const next = node.children.find((child) => child.bound === 'exact' && child.score === node.score);
  return {
    ...node,
    principal: true,
    children: node.children.map((child) => (child === next ? markPrincipal(child) : child)),
  };
}

/**
 * Runs alpha-beta from `board` with `toMove` to play and returns the search as a tree, for the
 * AI Insight view. Nodes are included down to `depthLimit` plies; deeper levels are searched (so
 * every score is real) but only summarised, and can be loaded later by building a tree for a
 * node with its own `alpha`/`beta`, `path` and `principal` flag.
 *
 * No transposition table is used, so the tree shows the search exactly as alpha-beta runs it.
 */
export function buildSearchTree(
  board: Board,
  toMove: Player,
  options: BuildTreeOptions,
): SearchTree {
  const ctx: Context = {
    depthLimit: options.depthLimit,
    perspective: options.perspective ?? toMove,
    nodes: 0,
    cutoffs: 0,
    pruned: 0,
    depth: 0,
    recorded: 0,
  };
  const { node: root } = visit(
    board,
    toMove,
    options.alpha ?? -Infinity,
    options.beta ?? Infinity,
    0,
    options.path ?? [],
    ctx,
  );
  const stats: SearchTreeStats = {
    nodes: ctx.nodes,
    cutoffs: ctx.cutoffs,
    pruned: ctx.pruned,
    depth: ctx.depth,
    recorded: ctx.recorded,
  };
  return { root: options.principal === false ? root : markPrincipal(root), stats };
}

/** A serialisable request for a search tree, as sent to the AI worker. */
export interface TreeRequest extends Omit<BuildTreeOptions, 'path'> {
  /** All moves from the start of the game to the tree's root position. */
  readonly moves: readonly number[];
  readonly firstPlayer: Player;
  /** Moves from the full tree's root to this root (for a loaded subtree). */
  readonly path?: readonly CellIndex[];
}

/**
 * Rebuilds the position from `request.moves` (validating every move) and builds its search tree.
 * @throws {InvalidMoveError} for an illegal move list; {RangeError} if the game is over.
 */
export function buildTreeFor(request: TreeRequest): SearchTree {
  const { moves, firstPlayer, ...options } = request;
  const game = replay(moves, firstPlayer);
  if (game.status.kind !== 'in-progress') {
    throw new RangeError('Cannot search a finished game');
  }
  return buildSearchTree(game.board, game.status.turn, options);
}
