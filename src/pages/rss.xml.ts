import type { APIRoute } from 'astro'
import { getPosts } from '../lib/blog'

const escape = (s: string) =>
    s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')

export const GET: APIRoute = async ({ site }) => {
    const base = site ?? new URL('https://lysdestic.com')
    const posts = (await getPosts()).filter((p) => !p.data.draft)
    const items = posts
        .map((post) => {
            const link = new URL(`/blog/${post.id}/`, base).href
            return `    <item>
      <title>${escape(post.data.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <description>${escape(post.data.description)}</description>
      <pubDate>${post.data.date.toUTCString()}</pubDate>
${post.data.tags.map((t) => `      <category>${escape(t)}</category>`).join('\n')}
    </item>`
        })
        .join('\n')

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Lysdestic.com Blog</title>
    <link>${new URL('/blog/', base).href}</link>
    <description>Notes on music, gear, homelab tinkering, and whatever else.</description>
    <language>en-us</language>
    <atom:link href="${new URL('/rss.xml', base).href}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`
    return new Response(xml, {
        headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
    })
}
