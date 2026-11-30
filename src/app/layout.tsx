import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import { SHOP_NAME } from '@/lib/constants';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: `${SHOP_NAME} — Digital Print, Framing & Photo Atelier`,
  description:
    'Precision Digital Printing, Custom Framing & Bespoke Merch — Zero Compression. Xerox, Lamination, WhatsApp Printing, PVC Cards, Frames, Mugs & T-Shirts.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-slate-900 selection:bg-indigo-600 selection:text-white">
        <Navbar />
        <main className="flex-1 bg-slate-50 pb-8 sm:pb-0">{children}</main>
        <Footer />
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
