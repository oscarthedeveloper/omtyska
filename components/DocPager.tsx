'use client';

import styles from './DocPager.module.css';
import Link from 'next/link';
import { useGrammarMode } from '@/lib/grammar-mode';
import type { OrderedDoc } from '@/lib/content';
import { getNextLearningStep } from '@/lib/learning-path';

type Neighbour = OrderedDoc | null;

export default function DocPager({
  currentHref,
  lattsam,
  rigoros,
}: {
  currentHref: string;
  lattsam: { previous: Neighbour; next: Neighbour };
  rigoros: { previous: Neighbour; next: Neighbour };
}) {
  const [mode] = useGrammarMode();
  const { previous, next } = mode === 'lattsam' ? lattsam : rigoros;
  const nextStep = getNextLearningStep(currentHref);

  if (!previous && !next && !nextStep) return null;

  return (
    <nav className={styles.pager} aria-label="Föregående och nästa avsnitt">
      {previous && (
        <Link className={styles.turn} data-turn="-1" rel="prev" href={previous.href}>
          <span className={styles.arrow} aria-hidden="true">←</span>
          <span><small>Föregående i ämnet</small>{previous.label}</span>
        </Link>
      )}
      {next && (
        <Link className={styles.turn} data-turn="1" rel="next" href={next.href}>
          <span><small>Nästa i ämnet</small>{next.label}</span>
          <span className={styles.arrow} aria-hidden="true">→</span>
        </Link>
      )}
      {nextStep && nextStep.href !== next?.href && (
        <Link
          href={nextStep.href}
          className={styles.step}
        >
          <div>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.6875rem',
                textTransform: 'uppercase',
                color: 'var(--muted)',
                display: 'block',
              }}
            >
              Rekommenderad progression
            </span>
            <strong style={{ fontSize: '1rem' }}>
              Steg {nextStep.stepNumber}: {nextStep.title}
            </strong>
          </div>
          <span className="pillButton pillButton--primary">Fortsätt lärstigen →</span>
        </Link>
      )}
    </nav>
  );
}
