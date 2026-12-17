'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

const SEEN_KEY = 'farm3j_quickstart_seen';

const STEPS = [
  'Goal: protect your barn and destroy the enemy barn.',
  'Select a farmer, then right-click a resource to harvest it.',
  'Build a Farmhouse, then a Barracks.',
  'Train Swordsmen before the first wave or nightfall.',
  'Controls: click to select, right-click to move or attack, WASD to pan, scroll to zoom, Space to pause.',
];

interface QuickStartPanelProps {
  /** Called whenever the panel opens, so the game stays paused behind it. */
  onOpen: () => void;
  /** Called when the player dismisses it. */
  onClose: () => void;
}

export const QuickStartPanel: React.FC<QuickStartPanelProps> = ({
  onOpen,
  onClose,
}) => {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const onOpenRef = useRef(onOpen);
  const onCloseRef = useRef(onClose);
  onOpenRef.current = onOpen;
  onCloseRef.current = onClose;

  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem(SEEN_KEY) === '1';
    } catch {
      // blocked storage: treat as a first visit
    }
    if (!seen) setOpen(true);
  }, []);

  // Capture return target and call onOpen when dialog opens
  useEffect(() => {
    if (!open) return;
    previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
    onOpenRef.current();
  }, [open]);

  // Focus management and keyboard trap - runs after DOM mutations
  useLayoutEffect(() => {
    if (!open) return;

    const focusableSelectors =
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const getFocusableElements = () =>
      Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(focusableSelectors) ??
          []
      );

    const focusFirst = () => {
      const focusable = getFocusableElements();
      if (focusable.length > 0 && focusable[0]) focusable[0].focus();
    };

    focusFirst();

    const block = (event: KeyboardEvent) => {
      event.stopImmediatePropagation();

      if (event.key === 'Escape') {
        close();
        return;
      }

      if (event.key === 'Tab') {
        const focusable = getFocusableElements();
        if (focusable.length === 0) return;

        const currentIndex = focusable.findIndex(
          el => el === document.activeElement
        );
        if (currentIndex === -1) {
          if (focusable[0]) {
            focusable[0].focus();
            event.preventDefault();
          }
          return;
        }

        if (event.shiftKey) {
          const last = focusable[focusable.length - 1];
          if (currentIndex === 0 && last) {
            last.focus();
            event.preventDefault();
          }
        } else {
          if (currentIndex === focusable.length - 1 && focusable[0]) {
            focusable[0].focus();
            event.preventDefault();
          }
        }
      }
    };

    window.addEventListener('keydown', block, true);
    return () => window.removeEventListener('keydown', block, true);
  }, [open]);

  function close() {
    try {
      localStorage.setItem(SEEN_KEY, '1');
    } catch {
      // storage full or blocked: still close
    }
    onCloseRef.current();
    setOpen(false);
    const target = previouslyFocusedRef.current ?? openerRef.current;
    if (target?.isConnected) target.focus();
  }

  return (
    <>
      <button
        ref={openerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Quick start help"
        title="Quick start"
        aria-haspopup="dialog"
        className="fixed top-14 right-14 z-[150] h-9 w-9 rounded-lg border border-violet-600 bg-indigo-950 text-lg font-bold text-violet-200"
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
              role="list"
              aria-label="Quick start steps"
              className="mb-4 list-decimal space-y-2 pl-5 text-sm select-text"
            >
              {STEPS.map(step => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <button
              type="button"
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
