import React from 'react';

interface DirectionalBlurProps {
  readonly id: string;
  readonly blurX: number;
  readonly blurY: number;
  readonly children: React.ReactNode;
  readonly style?: React.CSSProperties;
}

/**
 * Applies cinema-grade directional motion smear using SVG feGaussianBlur
 * with independent X/Y stdDeviation and expanded filter bounds (-50%..150%)
 * so heavy blurs never clip at layer edges.
 */
export const DirectionalBlur: React.FC<DirectionalBlurProps> = ({
  id,
  blurX,
  blurY,
  children,
  style,
}) => {
  const bx = Math.max(0, Number.isFinite(blurX) ? blurX : 0);
  const by = Math.max(0, Number.isFinite(blurY) ? blurY : 0);
  const active = bx > 0.08 || by > 0.08;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', ...style }}>
      {active && (
        <svg
          width="0"
          height="0"
          style={{ position: 'absolute', pointerEvents: 'none' }}
          aria-hidden="true"
        >
          <defs>
            <filter
              id={id}
              x="-50%"
              y="-50%"
              width="200%"
              height="200%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} />
            </filter>
          </defs>
        </svg>
      )}
      <div
        style={{
          width: '100%',
          height: '100%',
          filter: active ? `url(#${id})` : undefined,
          willChange: active ? 'filter, transform' : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
};
