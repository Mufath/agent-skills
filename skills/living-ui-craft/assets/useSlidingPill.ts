import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from 'react';

export interface SlidingPillState {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly ready: boolean;
  readonly animate: boolean;
}

const INITIAL_PILL: SlidingPillState = {
  left: 0,
  top: 0,
  width: 0,
  height: 0,
  ready: false,
  animate: false,
};

/**
 * Tracks the active item inside a segmented control or navigation pill bar
 * and returns GPU-compositor transform/size styles for a smooth Apple-like indicator.
 */
export function useSlidingPill(
  containerRef: RefObject<HTMLElement | null>,
  activeSelector: string,
  deps: readonly unknown[] = [],
): CSSProperties {
  const [pill, setPill] = useState<SlidingPillState>(INITIAL_PILL);
  const measuredOnceRef = useRef(false);

  const measure = useCallback(
    (allowAnimate: boolean) => {
      const container = containerRef.current;
      if (!container) return;

      const activeEl = container.querySelector<HTMLElement>(activeSelector);
      if (!activeEl) {
        setPill((prev) => (prev.ready ? { ...prev, ready: false } : prev));
        return;
      }

      const nextLeft = activeEl.offsetLeft;
      const nextTop = activeEl.offsetTop;
      const nextWidth = activeEl.offsetWidth;
      const nextHeight = activeEl.offsetHeight;

      if (nextWidth === 0 || nextHeight === 0) return;

      const shouldAnimate = allowAnimate && measuredOnceRef.current;
      measuredOnceRef.current = true;

      setPill((prev) => {
        if (
          prev.ready &&
          prev.left === nextLeft &&
          prev.top === nextTop &&
          prev.width === nextWidth &&
          prev.height === nextHeight
        ) {
          return prev;
        }
        return {
          left: nextLeft,
          top: nextTop,
          width: nextWidth,
          height: nextHeight,
          ready: true,
          animate: shouldAnimate,
        };
      });
    },
    [containerRef, activeSelector],
  );

  useLayoutEffect(() => {
    measure(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measure, ...deps]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const mutationObserver = new MutationObserver(() => measure(true));
    mutationObserver.observe(container, {
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-selected', 'aria-pressed', 'data-state'],
      childList: true,
      characterData: true,
    });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => measure(false))
        : null;
    resizeObserver?.observe(container);

    const onResize = () => measure(false);
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      mutationObserver.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [containerRef, measure]);

  return {
    width: `${pill.width}px`,
    height: `${pill.height}px`,
    transform: `translate3d(${pill.left}px, ${pill.top}px, 0)`,
    opacity: pill.ready ? 1 : 0,
    transition: pill.animate
      ? 'transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1), width 300ms cubic-bezier(0.34, 1.56, 0.64, 1), height 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms cubic-bezier(0.22, 1, 0.36, 1)'
      : 'none',
  };
}

/**
 * Returns directional animation hint when switching between ordered tab keys.
 */
export function useSlideDirection<T extends string>(
  order: readonly T[],
  activeKey: T,
): 'forward' | 'backward' | 'none' {
  const prevKeyRef = useRef<T>(activeKey);
  const dirRef = useRef<'forward' | 'backward' | 'none'>('none');

  if (prevKeyRef.current !== activeKey) {
    const prevIdx = order.indexOf(prevKeyRef.current);
    const nextIdx = order.indexOf(activeKey);
    if (prevIdx !== -1 && nextIdx !== -1) {
      dirRef.current = nextIdx > prevIdx ? 'forward' : 'backward';
    } else {
      dirRef.current = 'none';
    }
    prevKeyRef.current = activeKey;
  }

  return dirRef.current;
}

export function getSlidePanelClass(dir: 'forward' | 'backward' | 'none'): string {
  if (dir === 'forward') return 'anim-slide-forward';
  if (dir === 'backward') return 'anim-slide-backward';
  return 'anim-panel-enter';
}
