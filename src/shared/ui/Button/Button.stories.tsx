import { ArrowRight, RotateCcw } from 'lucide-react';
import { expect, fn } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { Button } from './Button';

const VARIANTS = ['primary', 'secondary', 'outline', 'ghost', 'destructive'] as const;
const SIZES = ['sm', 'md', 'lg'] as const;

const meta = preview.meta({
  title: 'Design System/Button',
  component: Button,
  args: { children: 'New game', onClick: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: VARIANTS },
    size: { control: 'inline-radio', options: [...SIZES, 'icon'] },
  },
});

export const Primary = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'New game' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

export const Variants = meta.story({
  render: (args) => (
    <div className="flex flex-wrap gap-3">
      {VARIANTS.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
});

export const Sizes = meta.story({
  render: (args) => (
    <div className="flex items-center gap-3">
      {SIZES.map((size) => (
        <Button key={size} {...args} size={size}>
          Size {size}
        </Button>
      ))}
    </div>
  ),
});

export const WithIcons = meta.story({
  render: (args) => (
    <div className="flex gap-3">
      <Button {...args} variant="secondary">
        <RotateCcw aria-hidden="true" /> Restart
      </Button>
      <Button {...args}>
        Play <ArrowRight aria-hidden="true" />
      </Button>
    </div>
  ),
});

export const Loading = meta.story({
  args: { loading: true, children: 'Thinking' },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Thinking' });
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute('aria-busy', 'true');
  },
});

export const Disabled = meta.story({ args: { disabled: true } });

export const AsLink = meta.story({
  args: { asChild: true, children: <a href="#rules">Read the rules</a> },
});
