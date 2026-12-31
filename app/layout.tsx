import type { Metadata } from 'next';
import Script from 'next/script';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { Analytics } from './analytics';
import { SiteChrome } from '@/components/navigation/site-chrome';
import { ThemeProvider } from '@/components/theme-provider';
import { ThemeSync } from '@/components/theme-sync';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://plataforma3-theta.vercel.app'),
  title: {
    default: 'PLATAFORMA3 — Conocimiento para el desarrollo global',
    template: '%s | PLATAFORMA3',
  },
  description:
    'ONG de desarrollo cultural, deportivo, tecnológico, educacional y cívico. Actividad (drones, ajedrez y robótica) y cultura.',
  openGraph: {
    title: 'PLATAFORMA3',
    description:
      'ONG de desarrollo cultural, deportivo, tecnológico, educacional y cívico.',
    type: 'website',
    locale: 'es_ES',
    siteName: 'PLATAFORMA3',
    url: '/',
  },
  twitter: {
    card: 'summary',
    title: 'PLATAFORMA3',
    description:
      'ONG de desarrollo cultural, deportivo, tecnológico, educacional y cívico.',
  },
};

const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="h-full" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} min-h-screen flex flex-col`}
      >
        <ThemeProvider defaultTheme="dark">
          <ThemeSync />
          <SiteChrome>{children}</SiteChrome>
        </ThemeProvider>
        <Analytics />
        {plausibleDomain ? (
          <Script
            defer
            data-domain={plausibleDomain}
            src="https://plausible.io/js/script.js"
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  );
}
