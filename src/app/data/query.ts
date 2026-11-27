import type { Title, SortKey, GenreShare, TopTitle, SeriesPoint } from './types'
import { titles, genres, getTitle, viewsSeries, genreShare, topTitles, metrics } from './mock'

export interface TitleFilters {
  query?: string
  genre?: string
  /** 'movie' | 'series' */
  type?: string
  /** minimum year */
  yearFrom?: number
  yearTo?: number
  /** only published titles (consumer side) */
  publishedOnly?: boolean
}

/** Consumer catalog only ever shows published titles. */
export function publishedTitles(): Title[] {
  return titles.filter((t) => t.status === 'published')
}

export function searchTitles(list: Title[], query: string): Title[] {
  const q = query.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.synopsis.toLowerCase().includes(q) ||
      t.tagline.toLowerCase().includes(q) ||
      t.cast.some((c) => c.toLowerCase().includes(q)) ||
      t.director.toLowerCase().includes(q)
  )
}

export function filterTitles(list: Title[], f: TitleFilters): Title[] {
  let out = list
  if (f.publishedOnly) out = out.filter((t) => t.status === 'published')
  if (f.query) out = searchTitles(out, f.query)
  if (f.genre) out = out.filter((t) => t.genres.includes(f.genre!))
  if (f.type) out = out.filter((t) => t.type === f.type)
  if (f.yearFrom != null) out = out.filter((t) => t.year >= f.yearFrom!)
  if (f.yearTo != null) out = out.filter((t) => t.year <= f.yearTo!)
  return out
}

export function sortTitles(list: Title[], sort: SortKey): Title[] {
  const out = [...list]
  switch (sort) {
    case 'newest':
      return out.sort((a, b) => b.year - a.year || +new Date(b.addedAt) - +new Date(a.addedAt))
    case 'rating':
      return out.sort((a, b) => b.rating - a.rating)
    case 'name':
      return out.sort((a, b) => a.name.localeCompare(b.name))
    case 'relevance':
    default:
      return out.sort(
        (a, b) => Number(b.trending) - Number(a.trending) || b.rating - a.rating || b.year - a.year
      )
  }
}

/** A carousel row: genre + the titles that belong to it. */
export interface GenreRow {
  slug: string
  key: string
  icon: string
  titles: Title[]
}

/** Build "by genre" carousel rows for the home page (published only). */
export function byGenreRows(limit = 14): GenreRow[] {
  const pub = publishedTitles()
  return genres
    .map((g) => ({
      slug: g.slug,
      key: g.key,
      icon: g.icon,
      titles: pub.filter((t) => t.genres.includes(g.slug)).slice(0, limit),
    }))
    .filter((row) => row.titles.length >= 3)
}

export function trendingTitles(limit = 12): Title[] {
  return publishedTitles()
    .filter((t) => t.trending)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit)
}

export function featuredTitle(): Title {
  return publishedTitles().find((t) => t.featured) ?? publishedTitles()[0]
}

export function newReleases(limit = 12): Title[] {
  return sortTitles(publishedTitles(), 'newest').slice(0, limit)
}

export function topRated(limit = 12): Title[] {
  return sortTitles(publishedTitles(), 'rating').slice(0, limit)
}

/** Related titles share at least one genre, excluding the given slug. */
export function relatedTitles(slug: string, limit = 8): Title[] {
  const base = getTitle(slug)
  if (!base) return []
  return publishedTitles()
    .filter((t) => t.slug !== slug && t.genres.some((g) => base.genres.includes(g)))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit)
}

export function paginate<T>(list: T[], page: number, perPage: number): T[] {
  const start = (page - 1) * perPage
  return list.slice(start, start + perPage)
}

/* Dashboard / analytics passthroughs (kept here so pages import from one place) */
export function getMetrics() {
  return metrics
}
export function getViewsSeries(): SeriesPoint[] {
  return viewsSeries
}
export function getGenreShare(): GenreShare[] {
  return genreShare
}
export function getTopTitles(): TopTitle[] {
  return topTitles
}
