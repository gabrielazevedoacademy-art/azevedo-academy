import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/league-spartan';
import '@fontsource-variable/montserrat';
import './globals.css';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Azevedo Academy | Aprenda a usar IA sem complicação',
  description: 'Azevedo Academy: inteligência artificial sem complicação. Um site novo está a caminho.',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' }
    ],
    apple: '/apple-touch-icon.png'
  },
  openGraph: {
    title: 'Azevedo Academy | O futuro já chegou',
    description: 'Aprenda a usar IA sem complicação.',
    url: SITE_URL,
    siteName: 'Azevedo Academy',
    locale: 'pt_BR',
    type: 'website',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Azevedo Academy: o futuro já chegou. Aprenda a usar IA sem complicação.' }]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Azevedo Academy',
    description: 'Aprenda a usar IA sem complicação.',
    images: ['/og.jpg']
  }
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
  width: 'device-width',
  initialScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
