import type { Metadata } from 'next';
import { Space_Grotesk, Manrope, Space_Mono } from 'next/font/google';
import './globals.css';

const display = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});
const body = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});
const mono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Counteroffer - On-chain AI price negotiation desk',
  description:
    'Post a listing with a confidential reserve, let buyers argue their case, and an AI broker settles accept, reject, or counter under GenLayer validator consensus.',
  openGraph: {
    title: 'Counteroffer',
    description:
      'An on-chain AI broker that negotiates prices under validator consensus on GenLayer Bradbury Testnet.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        style={
          {
            ['--display' as string]: `${display.style.fontFamily}, sans-serif`,
            ['--body' as string]: `${body.style.fontFamily}, sans-serif`,
            ['--mono' as string]: `${mono.style.fontFamily}, monospace`,
          } as React.CSSProperties
        }
      >
        {children}
      </body>
    </html>
  );
}
