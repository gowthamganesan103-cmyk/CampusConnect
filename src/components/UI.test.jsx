import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { Modal } from './UI';

function ModalHarness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open modal</button>
      {open && (
        <Modal title="Accessibility test" onClose={() => setOpen(false)}>
          <button>First action</button>
          <button>Last action</button>
        </Modal>
      )}
    </>
  );
}

describe('modal keyboard accessibility', () => {
  afterEach(cleanup);

  it('moves focus into the dialog, traps tab navigation, and restores focus on close', () => {
    render(<ModalHarness />);
    const opener = screen.getByRole('button', { name: 'Open modal' });
    opener.focus();
    fireEvent.click(opener);

    const dialog = screen.getByRole('dialog', { name: 'Accessibility test' });
    const lastAction = screen.getByRole('button', { name: 'Last action' });
    expect(dialog).toHaveFocus();

    fireEvent.keyDown(dialog, { key: 'Tab', shiftKey: true });
    expect(lastAction).toHaveFocus();

    fireEvent.keyDown(lastAction, { key: 'Tab' });
    expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus();

    fireEvent.keyDown(screen.getByRole('button', { name: 'Close dialog' }), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });
});
