import { useLayoutEffect, useRef } from 'react';

// Measure relative to the scrolling surface, including when a result wraps.
export function useIndicator<T extends HTMLElement>(selector: string, active: string, refresh: unknown) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const host = ref.current;
    if (!host) return;
    function place(el?: HTMLElement | null) {
      if (!host) return;
      const target = el || host.querySelector<HTMLElement>(active);
      host.toggleAttribute('data-pointing', !!target);
      if (!target) return;
      const r = target.getBoundingClientRect();
      const bounds = host.getBoundingClientRect();
      host.style.setProperty('--ix', r.left - bounds.left + host.scrollLeft - host.clientLeft + 'px');
      host.style.setProperty('--iy', r.top - bounds.top + host.scrollTop - host.clientTop + 'px');
      host.style.setProperty('--iw', r.width + 'px');
      host.style.setProperty('--ih', r.height + 'px');
    }
    const point = (e: Event) => {
      const target = e.target as Element;
      const item = target.closest<HTMLElement>(selector) ||
        target.closest('[data-track=items]')?.parentElement?.querySelector<HTMLElement>(selector);
      if (item && host.contains(item)) place(item);
    };
    const reset = () => place();
    const observer = new ResizeObserver(reset);
    observer.observe(host);
    place();
    host.addEventListener('pointerover', point);
    host.addEventListener('focusin', point);
    host.addEventListener('pointerleave', reset);
    host.addEventListener('focusout', reset);
    return () => {
      observer.disconnect();
      host.removeEventListener('pointerover', point);
      host.removeEventListener('focusin', point);
      host.removeEventListener('pointerleave', reset);
      host.removeEventListener('focusout', reset);
    };
  }, [selector, active, refresh]);
  return ref;
}
