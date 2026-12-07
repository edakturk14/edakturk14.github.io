# Eda Akturk

Personal website, experience, writing, talks, and proof of work. Static HTML/CSS with local DM Sans and Newsreader fonts, midnight navy and cool-gray themes, vivid blue accents, and an aligned top header and content column. Compatible with GitHub Pages and static hosting.

## Local preview

Run `npm run dev`, then open http://localhost:3000. Requires Node.js; no package installation is needed. To use another port, run `npm run dev -- --port 4173`. The server executes `/api/contact` as well as serving generated pages; a plain static file server cannot send enquiries. All preview responses disable caching, and localhost/Devin-preview navigation bypasses its in-memory page cache, so the unversioned preview URL shows the current build after a reload. Run `npm run build` after content edits.

## Editing

- `content/home.html`: homepage copy and positioning.
- `content/experience.html`: career entries and proof links.
- `content/gallery.mjs`: 23 active portfolio entries, six archived event photos, and two archived demos, links, and work groups.
- `content/layout.html`: shared top header, navigation, social footer, and metadata template.
- `content/site.mjs`: page metadata and the single production origin.
- `styles.css`: shared styling and responsive layouts.
- `header.css`: responsive top navigation and page positioning without a sidebar; the existing content styling is unchanged.
- `gallery.js`: mobile navigation and compatibility for old hash links.
- `navigation.js`: page changes without reloading the sidebar, with cached HTML, metadata updates, and browser history/scroll restoration.
- `scripts/thumbnails.mjs`: responsive image discovery, encoded dimensions, and display sizes matching the gallery layout.

## Gallery thumbnails

Cards use local WebP thumbnails at up to 480, 960, and 1440 pixels wide. The build discovers matching files in `assets/thumbnails/` and writes `srcset`, `sizes`, and intrinsic dimensions into the generated HTML. The first three cards on each page load eagerly; subsequent cards load lazily. Original images remain available through full-size photo links. A new image without thumbnails falls back to its original file.

To generate thumbnails for a new or replaced image, use a separate Python environment with Pillow, then rebuild:

```sh
python3 -m venv /tmp/eda-image-tools
/tmp/eda-image-tools/bin/pip install Pillow==12.0.0
/tmp/eda-image-tools/bin/python scripts/optimize_images.py assets/your-image.png
npm run build
npm test
```

Commit the thumbnails and regenerated pages with the content change. The optimizer preserves aspect ratio, corrects EXIF orientation, and never enlarges the source. Normal builds and deployments do not need Pillow. Regression checks verify that every current gallery card has valid responsive images, while retaining its original destination, ordering, and loading priority.

After editing content, run `npm run build`. The dependency-free generator writes `index.html`, `experience/index.html`, `work/index.html`, `writing/index.html`, `events/index.html`, `sitemap.xml`, and `robots.txt`. Keep those outputs with the source changes so static hosts do not require a build step. Do not edit generated HTML directly.

`vercel.json` explicitly selects the static "Other" framework, runs the generator, and serves its output from the repository root. This avoids relying on Vercel’s framework/output-directory detection after adding the build script.

All routes contain their content in HTML and work without JavaScript. With JavaScript, ordinary internal clicks fetch the destination HTML and replace only `#main`, keeping the sidebar and theme controls mounted. Hover/focus prefetch warms the page cache. Back/Forward restores the saved scroll position, cross-page anchors still work, and modified clicks, downloads, and external links retain native browser behavior. A failed request falls back to a normal page load. Existing `#writing`, `#work`, `#events`, `#talks`, `#other-work`, `#photos`, `#judging`, and `#section/item` bookmarks redirect to the matching page. Asset URLs and external destinations are preserved.

## Verification

Run `npm run build` and `npm test`. Checks cover legacy routes, direct proof anchors, local assets, navigation, all 22 portfolio cards, the five experience entries, headings, canonical URLs, and the sitemap. Browser review covers the desktop and mobile layouts, with both light and dark themes.

Dates and Koç University education come from the CV screenshots Eda supplied on November 6, 2026. Hyperlane is current (Sep 2024–Present). Cisco is combined as Aug 2019–Jan 2022, covering the CSAP and subsequent technical sales roles. GE Healthcare was her first paid software developer role on the service team. No education dates were supplied, so none are shown. Experience links to organization websites. The Hyperlane entry weaves Eda’s six supplied proof links into its ownership bullets; the separate rows of proof links remain removed. The launch names, Composable interview title, and community-built Hyperlane MCP announcement were checked against public X post metadata; ownership descriptions come from Eda.

## Analytics

Vercel Web Analytics is loaded on all five pages through `analytics.js` in the shared layout. Enable Web Analytics in the Vercel project dashboard, then deploy these changes. Vercel serves the tracking script at `/_vercel/insights/script.js`; no React component or package installation is needed for this static site. Visits are tracked only on the canonical production origin, keeping localhost and preview traffic out of the dashboard. Verify real page views in the Analytics dashboard after deployment; local checks cannot confirm ingestion.

## Future domain move

The active URL remains `https://www.edatweets.com`. When ready to move, change the single `origin` value in `content/site.mjs` to `https://edaakturk.com`, then run `npm run build`. Canonical URLs, the sitemap, robots.txt, JSON-LD identifiers, and social image URLs all read from that value. Internal links and assets stay host-relative.

This site is hosted on Vercel, not GitHub Pages; there is no repository `CNAME` file to change. No DNS, project-domain settings, redirects, or live deployment have been changed for this preparation.

1. Add `edaakturk.com` and `www.edaakturk.com` in the existing Vercel project's [Settings → Domains](https://vercel.com/edakturk14s-projects/edakturk14-github-io/settings/domains), only when the domain is owned and ready for the move.
2. At the current DNS provider, set these website records to the **exact values Vercel shows for that project/domain**:

   | Name | Type | Value |
   | --- | --- | --- |
   | `@` | `A` | The IPv4 address recommended by Vercel for `edaakturk.com` |
   | `www` | `CNAME` | The project's unique Vercel DNS target for `www.edaakturk.com` |
   | `_vercel` | `TXT`, only if requested | The ownership-verification value shown by Vercel |

   Vercel uses project-specific DNS targets; literal values cannot be determined from this repository or safely guessed before the new domain is configured. Keep existing email and other unrelated records. Do not substitute GitHub Pages IP addresses. See [Vercel domain configuration](https://vercel.com/docs/domains/working-with-domains/add-a-domain).
3. Once DNS and HTTPS are valid, switch `origin`, rebuild, and deploy. Redirect `www.edaakturk.com` to the preferred apex `edaakturk.com`.
4. Keep both `edatweets.com` and `www.edatweets.com` attached in Vercel and configure permanent domain redirects to `https://edaakturk.com`, preserving paths and query strings. DNS aliases alone are not redirects. Check `/work/`, `/writing/`, `/work-with-me/`, and a query-string URL before retiring anything; see [Vercel redirects](https://vercel.com/docs/redirects).

## Search and sharing

`content/site.mjs` contains unique page titles and descriptions under Eda Akturk's name, aimed at technical founders and teams. The shared layout renders matching canonical, Open Graph, and large-image Twitter/X metadata. `assets/social/eda-akturk.png` is the minimal 1200×630 sharing card: the existing wordmark and approved homepage headline on a plain background, without a photo. Regenerate it with `python3 scripts/render-social.py` when its approved wording or source assets change (Pillow is needed only for that optional command).

`content/seo.mjs` creates linked `WebSite`, `Person`, page, and `ProfessionalService` data. The four service offers use the same `content/services.mjs` source as the visible cards. No prices, ratings, office address, client claims, or availability are invented. Client-side navigation updates the page's JSON-LD and social metadata too.

The Work with me questions are visible in the delivered HTML without JavaScript. robots.txt allows all user agents, including search and AI-search crawlers, and points to the generated sitemap. This preserves the existing crawl policy; it does not ensure indexing, rankings, AI citations, or search rich results. Hosting authentication/firewall policy and real crawler access must also be checked after publication. Google's [AI search guidance](https://developers.google.com/search/docs/appearance/ai-features) recommends the same foundational SEO and useful, visible content, not a special AI-only schema or file. OpenAI documents its search crawler as [OAI-SearchBot](https://platform.openai.com/docs/bots).

## Work with me

The services live on `/work-with-me/`, separate from the About introduction. Edit service cards and questions in `content/services.mjs`, or the surrounding layout in `content/work-with-me.html`, and rebuild. The old `/#work-with-me` link redirects to the standalone page.

## Contact form setup

The Work with me enquiry form posts to the Vercel Node function `api/contact.mjs`. Its service options come from `content/services.mjs`; name, email, company, service and message are required, and timeline is optional. `enquiry.js` preserves entries on failure and shows an on-page thank-you only after Resend accepts the email. The visible `edakturk19@gmail.com` link also works without JavaScript or on static-only hosts.

Configure these in the existing Vercel project's [Settings → Environment Variables](https://vercel.com/edakturk14s-projects/edakturk14-github-io/settings/environment-variables), selecting **Preview** or **Production** explicitly, and redeploy that environment:

| Variable | Value |
| --- | --- |
| `RESEND_API_KEY` | The sending key from [Resend API Keys](https://resend.com/api-keys); server-only, never commit it or expose it to the browser. |
| `RESEND_FROM_EMAIL` | A sender on a domain verified in [Resend Domains](https://resend.com/domains), for example the exact address you choose on your verified domain. Required in Production. |

For a local/preview test addressed to the Resend account owner's email, the endpoint can use Resend's `onboarding@resend.dev` test sender when `RESEND_FROM_EMAIL` is absent. Resend restricts that sender to the account owner's address. Every enquiry's recipient is fixed server-side to the owner's approved temporary address, `edakturk96@gmail.com`; its reply-to is the validated visitor email. For production, verify a sender domain in Resend, add only the email DNS records Resend specifies, set both Production variables, and redeploy. This PR does not make any production settings or DNS changes; domain verification is a later owner action, not a website domain cutover.

Spam protection is a hidden honeypot and a server-side limit of five valid send attempts per client IP per 15 minutes. It trusts Vercel's supplied client-IP header only on Vercel; locally it uses the socket address. Counters store hashed addresses only, are bounded and expire, and are **best-effort per warm function instance**, not a durable distributed quota: cold starts, new instances and redeploys reset them. Retries use a Resend idempotency key to avoid duplicate emails. Malformed, oversized and cross-site requests are rejected; missing credentials or provider errors never show success. Turnstile and Cloudflare setup are deliberately omitted for now.

## Color theme

Near-black navy (#03030D) is the default regardless of system appearance, including without JavaScript. The supplied Black Russian palette is darkened to read less blue across a full screen; panels use #08081E, primary buttons use #173DED, and text uses the supplied cool grays. The lighter theme uses a pale #F3F4F8 canvas with navy text and the same vivid blue buttons; dark-mode links use a lighter blue tint for contrast. The shared theme switch remembers an explicit light or dark choice in localStorage. `theme.js` restores that choice before styles load. Both themes use shared CSS variables and respect reduced-motion preferences.

## Events page retirement

Events is removed from navigation and the sitemap. The old `/events/` URL redirects to Talks & workshops in Selected Work. ETHGünü’s stage photo and recording are now a talk card there. Existing event assets and six archived event entries remain available for future reuse in `archivedEventPhotos`.

## Site icon

The site icon uses a smooth vector redraw of the lowercase **e** in Eda’s reference image, in ivory (#EAE7DF) on black (#000000). `favicon.svg` contains the source curves, not an enlarged bitmap or a font dependency. Matching 16/32/48/64px ICO and 180px Apple touch icons are committed assets. The build fingerprints icon URLs in `content/layout.html` to refresh browser caches.

## About photos

The About background and contact sections use scoped styles in `about.css`, with a 68ch reading measure and restrained blue links. Background text follows the shared homepage type; contact text is 16–17px. The 13 distinct photos keep their existing sources, order, and uncropped natural proportions, with the original individual heights, offsets, rotations, overlapping layout, and entrance motion. The strip shares the homepage project carousel’s full width while the text keeps its reading measure; photos scale down on mobile. The strip moves at 18 pixels per second after its entrance and pauses for hover or keyboard focus anywhere in the carousel, or touch. There is no visible pause control; Space toggles a persistent pause when the strip itself has keyboard focus. Selecting a photo opens an animated, full-photo dialog with Previous, Next, Close, arrow-key navigation, and Escape. Focus returns to the selected original photo on close. Both motion features respect reduced-motion preferences. Other page layouts are unaffected.


## Services layout

Work with me keeps its original two-column service list, title sizes, descriptions, and contact links. Each row fades in with a short upward slide. Hover adds a small title enlargement without moving the description column or divider lines. Reduced-motion preferences disable these effects.

`work-with-me.js` enhances one row of public quotes below the original page into a slow carousel that reverses at each end without duplicating posts. Hover or keyboard focus stops movement, resuming when the pointer or focus leaves. Touch pauses reading until a tap outside the carousel; the row can be scrolled manually. Reduced-motion preferences disable automatic movement. Animation frames, observers, and listeners are cleaned up on internal navigation.

The seven quote excerpts in `content/work-with-me.html` were checked against the supplied posts through X's public oEmbed metadata and the DevNTell episode transcript. Each quote links to its original source. They are public recommendations/conversations, not claims of paid client relationships. Initials are used instead of unverified profile photos.

## Contact

See Contact form setup above for the Resend endpoint and server configuration. The visible `edakturk19@gmail.com` mailto link remains a fallback.

## Entrance motion

`motion.js` reveals text, work cards, and experience sections once as they enter the viewport. Sections rise into view over 850 ms with a 100 ms stagger. Internal page changes use a shorter 200 ms entrance for the visible content; history restoration skips that entrance. Work images also settle from a subtle zoom. Carousel and motion listeners, observers, timers, and animation frames are cleaned up before replacing content and reconnected afterward. JavaScript and IntersectionObserver are optional; content stays visible without them. Reduced-motion preferences disable the reveal animation and automatic photo movement.
