import { Injectable, effect, signal } from '@angular/core';
import type { Title, Subscriber, TitleType, Maturity } from '@app/data/types';
import { titles as seedTitles, subscribers as seedSubscribers, genres } from '@app/data/mock';

export interface NewTitleInput {
  name: string;
  type: TitleType;
  genres: string[];
  year: number;
  maturity: Maturity;
  rating: number;
  runtime?: number;
  synopsis: string;
  tagline?: string;
  status?: Title['status'];
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// Curated Unsplash cinema set (mirrors IMG.cinema in mock.ts).
const _CINEMA = ['1440404653325-ab127d49abc1', '1524985069026-dd778a71c7b4', '1536440136628-849c177e76a1', '1485846234645-a62644f84728', '1517604931442-7e0c8ed2963c', '1542204165-65bf26472b9b', '1489599849927-2ee91cede3ba', '1478720568477-152d9b164e26', '1518676590629-3dcbd9c5a5c9', '1688678004647-945d5aaf91c1', '1595769816263-9b910be24d5f'];
function _imgHash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function _newImg(seed: string, w: number, h: number): string { const id = _CINEMA[_imgHash(seed) % _CINEMA.length]; return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`; }

const STORAGE_KEY = 'st-catalog';

function loadTitles(): Title[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: { titles?: Title[] }; titles?: Title[] };
      const t = parsed.state?.titles ?? parsed.titles;
      if (Array.isArray(t) && t.length) return t;
    }
  } catch {}
  return seedTitles;
}

/**
 * Catalog store — seeded from the static mock but mutable so the admin area can
 * add / edit / publish titles. Only the title list is persisted (admin edits
 * survive reloads); the seed is used on first load.
 */
@Injectable({ providedIn: 'root' })
export class CatalogService {
  readonly titles = signal<Title[]>(loadTitles());
  readonly subscribers = signal<Subscriber[]>(seedSubscribers);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ titles: this.titles() }));
      } catch {}
    });
  }

  getTitle(slug: string): Title | undefined {
    return this.titles().find((t) => t.slug === slug);
  }

  addTitle(input: NewTitleInput): Title {
    const id = Math.max(0, ...this.titles().map((t) => t.id)) + 1;
    let slug = slugify(input.name) || `titulo-${id}`;
    if (this.titles().some((t) => t.slug === slug)) slug = `${slug}-${id}`;
    const genreIcon = genres.find((g) => g.slug === input.genres[0])?.icon;
    void genreIcon;
    const title: Title = {
      id,
      slug,
      name: input.name,
      type: input.type,
      genres: input.genres,
      year: input.year,
      maturity: input.maturity,
      synopsis: input.synopsis,
      tagline: input.tagline ?? '',
      poster: _newImg(`st-poster-new-${id}`, 360, 540),
      backdrop: _newImg(`st-back-new-${id}`, 1280, 720),
      rating: input.rating,
      runtime: input.type === 'movie' ? input.runtime : undefined,
      seasons: input.type === 'series' ? [] : undefined,
      cast: [],
      director: '—',
      status: input.status ?? 'draft',
      addedAt: new Date().toISOString(),
    };
    this.titles.update((list) => [title, ...list]);
    return title;
  }

  updateTitle(slug: string, patch: Partial<Title>) {
    this.titles.update((list) => list.map((t) => (t.slug === slug ? { ...t, ...patch } : t)));
  }

  publish(slug: string, published = true) {
    this.updateTitle(slug, { status: published ? 'published' : 'draft' });
  }

  removeTitle(slug: string) {
    this.titles.update((list) => list.filter((t) => t.slug !== slug));
  }
}
