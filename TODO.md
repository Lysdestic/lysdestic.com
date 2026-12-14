# TODO

## High Priority

- [ ] **Merge `newblogv6` into `main`** — blog is feature-complete and tested, ready to ship
- [ ] **Create `robots.txt` on server** — manually create in `public_html/` on cPanel (not committed, lives outside build output). Template in README. Include `/nerds/` disallow and AI crawler blocks.
- [x] **Automate deploy** — CI builds to the `production` branch; `sitedeploy` on AGIMUS deploys over SSH; `.htaccess` cache headers remove the need to purge.
- [x] **Fix siterev mismatch (`sitrev` vs `siterev`)** — footer text and `/nerds` parser disagree, causing fallback to `dev`
- [ ] **Add CI quality gate** — build now runs on every push to `main`; still to add: format check (`prettier --check`) and running on PRs

## Medium Priority

- [x] **Delete `src/data/icons.ts`** — dead file, nothing imports it, references a `uil` icon set that isn't installed
- [x] **Delete `src/components/astro/Project.astro`** — dead component, never used after projects page was removed
- [ ] **Sitemap submission** — sitemap now generates at `/sitemap-index.xml`, submit to Google Search Console and Bing Webmaster Tools
- [x] **Hamburger: close on nav link click** — drawer stays open after navigating, should auto-close
- [x] **Hamburger: close on Escape key** — keyboard accessibility
- [x] **Hamburger: only close on Escape when drawer is open** — avoid stealing focus when nav is already closed
- [x] **VideoPlayer empty-state guard** — prevent `videos[0]` crash if list is empty
- [x] **External links hardening** — use `rel="noopener noreferrer"` anywhere `target="_blank"` is used
- [x] **Install `@astrojs/check` and add `npm run check`** — enable typed Astro checks in regular workflow

## Low Priority / Nice to Have

- [x] **CSS consolidation** — scoped `<style>` blocks scattered across `.astro` files. Astro's design encourages this pattern so it's not wrong, but shared patterns like `.quote-source`, `.salute`, `.tag`, `.interests` could move to `global.css`. Leave component-specific layout CSS in their files. Not urgent.
- [x] **`about.astro` interest grid** — replaced table markup with semantic list cards and CSS grid for cleaner responsive behaviour
- [ ] **Blog: write real first post** — delete `hello-world.md` and `second-post.md` test posts before going live
- [ ] **Blog: tags on index page** — tags show on post pages but not on the blog index listing
- [ ] **README** — update once blog merges to main (add blog section, update project structure and pages table)
- [ ] **README wording fix (quotes behavior)** — docs say quote is chosen at build time, but it is currently randomized client-side
- [x] **Run Prettier cleanup pass** — completed with `npm run format`; parser issue in `VideoPlayer.astro` was fixed so formatting can run cleanly
- [ ] **Add more quotes to `quotes.ts`** — current pool is 11, more variety = better per-visit randomness

## Deferred

- [ ] **Media page bio copy** — punchy rewrite deferred, current wording still the old placeholder
