import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';

export const dynamic = 'force-dynamic';
import './globals.css';
import { Analytics } from './analytics';
import { Navbar } from '@/components/navigation/navbar';
import { Footer } from '@/components/navigation/footer';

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
  title: 'PLATAFORMA3 — Conocimiento para el desarrollo global',
  description:
    'ONG de desarrollo cultural, deportivo, tecnológico, educacional y cívico. Drones, ajedrez, robótica, cultura y ciudadanía.',
  openGraph: {
    title: 'PLATAFORMA3',
    description:
      'ONG de desarrollo cultural, deportivo, tecnológico, educacional y cívico.',
    type: 'website',
    locale: 'es_ES',
    siteName: 'PLATAFORMA3',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="h-full">
      <body className={`${inter.variable} ${spaceGrotesk.variable} h-full`}>
        <Analytics>
          <Navbar />
          {children}
          <Footer />
        </Analytics>
        <script
          defer
          data-domain={process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN || 'plataforma3.org'}
          src="https://plausible.io/js/script.js"
        />
      </body>
    </html>
  );
}
