import type { Metadata } from 'next';
import Script from 'next/script';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import Providers from '@/components/Providers';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AIAssistant from '@/components/AIAssistant';
import CartDrawer from '@/components/CartDrawer';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'GreenBasket – Smart Grocery Marketplace',
  description: 'Fresh groceries delivered fast from local stores with AI-powered shopping assistance.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className={`${plusJakarta.className} flex min-h-screen flex-col`}>
        <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <AIAssistant />
        </Providers>
      </body>
    </html>
  );
}
