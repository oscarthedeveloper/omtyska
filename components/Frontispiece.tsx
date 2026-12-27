'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import styles from './Build.module.css';

export default function Frontispiece() {
  const layer = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const portal = layer.current?.parentElement;
    const word = portal?.querySelector<HTMLElement>('[data-wordmark]');
    if (!portal || !word) return;
    function fit() {
      if (!portal || !word) return;
      const margin = parseFloat(getComputedStyle(word).left) + parseFloat(getComputedStyle(word).fontSize)*.045;
      word.style.transform = 'scaleX(' + (portal.clientWidth-2*margin)/word.offsetWidth + ')';
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(word);
    observer.observe(portal);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const html = document.documentElement;
    const overlay = layer.current;
    const portal = overlay?.parentElement;
    if (!html.dataset.intro || !overlay || !portal) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => html.removeAttribute('data-intro');
    if (reduce.matches || scrollY > 10 || !overlay.animate) { stop(); return; }

    const animations: Animation[] = [];
    const events = new AbortController();
    const origin = overlay.getBoundingClientRect();
    const mobile = matchMedia('(max-width:760px)').matches;
    const speed = mobile ? .83 : 1;
    const ease = 'cubic-bezier(.22,.72,.24,1)';
    function play(node: Element, frames: Keyframe[], delay: number, duration: number, easing = ease) {
      const timing = {duration: duration * speed, delay: delay * speed, fill: 'both' as const, easing};
      animations.push(node.animate(frames, timing));
      // Keep the label in the hero even when the pointer traces an outside edge.
      const label = node.querySelector<HTMLElement>(':scope > b');
      if (label && node.hasAttribute('data-cursor')) {
        const left = label.offsetLeft;
        const width = label.offsetWidth;
        const offsets = frames.map(({ transform, offset, easing }) => {
          const x = new DOMMatrix(String(transform)).m41 + left;
          const dx = Math.max(6 - x, Math.min(0, origin.width - 6 - width - x));
          return { transform:'translateX('+dx+'px)', offset, easing };
        });
        animations.push(label.animate(offsets, timing));
      }
    }
    function finish() {
      stop();
      dispose();
    }
    function dispose() {
      events.abort();
      animations.forEach(a => a.cancel());
      clearTimeout(timer);
    }
    const timer = window.setTimeout(finish, 2780 * speed);
    for (const event of ['pointerdown','keydown','scroll','resize','pagehide']) {
      window.addEventListener(event, finish, { once:true, passive:true, signal:events.signal });
    }
    reduce.addEventListener('change', finish, {signal:events.signal});
    // Measure the real heading, photograph and navigation. The pointer labels
    // are decorative and never duplicate the lesson text or intercept input.
    const title = portal.querySelector('h1')!;
    const emphasis = title.querySelector('em')!;
    const image = portal.querySelector('figure')!;
    const cards = Array.from(portal.querySelectorAll('[data-part]')).filter(card => card.getClientRects().length);
    const cursors = overlay.querySelectorAll('[data-cursor]');
    function point(node: Element, u: number, v: number) {
      const r = node.getBoundingClientRect();
      const x = Math.min(origin.width - 18, r.left - origin.left + r.width*u);
      const y = r.top - origin.top + r.height*v;
      return 'translate3d('+x+'px,'+y+'px,0)';
    }
    function trace(node: Element, start: number, duration: number, index: number) {
      const frame = overlay!.querySelectorAll<HTMLElement>('[data-frame]')[index];
      const r = node.getBoundingClientRect();
      Object.assign(frame.style, {
        left: r.left-origin.left+'px', top:r.top-origin.top+'px',
        width:r.width+'px', height:r.height+'px'
      });
      frame.dataset.size = Math.round(r.width)+' × '+Math.round(r.height);
      play(frame, [
        {opacity:0,clipPath:'inset(0 100% 100% 0)'},
        {opacity:1,offset:.12},
        {opacity:1,clipPath:'inset(0)',offset:.75},
        {opacity:0,clipPath:'inset(0)'}
      ], start, duration);
    }
    const first = document.createRange();
    first.selectNodeContents(title.firstChild!);
    const line = first.getBoundingClientRect();
    const end = emphasis.getBoundingClientRect();
    const x = line.left-origin.left;
    const y = line.top-origin.top;
    const at = (a:number,b:number) => 'translate3d('+a+'px,'+b+'px,0)';
    const pen = at(x,y+line.height*.75);
    const second = at(end.left-origin.left,end.top-origin.top+end.height*.77);
    play(cursors[0],[
      {opacity:0,transform:at(x+40,y+62)},
      {opacity:1,transform:pen,offset:.16},
      {transform:at(x+line.width,y+line.height*.75),offset:.39,easing:'ease-in-out'},
      {transform:second,offset:.54},
      {opacity:1,transform:at(end.right-origin.left,end.top-origin.top+end.height*.77),offset:.9},
      {opacity:0,transform:at(end.right-origin.left+8,end.top-origin.top+end.height*.77+6)}
    ],100,1380,'linear');
    play(title,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],310,320,'linear');
    play(emphasis,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],840,500,'steps(8,end)');
    trace(image,620,1130,0);
    play(image,[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0)'}],750,960);
    play(cursors[1],[
      {opacity:0,transform:point(image,.04,.05)},
      {opacity:1,transform:point(image,.1,.08),offset:.12},
      {transform:point(image,.85,.82),opacity:1,offset:.8},
      {opacity:0,transform:point(image,.86,.92)}
    ],560,1270);
    play(portal.querySelector('[data-wordmark]')!, [
      { clipPath:'inset(0 100% 0 0)', translate:'0 12%' },
      { clipPath:'inset(0 -10% -30% -10%)', translate:'0 0' }
    ], 1490, 900);
    play(portal.querySelector('h1 + p')!, [{opacity:0},{opacity:1}],610,380);
    const route: Keyframe[] = [];
    cards.forEach((card,i) => {
      const start = 470+i*390;
      trace(card,start,620,i+1);
      play(card,[{clipPath:'inset(0 100% 100% 0)'},{clipPath:'inset(0)'}],start,410);
      if (card.lastElementChild) play(card.lastElementChild,[{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 0'}],start+220,320);
      route.push({transform:point(card,.02,.02),opacity:i?1:0,offset:i/cards.length},
                 {transform:point(card,.87,.8),opacity:1,offset:(i+.72)/cards.length});
    });
    if (cards.length) {
      route.push({opacity:0,transform:point(cards[cards.length-1],.92,.88)});
      play(cursors[2],route,440,1940);
    }
    return dispose;
  }, []);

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
  return (
    <div className={styles.build} ref={layer} aria-hidden="true">
      <div className={styles.scan} />
      {Array.from({length:5}, (_,i) => <i data-frame="" key={i} />)}
      {['Typografi','Fotografi','Navigering'].map(label => (
        <span key={label} data-cursor="">
          <svg width="20" height="23" viewBox="0 0 20 23" fill="currentColor">
            <path d="M1 1L18 13L10 14L6 21Z" stroke="#fff" strokeWidth="1.25" strokeLinejoin="round" />
          </svg>
          <b><span>{label}</span></b>
        </span>
      ))}
    </div>
  );
}
