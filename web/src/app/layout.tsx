import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'BriefReady',
  description:
    'Turn a messy request into a clear brief. No assumptions shown as facts.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
