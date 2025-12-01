import type { Metadata } from 'next';
import './globals.css';
import BottomNav from '@/components/BottomNav';
import MobileOnly from '@/components/MobileOnly';

export const metadata: Metadata = {
  title: 'PantryCoach - Your Wellness Companion',
  description: 'Track calories, manage your pantry, and get recipe suggestions',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <MobileOnly>
          <main className="min-h-screen pb-20">
            {children}
          </main>
          <BottomNav />
        </MobileOnly>
      </body>
    </html>
  );
}
