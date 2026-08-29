import type { Metadata } from 'next';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://magsonde-ore-sorting.spacetg.chatgpt.site';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'MAGSONDE — See Inside the Rock',
  description:
    'An interactive scientific story about a proposed polarity-coded magnetoacoustic sorter for coarse sulfide ore.',
  openGraph: {
    title: 'MAGSONDE — See Inside the Rock',
    description: 'Known physics. Unproven sorter. Explore the proposed polarity-coded magnetoacoustic architecture.',
    type: 'website',
    images: [{ url: '/og.png', width: 1731, height: 909, alt: 'MAGSONDE conceptual rock cutaway with magnetic and acoustic fields' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MAGSONDE — See Inside the Rock',
    description: 'Known physics. Unproven sorter.',
    images: ['/og.png'],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
