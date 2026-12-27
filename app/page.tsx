import Frontispiece from '@/components/Frontispiece';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getAllDocs, getRegistryCategories } from '@/lib/content';
import { siteConfig } from '@/site.config';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Om Tyska — språk, tanke och bildning',
  description: 'En svensk ingång till det tyska. Utforska grammatikan, följ lärstigen och pröva språket i övningsverkstaden.',
  alternates: { canonical: '/' },
};
const ENTRIES = [
  { n: '01', title: 'Grammatikan', subtitle: 'Läs. Slå upp. Förstå.', text: 'Från språkets första byggstenar till dess finaste förgreningar.', href: '/grammatik' },
  { n: '02', title: 'Lärstigen', subtitle: 'En väg genom språket.', text: '54 sammanhängande steg, från de första ljuden till egna meningar.', href: '/larstig' },
  { n: '03', title: 'Verkstaden', subtitle: 'Pröva det du vet.', text: 'Böj verb, välj kasus och bygg meningar. Gör förståelsen till färdighet.', href: '/ovningar' },
  { n: '04', title: 'Anteckningar', subtitle: 'Stanna vid en fråga.', text: 'Språkliga iakttagelser, svenska fällor och tyska egenheter.', href: '/blog' },
];
export default function Home() {
  const count = getAllDocs('docs').length + getAllDocs('mer').length;
  return <main className={styles.page}>
    <section data-portal="" className={styles.portal} aria-labelledby="portal-title">
      <Frontispiece />
      <figure className={styles.photo} data-plate="">
        <Image src="/images/berlin.webp" alt="En läsare står stilla bland förbipasserande på Alexanderplatz i Berlin." fill sizes="(max-width:760px) 100vw, 76vw" priority unoptimized />
        <span className={styles.focus} aria-hidden="true" />
      </figure>
      <div className={styles.intro}>
        <h1 id="portal-title">Allt om tyska.<br /><em>Språk och bildning.</em></h1>
        <p>{ENTRIES[0].text}</p>
        <Link data-part="" className={styles.pill} href="/grammatik">Utforska grammatikan <span>↗</span></Link>
      </div>
      <aside className={styles.tags}>
        <Link data-part="" href="/grammatik">{count} genomgångar</Link>
        <Link data-part="" href="/larstig"><i /> Lärstigen · 54 steg</Link>
      </aside>
      <a data-part="" href="/?intro=1" className={styles.replay} aria-label="Spela om Agentic Build">
        <Image src="/images/brand/wagner.png" alt="" width={300} height={300} />
        <span>▶ Agentic Build</span>
      </a>
      <div data-wordmark="" aria-hidden="true" className={styles.word}>omtyska</div>
    </section>
    <nav aria-label="Fyra ingångar till Om Tyska" className={styles.entries}>
      {ENTRIES.map(e => <Link key={e.n} href={e.href}>
        <small>{e.n} /</small><h2>{e.title} <span>↗</span></h2>
        <strong>{e.subtitle}</strong><p>{e.text}</p>
      </Link>)}
    </nav>
    <section className={styles.register} aria-labelledby="register-title">
      <div><small>I / Språkets delar</small>
        <h2 id="register-title">En grammatika att återvända till.</h2>
        <p>{count} genomgångar. Från grunder till fördjupning.</p>
        <Link className={styles.pill} href="/grammatik">Hela innehållsförteckningen <span>↗</span></Link>
      </div>
      <div className={styles.subjects}>{getRegistryCategories().map((c,i) =>
        <Link href={`/grammatik#kat-${c.id}`} key={c.id}><small>{String(i+1).padStart(2,'0')}</small>{c.title}<span>↗</span></Link>)}
      </div>
    </section>
    <section className={styles.workshop} id="verkstaden">
      <div><small>II / Verkstaden</small><h2>Kunskap i arbete.</h2><Link className={styles.pill} href="/repetition">Dagens repetition <span>↗</span></Link></div>
      <div className={styles.tools}>{siteConfig.tools.map((t,i) => <Link key={t.id} href={t.href}>
        <small>0{i+1} / {t.tag}</small><h3>{t.title} <span>↗</span></h3><p>{t.description}</p>
      </Link>)}</div>
    </section>
  </main>;
}
