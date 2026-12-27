import type { ReactNode } from 'react';
import './globals.css';

export const metadata = { title: 'OmegaOS UI on Next.js and Tailwind 4' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-ot-bg text-ot-text">{children}</body>
    </html>
  );
}
