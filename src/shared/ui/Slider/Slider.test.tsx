import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Slider } from './Slider';

describe('Slider', () => {
  it('labels its thumb and changes value with the arrow keys', async () => {
    const onValueChange = vi.fn();
    render(<Slider label="Volume" defaultValue={[50]} step={10} onValueChange={onValueChange} />);
    const thumb = screen.getByRole('slider', { name: 'Volume' });

    thumb.focus();
    await userEvent.keyboard('{ArrowRight}');

    expect(onValueChange).toHaveBeenCalledWith([60]);
    expect(thumb).toHaveAttribute('aria-valuenow', '60');
  });

  it('renders one thumb per value in controlled mode', () => {
    render(<Slider label="Range" value={[20, 80]} />);

    expect(screen.getAllByRole('slider', { name: 'Range' })).toHaveLength(2);
  });

  it('defaults to a single thumb', () => {
    render(<Slider label="Speed" />);

    expect(screen.getAllByRole('slider')).toHaveLength(1);
  });
});
