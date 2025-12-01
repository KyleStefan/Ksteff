/**
 * Wrapper component that shows content only on mobile
 * Displays a message on desktop encouraging mobile use
 */

'use client';

import { ReactNode } from 'react';

interface MobileOnlyProps {
  children: ReactNode;
}

export default function MobileOnly({ children }: MobileOnlyProps) {
  return (
    <>
      {/* Desktop message */}
      <div className="hidden min-h-screen items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50 p-8 md:flex">
        <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-xl">
          <div className="mb-4 text-6xl">📱</div>
          <h1 className="mb-4 text-2xl font-bold text-neutral-800">
            PantryCoach
          </h1>
          <p className="text-neutral-600">
            PantryCoach is designed for mobile. For the best experience, open
            this on your phone.
          </p>
          <div className="mt-6 text-sm text-neutral-500">
            Try resizing your browser window or opening on a mobile device.
          </div>
        </div>
      </div>

      {/* Mobile content */}
      <div className="md:hidden">{children}</div>
    </>
  );
}
