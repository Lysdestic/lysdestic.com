# lysdestic.com

A personal site and blog built with [Astro](https://astro.build). Hosted on The Hosting Folks (StackCP) behind Cloudflare.

![Homepage screenshot](docs/homepage.png)

---

## Stack

- **[Astro](https://astro.build) v7** — static site generator, outputs flat HTML/CSS/JS
- **Astro content collections** — Markdown blog posts in `src/content/blog/`
- **[@astrojs/sitemap](https://docs.astro.build/en/guides/integrations-guide/sitemap/)** — generates `/sitemap-index.xml`
- **[astro-icon](https://github.com/natemoo-re/astro-icon)** with `@iconify-json/ion`, `@iconify-json/mdi`, `@iconify-json/simple-icons` — icon sets
- **System fonts** — Segoe UI/Tahoma/Verdana for body text, Georgia for headings; no web fonts are loaded (except in [1999](#1999))
- **Prettier** — code formatting, enforced in CI
- **TypeScript** (strict) — via `astro/tsconfigs/strictest`
- **[@astrojs/check](https://docs.astro.build/en/guides/typescript/#type-checking)** — typed diagnostics for `.astro` files and scripts
- **GitHub Actions** — builds every push; deployed to **StackCP** (The Hosting Folks) via `sitedeploy`, proxied through **Cloudflare**

---

## Project structure

```
src/
  assets/           # Images (portrait, avatar) and gifs
  components/
    astro/          # Header, Footer, Navigation, LinkNewTab, Email, VideoPlayer,
                    # PostList (blog listings), Snow (December snowfall),
                    # NerdsShortcut (type "nerds" to open /nerds),
                    # Web1 (type "ATDT" to visit 1999)
  content/
    blog/           # Blog posts, one Markdown file each
  content.config.ts # Blog collection schema
  data/             # Typed data files
    contactLinks.ts # Footer social/contact links
    gear.ts         # Basses, amp, pedal chain, home setup for /gear
    mediaLinks.ts   # Band links on the Media page
    quotes.ts       # Reading quotes shown randomly on About page
    site.ts         # Site config (host, CDN)
  lib/
    blog.ts         # getPosts, getTags, tagSlug, formatDate
    onTyped.ts      # Run a callback when a word is typed
  layouts/
    Layout.astro    # Base layout wrapping all pages
  pages/            # One file per route
    index.astro     # Homepage (/)
    media.astro     # /media
    about.astro     # /about
    contact.astro   # /contact
    gear.astro      # /gear (linked from About)
    blog/
      index.astro   # /blog
      [slug].astro  # /blog/<post>
      tags/[tag].astro # /blog/tags/<tag>
    rss.xml.ts      # /rss.xml
    nerds.astro     # /nerds (hidden, not in nav)
    404.astro       # 404 page
  styles/
    global.css      # All global styles, animations, dark mode
    web1.css        # Styles for the 1999 easter egg
  web1/             # The 1999 easter egg: page, dial-up, audio, gifs, dialogs, storage
```

---

## Pages

| Page            | Route              | Notes                                                        |
| --------------- | ------------------ | ------------------------------------------------------------ |
| Home            | `/`                | "Howdy" heading, gradient hero with intro text               |
| Media           | `/media`           | "Music" heading + band links + VideoPlayer thumbnail cycling |
| About           | `/about`           | "Interests" heading, icon grid, random reading quote         |
| Contact         | `/contact`         | Custom heading + LinkedIn/GitHub/email links                 |
| Gear            | `/gear`            | Basses, amp, pedal chain and home setup, linked from About   |
| Blog            | `/blog`            | Post list, tag cloud, RSS link                               |
| Post            | `/blog/<slug>`     | Post with date, tags, newer/older links                      |
| Tag             | `/blog/tags/<tag>` | Posts with that tag                                          |
| RSS             | `/rss.xml`         | RSS 2.0 feed of published posts                              |
| Stats for Nerds | `/nerds`           | Hidden page — type `nerds` on any page to open it            |
| 404             | `/404`             | Homer backing into bushes gif                                |

All pages use `Layout.astro`. Most pages use `includeHeading` with `subtitle` (subtitle becomes the `<h1>` and tab title), while pages can also render a custom `<h1>` directly when needed.

---

## Styling

Everything lives in `src/styles/global.css`, organized into sections:

- **Custom properties** — `--dark`, `--light`, `--mid`, light/dark gradient backgrounds
- **Animations** — `gradient` (text), `link-underline` (anchor underlines), `lcars-stripe` (LCARS bar), `fade-in` (h1 page load), `slide-in-right` (content block page load)
- **Base/reset** — box-sizing, font smoothing, body constraints
- **Typography** — heading sizes, font families
- **Links** — animated gradient underline using `background-image` trick; suppressed on `.contacts-container a` (footer icons)
- **Components** — `.gradient-container` (animated gradient text + LCARS left stripe), `.heading-name`, `.role`
- **Responsive** — breakpoint at `600px`
- **Dark mode** — `prefers-color-scheme: dark`
- **Blog** — `.tag` chips, `.draft` badge, section labels

### LCARS accent

`.gradient-container` gets a 4px animated left border stripe via `::before`, cycling through the same purple/blue palette as the text gradient. Used on all content pages.

### Page animations

On every page load, the `<h1>` fades in over 2s and the `.gradient-container` content block slides in subtly from the right over 1.5s. `main` has `overflow-x: clip` so the slide-in can't cause horizontal scrolling on mobile.

### Snow

`Snow.astro` (included in `Layout.astro`) draws a light snowfall overlay. The date check runs in the visitor's browser, on each page load, so snow starts on December 1 and stops on January 1 without a rebuild.

### 1999

Type `ATDT` (the Hayes modem command for "dial this number") on any page to dial up the 1999 version of the site. Without a keyboard, tap the footer's siterev line 7 times. Type `+++` (the modem escape sequence) or click **Disconnect** to hang up. The mode lasts for the browser tab.

- `Web1.astro` holds the triggers (`DIAL`, `HANG_UP`, `TAPS`). It is the only part regular visitors download; `src/web1/`, `web1.css` and the fonts load on demand.
- `src/web1/page.ts` adds the banner, sidebar, guestbook and so on around the real page content, so new pages get the treatment automatically. New top-level pages can be added to its `NAV` list.
- Sounds and "GIFs" are generated in the browser: no audio or image files.
- The dial-up sound takes about 11 seconds. Its timings are the constants under "Modem" in `src/web1/audio.ts`; the terminal messages in `dialup.ts` follow them.
- About 1 dial in 8 (`BUSY_ODDS` in `dialup.ts`) gets a busy signal and redials by itself, never twice in a row.
- If the 1999 files don't load, a NO DIALTONE dialog appears. It is built inside `Web1.astro` because the regular dialogs may be what failed.
- Hanging up reloads the page, so nothing needs to be undone by hand.
- With reduced motion on, the marquees, popups, cursor trail and animations are off.
- The font is Comic Sans where installed, otherwise the bundled Comic Neue (SIL Open Font License, in `src/assets/fonts/comic-neue/`).

### Astro 7 whitespace

Astro 7 compresses whitespace between text and tags like JSX does, so a line break before a link no longer becomes a space. Where a space must survive, write it explicitly:

```astro
You can reach me on <a href="...">GitHub</a>
```

### Stardate / siterev

The footer displays a build-time stardate using the TNG formula anchored to the TNG premiere date (July 15, 1987):

```
(((now - epoch) / 1000 / 3155.76) + 410000) / 10
```

Reference: [trekguide.com/Stardates.htm](https://trekguide.com/Stardates.htm)

The stardate is calculated in CI at build time (see `.github/workflows/build-zip.yml`) and passed to the Astro build as `PUBLIC_STARDATE`. Each build on the `production` branch is committed as `siterev <stardate>`, so every deployed build is traceable to a stardate. A stardate only changes every 53 minutes or so, so further builds at the same one get a letter: `80448.1`, `80448.1a`, `80448.1b`.

In local dev (`npm run dev`), `PUBLIC_STARDATE` is not set and the footer displays `siterev dev` as a fallback.

---

## Data files

| File              | Purpose                                                                             |
| ----------------- | ----------------------------------------------------------------------------------- |
| `contactLinks.ts` | Social/contact links used in footer and contact page                                |
| `gear.ts`         | Grouped label/value pairs rendered on `/gear`                                       |
| `mediaLinks.ts`   | Band links and metadata for the media page                                          |
| `quotes.ts`       | Reading quotes — one is picked client-side on page load and shown on the About page |
| `site.ts`         | Site-level config: host provider name, CDN name                                     |

To add a quote, append an entry to `quotes.ts` with `text`, `source`, and `author` fields.

---

## Blog

Posts live in `src/content/blog/` as Markdown. The filename becomes the URL (`hello-world.md` → `/blog/hello-world/`).

```yaml
---
title: Hello, World
description: One line for listings, RSS and link previews.
date: 2026-12-14
updated: 2026-12-20 # optional
tags: [meta] # optional
draft: true # optional; drafts show in `npm run dev` only
---
```

- **Drafts** appear (with a badge) in `npm run dev`, but are left out of the build, RSS and sitemap.
- **Tags** get their own page at `/blog/tags/<tag>/`, and the blog index shows a tag cloud with counts.
- **RSS** at `/rss.xml` is built by hand in `src/pages/rss.xml.ts`, with no extra dependency.
- Dates are formatted in UTC so a post's date doesn't shift by time zone.

To publish a draft, remove `draft: true`, commit, push, and run `sitedeploy`.

Code blocks inside posts are left exactly as written: `.prettierrc` turns off embedded-code formatting for `src/content/blog/*.md`, so config snippets stay copy-paste accurate.

---

## Accessibility

Checked in December 2026 with axe (WCAG 2.1 AA plus best practices) and `html-validate`, in light and dark mode: no issues. Things to keep in mind when changing the site:

- **Nav drawer** uses `inert` while closed, so keyboard users can't tab into hidden links. Keep toggling `inert` (not `aria-hidden`) in `Navigation.astro`.
- **Headings** go `h1` (page title) then `h2` for sections. Don't skip levels; style with classes instead.
- **Reduced motion:** `global.css` turns animations off for visitors who ask for less motion, and `Snow.astro` skips the snow.
- **Alt text:** describe meaningful images; use `alt=""` only for decorative ones.
- **Valid HTML:** no block elements (`div`, `address`) inside inline ones (`span`, `button`).

---

## Making changes

### Updating gear

Edit `src/data/gear.ts`. Each group renders as a section on `/gear` with label/value rows. Add an optional `link` to an item to make its name an external link (opens in a new tab), like the 5S Audio fuzz.

### Adding a social/contact link

1. Add an entry to `src/data/contactLinks.ts`
2. Destructure it in `Footer.astro`
3. Add a `<LinkNewTab>` + `<Icon>` block inside `.contacts-container`

### Adding a media link

1. Add an entry to `src/data/mediaLinks.ts`
2. Destructure it in `src/pages/media.astro`
3. Add a `<LinkNewTab>` block in the article

### Adding a video to the media player

Add an entry to the `videos` array in `src/pages/media.astro`:

```
{ id: 'YOUTUBE_VIDEO_ID', title: 'Band - Song Title' }
```

### Adding a page

1. Create `src/pages/yourpage.astro`
2. Use `<Layout includeHeading subtitle="Page Title">`
3. Wrap content in `<article class="gradient-container">` for the LCARS stripe
4. Add a nav link in `src/components/astro/Navigation.astro`

---

## Local dev

```bash
npm install
npm run dev       # http://localhost:4321
npm run check     # astro/type diagnostics
npm run build     # builds to dist/
npm run preview   # preview the build locally
npm run format    # run prettier across all files
npm run format:check  # what CI runs; fails on unformatted files
```

CI runs `npm ci`, `format:check` and the build on every push and pull request to `main`, so run `npm run format` before committing.

---

## Deploying

The site builds to static files via Astro and is hosted on The Hosting Folks (StackCP / 20i platform), proxied through Cloudflare.

### How it works

1. **Push to `main`.** GitHub Actions (`.github/workflows/build-zip.yml`) checks formatting, computes the stardate, builds the site, and:
    - uploads the build as a workflow artifact (kept 7 days, manual fallback), and
    - commits the build output to the `production` branch, along with `host-deploy.sh`.
2. **Deploy to the host.** From my local server, run:

```bash
sitedeploy
```

This checks that the latest `production` build matches the latest `main` commit (use `sitedeploy --force` to skip that), SSHes into the host (`lysdestic-host` in `~/.ssh/config`), resets the Git clone at `~/repositories/lysdestic.com` to `origin/production`, and runs `host-deploy.sh`, which:

- mirrors `_astro/` into `public_html/_astro/` (removing stale hashed assets), and
- copies everything else into `public_html/` without deleting anything outside `_astro/`.

**Backup:** the StackCP panel's Git Version Control → `lysdestic.com` → **Deploy** button does the same thing (its Deployment Script is set to `host-deploy.sh`).

### Caching

No manual cache purge is needed. `public/.htaccess` sets:

- **HTML:** `Cache-Control: no-cache`, so StackCDN and browsers always revalidate pages.
- **Hashed build assets** (`_astro/*.<hash>.*`): `public, max-age=31536000, immutable`, which is safe because every build produces new filenames.

Cloudflare passes HTML through (`cf-cache-status: DYNAMIC`). If something ever looks stale, StackCP → Edge Caching → **Purge Everything** still works.

### Notes

- `dist/` is gitignored — the build output only lives on the `production` branch.
- Astro config uses `output: 'static'` (default) — no server process required on the host.
- `public/.htaccess` also carries `ErrorDocument 404 /404.html` and the security headers below.
- Pull requests (including Dependabot's) run the format check and build, but don't publish.

### Security headers

`public/.htaccess` sets `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, `Content-Security-Policy: frame-ancestors 'self'`, and a `Permissions-Policy` that turns off camera, microphone, geolocation, payment and USB.

---

## SEO

- **Canonical URL, Open Graph and Twitter tags** in `Layout.astro`. The preview image is the portrait, resized to a 640px JPEG at build time.
- **Google Search Console** is verified via the `google-site-verification` meta tag in `Layout.astro`. Keep that tag. **Bing Webmaster Tools** was imported from Search Console.
- **Sitemap** at `/sitemap-index.xml`, submitted to both.

---

## Cloudflare

Cloudflare sits in front of the host. These settings live in the Cloudflare dashboard, not in this repo:

- **SSL/TLS mode: Full.** The host only serves its shared `*.stackcp.com` certificate, so Full (strict) would fail with a 526 until a certificate for `lysdestic.com` (e.g. a Cloudflare Origin Certificate) is installed on the host.
- **Always Use HTTPS:** on, so `http://` redirects to `https://`.
- **HSTS:** 6 months, subdomains off (keeps `*.home` out of it), preload off, no-sniff on.
- **Redirect rule:** `https://www.*` → `https://${1}`, 301, query string preserved. `www.lysdestic.com` goes to `lysdestic.com`.
- **Managed robots.txt:** blocks AI crawlers (see below).
- **Web Analytics:** automatic setup; Cloudflare injects the beacon into HTML for real browsers. No code in this repo.
- **DNSSEC:** on. Cloudflare signs the zone; the DS record (key tag 2371, algorithm 13, digest type 2) is set at the registrar, Squarespace → Domains → DNSSEC. If DNSSEC is ever disabled or the zone moves, remove the DS record at Squarespace **first**, or the domain stops resolving.

---

## Email

Mail for `lysdestic.com` is hosted on StackMail (20i). The DNS records live in Cloudflare, so anything StackCP generates must be copied there by hand:

- **SPF:** `v=spf1 include:spf.stackmail.com a mx -all` (20i's documented record)
- **DKIM:** selector `s1`, TXT at `s1._domainkey`, created in StackCP → Domainkeys (DKIM). If the key is ever regenerated, update Cloudflare right away or signed mail will fail.
- **DMARC:** `v=DMARC1; p=none; rua=mailto:dmarc@lysdestic.com` (monitoring only; tighten to `p=quarantine` once reports show everything passing)
- **Sending from Gmail:** SMTP `smtp.stackmail.com`, port 465 (SSL), signed in as the mailbox. Use the StackMail hostname, not `smtp.lysdestic.com`, or the certificate won't match.

---

## robots.txt

`public/robots.txt` ships with every deploy. It disallows crawling of `/nerds/` and points crawlers at the sitemap. AI training crawlers are blocked by Cloudflare's managed robots.txt, which Cloudflare prepends to this file at the edge. Edit it in the repo, not on the server: the next deploy overwrites the server copy.

Because Cloudflare builds the served file, it sets its own cache header (`max-age=14400`, 4 hours) and the `.htaccess` no-cache rule does not apply to it. After changing robots.txt, deploy, then purge both caches in this order: StackCP → Edge Caching → Purge Everything, then Cloudflare → Caching → Configuration → Custom Purge → `https://lysdestic.com/robots.txt`. Purging Cloudflare first can refetch the stale copy from StackCDN.

---

## Dependencies of note

| Package                      | Why                                                                         |
| ---------------------------- | --------------------------------------------------------------------------- |
| `astro-icon`                 | Icon component wrapper for Iconify icon sets                                |
| `@iconify-json/ion`          | Ion icon set — GitHub, LinkedIn, mail, Facebook, music note icons in footer |
| `@iconify-json/mdi`          | MDI icon set — interest icons on About page                                 |
| `@iconify-json/simple-icons` | Simple Icons set — openSUSE, Star Trek icons on About page                  |
| `@astrojs/sitemap`           | Generates the sitemap                                                       |
| `@astrojs/check`             | Astro + TypeScript diagnostics (`npm run check`)                            |
| `typescript`                 | Type checker; held at 5.x until `@astrojs/check` supports 7                 |
| `prettier`                   | Code formatting — run with `npm run format`                                 |
| `prettier-plugin-astro`      | Enables Prettier to format `.astro` files (1.x follows Astro 7 whitespace)  |

Dependabot (`.github/dependabot.yml`) opens weekly npm updates (minor and patch grouped into one PR) and monthly GitHub Actions updates.

`npm audit` reports moderate issues in `css-what`, pulled in by `svgo`, which Astro and `astro-icon` use at build time. None of it ships to the site. Don't run `npm audit fix --force`; it downgrades packages.
