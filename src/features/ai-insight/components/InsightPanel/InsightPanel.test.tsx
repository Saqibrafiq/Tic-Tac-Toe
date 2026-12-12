import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { type BuildTree, buildTreeOnMainThread } from '../../insightContext';
import { InsightProvider } from '../../InsightProvider';
import { InsightPanel } from './InsightPanel';

function renderPanel(moves: number[], buildTree?: BuildTree) {
  const user = userEvent.setup();
  const position = { moves: moves as never[], firstPlayer: 'X' as const };
  const panel = <InsightPanel position={position} />;
  const result = render(
    buildTree ? <InsightProvider buildTree={buildTree}>{panel}</InsightProvider> : panel,
  );
  return { ...result, user, position };
}

describe('InsightPanel', () => {
  it('searches the position and shows stats, legend and tree', async () => {
    renderPanel([0, 4, 1]);
    expect(screen.getByText('Searching…')).toBeInTheDocument();
    expect(await screen.findByRole('tree', { name: 'Search tree' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Search statistics' })).toHaveTextContent(
      'Positions searched',
    );
    expect(screen.getByText('Scores are for O, the player to move.')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Legend' })).toHaveTextContent('Best line');
  });

  it('says when the game is over', () => {
    renderPanel([0, 3, 1, 4, 2]);
    expect(screen.getByText(/The game is over/)).toBeInTheDocument();
  });

  it('shows an error and retries', async () => {
    const buildTree = vi
      .fn<BuildTree>()
      .mockRejectedValueOnce(new Error('worker crashed'))
      .mockImplementation(buildTreeOnMainThread);
    const { user } = renderPanel([4], buildTree);
    expect(await screen.findByRole('alert')).toHaveTextContent('The search failed.');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('tree')).toBeInTheDocument();
    expect(buildTree).toHaveBeenCalledTimes(2);
  });

  it('loads deeper levels when a truncated node is opened', async () => {
    const buildTree = vi.fn<BuildTree>(buildTreeOnMainThread);
    const { user } = renderPanel([0, 4, 1], buildTree);
    await screen.findByRole('tree');
    const before = screen.getAllByRole('treeitem').length;
    const truncated = screen
      .getAllByRole('treeitem')
      .find((node) => node.getAttribute('aria-label')?.includes('best line, more moves below'));
    if (!truncated) throw new Error('expected a truncated node on the best line');

    await user.click(truncated);
    await vi.waitFor(() => {
      expect(screen.getAllByRole('treeitem').length).toBeGreaterThan(before);
    });
    expect(buildTree).toHaveBeenLastCalledWith(
      expect.objectContaining({ perspective: 'O', principal: true, depthLimit: 2 }),
    );
  });

  it('keeps a node closed if loading it fails', async () => {
    const buildTree = vi
      .fn<BuildTree>(buildTreeOnMainThread)
      .mockImplementationOnce(buildTreeOnMainThread)
      .mockRejectedValueOnce(new Error('worker crashed'));
    const { user } = renderPanel([0, 4, 1], buildTree);
    await screen.findByRole('tree');
    const before = screen.getAllByRole('treeitem').length;
    const truncated = screen
      .getAllByRole('treeitem')
      .find((node) => node.getAttribute('aria-label')?.includes('more moves below'));
    if (!truncated) throw new Error('expected a truncated node');
    await user.click(truncated);
    await vi.waitFor(() => {
      expect(truncated).not.toHaveAttribute('aria-busy');
    });
    expect(screen.getAllByRole('treeitem')).toHaveLength(before);
  });

  it('ignores a result for a position that is no longer shown', async () => {
    let resolve: (value: Awaited<ReturnType<BuildTree>>) => void = () => undefined;
    const slow: BuildTree = () =>
      new Promise((done) => {
        resolve = done;
      });
    const { rerender, position } = renderPanel([4], slow);
    const pending = buildTreeOnMainThread({ moves: [4], firstPlayer: 'X', depthLimit: 1 });
    rerender(
      <InsightProvider buildTree={buildTreeOnMainThread}>
        <InsightPanel position={{ ...position, moves: [4, 0] }} />
      </InsightProvider>,
    );
    resolve(await pending);
    expect(await screen.findByText('Scores are for X, the player to move.')).toBeInTheDocument();
  });
});
