'use client';

import { useEffect } from 'react';

export default function Frontispiece() {
  useEffect(() => {
    const portal = document.querySelector<HTMLElement>('[data-portal]');
    if (!portal) return;
    const mouse = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
    let frame = 0;
    let last: HTMLElement | null = null;
    function reset() {
      cancelAnimationFrame(frame);
      last?.style.removeProperty('--dx');
      last?.style.removeProperty('--dy');
      last = null;
    }
    function move(e: PointerEvent) {
      if (!mouse.matches || e.pointerType !== 'mouse') return;
      const item = (e.target as Element).closest<HTMLElement>('[data-portal] a, [data-plate]');
      if (last !== item) reset();
      if (!item) return;
      last = item;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = item.getBoundingClientRect();
        const x = (e.clientX - box.left) / box.width;
        const y = (e.clientY - box.top) / box.height;
        if (item.hasAttribute('data-plate')) {
          item.style.setProperty('--dx', (x - .5) * 8 + 'px');
          item.style.setProperty('--dy', (y - .5) * 6 + 'px');
        } else {
          item.style.setProperty('--spot', x * 100 + '% ' + y * 100 + '%');
        }
      });
    }
    portal.addEventListener('pointermove', move);
    portal.addEventListener('pointerleave', reset);
    mouse.addEventListener('change', reset);
    return () => {
      reset();
      portal.removeEventListener('pointermove', move);
      portal.removeEventListener('pointerleave', reset);
      mouse.removeEventListener('change', reset);

    };
  }, []);
  return null;
}
