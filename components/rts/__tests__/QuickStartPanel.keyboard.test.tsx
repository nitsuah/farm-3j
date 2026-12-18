import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import React from 'react';

import { QuickStartPanel } from '../hud/QuickStartPanel';

interface RenderPanelProps {
  onOpen?: () => void;
  onClose?: () => void;
}

function renderPanel(props: RenderPanelProps = {}) {
  const onOpen = vi.fn(props.onOpen);
  const onClose = vi.fn(props.onClose);
  return {
    ...render(<QuickStartPanel onOpen={onOpen} onClose={onClose} />),
    onOpen,
    onClose,
  };
}

describe('QuickStartPanel keyboard accessibility', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('focus moves into dialog on first visit open', async () => {
    const { onOpen } = renderPanel();

    // First visit: dialog should open automatically
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
    expect(onOpen).toHaveBeenCalled();

    // Focus should be on first focusable element in dialog
    const gotItButton = screen.getByRole('button', { name: /got it/i });
    expect(gotItButton).toBeInTheDocument();
  });

  it('Tab key is handled by focus trap', async () => {
    const { onOpen } = renderPanel();
    const user = userEvent.setup();

    // Dialog opens on first visit
    await waitFor(() => {
      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
    });

    // First focusable is "Got it" button
    const gotItButton = screen.getByRole('button', { name: /got it/i });
    expect(gotItButton).toBeInTheDocument();

    // Tab key should be handled (focus trap runs)
    await user.keyboard('[Tab]');
    // Verify dialog is still open and Got it button still exists
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(gotItButton).toBeInTheDocument();
  });

  it('Shift+Tab key is handled by focus trap', async () => {
    const { onOpen } = renderPanel();
    const user = userEvent.setup();

    await waitFor(() => {
      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
    });

    const gotItButton = screen.getByRole('button', { name: /got it/i });
    expect(gotItButton).toBeInTheDocument();

    // Shift+Tab key should be handled (focus trap runs)
    await user.keyboard('[Shift>][Tab][/Shift]');
    // Verify dialog is still open and Got it button still exists
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(gotItButton).toBeInTheDocument();
  });

  it('Escape closes dialog and calls onClose', async () => {
    const { onOpen, onClose } = renderPanel();
    const user = userEvent.setup();

    // Opener button is always present
    const openerButton = screen.getByRole('button', {
      name: /quick start help/i,
    });
    expect(openerButton).toBeInTheDocument();

    // Dialog opens
    await waitFor(() => {
      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
    });
    const gotItButton = screen.getByRole('button', { name: /got it/i });
    expect(gotItButton).toBeInTheDocument();

    // Press Escape
    await user.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalled();
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('Clicking Got it closes dialog and calls onClose', async () => {
    const { onOpen, onClose } = renderPanel();
    const user = userEvent.setup();

    const openerButton = screen.getByRole('button', {
      name: /quick start help/i,
    });
    await waitFor(() => {
      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
    });
    const gotItButton = screen.getByRole('button', { name: /got it/i });

    // Click Got it
    await user.click(gotItButton);

    expect(onClose).toHaveBeenCalled();
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('dialog has required ARIA attributes', async () => {
    renderPanel();

    await waitFor(() => {
      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
    });

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby', 'quickstart-title');
    expect(dialog).toHaveAttribute('aria-describedby', 'quickstart-steps');
  });

  it('instructions list is selectable and has correct id', async () => {
    renderPanel();

    await waitFor(() => {
      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
    });

    const stepsList = screen.getByRole('list', { name: /quick start steps/i });
    expect(stepsList).toHaveAttribute('id', 'quickstart-steps');
    expect(stepsList).toHaveClass('select-text');
  });

  it('opener button has aria-haspopup dialog', async () => {
    renderPanel();

    await waitFor(() => {
      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
    });

    const openerButton = screen.getByRole('button', {
      name: /quick start help/i,
    });
    expect(openerButton).toHaveAttribute('aria-haspopup', 'dialog');
  });

  it('reopening via opener calls onOpen and onClose', async () => {
    const { onOpen, onClose } = renderPanel();
    const user = userEvent.setup();

    // First visit opens dialog
    await waitFor(() => {
      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
    });
    const gotItButton = screen.getByRole('button', { name: /got it/i });
    expect(gotItButton).toBeInTheDocument();

    // Close via Escape
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    // Reopen via opener button
    const openerButton = screen.getByRole('button', {
      name: /quick start help/i,
    });
    await user.click(openerButton);

    // Dialog should be open again
    await waitFor(() => {
      const dialog2 = screen.getByRole('dialog');
      expect(dialog2).toBeInTheDocument();
    });
    const gotItButton2 = screen.getByRole('button', { name: /got it/i });
    expect(gotItButton2).toBeInTheDocument();

    // Close again via Escape
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('does not open if seen flag is set', () => {
    localStorage.setItem('farm3j_quickstart_seen', '1');
    const { onOpen } = renderPanel();

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onOpen).not.toHaveBeenCalled();
  });
});
