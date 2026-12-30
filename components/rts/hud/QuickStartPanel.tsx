'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

const SEEN_KEY = 'farm3j_quickstart_seen';

const STEPS = [
  'Goal: protect barn destroy the enemy barn.',
  'Select farmer, then right-click resource harvest it.',
  'Build Farmhouse, Barracks.',
  'Train Swordsmen before first wave nightfall.',
  'Controls: click select, right-click move or attack, WASD pan, scroll zoom, Space pause.',
  'Keyboard: Tab next idle worker, Shift+Tab to the on-screen buttons, Esc back to the map.',
];

interface QuickStartPanelProps {
  /** Called whenever panel opens, so game stays paused behind it. */
  onOpen: () => void;
  /** Called when player dismisses it. */
  onClose: () => void;
}

export const QuickStartPanel: React.FC<QuickStartPanelProps> = ({
  onOpen,
  onClose,
}) => {
  const [open, setOpen] = useState(false);
  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;

  const dialogRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem(SEEN_KEY) === '1';
    } catch {
      // blocked storage: treat first visit
    }
    if (!seen) setOpen(true);
  }, []);

  // Capture opener on manual open
  const handleOpenClick = () => {
    previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  };

  useLayoutEffect(() => {
    if (!open) return;

    // Capture focus target BEFORE moving focus into dialog (auto-open case)
    previouslyFocusedRef.current = document.activeElement as HTMLElement | null;

    onOpenRef.current();

    // Focus first focusable element in dialog
    const focusFirst = () => {
      const dialog: HTMLDivElement | null = dialogRef.current;
      if (!dialog) return;
      const focusable: HTMLElement | null = dialog.querySelector(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      focusable?.focus();
    };

    focusFirst();

    // Block game hotkeys while dialog is open
    const block = (event: KeyboardEvent) => {
      // Let Tab through to trap handler
      if (event.key === 'Tab') return;

      event.stopImmediatePropagation();
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
    };
    window.addEventListener('keydown', block, true);

    // Focus trap for Tab / Shift+Tab
    const trap = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;

      const dialog: HTMLDivElement | null = dialogRef.current;
      if (!dialog) return;

      const focusableElements: HTMLElement[] = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el): el is HTMLElement => {
        const style: CSSStyleDeclaration = window.getComputedStyle(el);
        return (
          el.offsetParent !== null &&
          style.visibility !== 'hidden' &&
          style.display !== 'none' &&
          !(el instanceof HTMLButtonElement && el.disabled) &&
          !(el instanceof HTMLInputElement && el.disabled) &&
          !(el instanceof HTMLSelectElement && el.disabled) &&
          !(el instanceof HTMLTextAreaElement && el.disabled)
        );
      });

      if (focusableElements.length === 0) return;

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      const active: HTMLElement | null =
        document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        // Shift+Tab: moving backward
        if (active === first && last) {
          event.preventDefault();
          last.focus();
        }
      } else {
        // Tab: moving forward
        if (active === last && first) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', trap, true);

    return () => {
      window.removeEventListener('keydown', block, true);
      window.removeEventListener('keydown', trap, true);
    };
  }, [open]);

  function close() {
    try {
      localStorage.setItem(SEEN_KEY, '1');
    } catch {
      // blocked storage
    }
    setOpen(false);
    onClose();

    // Restore focus to previously focused element or opener
    const target: HTMLElement | null = previouslyFocusedRef.current?.isConnected
      ? previouslyFocusedRef.current
      : openerRef.current;
    target?.focus();
  }

  return (
    <>
      <button
        type="button"
        ref={openerRef}
        onClick={handleOpenClick}
        aria-label="Quick start help"
        aria-haspopup="dialog"
        title="Quick start"
        className="fixed top-14 right-14 z-[150] h-9 w-9 rounded-lg border border-violet-600 bg-indigo-950 text-lg font-bold text-violet-200 portrait:top-24"
      >
        ?
      </button>
      {open && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="quickstart-title"
            aria-describedby="quickstart-steps"
            className="w-full max-w-md rounded-xl border-2 border-yellow-500 bg-slate-900 p-5 text-slate-100"
          >
            <h2
              id="quickstart-title"
              className="mb-3 text-xl font-bold text-yellow-200"
            >
              Quick Start
            </h2>
            <ol
              id="quickstart-steps"
              aria-label="Quick start steps"
              className="mb-4 list-decimal space-y-2 pl-5 text-sm select-text"
            >
              {STEPS.map(step => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <button
              type="button"
              autoFocus
              onClick={close}
              className="w-full rounded-lg bg-yellow-500 py-2 font-bold text-black"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
