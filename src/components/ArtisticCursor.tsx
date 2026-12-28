import React, { useEffect, useRef, useState } from 'react';

const CURSOR_HUES = ['#FF6655', '#465BEA', '#D5F16A', '#B9A7E8', '#C77A45'];

export const ArtisticCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mqFine = window.matchMedia('(pointer: fine)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!mqFine.matches || mqReduced.matches) return;
    setEnabled(true);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let hovering = false;
    let hueIdx = 0;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(target?.closest('a, button, input, textarea, select, canvas'));
      if (interactive !== hovering) {
        hovering = interactive;
        if (interactive) hueIdx = (hueIdx + 1) % CURSOR_HUES.length;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX - 4}px, ${mouseY - 4}px, 0)`;
        dotRef.current.style.backgroundColor = hovering ? CURSOR_HUES[hueIdx] : '#19191B';
      }
    };

    const tick = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      if (ringRef.current) {
        const scale = hovering ? 1.65 : 1;
        ringRef.current.style.transform = `translate3d(${ringX - 18}px, ${ringY - 18}px, 0) scale(${scale})`;
        ringRef.current.style.borderColor = hovering ? CURSOR_HUES[hueIdx] : 'rgba(25, 25, 27, 0.45)';
        ringRef.current.style.backgroundColor = hovering
          ? `${CURSOR_HUES[hueIdx]}22`
          : 'transparent';
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[90] w-9 h-9 rounded-full border pointer-events-none transition-[border-color,background-color] duration-200 will-change-transform mix-blend-normal"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[91] w-2 h-2 rounded-full pointer-events-none transition-colors duration-200 will-change-transform"
        style={{ transform: 'translate3d(-100px, -100px, 0)', backgroundColor: '#19191B' }}
      />
    </>
  );
};
