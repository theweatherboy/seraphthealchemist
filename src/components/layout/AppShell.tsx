"use client";

import React from 'react';
import { usePathname } from 'next/navigation';
import { RealmProvider } from '@/context/RealmContext';
import GlobalNavigation from './GlobalNavigation';
import RealmIndicator from './RealmIndicator';
import EnvironmentBackground from '@/components/visual/EnvironmentBackground';
import SolarGlow from '@/components/visual/SolarGlow';

import PaymentProvider from '@/components/ui/PaymentProvider';
import { pageArtwork, pageArtworkSource } from '@/lib/page-artwork';

interface AppShellProps {
  children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const admin = pathname === '/admin' || pathname.startsWith('/admin/');
  const home = pathname === '/';
  const designStudio = pathname.startsWith('/design/');
  const midnight = ['/tiktok-live', '/reviews', '/contact', '/explore'].includes(pathname);
  const parchment = !home && !admin && !designStudio && !midnight && !pathname.startsWith('/chakras/');
  const artwork = pageArtwork(pathname);
  const scenic = ['about', 'contact', 'reviews', 'support'].includes(artwork ?? '');
  return (
    <RealmProvider>
      <PaymentProvider>
      <div className={`relative min-h-screen w-full overflow-x-hidden bg-obsidian text-text${!admin && !designStudio ? ' lavender-sanctuary' : ''}${parchment ? ' parchment-site' : ''}${midnight ? ' midnight-interiors' : ''}`} data-folio={artwork} data-scenic={scenic || undefined} style={{ '--folio-art': `url('${pageArtworkSource(artwork)}')` } as React.CSSProperties}>
        {/* Living Environment (Persists) */}
        {admin && <div className="fixed inset-0 z-0 pointer-events-none">
          <EnvironmentBackground />
        </div>}

        {/* Persistent UI */}
        {!admin && <GlobalNavigation />}
        {!admin && !home && !designStudio && !midnight && pathname.startsWith('/chakras/') && <RealmIndicator />}

        {/* Page Content (Transitions) */}
        <main id="main-content" className="relative z-10">
          {children}
        </main>
      </div>
      {!designStudio && <SolarGlow />}
    </PaymentProvider>
    </RealmProvider>
  );
}
