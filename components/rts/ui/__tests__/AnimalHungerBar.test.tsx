import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AnimalHungerBar } from '../panel/AnimalHungerBar';

describe('AnimalHungerBar', () => {
  it.each([
    [10, '10%', 'bg-green-500'],
    [50, '50%', 'bg-yellow-500'],
    [90, '90%', 'bg-red-500'],
    [29, '29%', 'bg-green-500'],
    [30, '30%', 'bg-yellow-500'],
    [69, '69%', 'bg-yellow-500'],
    [70, '70%', 'bg-red-500'],
    [-5, '0%', 'bg-green-500'],
    [140, '100%', 'bg-red-500'],
  ])('shows hunger %d as %s wide', (hunger, width, color) => {
    render(<AnimalHungerBar hunger={hunger} />);
    const meter = screen.getByRole('meter', { name: 'Hunger' });
    const fill = meter.firstElementChild as HTMLElement;
    expect(meter.getAttribute('title')).toBe(`Hunger: ${width}`);
    expect(fill.style.width).toBe(width);
    expect(fill.className).toContain(color);
  });
});
