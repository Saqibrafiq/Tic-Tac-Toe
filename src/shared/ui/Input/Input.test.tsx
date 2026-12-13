import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Input } from './Input';

describe('Input', () => {
  it('is a text field named by its label', () => {
    render(
      <>
        <label htmlFor="name">Name</label>
        <Input id="name" />
      </>,
    );

    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('type', 'text');
  });

  it('reports typing', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Input aria-label="Name" onChange={onChange} />);

    await user.type(screen.getByRole('textbox'), 'Ada');

    expect(onChange).toHaveBeenCalledTimes(3);
    expect(screen.getByRole('textbox')).toHaveValue('Ada');
  });

  it('merges classes and passes props through', () => {
    render(<Input aria-label="Name" className="w-40" maxLength={5} disabled />);

    const input = screen.getByRole('textbox');
    expect(input).toHaveClass('w-40', 'rounded-xl');
    expect(input).toHaveAttribute('maxlength', '5');
    expect(input).toBeDisabled();
  });
});
