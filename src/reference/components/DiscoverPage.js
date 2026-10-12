'use client';
// 源行号: mirror/_pretty/discover-dbda2073de96a283.js:318-387 (module 8361)
import dynamic from 'next/dynamic';
import Head from 'next/head';
import { SEOHead } from '@/reference/components/SEOHead';
import { LeaveAbout } from '@/reference/components/LeaveAbout';
import { LeavePoster } from '@/reference/components/LeavePoster';

const InfiniteGrid = dynamic(
  () => import('@/reference/components/InfiniteGrid').then((e) => e.InfiniteGrid),
  { ssr: false },
);

export default function DiscoverPage({ posterItems: t }) {
  return (
    <>
      <SEOHead
        title="Francobolli per la Lessinia"
        description={
          "\"Francobolli per la Lessinia\" di Andrea Rubele trasforma i paesaggi del Parco Regionale della Lessinia \n            in illustrazioni ispirate ai poster ENIT anni '40-'50, celebrando l'amore per la montagna e la valorizzazione del territorio."
        }
        image="images/share.jpg"
      />
      <Head>
        <meta name="theme-color" content={t[0].bg} />
      </Head>
      <div
        id="page-content"
        className="w-screen h-lvh overflow-hidden"
        style={{ backgroundColor: t[0].bg }}
      >
        <InfiniteGrid
          items={t.length < 6 ? Array.from({ length: 6 }, (_, index) => t[index % t.length]) : t}
        />
      </div>
      <LeaveAbout poster={t?.[0]} />
      <LeavePoster poster={t?.[0]} />
    </>
  );
}
