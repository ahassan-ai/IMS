import { useState, useRef, useCallback, useEffect } from 'react';

interface VirtualScrollOptions {
  itemHeight: number;
  overscan?: number;
  totalItems: number;
  scrollContainerRef: React.RefObject<HTMLElement | null>;
}

export function useVirtualScroll({ itemHeight, overscan = 5, totalItems, scrollContainerRef }: VirtualScrollOptions) {
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 10 });
  const animationFrameRef = useRef<number>(0);

  const calculateRange = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const scrollTop = container.scrollTop;
    const containerHeight = container.clientHeight;

    const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const end = Math.min(totalItems, Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan);

    setVisibleRange({ start, end });
  }, [itemHeight, overscan, totalItems, scrollContainerRef]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      animationFrameRef.current = requestAnimationFrame(calculateRange);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    calculateRange();

    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [calculateRange, scrollContainerRef]);

  const totalHeight = totalItems * itemHeight;
  const offsetY = visibleRange.start * itemHeight;

  return {
    visibleRange,
    totalHeight,
    offsetY,
    visibleItems: totalItems,
  };
}
