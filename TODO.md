# TODO

## Open

- [ ] **Blog: finish the Hapaw fountain post** — `src/content/blog/hapaw-fountain-home-assistant.md`; test the Tuya Local restore automation and write the Alerts section, then remove `draft: true`
- [ ] **Blog: finish the pedalboard post** — `src/content/blog/building-my-pedalboard.md`, remove `draft: true` when done
- [ ] **Cloudflare Full (strict)** — needs a `lysdestic.com` certificate on the host first (Cloudflare Origin Certificate via StackCP SSL); the host currently serves only `*.stackcp.com`
- [ ] **Tighten DMARC** — after about two weeks of reports showing only passes, change `p=none` to `p=quarantine`
- [ ] **Cloudflare edge caching (optional)** — cache HTML at the edge and purge on deploy; only worth it if first-byte time matters
- [ ] **Deploy output** — have `host-deploy.sh` report what changed ("Already up to date" vs "N files updated") instead of always printing "Deployed"
- [ ] **Add more quotes to `quotes.ts`** — current pool is 11, more variety = better per-visit randomness

## Someday

- [ ] **Per-post link preview images** — generate an Open Graph image for each blog post at build time (post title in the site's style), so shared links look distinct
- [ ] **Tag RSS feeds** — one feed per tag, e.g. `/blog/tags/<tag>/rss.xml`, alongside the main `/rss.xml`
- [ ] **Blog pagination** — once the post list gets long, page `/blog` (and tag pages) with Astro's `paginate()`, about 10 posts per page
- [ ] **Automated accessibility report** — scheduled GitHub Action (html-validate + axe, light and dark) that opens or updates one "Accessibility report" issue for serious/critical findings and closes it when clean; never blocks deploys

## Deferred

- [ ] **Media page bio copy** — punchy rewrite deferred, current wording still the old placeholder

## Done

- [x] **Blog** — content collection, post and tag pages, RSS feed, drafts (dev only), first post
- [x] **Astro 7 upgrade** — explicit `{' '}` where JSX whitespace compression would join words
- [x] **Automate deploy** — CI publishes to `production`; `sitedeploy` on my local server deploys over SSH
- [x] **Cloudflare** — www→root redirect, Always Use HTTPS, HSTS (6 months), Web Analytics, DNSSEC
- [x] **Email authentication** — SPF, DKIM and DMARC all pass (verified with mail-tester)
- [x] **Remove `@fontsource/rokkitt`** — unused dependency removed
- [x] **Caching** — `.htaccess` headers remove the need to purge
- [x] **CI quality gate** — format check and build run on every push and pull request
- [x] **Dependabot** — grouped minor/patch updates; PRs are checked by CI
- [x] **Security headers** — nosniff, referrer policy, framing, permissions policy
- [x] **Link previews** — Open Graph and Twitter tags with a generated portrait image
- [x] **`robots.txt`** — ships from `public/robots.txt`
- [x] **Search engines** — Google Search Console verified, sitemap submitted, Bing imported
- [x] **Pages** — `/gear` added (linked from About), `/nerds` expanded with network and performance stats
- [x] **Accessibility pass** — `inert` nav drawer, heading order, reduced motion, valid HTML, portrait alt text
- [x] **`nerds` shortcut** — type `nerds` on any page to open `/nerds`
- [x] **Footer** — removed link to the hijacked isportlandburning.com
- [x] **Gear links** — optional `link` per item; 5S Audio fuzz links to its Reverb shop
- [x] **Mobile overflow** — `main { overflow-x: clip }` stops the slide-in animation causing horizontal scroll
- [x] **Earlier cleanup** — dead files removed, hamburger fixes, external link hardening, `npm run check`, Prettier pass, siterev fix
