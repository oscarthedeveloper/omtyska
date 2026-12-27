import ReadingMotion from '@/components/ReadingMotion';
import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { siteConfig } from '@/site.config';
import './globals.css';
import './motion.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    'tysk grammatik',
    'tyska',
    'grammatika',
    'kasus',
    'ackusativ',
    'dativ',
    'genitiv',
    'växelprepositioner',
    'verbböjning',
    'satsram',
    'V2',
    'bisatser',
    'svenska',
  ],
  authors: [{ name: siteConfig.name }],
  icons: { icon: '/images/brand/wagner.png' },
  openGraph: {
    type: 'website',
    locale: 'sv_SE',
    siteName: siteConfig.name,
  },
  twitter: {
    card: 'summary_large_image',
  },
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: siteConfig.name,
  url: siteConfig.url,
  inLanguage: siteConfig.languageOfInstruction,
  description: siteConfig.description,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="sv"
      data-scroll-behavior="smooth"
      data-grammar-mode="lattsam"
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(location.pathname==='/'&&!location.hash&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&(!sessionStorage.getItem('ot:build:1')||new URLSearchParams(location.search).get('intro')==='1')){document.documentElement.dataset.intro='yes';sessionStorage.setItem('ot:build:1','1');setTimeout(function(){document.documentElement.removeAttribute('data-intro')},4500)} }catch(e){}try{var m=localStorage.getItem('omtyska_grammar_mode');if(m==='rigoros'){document.documentElement.setAttribute('data-grammar-mode','rigoros');}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <a href="#innehall" className="skipLink">
          Hoppa till innehållet
        </a>
        <Navbar />
        <ReadingMotion />
        <div id="innehall">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
