export type TitleType = 'movie' | 'series'
export type TitleStatus = 'published' | 'draft'
export type SubscriberStatus = 'active' | 'paused' | 'cancelled'
export type Maturity = 'L' | '10' | '12' | '14' | '16' | '18'

export interface Genre {
  id: number
  slug: string
  /** i18n key fragment used as genres.<key> */
  key: string
  icon: string
}

export interface Episode {
  id: string
  number: number
  title: string
  /** minutes */
  duration: number
  synopsis: string
  /** unsplash still (cinema-themed) */
  still: string
}

export interface Season {
  id: string
  number: number
  episodes: Episode[]
}

export interface Title {
  id: number
  slug: string
  name: string
  type: TitleType
  /** genre slugs */
  genres: string[]
  year: number
  /** maturity rating */
  maturity: Maturity
  synopsis: string
  tagline: string
  /** unsplash poster (2:3, cinema-themed) */
  poster: string
  /** unsplash backdrop (16:9, cinema-themed) */
  backdrop: string
  /** rating 0..10 */
  rating: number
  /** minutes — only for movies */
  runtime?: number
  /** for series */
  seasons?: Season[]
  cast: string[]
  director: string
  featured?: boolean
  trending?: boolean
  status: TitleStatus
  addedAt: string
}

export interface Plan {
  id: number
  slug: string
  /** i18n key fragment used as plans.<key>.* */
  key: string
  /** monthly price */
  price: number
  /** max simultaneous screens */
  screens: number
  /** max video quality label */
  quality: string
  /** download support */
  downloads: boolean
  highlight?: boolean
}

export interface Subscriber {
  id: number
  name: string
  email: string
  avatar: string
  planSlug: string
  status: SubscriberStatus
  /** ISO date the subscription started */
  since: string
  /** total hours watched */
  hoursWatched: number
}

/** Continue-watching / history sample used to seed the watch store. */
export interface ProgressSeed {
  titleSlug: string
  /** 0..100 */
  progress: number
  /** for series, the episode currently in progress */
  episodeId?: string
  watchedAt: string
}

export interface DashboardMetrics {
  subscribers: number
  subscribersDelta: number
  churn: number
  churnDelta: number
  hoursWatched: number
  hoursWatchedDelta: number
  mrr: number
  mrrDelta: number
}

export interface SeriesPoint {
  label: string
  views: number
  hours: number
}

export interface GenreShare {
  genre: string
  views: number
}

export interface TopTitle {
  slug: string
  views: number
}

export type SortKey = 'relevance' | 'newest' | 'rating' | 'name'
