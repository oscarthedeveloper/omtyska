'use client';

import { useEffect, useState } from 'react';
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
    const desktop = matchMedia('(min-width:1261px)');
    let frame = 0;
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-reading-index] a'));
    const sections = links.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))));
    function measure() {
      frame = 0;
      if (!desktop.matches) return;
      const top = (document.querySelector('header')?.offsetHeight ?? 76) + 32;
      let active = '';
      for (const section of sections) {
        if (!section?.getClientRects().length) continue;
        if (section.getBoundingClientRect().top > top) break;
        active = section.id;
      }
      setCurrent(active);
    }
    function queue() { if (!frame) frame = requestAnimationFrame(measure); }
    measure();
    window.addEventListener('scroll', queue, {passive:true});
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [headings, headingsLattsam, mode, rigorosIds]);

  if (!visibleHeadings || visibleHeadings.length < 2) return null;

  return (
    <nav data-reading-index="" className={styles.toc} aria-label="På den här sidan">
      <p className={styles.title}>Innehåll</p>
      <ul className={styles.list}>
        {visibleHeadings.map(h => (
          <li key={h.id} className={h.level === 3 ? styles.sub : undefined}>
            <a aria-current={current === h.id ? 'location' : undefined} href={`#${h.id}`} className={styles.link}>
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
