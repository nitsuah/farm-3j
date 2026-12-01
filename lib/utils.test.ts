import { describe, it, expect } from 'vitest';
import { cn } from '@/lib/utils';

describe('Utils', () => {
  describe('cn (className merger)', () => {
    it('merges multiple class names', () => {
      const result = cn('class1', 'class2');
      expect(result).toBeTruthy();
      expect(result).toContain('class1');
      expect(result).toContain('class2');
    });

    it('handles conditional classes', () => {
      const condition1 = true;
      const condition2 = false;
      const result = cn(
        'base',
        condition1 && 'conditional',
        condition2 && 'hidden'
      );
      expect(result).toContain('base');
      expect(result).toContain('conditional');
      expect(result).not.toContain('hidden');
    });

    it('handles undefined and null values', () => {
      const result = cn('valid', undefined, null, 'another');
      expect(result).toBeTruthy();
    });

    it('later conflicting utility wins (tailwind-merge)', () => {
      const result = cn('p-2', 'p-4');
      expect(result).toBe('p-4');
    });

    it('handles nested arrays from clsx', () => {
      const result = cn(['base', ['nested', 'array']]);
      expect(result).toBe('base nested array');
    });

    it('handles conditional object inputs from clsx', () => {
      const result = cn('base', { active: true, disabled: false });
      expect(result).toBe('base active');
    });

    it('handles mixed nested arrays and objects', () => {
      const result = cn(['base', { conditional: true }], 'extra');
      expect(result).toBe('base conditional extra');
    });

    it('merges tailwind utilities with later winning', () => {
      const result = cn('mx-auto w-full', 'w-1/2');
      expect(result).toBe('mx-auto w-1/2');
    });

    it('merges multiple conflicting utilities with last winning', () => {
      const result = cn('text-red-500', 'text-blue-500', 'text-green-500');
      expect(result).toBe('text-green-500');
    });
  });
});
