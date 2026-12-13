# Golden card lighting

`SolarGlow` adds a small warm sun and soft halo at the pointer, with a masked gold highlight following the hovered card's rim. The site's usual pointer remains visible. Static gold/lavender backlighting applies to homepage offering portals, service cards and arches, testimonies, LIVE panels, contact cards, chakra navigation, and admin cards/editors.

Use `data-solar-card` on another card to opt in. Shared service/admin card classes are also supported. The overlay is decorative, hidden from assistive technology, and never intercepts clicks. It uses a single delegated pointer listener, updates outside React rendering, and stops animation after the pointer settles. Scrolling, resizing, leaving the window, route changes, and keyboard navigation clear the moving light. Touch/coarse pointers, reduced motion, and printing disable it; touch/reduced motion retain the static rims.

Implementation: `src/components/visual/SolarGlow.tsx` and `solar-glow.css`, mounted once in `AppShell`. Experimental `/design/` pages do not mount the pointer effect. No payment, database, or form behavior changes.

Browser verification checked pointer/rim movement, click-through into the LIVE guest form, reduced motion, touch fallback, and horizontal overflow. Screenshot: `tmp/solar-live-desktop.png`. Verification script: `tmp/check-solar-glow.mjs`.
