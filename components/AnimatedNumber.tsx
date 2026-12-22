'use client';
import { useEffect, useRef } from 'react';

export default function AnimatedNumber({ value }: { value: number }) {
  const visual = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = visual.current;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    if (!node || !value || reduced.matches) return;
    let frame = 0;
    const start = performance.now();
    function draw(time: number) {
      if (!node) return;
      const t = reduced.matches ? 1 : Math.min(1, Math.max(0, (time - start) / 320));
      node.textContent = String(Math.round(value * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <><span className="srOnly">{value}</span><span aria-hidden="true" ref={visual} style={{fontVariantNumeric:'tabular-nums'}}>{value}</span></>;
}
