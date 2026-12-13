/** Text-free folio illustrations, selected by route without loading other assets. */
export function pageArtwork(pathname: string): string | undefined {
  if (pathname === '/explore') return 'explore';
  if (pathname === '/tiktok-live') return 'live';
  if (pathname === '/services' || pathname.startsWith('/services/')) return 'services';
  if (pathname === '/reviews') return 'reviews';
  if (pathname === '/birth-chart') return 'birth-chart';
  if (pathname === '/grimoire') return 'grimoire';
  if (pathname.startsWith('/grimoire/')) return 'journal';
  if (pathname === '/about') return 'about';
  if (pathname === '/contact') return 'contact';
  if (pathname === '/login' || pathname === '/account') return 'account';
  if (pathname === '/support') return 'support';
  if (pathname === '/forge') return 'forge';
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return 'admin';
  if (['/legal', '/privacy-policy', '/terms-of-service'].includes(pathname)) return 'policies';
}

/** Shared by the page opening and environment so artwork paths cannot drift. */
export function pageArtworkSource(artwork: string | undefined): string {
  if (artwork === 'services') return '/images/sanctuary-ref-services-v1.webp';
  if (artwork === 'admin') return '/images/sanctuary-vision-v3.webp';
  return '/images/sanctuary-ref-hero-v1.webp';
}
