import preview from '../../../../.storybook/preview';
import { Button } from '../Button/Button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './Card';

const meta = preview.meta({
  title: 'Design System/Card',
  component: Card,
  render: (args) => (
    <Card {...args} className="w-80">
      <CardHeader>
        <CardTitle>Session score</CardTitle>
        <CardDescription>Wins, losses and draws since you opened the app.</CardDescription>
      </CardHeader>
      <CardContent className="flex justify-between font-mono text-2xl">
        <span className="text-player-x">3</span>
        <span className="text-muted">1</span>
        <span className="text-player-o">2</span>
      </CardContent>
      <CardFooter>
        <Button variant="secondary" size="sm">
          Reset
        </Button>
      </CardFooter>
    </Card>
  ),
});

export const Solid = meta.story({ args: { variant: 'solid' } });

export const Glass = meta.story({
  args: { variant: 'glass' },
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div className="grid min-h-96 place-items-center bg-[radial-gradient(circle_at_30%_30%,var(--player-x),transparent_50%),radial-gradient(circle_at_70%_70%,var(--player-o),transparent_50%)] p-8">
        <Story />
      </div>
    ),
  ],
});
