import { getCollection, type CollectionEntry } from 'astro:content'

export type Post = CollectionEntry<'blog'>

/** All posts, newest first. Drafts are only included in dev. */
export async function getPosts(): Promise<Post[]> {
    const posts = await getCollection(
        'blog',
        ({ data }) => import.meta.env.DEV || !data.draft,
    )
    return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
}

/** URL-safe form of a tag, e.g. "Home Assistant" -> "home-assistant" */
export function tagSlug(tag: string): string {
    return tag
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
}

/** Every tag in use, with post counts, most used first */
export function getTags(posts: Post[]) {
    const counts = new Map<string, { tag: string; count: number }>()
    for (const post of posts) {
        for (const tag of post.data.tags) {
            const slug = tagSlug(tag)
            const entry = counts.get(slug) ?? { tag, count: 0 }
            entry.count++
            counts.set(slug, entry)
        }
    }
    return [...counts.entries()]
        .map(([slug, { tag, count }]) => ({ slug, tag, count }))
        .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

/** Post dates are calendar dates, so format them in UTC to avoid off-by-one days */
export function formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
    })
}
