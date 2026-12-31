import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Makhana Maketplace | Mithila Makhana Foods',
  description: 'A business marketplace connecting Makhana growers and bulk buyers across Bihar.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
