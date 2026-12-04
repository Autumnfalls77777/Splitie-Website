'use client';

import { useRef, type PointerEvent, type ReactNode } from 'react';

/**
 * Gives the phone a small, smooth 3D tilt that follows the cursor.
 * Pointer movement only runs for a fine pointer (mouse/trackpad), so touch
 * scrolling on phones is left alone.
 */
export function PhoneTilt({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;

    const element = ref.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const x = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    const y = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);

    element.style.setProperty('--tilt-x', `${((0.5 - y) * 11).toFixed(2)}deg`);
    element.style.setProperty('--tilt-y', `${((x - 0.5) * 13).toFixed(2)}deg`);
    element.style.setProperty('--tilt-shift-x', `${((x - 0.5) * 10).toFixed(2)}px`);
    element.style.setProperty('--tilt-shift-y', `${((y - 0.5) * 8).toFixed(2)}px`);
  };

  const reset = () => {
    const element = ref.current;
    if (!element) return;

    element.style.setProperty('--tilt-x', '0deg');
    element.style.setProperty('--tilt-y', '0deg');
    element.style.setProperty('--tilt-shift-x', '0px');
    element.style.setProperty('--tilt-shift-y', '0px');
  };

  return (
    <div
      ref={ref}
      className="phone-tilt"
      onPointerMove={handleMove}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      {children}
    </div>
  );
}
