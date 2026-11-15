# Visitor analytics and search discovery

## Activate analytics

1. Open this project's Vercel dashboard, choose Analytics, and enable Web Analytics. Review the plan's current allowance there before enabling paid features.
2. Deploy these changes to production. The component runs only when `VERCEL_ENV=production`; local development and previews do not send visits.
3. Visit a public page in a browser without an analytics blocker. In the network panel confirm the Vercel insights script loads and a page-view request succeeds. Navigate to another public page and confirm a new page view.
4. Check the dashboard after data arrives. It reports visitors, page views, popular pages, referrers, countries, and device/browser information. Location is approximate, not GPS or a visitor's identity. Blocking, referrer policies, and bot filtering affect counts.

Account/admin/auth/login/API/design paths are dropped by `beforeSend`. Recorded page URLs have query strings and fragments removed. No custom events send birth data, account fields, form entries, or chat text. The privacy policy describes this collection. Verify these exclusions in the browser's network panel before launch. Data begins after activation; this does not recover past visits.

## Search and AI discovery

The sitemap at `/sitemap.xml` includes public pages, Grimoire articles, chakra pages, and currently available services. It reads the live service catalog rather than advertising removed services. `/robots.txt` allows public crawling while excluding internal routes; robots directives are not access controls.

Home, services, and Grimoire pages have canonical URLs and page-specific sharing/search metadata. The homepage contains WebSite and Person JSON-LD describing the existing brand. No fabricated reviews, business address, or credentials are added.

After deployment:

1. Verify ownership in Google Search Console and Bing Webmaster Tools; submit `https://www.seraphthealchemist.com/sitemap.xml`.
2. Check representative home, service, and article URLs with each service's inspection tools. Hosting firewall rules and deployment protection must also permit legitimate crawlers.
3. Add your website URL to social profiles you control. Seek relevant links from collaborators, interview/podcast pages, event listings, and reputable directories. These are external backlinks; adding links to your own pages does not create them.
4. Publish useful original articles that answer real visitor questions, with clear authorship and links to relevant services. Do not purchase bulk backlink packages or fabricate endorsements.
5. Watch referral sources for traffic from AI services where referrers are supplied. Missing referrers can appear as direct traffic; analytics cannot count every AI mention or citation.

No external profiles were edited and no search-engine accounts were registered by this change. Neither backlinks nor technical SEO guarantee rankings or AI citations. No special AI text file is required by Google's AI search guidance.

References: [Vercel setup](https://vercel.com/docs/analytics/quickstart), [Vercel privacy](https://vercel.com/docs/analytics/privacy-policy), [Google AI search guidance](https://developers.google.com/search/docs/appearance/ai-features).
