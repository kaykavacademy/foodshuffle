import { useState } from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import { Modal } from './Modal';

const Harness = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>open modal</button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Test dialog">
        <button>first action</button>
        <button>last action</button>
      </Modal>
    </>
  );
};

describe('Modal keyboard accessibility', () => {
  it('moves focus into the dialog on open', async () => {
    const u = userEvent.setup();
    render(<Harness />);
    await u.click(screen.getByRole('button', { name: /open modal/i }));

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAccessibleName('Test dialog');
    await waitFor(() => {
      expect(dialog.contains(document.activeElement)).toBe(true);
    });
  });

  it('traps Tab: wraps last -> first and Shift+Tab: first -> last', async () => {
    const u = userEvent.setup();
    render(<Harness />);
    await u.click(screen.getByRole('button', { name: /open modal/i }));
    await screen.findByRole('dialog');
    await waitFor(() => expect(document.activeElement?.textContent).toBeTruthy());

    const first = screen.getByRole('button', { name: /close modal/i });
    const last = screen.getByRole('button', { name: /last action/i });

    last.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(first);

    first.focus();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(last);
  });

  it('Escape closes and focus returns to the trigger', async () => {
    const u = userEvent.setup();
    render(<Harness />);
    const trigger = screen.getByRole('button', { name: /open modal/i });
    await u.click(trigger);
    await screen.findByRole('dialog');

    fireEvent.keyDown(document, { key: 'Escape' });

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    await waitFor(() => {
      expect(document.activeElement).toBe(trigger);
    });
  });
});
