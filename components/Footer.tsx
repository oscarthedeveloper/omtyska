import Link from 'next/link';
import {getRegistryCategories} from '@/lib/content';

import {siteConfig} from '@/site.config';
import styles from './Footer.module.css';

export default function Footer() {
  const categories = getRegistryCategories();
  const midpoint = Math.ceil(categories.length / 2);
  const categoryLinks = categories.map(category => ({
    label: category.id === 'X' ? `${category.title} (Rigorös)` : category.title,
    href: category.id === 'X'
      ? '/grammatik#avancerad-fordjupning'
      : `/grammatik#kat-${category.id}`,
  }));
  const columns = [
    {
      title: '01 / Grammatikområden',
      items: [{label:'Hela grammatikan',href:'/grammatik'}, ...categoryLinks.slice(0, midpoint)],
    },
    {
      title: '02 / Grammatik & fördjupning',
      items: [...categoryLinks.slice(midpoint), {label:'Avancerad fördjupning', href:'/grammatik#fordjupning'}],
    },
    {
      title: '03 / Öva & repetera',
      items: [
        ...[
          {label:'Lärstigen',href:'/larstig'},
          {label:'Alla övningar',href:'/ovningar'},
          {label:'Repetition',href:'/repetition'},
        ],
        {label: 'Mina framsteg', href: '/framsteg'},
        ...siteConfig.tools.map(tool => ({label: tool.title, href: tool.href})),
      ],
    },
    {
      title: '04 / Sajten',
      items: [
        {label: 'Startsida', href: '/'},
        {label: 'Blogg – språkliga anteckningar', href: '/blog'},
        {label: 'Kontakt', href: '/kontakt'},
      ],
    },
  ];
  return (
    <footer className={styles.footer}>
      {/* Full-Width Ice-Blue Horizontal Frame Band with Dotted Intersection Ticks */}
      <div className={styles.blueBarBottom} aria-hidden="true">
        <span className={styles.barTickCol} />
        <span className={styles.barTickColInner} />
        <div className={styles.barCenter} />
        <span className={styles.barTickColInnerRight} />
        <span className={styles.barTickColRight} />
      </div>

      {/* Full-Width Typewriter Colophon & Directory on the Celadon Grid */}
      <div className={styles.colophonWrap}>
        <div className={styles.inner}>
          <div className={styles.grid}>
            {columns.map(col => (
              <div key={col.title} className={styles.column}>
                <p className={styles.columnTitle}>{col.title}</p>
                <ul className={styles.list}>
                  {col.items.map(item => (
                    <li key={item.href}>
                      <Link href={item.href} className={styles.link}>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                {col.title.startsWith('04') && <>
                    <li><a className={styles.link} href="https://grammis.ids-mannheim.de/">IDS grammis ↗</a></li>
                    <li><a className={styles.link} href="https://www.rechtschreibrat.com/">Rat für deutsche Rechtschreibung ↗</a></li>
                    <li><a className={styles.link} href="https://oscarohrn.com/">oscarohrn.com ↗</a></li>
                  </>}
                </ul>
              </div>
            ))}
          </div>

          <div className={styles.colophonLines}>
            <div className={`${styles.colophonRow} ${styles.colophonBottomRow}`}>
              <span>Sverige</span>
              <a
                href="https://oscarx.se/"
                className={styles.portfolioLink}
                aria-label="Oscarx – hemsideportfölj"
                title="Oscarx – hemsideportfölj"
                target="_blank"
                rel="noopener noreferrer">
                oscarx<span className={styles.portfolioDot} aria-hidden="true">.</span>
              </a>
              <span>omtyska.se</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
