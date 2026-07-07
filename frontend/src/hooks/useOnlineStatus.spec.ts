import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useOnlineStatus } from './useOnlineStatus';

const { mockSetOnline, mockProcessQueue, mockUseOfflineStore } = vi.hoisted(() => ({
  mockSetOnline: vi.fn(),
  mockProcessQueue: vi.fn(),
  mockUseOfflineStore: vi.fn(() => ({
    isOnline: true,
    setOnline: mockSetOnline,
    pendingQueue: [],
  })),
}));

vi.mock('@/stores/offlineStore', () => ({
  useOfflineStore: mockUseOfflineStore,
}));

vi.mock('@/services/offline/sync.service', () => ({
  syncService: {
    processQueue: mockProcessQueue,
  },
}));

describe('useOnlineStatus', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns isOnline from store', () => {
    const { result } = renderHook(() => useOnlineStatus());
    expect(result.current.isOnline).toBe(true);
  });

  it('returns pendingCount from store', () => {
    const { result } = renderHook(() => useOnlineStatus());
    expect(result.current.pendingCount).toBe(0);
  });

  it('adds online event listener on mount', () => {
    const addSpy = vi.spyOn(window, 'addEventListener');
    renderHook(() => useOnlineStatus());
    expect(addSpy).toHaveBeenCalledWith('online', expect.any(Function));
    expect(addSpy).toHaveBeenCalledWith('offline', expect.any(Function));
  });

  it('removes event listeners on unmount', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useOnlineStatus());
    unmount();
    expect(removeSpy).toHaveBeenCalledWith('online', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('offline', expect.any(Function));
  });

  it('calls setOnline(true) on online event', () => {
    renderHook(() => useOnlineStatus());
    const onlineEvent = new Event('online');
    act(() => { window.dispatchEvent(onlineEvent); });
    expect(mockSetOnline).toHaveBeenCalledWith(true);
  });

  it('calls setOnline(false) on offline event', () => {
    renderHook(() => useOnlineStatus());
    const offlineEvent = new Event('offline');
    act(() => { window.dispatchEvent(offlineEvent); });
    expect(mockSetOnline).toHaveBeenCalledWith(false);
  });
});
