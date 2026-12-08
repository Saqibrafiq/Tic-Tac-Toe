import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs';

describe('Tabs', () => {
  it('switches panels with arrow keys (automatic activation)', async () => {
    render(
      <Tabs defaultValue="board">
        <TabsList aria-label="View">
          <TabsTrigger value="board">Board</TabsTrigger>
          <TabsTrigger value="tree">Search tree</TabsTrigger>
        </TabsList>
        <TabsContent value="board">Board panel</TabsContent>
        <TabsContent value="tree">Tree panel</TabsContent>
      </Tabs>,
    );

    expect(screen.getByRole('tablist', { name: 'View' })).toBeInTheDocument();
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Board panel');

    screen.getByRole('tab', { name: 'Board' }).focus();
    await userEvent.keyboard('{ArrowRight}');

    expect(screen.getByRole('tab', { name: 'Search tree' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Tree panel');
  });
});
