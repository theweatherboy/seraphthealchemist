'use client';

import { Analytics } from '@vercel/analytics/next';

export default function VisitorAnalytics() {
  return <Analytics beforeSend={event => {
    const url = new URL(event.url);
    if (/^\/(admin|account|auth|api|login|design)(\/|$)/.test(url.pathname)) return null;
    url.search = '';
    url.hash = '';
    return { ...event, url: url.toString() };
  }} />;
}
