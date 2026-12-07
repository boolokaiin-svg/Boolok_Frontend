# RN_Boolok Frontend (Expo / React Native Web)

The cross-platform React Native / Expo application powering **RN_Boolok Real Estate Intelligence & Social Network**.

## 🔗 Deployments & Repositories
- **Production website**: [BoolokOne](https://www.boolokone.com/)
- **GitHub Repository**: [Boolok_Frontend](https://github.com/boolokaiin-svg/Boolok_Frontend)

---

## 🛠️ Stack
- React Native (0.81) with Expo SDK 54
- Expo Router v6 (File-based navigation)
- React Native Reanimated & React Native Gesture Handler
- TypeScript
- Vector Icons & Linear Gradient

---

## 🚀 Running Locally
```bash
cd frontend
npm install
npm run web
```

## Public website and SEO

`npm run build:web` exports the Expo app, then `scripts/post-export.js` builds
four public HTML pages for `https://www.boolokone.com`. Content and metadata
live in `scripts/seo-pages.cjs`; the visual layout lives in
`scripts/marketing-layout.cjs` and `public/marketing-site.css`.
`public/marketing.css` retains the compact styles used by the 404 page.
These pages work without JavaScript. Expo's original HTML and bundles remain
available through `app.html` and the existing sign-in and workspace routes.
Native navigation is unchanged. Metro development still opens the Expo app;
use the exported `dist` with the Vercel routing rules to preview the public site.

The export generates `robots.txt`, `sitemap.xml`, and a real 404 page. Public
pages have unique titles, descriptions, canonical URLs, sharing metadata, and
JSON-LD. App screens use `noindex, follow` and are excluded from the sitemap;
this is indexing guidance, not access control. Whenever an Expo screen is added,
update the app route allowlist in `vercel.json`.

The public pages include locally hosted WebP architectural and collaboration
illustrations in `public/images/`. The homepage uses a smaller hero image on
mobile, and images below the hero load lazily. Original generation prompts and
asset provenance are recorded in `scripts/marketing-image-prompts.json`. These
are AI-generated illustrations, not listings, client photos, or testimonials.

The header theme switch supports light and dark public pages. It defaults to
the device preference and remembers explicit choices in `boolok-public-theme`.
`public/marketing-theme.js` applies the theme before styling loads to prevent
an incorrect theme flash. The public theme is independent of the member app.

Run `node scripts/test-seo.cjs` after the build to validate metadata, structured
data, links, sitemap contents, route coverage, and preserved Expo bundles. If a
restricted Windows environment prevents Metro from spawning workers, build with
`npx expo export --platform web --max-workers 0`, then run
`node scripts/post-export.js` and the SEO checks.

After deploying this frontend to the Vercel project serving www.boolokone.com:

1. Confirm `/robots.txt` returns plain text, `/sitemap.xml` returns XML, public
   pages return HTML, unknown URLs return 404, and `/login` opens the app.
2. Confirm apex `boolokone.com` and `boolokgpt.vercel.app` redirect to the www
   domain with the path and query preserved. Keep preview branches accessible.
3. In Google Search Console, verify ownership of `boolokone.com` (DNS verification
   for a Domain property, or the existing meta verification if it belongs to the
   correct URL-prefix property). Submit `https://www.boolokone.com/sitemap.xml`.
4. Inspect the homepage with the live URL test and request indexing. Monitor
   indexing and impressions for “BoolokOne” and “Boolok One”. Google controls
   crawling and rankings; submission does not guarantee indexing or first place.
5. Use the same brand and canonical website link on your real business profiles.

Google references: [site names](https://developers.google.com/search/docs/appearance/site-names),
[canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls),
[requesting a recrawl](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).
