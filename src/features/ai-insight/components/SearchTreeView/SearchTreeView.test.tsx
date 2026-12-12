import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { buildTreeFor } from '@/domain/ai';

import { SearchTreeView } from './SearchTreeView';

// O must block at top right: a small tree with a clear best line.
const tree = buildTreeFor({ moves: [0, 4, 1], firstPlayer: 'X', depthLimit: 2 });

const opening = buildTreeFor({ moves: [], firstPlayer: 'X', depthLimit: 2 });

function renderTree(
  onExpand = vi.fn(),
  loading: ReadonlySet<string> = new Set(),
  root = tree.root,
) {
  const user = userEvent.setup();
  render(<SearchTreeView root={root} onExpand={onExpand} loading={loading} />);
  const view = screen.getByRole('tree', { name: 'Search tree' });
  return { user, view, onExpand };
}

function item(name: RegExp | string) {
  return screen.getByRole('treeitem', { name });
}

describe('SearchTreeView', () => {
  it('renders the tree with ARIA levels and a single tab stop', () => {
    renderTree();
    const rootItem = item(/^Current position/);
    expect(rootItem).toHaveAttribute('aria-level', '1');
    expect(rootItem).toHaveAttribute('aria-expanded', 'true');
    expect(rootItem).toHaveAttribute('tabindex', '0');
    const best = item(/^O plays top right, draw, best line/);
    expect(best).toHaveAttribute('aria-level', '2');
    expect(best).toHaveAttribute('tabindex', '-1');
    expect(screen.getAllByRole('treeitem').filter((node) => node.tabIndex === 0)).toHaveLength(1);
  });

  it('moves with the arrow keys, Home and End', async () => {
    const { user } = renderTree();
    act(() => {
      item(/^Current position/).focus();
    });
    expect(item(/^Current position/)).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    const first = screen.getAllByRole('treeitem')[1];
    expect(first).toHaveFocus();
    expect(first).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowUp}');
    expect(item(/^Current position/)).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getAllByRole('treeitem').at(-1)).toHaveFocus();
    await user.keyboard('{Home}');
    expect(item(/^Current position/)).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    const child = screen.getAllByRole('treeitem')[1];
    expect(child).toHaveFocus();
    // An open node closes first; the next ArrowLeft goes to its parent.
    await user.keyboard('{ArrowLeft}');
    expect(child).toHaveAttribute('aria-expanded', 'false');
    expect(child).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(item(/^Current position/)).toHaveFocus();
    await user.keyboard('{Escape}'); // not handled
    expect(item(/^Current position/)).toHaveFocus();
  });

  it('collapses and expands with the keyboard', async () => {
    const { user } = renderTree();
    act(() => {
      item(/^Current position/).focus();
    });
    await user.keyboard('{ArrowLeft}');
    expect(item(/^Current position/)).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getAllByRole('treeitem')).toHaveLength(1);
    await user.keyboard('{ArrowRight}');
    expect(item(/^Current position/)).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Enter}');
    expect(screen.getAllByRole('treeitem')).toHaveLength(1);
    await user.keyboard(' ');
    expect(screen.getAllByRole('treeitem').length).toBeGreaterThan(1);
  });

  it('asks to load the children of a truncated node', async () => {
    const { user, onExpand } = renderTree();
    const truncated = screen
      .getAllByRole('treeitem')
      .find((node) => node.getAttribute('aria-label')?.includes('more moves below'));
    if (!truncated) throw new Error('expected a truncated node');
    expect(truncated).toHaveAttribute('aria-expanded', 'false');
    await user.click(truncated);
    expect(onExpand).toHaveBeenCalledOnce();
    expect(truncated).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(onExpand).toHaveBeenCalledTimes(2);
  });

  it('marks nodes that are loading', () => {
    const truncatedId = tree.root.children.find((child) => child.truncated)?.id ?? '';
    renderTree(vi.fn(), new Set([truncatedId]));
    expect(
      screen.getAllByRole('treeitem').filter((node) => node.getAttribute('aria-busy')),
    ).toHaveLength(1);
  });

  it('collapses and expands a node by clicking it; leaves do nothing', async () => {
    const { user } = renderTree();
    await user.click(item(/^Current position/));
    expect(screen.getAllByRole('treeitem')).toHaveLength(1);
    await user.click(item(/^Current position/));
    // Side branches start closed; open one to reach its pruned replies.
    const closed = screen
      .getAllByRole('treeitem')
      .find(
        (node) =>
          node.getAttribute('aria-expanded') === 'false' &&
          !node.getAttribute('aria-label')?.includes('more moves below'),
      );
    if (!closed) throw new Error('expected a closed side branch');
    await user.click(closed);
    expect(closed).toHaveAttribute('aria-expanded', 'true');
    const pruned = screen
      .getAllByRole('treeitem')
      .find((node) => node.getAttribute('data-kind') === 'pruned');
    if (!pruned) throw new Error('expected a pruned node');
    const count = screen.getAllByRole('treeitem').length;
    await user.click(pruned);
    expect(screen.getAllByRole('treeitem')).toHaveLength(count);
  });

  it('shows details for the hovered node and the focused node', async () => {
    const { user, view } = renderTree();
    await user.hover(item(/^O plays top right/));
    expect(screen.getByTestId('node-details')).toHaveTextContent('O plays top right');
    await user.unhover(item(/^O plays top right/));
    expect(screen.queryByTestId('node-details')).not.toBeInTheDocument();

    act(() => {
      item(/^Current position/).focus();
    });
    expect(
      within(screen.getByTestId('node-details')).getByText('Current position'),
    ).toBeInTheDocument();
    fireEvent.blur(view);
    expect(screen.queryByTestId('node-details')).not.toBeInTheDocument();
  });

  it('zooms with the buttons and the wheel, and pans by dragging', async () => {
    const { user, view } = renderTree();
    const group = () => view.querySelector('g');
    const fitted = group()?.getAttribute('transform');

    await user.click(screen.getByRole('button', { name: 'Zoom in' }));
    const zoomed = group()?.getAttribute('transform');
    expect(zoomed).not.toBe(fitted);
    await user.click(screen.getByRole('button', { name: 'Zoom out' }));
    await user.click(screen.getByRole('button', { name: 'Fit to view' }));
    expect(group()?.getAttribute('transform')).toBe(fitted);

    fireEvent.wheel(view, { deltaY: -200, clientX: 10, clientY: 10 });
    expect(group()?.getAttribute('transform')).not.toBe(fitted);

    const before = group()?.getAttribute('transform');
    fireEvent.pointerDown(view, { clientX: 100, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(view, { clientX: 101, clientY: 100, pointerId: 1 }); // below threshold
    expect(group()?.getAttribute('transform')).toBe(before);
    fireEvent.pointerMove(view, { clientX: 160, clientY: 130, pointerId: 1 });
    expect(group()?.getAttribute('transform')).not.toBe(before);
    fireEvent.pointerUp(view);

    // The click that ends a drag does not toggle the node under the pointer.
    const count = screen.getAllByRole('treeitem').length;
    fireEvent.click(item(/^Current position/));
    expect(screen.getAllByRole('treeitem')).toHaveLength(count);
    fireEvent.pointerMove(view, { clientX: 200, clientY: 200, pointerId: 1 }); // not pressed
  });

  it('pans to a focused node that is off screen and skips far-away nodes', async () => {
    const { user, view } = renderTree(vi.fn(), new Set(), opening.root);
    const all = screen.getAllByRole('treeitem').length;
    for (let i = 0; i < 6; i += 1) {
      await user.click(screen.getByRole('button', { name: 'Zoom in' }));
    }
    expect(screen.getAllByRole('treeitem').length).toBeLessThan(all);
    act(() => {
      item(/^Current position/).focus();
    });
    await user.keyboard('{End}');
    expect(screen.getAllByRole('treeitem').at(-1)).toHaveFocus();
    expect(view).toBeInTheDocument();
  });
});
