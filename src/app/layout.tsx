import type { Metadata, Viewport } from 'next';
import './globals.css';
import SwRegister from '@/components/SwRegister';

export const metadata: Metadata = {
  title: 'Pepsi Treats Wheel',
  description: 'Treat yourself with zero sugar — spin the wheel',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Pepsi Wheel', statusBarStyle: 'black-translucent' },
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#FE2B65',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preload" href="/fonts/PepsiArabic-Condensed.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/PepsiArabic-Extended.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/anton-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body>
        {children}
        <SwRegister />
      </body>
    </html>
  );
}
