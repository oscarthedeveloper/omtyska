'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

// Only animate the incoming page. Next retains scroll, focus and history ownership.
export default function ReadingMotion() {
  const path = usePathname();
  const previous = useRef(path);
  const direction = useRef(0);

  useEffect(() => {
    function follow(event: MouseEvent) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest('a');
      direction.current = Number(link?.dataset.turn || 0);
    }
    document.addEventListener('click', follow, true);
    return () => document.removeEventListener('click', follow, true);
  }, []);

  useEffect(() => {
    const root = document.getElementById('innehall');
    if (!root) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let animation: Animation | undefined;
    if (path !== previous.current && !reduced.matches && !location.hash) {
      const x = direction.current * 9;
      animation = root.animate?.([
        { opacity: .68, transform: 'translate(' + x + 'px,' + (x ? 0 : 4) + 'px)' },
        { opacity: 1, transform: 'none' }
      ], {duration: 220, easing: 'cubic-bezier(.16,1,.3,1)'});
    }
    if (path !== '/') document.documentElement.removeAttribute('data-intro');
    previous.current = path;
    direction.current = 0;
    const stop = () => animation?.cancel();
    reduced.addEventListener('change', stop);

    let active: HTMLTableCellElement | null = null;
    let marked: HTMLElement[] = [];
    function clear() {
      marked.forEach(el => el.removeAttribute('data-axis'));
      marked = [];
      active = null;
    }
    function highlight(e: PointerEvent) {
      if (e.type === 'pointerover' && e.pointerType !== 'mouse') return;
      const cell = (e.target as Element).closest<HTMLTableCellElement>('.mdxContent td, .mdxContent th');
      if (cell && cell === active && e.pointerType === 'mouse') return;
      const toggle = cell === active;
      clear();
      const table = cell?.closest('table');
      if (!cell || !table || toggle) return;
      active = cell;
      // Irregular tables only get a row highlight to avoid false column matches.
      const rows = Array.from(table.rows);
      const regular = !table.querySelector('[rowspan], [colspan]');
      for (const row of rows) {
        const axis = row === cell.parentElement ? Array.from(row.cells) :
          regular ? [row.cells[cell.cellIndex]] : [];
        axis.forEach(el => {
          if (!el) return;
          el.dataset.axis = el === cell ? 'both' : 'single';
          marked.push(el);
        });
      }
    }
    root.addEventListener('pointerover', highlight);
    document.addEventListener('pointerdown', highlight);
    const leave = (e: PointerEvent) => { if (e.pointerType === 'mouse') clear(); };
    root.addEventListener('pointerleave', leave);
    return () => {
      clear();
      stop();
      reduced.removeEventListener('change', stop);
      root.removeEventListener('pointerover', highlight);
      document.removeEventListener('pointerdown', highlight);
      root.removeEventListener('pointerleave', leave);
    };
  }, [path]);
  return null;
}
