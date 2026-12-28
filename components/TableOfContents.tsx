'use client';

import { useEffect, useRef, useState } from 'react';
import type { Heading } from '@/lib/types';
import { useGrammarMode } from '@/lib/grammar-mode';
import styles from './TableOfContents.module.css';

export default function TableOfContents({
  headings,
  headingsLattsam,
}: {
  headings: Heading[];
  headingsLattsam?: Heading[];
}) {
  const menu = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState('');
  const [mode] = useGrammarMode();
  const [rigorosIds, setRigorosIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const found = new Set<string>();
    for (const h of headings) {
      const el = document.getElementById(h.id);
      if (el && el.closest('[data-rigoros-block="true"]')) {
        found.add(h.id);
      }
    }
    setRigorosIds(found);
  }, [headings]);

  const visibleHeadings =
    mode === 'lattsam' && headingsLattsam
      ? headingsLattsam
      : mode === 'rigoros'
      ? headings
      : headings.filter(h => !rigorosIds.has(h.id));

  useEffect(() => {
    const panel = menu.current;
    const list = panel?.querySelector('ul');
    if (!panel || !list) return;

    const links = Array.from(list.querySelectorAll('a'));
    // A heading can exist in both reading modes. Only follow the visible copy.
    const sections = links.map(link =>
      Array.from(document.querySelectorAll<HTMLElement>('#' + CSS.escape(decodeURIComponent(link.hash.slice(1)))))
        .find(el => el.getClientRects().length)
    );
    let frame = 0;
    let previous = -1;
    function measure() {
      frame = 0;
      if (!panel?.clientHeight || !list) return;
      const line = Math.max(112, Math.min(220, innerHeight * .22));
      let active = sections.findIndex(Boolean);
      for (const [index, section] of sections.entries()) {
        if (!section) continue;
        if (section.getBoundingClientRect().top > line) break;
        active = index;
      }
      if (active < 0) return;
      const row = links[active].getBoundingClientRect();
      const bounds = panel.getBoundingClientRect();
      const center = row.top + row.height / 2;
      list.style.setProperty('--center', (center - list.getBoundingClientRect().top) + 'px');
      if (active === previous) return;
      previous = active;
      setCurrent(sections[active]!.id);
      // Scroll only the contents panel, never the reader's document.
      if (row.top < bounds.top || row.bottom > bounds.bottom) {
        panel.scrollTop += center - bounds.top - bounds.height / 2;
      }
    }
    function queue() { if (!frame) frame = requestAnimationFrame(measure); }
    const observer = new ResizeObserver(queue);
    observer.observe(list);
    const article = document.querySelector('article');
    if (article) observer.observe(article);
    measure();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [headings, headingsLattsam, mode, rigorosIds]);

  if (!visibleHeadings || visibleHeadings.length < 2) return null;

  return (
    <nav ref={menu} data-reading-index="" className={styles.toc} aria-label="På den här sidan">
      <p className={styles.title}>Innehåll</p>
      <ul className={styles.list}>
        {visibleHeadings.map((h, index) => (
          <li key={h.id} className={h.level === 3 ? styles.sub : undefined}>
            {index === 0 && (
              <svg aria-hidden="true" className={styles.marker} viewBox="0 0 22 32">
                <path d="M10.5 1 C10.5 8 20 6 18 12 C16 18 4 15 6 10 C8 5 15 12 10.5 16 C6 20 10.5 24 10.5 31"
                  stroke="currentColor" fill="none" strokeWidth="1.7" strokeLinecap="round" />
                <circle cx="10.5" cy="16" r="3.6" fill="currentColor" />
              </svg>
            )}
            <a aria-current={current === h.id ? 'location' : undefined} href={`#${h.id}`} className={styles.link}>
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
