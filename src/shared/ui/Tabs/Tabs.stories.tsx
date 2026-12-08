import { expect } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs';

const meta = preview.meta({
  title: 'Design System/Tabs',
  component: Tabs,
  render: () => (
    <Tabs defaultValue="wins" className="w-80">
      <TabsList aria-label="Statistics">
        <TabsTrigger value="wins">Wins</TabsTrigger>
        <TabsTrigger value="losses">Losses</TabsTrigger>
        <TabsTrigger value="draws">Draws</TabsTrigger>
      </TabsList>
      <TabsContent value="wins" className="text-sm text-muted">
        12 wins against the AI.
      </TabsContent>
      <TabsContent value="losses" className="text-sm text-muted">
        3 losses on Unbeatable.
      </TabsContent>
      <TabsContent value="draws" className="text-sm text-muted">
        20 draws. Unbeatable lives up to its name.
      </TabsContent>
    </Tabs>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Draws' }));
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('20 draws');
  },
});
