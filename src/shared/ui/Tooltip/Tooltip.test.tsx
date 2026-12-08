import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './Tooltip';

describe('Tooltip', () => {
  it('shows its content on keyboard focus and describes the trigger', async () => {
    render(
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger>Undo</TooltipTrigger>
          <TooltipContent>Take back the last move</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    await userEvent.tab();

    expect(await screen.findByRole('tooltip')).toHaveTextContent('Take back the last move');
    expect(screen.getByRole('button', { name: 'Undo' })).toHaveAccessibleDescription(
      'Take back the last move',
    );
  });
});
