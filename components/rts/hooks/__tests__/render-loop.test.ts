import { renderHook, act } from '@testing-library/react-hooks';
import { useGameLoop } from '../useGameLoop';
import { createMockContext } from './test-utils';

describe('useGameLoop', () => {
  it('calls tick functions with correct delta time', () => {
    const mockContext = createMockContext({
      gameSpeedRef: { current: 1 },
      prevTimeRef: { current: null },
      tickCombat: jest.fn(),
      tickResources: jest.fn(),
      tickEnemyAI: jest.fn(),
      tickFog: jest.fn(),
    });

    const { result } = renderHook(() => useGameLoop(mockContext));

    // Mock requestAnimationFrame
    const mockRAF = jest.fn();
    act(() => {
      result.current(ctx => {
        // Simulate first frame
        ctx.animationRef.current = mockRAF;
        const animate = jest.fn();
        // Override animate function for testing
        jest.spyOn(ctx, 'animate').mockImplementation(animate);
        animate(0);
      });
    });

    expect(mockRAF).toHaveBeenCalledTimes(1);
    expect(mockContext.tickCombat).toHaveBeenCalledTimes(1);
    expect(mockContext.tickResources).toHaveBeenCalledTimes(1);
    expect(mockContext.tickEnemyAI).toHaveBeenCalledTimes(1);
  });

  it('skips updates when paused (gameSpeed = 0)', () => {
    const mockContext = createMockContext({
      gameSpeedRef: { current: 0 },
      prevTimeRef: { current: 1000 },
      tickCombat: jest.fn(),
      tickResources: jest.fn(),
      tickEnemyAI: jest.fn(),
      tickFog: jest.fn(),
    });

    const { result } = renderHook(() => useGameLoop(mockContext));
    const mockRAF = jest.fn();

    act(() => {
      result.current(ctx => {
        ctx.animationRef.current = mockRAF;
        const animate = jest.fn();
        jest.spyOn(ctx, 'animate').mockImplementation(animate);
        animate(2000);
      });
    });

    expect(mockRAF).toHaveBeenCalledTimes(1);
    expect(mockContext.tickCombat).not.toHaveBeenCalled();
    expect(mockContext.tickResources).not.toHaveBeenCalled();
    expect(mockContext.tickEnemyAI).not.toHaveBeenCalled();
    expect(mockContext.tickFog).not.toHaveBeenCalled();
  });

  it('caps delta time at 0.1 * gameSpeed', () => {
    const mockContext = createMockContext({
      gameSpeedRef: { current: 2 },
      prevTimeRef: { current: 1000 },
      tickCombat: jest.fn(),
      tickResources: jest.fn(),
      tickEnemyAI: jest.fn(),
      tickFog: jest.fn(),
    });

    const { result } = renderHook(() => useGameLoop(mockContext));
    const mockRAF = jest.fn();

    act(() => {
      result.current(ctx => {
        ctx.animationRef.current = mockRAF;
        const animate = jest.fn();
        jest.spyOn(ctx, 'animate').mockImplementation(animate);
        animate(1500);
      });
    });

    // 1500ms delta would be 1.5s, capped at 0.2 (0.1 * 2)
    expect(mockContext.tickCombat).toHaveBeenCalledWith(0.2);
    expect(mockContext.tickResources).toHaveBeenCalledWith(0.2);
    expect(mockContext.tickEnemyAI).toHaveBeenCalledWith(0.2);
  });
});