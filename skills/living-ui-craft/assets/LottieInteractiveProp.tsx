import { useCallback, useRef, useState, type ReactNode } from 'react';

export interface InteractivePropProps {
  /** Short, warm message displayed inside the floating speech bubble on hover/tap. */
  readonly message: string;
  /** Accessible button label describing the prop. */
  readonly ariaLabel: string;
  /** Align bubble relative to prop to prevent edge clipping on mobile. */
  readonly align?: 'left' | 'center' | 'right';
  /** Render the curated Lottie / icon element; receives a replay key and active state. */
  readonly renderProp: (state: { readonly active: boolean; readonly replayKey: number }) => ReactNode;
  readonly className?: string;
}

/**
 * Micro-delight interactive scene prop inspired by living editorial dioramas:
 * - Stays calm at rest (zero distracting always-on motion).
 * - Triggers a tactile spring bounce + short speech bubble on hover (desktop) or tap (mobile).
 * - Automatically clears without trapping focus or cluttering the viewport.
 */
export function InteractiveSceneProp({
  message,
  ariaLabel,
  align = 'center',
  renderProp,
  className = '',
}: InteractivePropProps) {
  const [active, setActive] = useState(false);
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const activeTimer = useRef<number>(0);
  const bubbleTimer = useRef<number>(0);

  const trigger = useCallback(() => {
    window.clearTimeout(activeTimer.current);
    window.clearTimeout(bubbleTimer.current);

    setActive(true);
    setBubbleVisible(true);
    setReplayKey((k) => k + 1);

    activeTimer.current = window.setTimeout(() => setActive(false), 680);
    bubbleTimer.current = window.setTimeout(() => setBubbleVisible(false), 1850);
  }, []);

  return (
    <button
      type="button"
      onClick={trigger}
      onMouseEnter={trigger}
      aria-label={ariaLabel}
      className={className}
      style={{
        position: 'relative',
        background: 'transparent',
        border: 0,
        padding: 0,
        cursor: 'pointer',
        transform: active ? 'translateY(-4px) scale(1.06)' : 'translateY(0) scale(1)',
        transition: 'transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}
    >
      <span
        role="status"
        aria-live="polite"
        style={{
          position: 'absolute',
          bottom: 'calc(100% + 8px)',
          whiteSpace: 'nowrap',
          fontSize: '12px',
          fontWeight: 600,
          lineHeight: 1.2,
          padding: '6px 10px',
          borderRadius: '999px',
          background: '#FFFFFF',
          color: '#141210',
          border: '1px solid rgba(20, 18, 16, 0.1)',
          boxShadow: '0 8px 24px rgba(20, 18, 16, 0.10)',
          opacity: bubbleVisible ? 1 : 0,
          pointerEvents: 'none',
          transition: 'opacity 180ms ease, transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
          ...(align === 'left'
            ? { left: 0, transform: `translateY(${bubbleVisible ? 0 : 6}px)` }
            : align === 'right'
              ? { right: 0, transform: `translateY(${bubbleVisible ? 0 : 6}px)` }
              : { left: '50%', transform: `translate(-50%, ${bubbleVisible ? 0 : 6}px)` }),
        }}
      >
        {message}
      </span>
      {renderProp({ active, replayKey })}
    </button>
  );
}
