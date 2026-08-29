import type { Metadata } from 'next';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://gtamerlan.github.io/magsonde-ore-sorting';
const socialImageUrl = `${siteUrl.replace(/\/$/, '')}/og.png`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'MAGSONDE — See Inside the Rock',
  description:
    'An interactive scientific story about a proposed polarity-coded magnetoacoustic sorter for coarse sulfide ore.',
  icons: { icon: `${siteUrl.replace(/\/$/, '')}/favicon.svg` },
  openGraph: {
    title: 'MAGSONDE — See Inside the Rock',
    description: 'Known physics. Unproven sorter. Explore the proposed polarity-coded magnetoacoustic architecture.',
    type: 'website',
    images: [{ url: socialImageUrl, width: 1731, height: 909, alt: 'MAGSONDE conceptual rock cutaway with magnetic and acoustic fields' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MAGSONDE — See Inside the Rock',
    description: 'Known physics. Unproven sorter.',
    images: [socialImageUrl],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
