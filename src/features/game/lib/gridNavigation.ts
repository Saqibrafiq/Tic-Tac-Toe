import { type CellIndex, isCellIndex } from '@/domain/game';

const SIZE = 3;
const LAST_CELL = SIZE * SIZE - 1;

/**
 * Where an arrow, Home or End key moves focus from `cell` in the 3×3 grid, following the ARIA
 * grid pattern: arrows stop at the edges, Home/End go to the row's ends, and with Ctrl (or ⌘)
 * to the first or last cell. Returns null for keys the grid does not handle.
 */
export function nextCell(cell: CellIndex, key: string, ctrl: boolean): CellIndex | null {
  const row = Math.floor(cell / SIZE);
  const col = cell % SIZE;
  let target: number;
  switch (key) {
    case 'ArrowRight':
      target = col < SIZE - 1 ? cell + 1 : cell;
      break;
    case 'ArrowLeft':
      target = col > 0 ? cell - 1 : cell;
      break;
    case 'ArrowDown':
      target = row < SIZE - 1 ? cell + SIZE : cell;
      break;
    case 'ArrowUp':
      target = row > 0 ? cell - SIZE : cell;
      break;
    case 'Home':
      target = ctrl ? 0 : row * SIZE;
      break;
    case 'End':
      target = ctrl ? LAST_CELL : row * SIZE + SIZE - 1;
      break;
    default:
      return null;
  }
  return isCellIndex(target) ? target : null;
}
