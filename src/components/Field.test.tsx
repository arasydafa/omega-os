import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { Field } from './Field.js';

describe('Field', () => {
  it('labels any control and links helper text', () => {
    render(
      <Field label="Email" helper="We never share it" required>
        {(a) => <input type="email" {...a} />}
      </Field>,
    );
    const input = screen.getByLabelText(/Email/);
    expect(input).toHaveAttribute('aria-required', 'true');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(document.getElementById(input.getAttribute('aria-describedby')!)).toHaveTextContent('We never share it');
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows the error as an alert, marks the control invalid, and replaces the helper', () => {
    render(
      <Field label="Name" helper="Full name" error="Required">
        {(a) => <input {...a} />}
      </Field>,
    );
    const input = screen.getByLabelText('Name');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Required');
    expect(screen.queryByText('Full name')).not.toBeInTheDocument();
    expect(document.getElementById(input.getAttribute('aria-describedby')!)).toBe(screen.getByRole('alert'));
  });

  it('adds no description link when there is no message, and passes axe', async () => {
    const { container } = render(
      <Field label="Plan">
        {(a) => (
          <select {...a}>
            <option>Free</option>
          </select>
        )}
      </Field>,
    );
    expect(screen.getByLabelText('Plan')).not.toHaveAttribute('aria-describedby');
    const result = await axe.run(container, { rules: { region: { enabled: false } } });
    expect(result.violations).toEqual([]);
  });
});
