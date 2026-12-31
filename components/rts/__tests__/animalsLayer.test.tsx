import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AnimalsLayer } from '../map/AnimalsLayer';

vi.mock('../game/sound', () => ({ Snd: { select: vi.fn() } }));

const onSelectAnimal = vi.fn();
const draw = () =>
  render(
    <svg>
      <rect data-testid="ground" />
      <AnimalsLayer
        chickens={[{ id: 0, x: 1, y: 1, facing: 1 }]}
        fogExplored={[[], [false, true]]}
        selectable
        selectedAnimalId={null}
        onSelectAnimal={onSelectAnimal}
      />
    </svg>
  );
const chicken = () => screen.getByTestId('chicken-0');

afterEach(() => vi.clearAllMocks());

describe('AnimalsLayer', () => {
  it('selects a chicken on a click', () => {
    draw();
    fireEvent.mouseDown(chicken(), { clientX: 10, clientY: 10 });
    fireEvent.click(chicken(), { clientX: 12, clientY: 10 });
    expect(onSelectAnimal).toHaveBeenCalledWith(0);
  });

  it('leaves the selection alone after a box drag', () => {
    draw();
    fireEvent.mouseDown(chicken(), { clientX: 10, clientY: 10 });
    fireEvent.click(chicken(), { clientX: 19, clientY: 10 });
    expect(onSelectAnimal).not.toHaveBeenCalled();
  });

  it('hands a right-click to whatever is underneath', () => {
    draw();
    const ground = screen.getByTestId('ground');
    const onOrder = vi.fn();
    ground.addEventListener('contextmenu', onOrder);
    document.elementsFromPoint = () => [chicken(), ground];
    fireEvent.contextMenu(chicken(), {
      clientX: 7,
      clientY: 8,
      shiftKey: true,
    });
    const passed = onOrder.mock.calls[0]![0] as MouseEvent;
    expect([passed.clientX, passed.clientY, passed.shiftKey]).toEqual([
      7,
      8,
      true,
    ]);
  });
});
